# MVP Plan: AI SaaS Launchpad

## Description
A production-ready SaaS starter with Supabase auth, Claude-powered idea analysis, Stripe subscriptions, and a polished Next.js dashboard — demonstrating the exact stack the client needs shipped.

## Tech Stack
- **frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **backend**: Next.js API Routes + Supabase Edge Functions
- **database**: Supabase (PostgreSQL)
- **testing**: Playwright

## Features
1. Supabase Auth — email + Google OAuth with protected routes and persistent sessions
2. AI Idea Analyzer — Claude API breaks down a startup idea into market fit, risks, and prioritized MVP features
3. Stripe Paywall — free tier (3 analyses) gated behind a Pro subscription unlocked via Stripe Checkout
4. Usage Dashboard — credit counter, paginated analysis history, and live subscription status
5. Vercel-ready deploy — production env config, Supabase DB migrations, and webhook setup included

## Pages
- Landing
- Dashboard
- Analyze
- Billing
- Settings

## API Endpoints
- POST /api/analyze — run Claude AI analysis, decrement user credits
- GET /api/analyses — paginated history of past analyses for the authed user
- GET /api/usage — return current plan, credits used, and subscription status
- POST /api/stripe/checkout — create Stripe Checkout session for Pro upgrade
- POST /api/stripe/webhook — handle subscription.created / deleted events from Stripe

## Data Models
### Profile
Fields: id, email, plan, creditsUsed, stripeCustomerId, createdAt

### Analysis
Fields: id, userId, idea, result, tokensUsed, createdAt

### Subscription
Fields: id, userId, stripeSubId, status, currentPeriodEnd, updatedAt
