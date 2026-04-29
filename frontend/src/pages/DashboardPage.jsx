import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, TrendingUp, Zap, Clock, ArrowRight, BarChart2 } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody } from '../components/ui/Card';
import Badge, { PlanBadge } from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { SectionLoader, ErrorState } from '../components/ui/Loading';

function StatCard({ icon: Icon, label, value, sublabel, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-50 text-primary-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          {sublabel && <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>}
        </div>
      </CardBody>
    </Card>
  );
}

function AnalysisRow({ analysis }) {
  const score = analysis.result?.marketFit?.score;
  const scoreColor = score >= 8 ? 'text-emerald-600' : score >= 6 ? 'text-amber-600' : 'text-red-600';

  return (
    <Link
      to={`/analyze?view=${analysis.id}`}
      className="flex items-start gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors group"
    >
      <div className="w-9 h-9 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">
        <Lightbulb className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate pr-4">{analysis.idea}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {new Date(analysis.createdAt).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
          })}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {score && (
          <span className={`text-lg font-bold ${scoreColor}`}>{score}/10</span>
        )}
        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [usage, setUsage] = useState(null);
  const [analyses, setAnalyses] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usageRes, analysesRes] = await Promise.all([
        api.get('/usage'),
        api.get('/analyses?limit=5')
      ]);
      setUsage(usageRes.data);
      setAnalyses(analysesRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <SectionLoader />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const isPro = user?.plan === 'pro';
  const creditsLeft = usage?.creditsRemaining ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">Here's your analysis overview</p>
        </div>
        <Link to="/analyze" className="btn-primary shrink-0">
          <Lightbulb className="w-4 h-4 mr-2" />
          New analysis
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          icon={BarChart2}
          label="Total analyses"
          value={usage?.totalAnalyses ?? 0}
          sublabel="All time"
          color="primary"
        />
        <StatCard
          icon={isPro ? Zap : Clock}
          label={isPro ? 'Plan' : 'Free analyses left'}
          value={isPro ? 'Pro' : `${creditsLeft} / 3`}
          sublabel={isPro ? 'Unlimited analyses' : 'Upgrade for unlimited'}
          color={isPro ? 'emerald' : creditsLeft > 0 ? 'amber' : 'primary'}
        />
        <StatCard
          icon={TrendingUp}
          label="Avg market fit score"
          value={
            analyses?.items?.length
              ? (analyses.items.reduce((s, a) => s + (a.result?.marketFit?.score || 0), 0) / analyses.items.length).toFixed(1)
              : '—'
          }
          sublabel="Across all analyses"
          color="emerald"
        />
      </div>

      {/* Upgrade banner for free users close to limit */}
      {!isPro && creditsLeft <= 1 && (
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold">
              {creditsLeft === 0 ? "You've used all your free analyses" : 'Only 1 free analysis remaining'}
            </p>
            <p className="text-sm text-primary-100 mt-0.5">Upgrade to Pro for unlimited AI analyses — just $29/month.</p>
          </div>
          <Link
            to="/billing"
            className="shrink-0 px-4 py-2 bg-white text-primary-700 font-semibold text-sm rounded-lg hover:bg-primary-50 transition-colors"
          >
            Upgrade to Pro
          </Link>
        </div>
      )}

      {/* Recent analyses */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Recent analyses</h2>
            <p className="text-sm text-gray-500">Your last 5 startup idea analyses</p>
          </div>
          {analyses?.items?.length > 0 && (
            <Link to="/analyze" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all
            </Link>
          )}
        </div>
        {analyses?.items?.length === 0 ? (
          <EmptyState
            icon={Lightbulb}
            title="No analyses yet"
            description="Run your first AI analysis to see your startup ideas ranked by market potential."
            action={
              <Link to="/analyze" className="btn-primary">
                Analyze your first idea
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-gray-100 px-2 py-2">
            {analyses.items.map((a) => (
              <AnalysisRow key={a.id} analysis={a} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
