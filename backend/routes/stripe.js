const express = require('express');
const { v4: uuidv4 } = require('uuid');
const authMiddleware = require('../middleware/auth');
const profileModel = require('../models/profile');
const subscriptionModel = require('../models/subscription');

const router = express.Router();

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return require('stripe')(process.env.STRIPE_SECRET_KEY);
}

router.post('/checkout', authMiddleware, async (req, res) => {
  try {
    const db = req.app.locals.db;
    const profile = profileModel.getById(db, req.user.id);

    if (profile.plan === 'pro') {
      return res.status(400).json({ error: 'You are already on the Pro plan' });
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const stripe = getStripe();

    if (!stripe || !process.env.STRIPE_PRICE_ID) {
      const demoUrl = `${frontendUrl}/billing?demo_upgrade=1&user=${req.user.id}`;
      return res.json({ data: { url: demoUrl, demo: true } });
    }

    let customerId = profile.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        name: profile.name || undefined,
        metadata: { userId: req.user.id }
      });
      customerId = customer.id;
      profileModel.update(db, req.user.id, { stripe_customer_id: customerId });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
      success_url: `${frontendUrl}/billing?success=1`,
      cancel_url: `${frontendUrl}/billing?canceled=1`,
      metadata: { userId: req.user.id }
    });

    res.json({ data: { url: session.url } });
  } catch (err) {
    console.error('Stripe checkout error:', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

router.post('/cancel', authMiddleware, async (req, res) => {
  try {
    const db = req.app.locals.db;
    const subscription = subscriptionModel.getByUserId(db, req.user.id);

    if (!subscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    const stripe = getStripe();
    if (stripe) {
      await stripe.subscriptions.update(subscription.stripeSubId, {
        cancel_at_period_end: true
      });
    }

    subscriptionModel.upsert(db, {
      ...subscription,
      userId: req.user.id,
      status: 'canceling'
    });

    res.json({ data: { success: true, message: 'Subscription will cancel at end of billing period' } });
  } catch (err) {
    console.error('Cancel subscription error:', err);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const stripe = getStripe();
  if (!stripe) return res.json({ received: true });

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature error:', err.message);
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  const db = req.app.locals.db;

  if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated') {
    const sub = event.data.object;
    const customer = await stripe.customers.retrieve(sub.customer);
    const userId = customer.metadata?.userId;

    if (userId) {
      const periodEnd = new Date(sub.current_period_end * 1000).toISOString();
      subscriptionModel.upsert(db, {
        id: uuidv4(),
        userId,
        stripeSubId: sub.id,
        status: sub.status,
        currentPeriodEnd: periodEnd
      });

      if (sub.status === 'active') {
        profileModel.update(db, userId, { plan: 'pro' });
      }
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object;
    const customer = await stripe.customers.retrieve(sub.customer);
    const userId = customer.metadata?.userId;

    if (userId) {
      profileModel.update(db, userId, { plan: 'free' });
      subscriptionModel.remove(db, userId);
    }
  }

  res.json({ received: true });
});

// Demo upgrade endpoint (no real Stripe — for demo/testing purposes)
router.post('/demo-upgrade', authMiddleware, (req, res) => {
  try {
    const db = req.app.locals.db;
    const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    profileModel.update(db, req.user.id, { plan: 'pro', stripe_customer_id: 'cus_demo_' + req.user.id.slice(0, 8) });
    subscriptionModel.upsert(db, {
      id: uuidv4(),
      userId: req.user.id,
      stripeSubId: 'sub_demo_' + req.user.id.slice(0, 8),
      status: 'active',
      currentPeriodEnd: periodEnd
    });

    res.json({ data: { success: true } });
  } catch (err) {
    res.status(500).json({ error: 'Demo upgrade failed' });
  }
});

module.exports = router;
