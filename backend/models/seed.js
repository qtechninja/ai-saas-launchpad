const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const SAMPLE_ANALYSES = [
  {
    idea: 'An AI-powered personal finance coach that connects to your bank accounts, analyzes spending patterns, and delivers weekly personalized money insights via WhatsApp',
    result: {
      marketFit: {
        score: 8,
        summary: 'Strong product-market fit in the growing personal finance automation space. Consumers increasingly want passive financial guidance without the cost of a human advisor.',
        targetAudience: 'Millennials and Gen Z aged 22–38 who are digitally native but struggle with budgeting consistency',
        marketSize: '$8.4B personal finance software market, growing at 5.7% CAGR',
        competition: 'Moderate — Mint, YNAB exist but lack conversational AI and WhatsApp-native delivery'
      },
      risks: [
        { level: 'high', title: 'Open Banking Compliance', description: 'Accessing bank accounts requires PSD2/Open Banking compliance in most markets. Regulatory approval timelines can be 6–18 months and vary significantly by region.' },
        { level: 'medium', title: 'User Trust & Data Privacy', description: 'Financial data is deeply sensitive. Users will hesitate to connect real bank accounts without established trust signals and clear privacy guarantees.' },
        { level: 'low', title: 'WhatsApp API Rate Limits', description: 'The WhatsApp Business API has message quotas and approval requirements. Plan for multi-channel delivery (email, SMS) as a fallback from day one.' }
      ],
      mvpFeatures: [
        { priority: 1, feature: 'Manual Transaction Import (CSV)', rationale: 'Bypass banking compliance for MVP — let users upload bank exports to prove the concept', effort: 'low' },
        { priority: 2, feature: 'AI Spending Analysis Engine', rationale: 'Core value prop — categorize spending and surface actionable insights', effort: 'high' },
        { priority: 3, feature: 'Weekly Digest via Email', rationale: 'Replace WhatsApp for MVP to avoid API complexity; migrate later', effort: 'low' },
        { priority: 4, feature: 'Budget Goal Setting', rationale: 'Increases engagement and gives users a reason to return weekly', effort: 'medium' },
        { priority: 5, feature: 'Savings Opportunity Alerts', rationale: 'High-value feature that drives word-of-mouth — "it found me $200/month in savings"', effort: 'medium' }
      ],
      overallAssessment: 'This is a well-positioned product with genuine utility. The AI + WhatsApp combination is genuinely novel and could drive viral adoption. The main risk is regulatory, but a CSV-import MVP sidesteps that entirely.',
      recommendation: 'Build the MVP with CSV import only — validate the AI insights resonate before tackling banking integrations. Target personal finance communities on Reddit and TikTok for initial user acquisition. Aim for 500 beta users in 60 days.'
    },
    tokensUsed: 1847
  },
  {
    idea: 'A B2B SaaS tool that helps remote-first companies manage team time zones, schedule cross-timezone meetings, and run async standups with AI-generated summaries',
    result: {
      marketFit: {
        score: 7,
        summary: 'Solid fit for the post-pandemic remote work era. Time zone management is a persistent pain point for distributed teams, and async tools are now mainstream.',
        targetAudience: 'Engineering managers and team leads at remote-first companies with 10–200 employees across 3+ time zones',
        marketSize: '$4.1B collaboration software market segment, with remote work tools growing 15% YoY',
        competition: 'High — World Time Buddy, Clockwise, and Notion calendars partially address this. Differentiation must come from AI summaries and deep async workflows.'
      },
      risks: [
        { level: 'high', title: 'Crowded Market', description: 'Slack, Notion, and Linear already have async check-in features. Enterprise buyers may resist adding another tool without clear ROI evidence.' },
        { level: 'medium', title: 'Calendar Integration Complexity', description: 'Deep integrations with Google Calendar and Outlook are complex to maintain as APIs evolve. Budget 2–3x more engineering time than expected.' },
        { level: 'low', title: 'AI Summary Quality', description: 'Async standup summaries must be genuinely useful, not just verbatim transcripts. Invest in prompt engineering before launch.' }
      ],
      mvpFeatures: [
        { priority: 1, feature: 'Team Time Zone Dashboard', rationale: 'Visual overview of where everyone is — immediate utility, fast to build', effort: 'low' },
        { priority: 2, feature: 'Optimal Meeting Time Finder', rationale: 'Core value — reduce the "what time works for everyone" back-and-forth', effort: 'medium' },
        { priority: 3, feature: 'Async Standup Templates', rationale: 'Structured async check-ins with a daily prompt and reminder', effort: 'low' },
        { priority: 4, feature: 'AI Summary Generation', rationale: 'Differentiator — managers get a digest without reading every update', effort: 'medium' },
        { priority: 5, feature: 'Slack Bot Integration', rationale: 'Meet users where they already work — increases adoption dramatically', effort: 'high' }
      ],
      overallAssessment: 'Viable niche product with clear buyer intent. The key challenge is differentiation in a crowded space. A tight focus on async summaries with AI could be the wedge that separates this from existing tools.',
      recommendation: 'Find 10 remote engineering managers willing to pay $29/month and build exactly what they need. Start with a Slack bot and avoid building a standalone app until you have proven demand.'
    },
    tokensUsed: 1923
  },
  {
    idea: 'A marketplace connecting early-stage startups with pre-vetted freelance developers who specialize in building MVPs quickly — fixed-price packages, 30-day delivery guarantee',
    result: {
      marketFit: {
        score: 9,
        summary: 'Excellent market fit. The pain of finding trustworthy developers for MVP builds is acute and widely shared among non-technical founders. Fixed pricing and delivery guarantees directly address the core fear.',
        targetAudience: 'Non-technical founders and product managers who need an MVP built in 30–60 days without hiring full-time engineers',
        marketSize: '$92B freelance software development market; the MVP-specific niche is underserved despite being high-intent',
        competition: 'Indirect competition from Toptal, Upwork, and dev agencies — none offer the fixed-price + guaranteed delivery combination'
      },
      risks: [
        { level: 'high', title: 'Developer Quality Control', description: 'A single bad project destroys marketplace trust. Vetting developers is expensive and time-consuming. Consider starting with a curated cohort of 10 developers you personally know.' },
        { level: 'high', title: 'Delivery Guarantee Liability', description: 'If a developer misses the 30-day deadline, who bears the cost? Define this contractually upfront or you will face disputes that drain resources.' },
        { level: 'medium', title: 'Chicken-and-Egg Problem', description: 'Marketplaces need both sides simultaneously. Focus on supply (developers) first — they are easier to recruit and can be paid a premium to join early.' }
      ],
      mvpFeatures: [
        { priority: 1, feature: 'Developer Profiles & Vetted Badges', rationale: 'Trust signals are the #1 conversion factor for marketplace buyers', effort: 'medium' },
        { priority: 2, feature: 'Fixed-Price Package Builder', rationale: 'Removes negotiation friction — the key differentiator', effort: 'medium' },
        { priority: 3, feature: 'Project Scoping Questionnaire', rationale: 'Helps buyers communicate requirements clearly and reduces scope creep', effort: 'low' },
        { priority: 4, feature: 'Milestone-Based Payments via Stripe', rationale: 'Buyer protection increases conversion; developer security increases supply', effort: 'medium' },
        { priority: 5, feature: 'Delivery Dashboard', rationale: 'Visibility into project progress reduces anxiety and support requests', effort: 'high' }
      ],
      overallAssessment: 'This could be a high-value marketplace with strong word-of-mouth potential. Non-technical founders are a well-organized, high-spending demographic active in communities like Indie Hackers, Reddit r/startups, and ProductHunt.',
      recommendation: 'Launch with a curated cohort of 10 exceptional developers and manually broker the first 20 projects. Only build the marketplace UI once you have proven the model works end-to-end. Charge 20% commission from day one.'
    },
    tokensUsed: 2104
  },
  {
    idea: 'A no-code tool for e-commerce brands to build automated WhatsApp customer support flows — abandoned cart recovery, order tracking, and FAQ bots without writing a single line of code',
    result: {
      marketFit: {
        score: 8,
        summary: 'Strong demand from e-commerce operators who see WhatsApp as their highest-converting channel. No-code positioning opens the market to non-technical Shopify store owners.',
        targetAudience: 'E-commerce founders and marketing managers running Shopify/WooCommerce stores with $50K–$5M annual revenue',
        marketSize: '$6.1B conversational commerce market; WhatsApp has 2B+ users making it the dominant channel in key markets (LATAM, SEA, MENA)',
        competition: 'Moderate — ManyChat covers Facebook Messenger well but WhatsApp support is limited. WATI and Interakt are regional players with clunky UX.'
      },
      risks: [
        { level: 'high', title: 'WhatsApp API Policy Risk', description: 'Meta regularly updates WhatsApp Business API policies. Violations can result in account bans. Stay strictly compliant and monitor policy updates weekly.' },
        { level: 'medium', title: 'E-commerce Platform Dependencies', description: 'Deep Shopify integration is essential — if Shopify changes its API, your product breaks. Build abstraction layers for multi-platform support.' },
        { level: 'low', title: 'Template Approval Friction', description: 'WhatsApp requires pre-approval for outbound message templates. Build template management and approval tracking directly into your onboarding flow.' }
      ],
      mvpFeatures: [
        { priority: 1, feature: 'Visual Flow Builder (Drag & Drop)', rationale: 'The core no-code UX — this is what justifies the "no-code" positioning', effort: 'high' },
        { priority: 2, feature: 'Shopify Order Status Integration', rationale: 'Instant win — automate the #1 support question "where is my order?"', effort: 'medium' },
        { priority: 3, feature: 'Abandoned Cart Recovery Flow', rationale: 'Proven ROI — easy to demonstrate value in the first week', effort: 'medium' },
        { priority: 4, feature: 'FAQ Knowledge Base Builder', rationale: 'Reduces support volume by 40–60% for most stores', effort: 'low' },
        { priority: 5, feature: 'Campaign Analytics Dashboard', rationale: 'Proves ROI to keep customers on subscription', effort: 'medium' }
      ],
      overallAssessment: 'This is a well-validated problem with a clear buyer persona and measurable ROI. E-commerce operators respond to demos that show immediate revenue impact (abandoned cart recovery is the strongest hook).',
      recommendation: 'Partner with 5 Shopify stores for a free beta and build the abandoned cart recovery flow first. Show them the revenue recovered in week one — that is your sales pitch for every future customer.'
    },
    tokensUsed: 1978
  },
  {
    idea: 'An AI nutrition coach that creates personalized weekly meal plans based on your grocery store receipts — scan your receipt, get a health score, and receive optimized shopping lists',
    result: {
      marketFit: {
        score: 7,
        summary: 'Creative approach to nutrition coaching that reduces manual food logging. The receipt scanning mechanism is genuinely novel and lowers the behavior change barrier significantly.',
        targetAudience: 'Health-conscious adults aged 28–45 who want to eat better but find calorie tracking apps too tedious',
        marketSize: '$4.4B digital health and wellness app market; nutrition apps alone generate $1.1B annually',
        competition: 'Indirect — MyFitnessPal and Cronometer require manual entry. Instacart/Walmart apps have purchase history but no nutrition intelligence layer.'
      },
      risks: [
        { level: 'high', title: 'Receipt OCR Accuracy', description: 'Grocery receipts vary wildly in format across retailers. OCR accuracy below 90% will frustrate users immediately. Budget significant engineering time for receipt parsing.' },
        { level: 'medium', title: 'Food Database Completeness', description: 'Mapping grocery items to nutritional data is non-trivial — store brands and regional products often missing from standard databases. Integrate USDA FoodData Central + Open Food Facts.' },
        { level: 'medium', title: 'Behavior Change Is Hard', description: 'Most nutrition apps fail not because of bad UX, but because changing eating habits is psychologically difficult. Add accountability features (weekly check-ins, streaks) from day one.' }
      ],
      mvpFeatures: [
        { priority: 1, feature: 'Receipt Photo Upload & Parsing', rationale: 'The core differentiator — make this magical and accurate', effort: 'high' },
        { priority: 2, feature: 'Grocery Basket Health Score', rationale: 'Instant gratification — users see their score immediately after uploading', effort: 'medium' },
        { priority: 3, feature: 'AI Meal Plan Generator', rationale: 'Closes the loop from "what I bought" to "what should I cook"', effort: 'high' },
        { priority: 4, feature: 'Optimized Shopping List', rationale: 'Makes the next grocery trip better — drives repeat engagement', effort: 'low' },
        { priority: 5, feature: 'Progress Tracking Dashboard', rationale: 'Weekly trends show improvement over time, driving retention', effort: 'medium' }
      ],
      overallAssessment: 'An innovative angle on a competitive market. Receipt-based nutrition intelligence is genuinely differentiated — no major player owns this position. The technical challenge of accurate OCR is the main hurdle.',
      recommendation: 'Start with a narrow focus on one major grocery chain (e.g., Whole Foods or Kroger) where receipt formats are consistent. Nail the accuracy, then expand. Partner with a dietitian to validate meal plans and add credibility.'
    },
    tokensUsed: 1856
  },
  {
    idea: 'A SaaS tool that automatically monitors competitor pricing, feature releases, and job postings — sends a weekly competitive intelligence digest to founders and product teams',
    result: {
      marketFit: {
        score: 8,
        summary: 'Strong demand from growth-stage startups and product teams who need competitive awareness but cannot justify a full-time analyst. Automated intelligence at a fraction of the cost is a compelling value proposition.',
        targetAudience: 'Product managers, founders, and GTM teams at Series A–C startups with 10–200 employees',
        marketSize: '$2.7B competitive intelligence software market growing at 12% CAGR',
        competition: 'Moderate — Crayon and Klue dominate the enterprise segment. The SMB/startup segment is underserved by affordable, self-serve tools.'
      },
      risks: [
        { level: 'high', title: 'Web Scraping Legal Risk', description: 'Scraping competitor websites may violate their ToS and potentially the CFAA in the US. Use only publicly available data and consult a lawyer before scaling. Consider caching and rate limiting to avoid detection.' },
        { level: 'medium', title: 'Data Freshness & Accuracy', description: 'Stale or inaccurate intelligence is worse than no intelligence — it leads to bad decisions. Invest heavily in data validation and freshness guarantees.' },
        { level: 'low', title: 'Alert Fatigue', description: 'Users will unsubscribe if they receive too many low-signal alerts. Use AI to filter noise and only surface meaningful changes.' }
      ],
      mvpFeatures: [
        { priority: 1, feature: 'Competitor Website Monitor', rationale: 'Core feature — detect pricing page changes, new features, homepage updates', effort: 'medium' },
        { priority: 2, feature: 'Job Posting Tracker', rationale: 'Hiring signals reveal competitor strategy — high signal, relatively easy to build via LinkedIn/Indeed APIs', effort: 'low' },
        { priority: 3, feature: 'Weekly Digest Email', rationale: 'Async delivery is better than real-time for competitive intel — reduces alert fatigue', effort: 'low' },
        { priority: 4, feature: 'AI Change Summarizer', rationale: 'Raw diffs are noise — AI-generated summaries make intel actionable', effort: 'medium' },
        { priority: 5, feature: 'Competitor Profile Dashboard', rationale: 'Single source of truth for each competitor with historical timeline', effort: 'medium' }
      ],
      overallAssessment: 'A well-scoped product with clear ROI for its target buyers. Product managers viscerally feel this pain — competitive monitoring is manual and time-consuming today.',
      recommendation: 'Launch at $49/month for up to 5 competitors. Target Product Hunt, Hacker News, and r/startups. The first 100 customers will come from founders who have manually been doing this in spreadsheets and are thrilled to automate it.'
    },
    tokensUsed: 2031
  },
  {
    idea: 'A platform connecting tech companies with pre-vetted senior developers from Eastern Europe and Latin America — transparent rates, timezone overlap guarantees, and English fluency screening',
    result: {
      marketFit: {
        score: 7,
        summary: 'Proven market with consistent demand. The remote developer hiring market is large and the positioning around timezone overlap and English fluency addresses real pain points that generic platforms ignore.',
        targetAudience: 'US and Western European CTOs and engineering leads at startups needing to scale engineering teams without San Francisco salary expectations',
        marketSize: '$455B global IT staffing market; remote developer placement is the fastest growing segment at 22% YoY',
        competition: 'High — Toptal, Arc.dev, Andela are established players. Differentiation must come from regional depth, pricing transparency, and faster time-to-hire.'
      },
      risks: [
        { level: 'high', title: 'Developer Supply Acquisition', description: 'Sourcing and vetting qualified senior developers is expensive and slow. Each developer assessment takes 4–8 hours. Budget for a full-time recruiter from day one.' },
        { level: 'medium', title: 'Client Trust for Unknown Developers', description: 'Technical hiring managers are risk-averse. Build trust through detailed skill assessments, video introductions, and free trial periods.' },
        { level: 'medium', title: 'Payment Complexity', description: 'Cross-border payments to multiple countries require compliance with local labor laws and banking regulations. Use Deel or Remote for employer-of-record services.' }
      ],
      mvpFeatures: [
        { priority: 1, feature: 'Developer Skill Assessment Platform', rationale: 'Quality signal — the entire value prop rests on "pre-vetted" being meaningful', effort: 'high' },
        { priority: 2, feature: 'Transparent Rate Cards by Region & Stack', rationale: 'Transparency is the key differentiator vs Toptal and agencies', effort: 'low' },
        { priority: 3, feature: 'Timezone Availability Calendar', rationale: 'Show exactly when developers overlap with the client team — reduces a major objection', effort: 'low' },
        { priority: 4, feature: 'Video Profile & English Sample', rationale: 'Addresses the English fluency concern before a single interview', effort: 'medium' },
        { priority: 5, feature: '2-Week Trial Guarantee', rationale: 'Risk reversal that dramatically increases conversion for hesitant buyers', effort: 'low' }
      ],
      overallAssessment: 'A serviceable business in a competitive market. Success will come from operational excellence in vetting, not from technology alone. The first 10 successful placements will drive all future growth through referrals.',
      recommendation: 'Start as a high-touch boutique agency. Manually place the first 20 developers, learn the market deeply, then build software to scale what works. Do not build software before proving demand.'
    },
    tokensUsed: 1912
  }
];

