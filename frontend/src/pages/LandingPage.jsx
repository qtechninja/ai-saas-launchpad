import { Link } from 'react-router-dom';
import { Zap, Brain, Shield, TrendingUp, Check, ArrowRight, Star } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    description: 'Claude AI dissects your startup idea into market fit scores, key risks, and a prioritized MVP feature list — in seconds.',
  },
  {
    icon: TrendingUp,
    title: 'Actionable Insights',
    description: 'No fluff. Get specific target audience breakdowns, market size estimates, and step-by-step recommendations.',
  },
  {
    icon: Shield,
    title: 'Analysis History',
    description: 'Every analysis is saved to your dashboard. Compare ideas side by side and track how your thinking evolves.',
  },
];

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for trying out the platform',
    features: ['3 AI analyses', 'Full analysis breakdown', 'Analysis history', 'Market fit scoring'],
    cta: 'Get started free',
    href: '/register',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: 'per month',
    description: 'For serious founders building fast',
    features: ['Unlimited analyses', 'Everything in Free', 'Priority AI processing', 'Export to PDF', 'Email support'],
    cta: 'Start Pro',
    href: '/register',
    highlighted: true,
  },
];

const testimonials = [
  {
    quote: 'LaunchAI saved me from building the wrong product. The market fit analysis identified a critical gap in my assumptions before I spent 3 months coding.',
    author: 'Sarah K.',
    role: 'SaaS Founder',
  },
  {
    quote: "I run every new idea through this before pitching investors. The risk breakdown alone is worth the subscription — it's like having a startup advisor on call.",
    author: 'Marcus T.',
    role: 'Serial Entrepreneur',
  },
  {
    quote: 'The MVP feature prioritization is spot on. It helped me cut scope by 60% and ship 8 weeks earlier than planned.',
    author: 'Priya M.',
    role: 'Product Manager',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-sm z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary-600 font-bold text-lg">
            <Zap className="w-5 h-5" />
            <span>LaunchAI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">Get started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-24 px-4 text-center bg-gradient-to-b from-primary-50 to-white">
        <div className="max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-xs font-medium mb-6">
            <Star className="w-3.5 h-3.5" />
            Powered by Claude AI
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-6">
            Validate your startup idea
            <span className="text-primary-600"> before you build</span>
          </h1>
          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
            Get a deep AI analysis of your startup idea in seconds — market fit scores, risk assessment, and a prioritized MVP feature list.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-3">
              Analyze your idea free
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3">
              Sign in
            </Link>
          </div>
          <p className="text-xs text-gray-400 mt-4">No credit card required · 3 free analyses</p>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to validate fast</h2>
            <p className="text-gray-600 max-w-xl mx-auto">Stop guessing. Get structured, actionable feedback on any startup idea in under 30 seconds.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card card-body text-center group hover:shadow-md transition-shadow duration-200">
                <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-100 transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-14">Trusted by founders</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map(({ quote, author, role }) => (
              <div key={author} className="card card-body">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-700 mb-4 leading-relaxed">"{quote}"</p>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{author}</p>
                  <p className="text-xs text-gray-500">{role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
            <p className="text-gray-600">Start free, upgrade when you need more.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`card ${plan.highlighted ? 'border-primary-400 ring-2 ring-primary-300' : ''}`}
              >
                {plan.highlighted && (
                  <div className="bg-primary-600 text-white text-xs font-semibold text-center py-1.5 rounded-t-xl">
                    Most popular
                  </div>
                )}
                <div className="card-body">
                  <p className="text-sm font-medium text-gray-500 mb-1">{plan.name}</p>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-sm text-gray-500">/{plan.period}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-6">{plan.description}</p>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={plan.href}
                    className={`block text-center ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-primary-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to validate your next big idea?</h2>
          <p className="text-primary-100 mb-8">Join thousands of founders who launch with confidence.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-3 bg-white text-primary-700 font-semibold rounded-lg hover:bg-primary-50 transition-colors"
          >
            Get started free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-primary-600 font-bold">
            <Zap className="w-4 h-4" />
            <span>LaunchAI</span>
          </div>
          <p className="text-xs text-gray-400">© {new Date().getFullYear()} LaunchAI. Built with Claude AI.</p>
        </div>
      </footer>
    </div>
  );
}
