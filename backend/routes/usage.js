const express = require('express');
const authMiddleware = require('../middleware/auth');
const profileModel = require('../models/profile');
const analysisModel = require('../models/analysis');
const subscriptionModel = require('../models/subscription');

const router = express.Router();
const FREE_TIER_LIMIT = 3;

router.get('/', authMiddleware, (req, res) => {
  try {
    const db = req.app.locals.db;
    const profile = profileModel.getById(db, req.user.id);
    if (!profile) return res.status(404).json({ error: 'User not found' });

    const subscription = subscriptionModel.getByUserId(db, req.user.id);
    const totalAnalyses = analysisModel.countByUser(db, req.user.id);

    const isPro = profile.plan === 'pro';
    const creditsRemaining = isPro ? null : Math.max(0, FREE_TIER_LIMIT - profile.creditsUsed);

    res.json({
      data: {
        plan: profile.plan,
        creditsUsed: profile.creditsUsed,
        creditsRemaining,
        freeTierLimit: FREE_TIER_LIMIT,
        totalAnalyses,
        subscription: subscription
          ? {
              status: subscription.status,
              currentPeriodEnd: subscription.currentPeriodEnd,
              stripeSubId: subscription.stripeSubId
            }
          : null
      }
    });
  } catch (err) {
    console.error('Usage error:', err);
    res.status(500).json({ error: 'Failed to fetch usage data' });
  }
});

module.exports = router;
