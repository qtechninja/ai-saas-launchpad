import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Lightbulb, TrendingUp, AlertTriangle, CheckSquare, ChevronDown, ChevronUp,
  ArrowLeft, BarChart2, Zap, Clock, Trash2
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import { Textarea } from '../components/ui/Input';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge, { RiskBadge, EffortBadge } from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { SectionLoader, ErrorState, Spinner } from '../components/ui/Loading';

function ScoreCircle({ score }) {
  const color = score >= 8 ? 'text-emerald-600' : score >= 6 ? 'text-amber-600' : 'text-red-600';
  const bg = score >= 8 ? 'bg-emerald-50' : score >= 6 ? 'bg-amber-50' : 'bg-red-50';
  return (
    <div className={`w-20 h-20 rounded-full ${bg} flex flex-col items-center justify-center shrink-0`}>
      <span className={`text-3xl font-bold ${color}`}>{score}</span>
      <span className="text-xs text-gray-500">/10</span>
    </div>
  );
}

function Section({ title, icon: Icon, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card>
      <button
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 text-primary-600" />
          <span className="font-semibold text-gray-900">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && <div className="border-t border-gray-200 card-body">{children}</div>}
    </Card>
  );
}

function AnalysisResult({ analysis, onDelete }) {
  const { result, idea, createdAt } = analysis;
  const [deleting, setDeleting] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!window.confirm('Delete this analysis?')) return;
    setDeleting(true);
    try {
      await api.delete(`/analyses/${analysis.id}`);
      addToast('Analysis deleted', 'success');
      if (onDelete) onDelete(analysis.id);
      else navigate('/analyze');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Analysis Result</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {new Date(createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="Delete analysis"
        >
          {deleting ? <Spinner size="sm" /> : <Trash2 className="w-4 h-4" />}
        </button>
      </div>

      <Card>
        <CardBody>
          <p className="text-sm text-gray-700 font-medium mb-1">Idea analyzed</p>
          <p className="text-sm text-gray-600 italic">"{idea}"</p>
        </CardBody>
      </Card>

      {/* Market Fit */}
      <Section title="Market Fit" icon={TrendingUp}>
        <div className="flex items-start gap-6">
          <ScoreCircle score={result.marketFit.score} />
          <div className="space-y-3 flex-1 min-w-0">
            <p className="text-sm text-gray-700">{result.marketFit.summary}</p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                ['Target Audience', result.marketFit.targetAudience],
                ['Market Size', result.marketFit.marketSize],
                ['Competition', result.marketFit.competition],
              ].map(([label, value]) => (
                <div key={label} className="bg-gray-50 rounded-lg p-3">
                  <dt className="text-xs font-medium text-gray-500 mb-1">{label}</dt>
                  <dd className="text-sm text-gray-800">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      {/* Risks */}
      <Section title="Risk Assessment" icon={AlertTriangle}>
        <div className="space-y-4">
          {result.risks.map((risk, i) => (
            <div key={i} className="flex items-start gap-4">
              <div className="mt-0.5 shrink-0">
                <RiskBadge level={risk.level} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-1">{risk.title}</p>
                <p className="text-sm text-gray-600">{risk.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* MVP Features */}
      <Section title="Prioritized MVP Features" icon={CheckSquare}>
        <div className="space-y-3">
          {result.mvpFeatures.map((f) => (
            <div key={f.priority} className="flex items-start gap-4 p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
              <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {f.priority}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="text-sm font-semibold text-gray-900">{f.feature}</p>
                  <EffortBadge effort={f.effort} />
                </div>
                <p className="text-sm text-gray-600">{f.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Overall */}
      <Section title="Overall Assessment & Recommendation" icon={BarChart2}>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Assessment</p>
            <p className="text-sm text-gray-700 leading-relaxed">{result.overallAssessment}</p>
          </div>
          <div className="bg-primary-50 rounded-lg p-4">
            <p className="text-xs font-medium text-primary-700 uppercase tracking-wide mb-2">Recommendation</p>
            <p className="text-sm text-primary-900 leading-relaxed font-medium">{result.recommendation}</p>
          </div>
        </div>
      </Section>
    </div>
  );
}

function HistoryList({ analyses, onSelect, onDelete, loading, error, onRetry }) {
  if (loading) return <SectionLoader />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (!analyses?.items?.length) return (
    <EmptyState
      icon={Lightbulb}
      title="No analyses yet"
      description="Submit your first startup idea above to get an AI-powered analysis."
    />
  );

  return (
    <div className="space-y-2">
      {analyses.items.map((a) => {
        const score = a.result?.marketFit?.score;
        const scoreColor = score >= 8 ? 'text-emerald-600' : score >= 6 ? 'text-amber-600' : 'text-red-600';
        return (
          <button
            key={a.id}
            onClick={() => onSelect(a)}
            className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 text-left transition-colors border border-transparent hover:border-gray-200"
          >
            <Lightbulb className="w-4 h-4 text-primary-400 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-800 truncate">{a.idea}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>
            {score && <span className={`text-sm font-bold shrink-0 ${scoreColor}`}>{score}/10</span>}
          </button>
        );
      })}
      {analyses.pagination?.totalPages > 1 && (
        <p className="text-xs text-gray-400 text-center pt-2">
          Showing 10 of {analyses.pagination.total} analyses
        </p>
      )}
    </div>
  );
}

export default function AnalyzePage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [idea, setIdea] = useState('');
  const [ideaError, setIdeaError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);

  const [usage, setUsage] = useState(null);
  const [analyses, setAnalyses] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);

  const loadData = async () => {
    setListLoading(true);
    setListError(null);
    try {
      const [usageRes, analysesRes] = await Promise.all([
        api.get('/usage'),
        api.get('/analyses?limit=10')
      ]);
      setUsage(usageRes.data);
      setAnalyses(analysesRes.data);

      const viewId = searchParams.get('view');
      if (viewId && analysesRes.data?.items) {
        const found = analysesRes.data.items.find((a) => a.id === viewId);
        if (found) setCurrentAnalysis(found);
        else {
          try {
            const res = await api.get(`/analyses/${viewId}`);
            setCurrentAnalysis(res.data);
          } catch { /* not found */ }
        }
      }
    } catch (err) {
      setListError(err.message);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!idea.trim() || idea.trim().length < 20) {
      setIdeaError('Please describe your idea in at least 20 characters');
      return;
    }
    setIdeaError('');
    setSubmitting(true);
    try {
      const res = await api.post('/analyze', { idea: idea.trim() });
      setCurrentAnalysis(res.data);
      setIdea('');
      await Promise.all([refreshUser(), loadData()]);
      addToast('Analysis complete!', 'success');
    } catch (err) {
      if (err.code === 'CREDITS_EXHAUSTED') {
        addToast('Free tier limit reached — upgrade to Pro for unlimited analyses', 'error');
        navigate('/billing');
      } else {
        addToast(err.message || 'Analysis failed', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (deletedId) => {
    setCurrentAnalysis(null);
    setAnalyses((prev) => prev
      ? { ...prev, items: prev.items.filter((a) => a.id !== deletedId) }
      : prev
    );
  };

  const isPro = user?.plan === 'pro';
  const creditsLeft = usage?.creditsRemaining ?? 0;
  const outOfCredits = !isPro && creditsLeft <= 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analyze Your Idea</h1>
        <p className="text-sm text-gray-500 mt-1">Get an AI-powered breakdown in seconds</p>
      </div>

      {/* Input form */}
      <Card>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              label="Describe your startup idea"
              placeholder="e.g. A SaaS tool that helps remote teams manage async communication, with AI-generated daily standup summaries and timezone-aware scheduling..."
              rows={5}
              value={idea}
              onChange={(e) => { setIdea(e.target.value); setIdeaError(''); }}
              error={ideaError}
              hint={`${idea.length}/2000 characters`}
              maxLength={2000}
            />

            <div className="flex items-center justify-between gap-4">
              <div className="text-sm">
                {isPro ? (
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <Zap className="w-4 h-4" />
                    Unlimited analyses (Pro)
                  </span>
                ) : (
                  <span className={`flex items-center gap-1.5 ${outOfCredits ? 'text-red-600' : 'text-amber-600'}`}>
                    <Clock className="w-4 h-4" />
                    {outOfCredits ? (
                      <>No analyses left — <Link to="/billing" className="underline font-medium">upgrade to Pro</Link></>
                    ) : (
                      `${creditsLeft} of 3 free analyses remaining`
                    )}
                  </span>
                )}
              </div>
              <Button
                type="submit"
                loading={submitting}
                disabled={outOfCredits}
                className="shrink-0"
              >
                <Lightbulb className="w-4 h-4 mr-2" />
                {submitting ? 'Analyzing...' : 'Analyze idea'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* History sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader
              title="History"
              subtitle={`${analyses?.pagination?.total ?? 0} analyses`}
            />
            <div className="p-2">
              <HistoryList
                analyses={analyses}
                onSelect={setCurrentAnalysis}
                onDelete={handleDelete}
                loading={listLoading}
                error={listError}
                onRetry={loadData}
              />
            </div>
          </Card>
        </div>

        {/* Main result */}
        <div className="lg:col-span-2">
          {currentAnalysis ? (
            <AnalysisResult analysis={currentAnalysis} onDelete={handleDelete} />
          ) : (
            <Card>
              <EmptyState
                icon={BarChart2}
                title="No analysis selected"
                description="Submit an idea above or select a past analysis from your history to view the full breakdown."
              />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
