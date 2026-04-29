import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Zap, CreditCard, Calendar, AlertCircle, Check, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { SectionLoader, ErrorState } from '../components/ui/Loading';

const FREE_FEATURES = [
  '3 AI analyses',
  'Full analysis breakdown',
  'Market fit scoring',
  'Risk assessment',
  'MVP feature prioritization',
];

const PRO_FEATURES = [
  'Unlimited AI analyses',
  'Everything in Free',
  'Priority AI processing',
  'Advanced market analysis',
  'Email support',
];

export default function BillingPage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const loadUsage = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/usage');
      setUsage(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsage();

    if (searchParams.get('success')) {
      addToast('Payment successful! You are now on Pro.', 'success');
      refreshUser();
      setSearchParams({});
    }
    if (searchParams.get('canceled')) {
      addToast('Payment canceled. You can upgrade anytime.', 'info');
      setSearchParams({});
    }
    if (searchParams.get('demo_upgrade')) {
      handleDemoUpgrade();
      setSearchParams({});
    }
  }, []);

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const res = await api.post('/stripe/checkout', {});
      if (res.data.demo) {
        window.location.href = res.data.url;
      } else {
        window.location.href = res.data.url;
      }
    } catch (err) {
      addToast(err.message || 'Failed to start checkout', 'error');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleDemoUpgrade = async () => {
    setDemoLoading(true);
    try {
      await api.post('/stripe/demo-upgrade', {});
      await Promise.all([loadUsage(), refreshUser()]);
      addToast('Demo upgrade successful! You are now on Pro.', 'success');
    } catch (err) {
      addToast(err.message || 'Demo upgrade failed', 'error');
    } finally {
      setDemoLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel your Pro subscription? You will retain access until the end of the billing period.')) return;
    setCancelLoading(true);
    try {
      await api.post('/stripe/cancel', {});
      await Promise.all([loadUsage(), refreshUser()]);
      addToast('Subscription will cancel at end of billing period', 'info');
    } catch (err) {
      addToast(err.message || 'Cancel failed', 'error');
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) return <SectionLoader />;
  if (error) return <ErrorState message={error} onRetry={loadUsage} />;

  const isPro = user?.plan === 'pro';
  const sub = usage?.subscription;
  const periodEnd = sub?.currentPeriodEnd
    ? new Date(sub.currentPeriodEnd).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your plan and subscription</p>
      </div>

      {/* Current plan */}
      <Card>
        <CardHeader title="Current Plan" />
        <CardBody>
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl font-bold text-gray-900">{isPro ? 'Pro' : 'Free'}</span>
                <Badge variant={isPro ? 'primary' : 'gray'}>{isPro ? 'Active' : 'Free tier'}</Badge>
              </div>
              <p className="text-sm text-gray-600">
                {isPro ? 'Unlimited AI analyses' : `${Math.max(0, usage.creditsRemaining)} of 3 free analyses remaining`}
              </p>
              {isPro && periodEnd && (
                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {sub?.status === 'canceling' ? `Cancels on ${periodEnd}` : `Renews ${periodEnd}`}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">{isPro ? '$29' : '$0'}</p>
              <p className="text-sm text-gray-500">{isPro ? '/month' : 'forever'}</p>
            </div>
          </div>

          {isPro && sub?.status === 'canceling' && (
            <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
              <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-800">
                Your subscription is scheduled to cancel on {periodEnd}. You'll keep Pro access until then.
              </p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Plan comparison */}
      {!isPro && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Free */}
          <Card>
            <CardBody>
              <p className="text-sm font-medium text-gray-500 mb-1">Free</p>
              <p className="text-3xl font-bold text-gray-900 mb-4">$0 <span className="text-sm font-normal text-gray-500">/ forever</span></p>
              <ul className="space-y-2 mb-6">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <Check className="w-4 h-4 text-gray-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="btn-secondary w-full text-center cursor-default opacity-70">Current plan</div>
            </CardBody>
          </Card>

          {/* Pro */}
          <Card className="border-primary-400 ring-2 ring-primary-200">
            <div className="bg-primary-600 text-white text-xs font-semibold text-center py-1.5 rounded-t-xl">
              Recommended
            </div>
            <CardBody>
              <p className="text-sm font-medium text-gray-500 mb-1">Pro</p>
              <p className="text-3xl font-bold text-gray-900 mb-4">$29 <span className="text-sm font-normal text-gray-500">/ month</span></p>
              <ul className="space-y-2 mb-6">
                {PRO_FEATURES.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="space-y-2">
                <Button onClick={handleCheckout} loading={checkoutLoading} className="w-full">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Upgrade with Stripe
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleDemoUpgrade}
                  loading={demoLoading}
                  className="w-full text-xs"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Demo upgrade (no card needed)
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Pro management */}
      {isPro && (
        <Card>
          <CardHeader title="Subscription Management" />
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Billing cycle</p>
                <p className="text-xs text-gray-500">Monthly subscription</p>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
            {periodEnd && (
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {sub?.status === 'canceling' ? 'Access until' : 'Next billing date'}
                  </p>
                  <p className="text-xs text-gray-500">{periodEnd}</p>
                </div>
                <Calendar className="w-4 h-4 text-gray-400" />
              </div>
            )}

            {sub?.status !== 'canceling' && (
              <div className="pt-2">
                <p className="text-sm text-gray-600 mb-3">
                  Canceling will keep Pro active until {periodEnd || 'end of billing period'}.
                </p>
                <Button variant="danger" onClick={handleCancel} loading={cancelLoading} size="sm">
                  Cancel subscription
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
