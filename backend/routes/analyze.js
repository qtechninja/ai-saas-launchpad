const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Anthropic = require('@anthropic-ai/sdk');
const authMiddleware = require('../middleware/auth');
const profileModel = require('../models/profile');
const analysisModel = require('../models/analysis');

const router = express.Router();
const FREE_TIER_LIMIT = 3;

function getMockAnalysis(idea) {
  const ideaLower = idea.toLowerCase();
  const isB2B = ideaLower.includes('b2b') || ideaLower.includes('saas') || ideaLower.includes('business') || ideaLower.includes('enterprise');
  const isConsumer = ideaLower.includes('app') || ideaLower.includes('consumer') || ideaLower.includes('user');
  const score = isB2B ? 8 : isConsumer ? 7 : 6;

  return {
    marketFit: {
      score,
      summary: `[Demo Mode — add ANTHROPIC_API_KEY for real AI analysis] This idea shows ${score >= 8 ? 'strong' : 'moderate'} potential with a clear value proposition. The target market is identifiable and the problem appears to be genuine.`,
      targetAudience: isB2B
        ? 'Business decision-makers and team leads at SMBs and growth-stage startups'
        : 'Tech-savvy professionals aged 25–40 looking for better workflows',
      marketSize: '$2–8B addressable market depending on segment focus and geographic expansion',
      competition: 'Moderate competition with incumbents. Differentiation through superior UX, pricing, or a specific niche focus is key.'
    },
    risks: [
      {
        level: 'high',
        title: 'Customer Acquisition Cost',
        description: 'Acquiring the first 100 customers is always the hardest. Without a clear acquisition channel, CAC can quickly exceed LTV. Map out your go-to-market strategy before writing code.'
      },
      {
        level: 'medium',
        title: 'Product Complexity Creep',
        description: 'MVPs often expand scope beyond what is needed to validate the core hypothesis. Rigorously prioritize features and resist building anything not essential to the first paying customer.'
      },
      {
        level: 'low',
        title: 'Technical Feasibility',
        description: 'The core technology stack for this type of product is mature and well-documented. A competent small team can ship an MVP in 4–8 weeks with modern tools.'
      }
    ],
    mvpFeatures: [
      { priority: 1, feature: 'Core Value Delivery', rationale: 'Build only the single feature that delivers the primary promised value. Everything else is distraction.', effort: 'high' },
      { priority: 2, feature: 'Simple Onboarding Flow', rationale: 'Minimize friction from signup to first value moment. Every extra step loses 20% of users.', effort: 'low' },
      { priority: 3, feature: 'Basic Analytics & Feedback Loop', rationale: 'Understand what users actually do vs. what you think they do. Essential for iteration.', effort: 'low' },
      { priority: 4, feature: 'Billing Integration', rationale: 'Charge from day one — even $1 validates willingness to pay and filters serious users.', effort: 'medium' },
      { priority: 5, feature: 'Email Notifications', rationale: 'Re-engage inactive users and drive retention. Often the highest-ROI feature to ship.', effort: 'low' }
    ],
    overallAssessment: 'This is a viable startup concept addressing a real market need. The combination of clear problem definition and identifiable target audience provides a solid foundation for building a sustainable business.',
    recommendation: 'Validate demand before building. Talk to 10 potential customers this week. If 3 of them would pay $50/month today, start building. If not, iterate on the problem framing until you find the right angle.'
  };
}

async function callClaude(idea) {
  const client = new Anthropic();

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    system: `You are a startup advisor with deep expertise in product-market fit, go-to-market strategy, and early-stage company building. Analyze startup ideas with honest, actionable insights.

Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{
  "marketFit": {
    "score": <integer 1-10>,
    "summary": "<2-3 sentence PMF assessment>",
    "targetAudience": "<specific demographic and psychographic description>",
    "marketSize": "<TAM estimate with brief reasoning>",
    "competition": "<competitive landscape summary>"
  },
  "risks": [
    {"level": "high|medium|low", "title": "<concise risk title>", "description": "<2-3 sentences on the risk and how to mitigate>"}
  ],
  "mvpFeatures": [
    {"priority": <integer>, "feature": "<feature name>", "rationale": "<why this feature is critical for MVP>", "effort": "low|medium|high"}
  ],
  "overallAssessment": "<3-4 sentence honest overall assessment>",
  "recommendation": "<specific, actionable next step recommendation>"
}

Include exactly 3 risks (one of each level) and 5 MVP features ordered by priority.`,
    messages: [{ role: 'user', content: `Analyze this startup idea: ${idea}` }]
  });

  const text = message.content[0].text.trim();
  const jsonStr = text.replace(/^```json?\n?/, '').replace(/\n?```$/, '');
  return { result: JSON.parse(jsonStr), tokensUsed: message.usage.input_tokens + message.usage.output_tokens };
}

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { idea } = req.body;

    if (!idea || idea.trim().length < 20) {
      return res.status(400).json({ error: 'Please provide a more detailed idea (at least 20 characters)' });
    }
    if (idea.length > 2000) {
      return res.status(400).json({ error: 'Idea must be under 2000 characters' });
    }

    const db = req.app.locals.db;
    const profile = profileModel.getById(db, req.user.id);

    if (profile.plan === 'free' && profile.creditsUsed >= FREE_TIER_LIMIT) {
      return res.status(403).json({
        error: `You've used all ${FREE_TIER_LIMIT} free analyses. Upgrade to Pro for unlimited analyses.`,
        code: 'CREDITS_EXHAUSTED'
      });
    }

    let result, tokensUsed;
    if (process.env.ANTHROPIC_API_KEY) {
      const response = await callClaude(idea.trim());
      result = response.result;
      tokensUsed = response.tokensUsed;
    } else {
      result = getMockAnalysis(idea.trim());
      tokensUsed = 0;
    }

    profileModel.incrementCredits(db, req.user.id);
    const analysis = analysisModel.create(db, {
      id: uuidv4(),
      userId: req.user.id,
      idea: idea.trim(),
      result,
      tokensUsed
    });

    res.status(201).json({ data: analysis });
  } catch (err) {
    console.error('Analyze error:', err);
    if (err.message && err.message.includes('JSON')) {
      return res.status(500).json({ error: 'AI returned an unexpected response. Please try again.' });
    }
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

module.exports = router;