function seed(db) {
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM profiles').get();
  if (existingUsers.count > 0) return;

  console.log('Seeding database with demo data...');

  const passwordHash = bcrypt.hashSync('demo123', 10);

  const aliceId = uuidv4();
  const bobId = uuidv4();

  db.prepare(`
    INSERT INTO profiles (id, email, password_hash, name, plan, credits_used, stripe_customer_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(aliceId, 'alice@example.com', passwordHash, 'Alice Chen', 'pro', 5, 'cus_demo_alice_001');

  db.prepare(`
    INSERT INTO profiles (id, email, password_hash, name, plan, credits_used)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(bobId, 'bob@example.com', passwordHash, 'Bob Martinez', 'free', 2);

  const insertAnalysis = db.prepare(`
    INSERT INTO analyses (id, user_id, idea, result, tokens_used, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const now = new Date();
  SAMPLE_ANALYSES.forEach((analysis, idx) => {
    const userId = idx < 5 ? aliceId : bobId;
    const daysAgo = (idx + 1) * 3;
    const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000).toISOString();
    insertAnalysis.run(uuidv4(), userId, analysis.idea, JSON.stringify(analysis.result), analysis.tokensUsed, createdAt);
  });

  const periodEnd = new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(`
    INSERT INTO subscriptions (id, user_id, stripe_sub_id, status, current_period_end)
    VALUES (?, ?, ?, ?, ?)
  `).run(uuidv4(), aliceId, 'sub_demo_alice_001', 'active', periodEnd);

  console.log('Seed complete. Demo accounts: alice@example.com / bob@example.com (password: demo123)');
}

module.exports = seed;
