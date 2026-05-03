# Repurposify — Production Implementation Plan

> **Status**: Active  
> **Last Updated**: May 3, 2026  
> **Phases**: 6 total (Auth → Dashboard → Ingestion → AI Generation → Monetization → Polish)

---

## Table of Contents

1. [System Architecture Overview](#system-architecture-overview)
2. [Revenue-Critical Gaps (Now Addressed)](#revenue-critical-gaps-now-addressed)
3. [Strict Conventions](#strict-conventions)
4. [Resolved Decisions](#resolved-decisions)
5. [Phase 1: Authentication & Security Foundation](#phase-1-authentication--security-foundation)
6. [Phase 2: Dashboard & Project Management](#phase-2-dashboard--project-management)
7. [Phase 3: File Ingestion & Transcription](#phase-3-file-ingestion--transcription)
8. [Phase 4: AI Content Generation Engine](#phase-4-ai-content-generation-engine)
9. [Phase 5: Monetization & Stripe Billing](#phase-5-monetization--stripe-billing)
10. [Phase 6: Growth, Polish & Retention](#phase-6-growth-polish--retention)
11. [Config File Map](#config-file-map)
12. [Environment Variables](#environment-variables)
13. [Verification Plan](#verification-plan)
14. [Post-Phase Reminders](#post-phase-reminders)

---

## System Architecture Overview

```
Monetization                Config Layer - NOTHING HARDCODED              Processing Pipeline
─────────────               ──────────────────────────────                ──────────────────
Stripe Webhooks             ai.config.ts                                  Auth Layer
Subscription DB             platforms.config.ts                           │
Quota Enforcer              prompts/                                       ├── 1. Upload
                            Rules + Limits                                 ├── 2. Signed URL
                            Template Compositions                          ├── 3. Raw Transcript
                                                                           ├── 4. Edited Transcript
Client Layer                                                               ├── 5. Core Narrative
─────────────                                                              └── 6. Platform Content
Landing Page
Login / Signup              Provider + Model (multiple providers)
Dashboard
Project Workspace           Supabase Auth
                            Middleware - Route Guard
                            Supabase Storage
                            Transcription Provider
                            Transcript Editor - Human in Loop
                            Context Mapping Engine
                            Platform Generation Engine
                            Results Dashboard
```

### End-to-End User Workflow

```
User Signs Up → Email Verification → Onboarding Wizard → Dashboard
  → "New Project" → Upload Audio/Video (quota checked)
  → File stored in Supabase Storage (private bucket, RLS)
  → Background job: Transcription via configured provider
  → User lands on Transcript Editor (human-in-the-loop)
  → User fixes names, jargon, speaker labels → clicks "Done"
  → AI Context Mapping: extracts core narrative, themes, key quotes
  → AI Platform Generation: parallel generation for selected platforms
  → Results Dashboard: preview, edit, copy, export, share
  → Free tier: watermarked exports | Paid: clean exports
```

---

## Revenue-Critical Gaps (Now Addressed)

> ⚠️ **IMPORTANT**: The technical architecture was solid, but the following 8 revenue-critical features were missing. They are now woven into the existing phases below — no new phases added.

| # | Gap | Fix | Added To |
|---|-----|-----|----------|
| 1 | No conversion landing page | Full marketing landing page with pricing, social proof, CTA sections | Phase 2 |
| 2 | No output quality validation | Programmatic constraint enforcement (char limits, format rules) post-generation | Phase 4 |
| 3 | No background job queue | Status polling system for long transcriptions — no broken loading screens | Phase 3 |
| 4 | No brand voice learning | Users save "voice profiles" — tone, vocabulary, writing style learned over time | Phase 4 |
| 5 | No analytics tracking | PostHog/custom event tracking for funnels, churn, feature usage | Phase 2 |
| 6 | No value dashboard | "You saved X hours this month" — keeps users paying | Phase 2 |
| 7 | No legal pages | Terms of Service, Privacy Policy — required for Stripe and enterprise sales | Phase 6 |
| 8 | No API rate limiting | Middleware-level rate limiting to prevent abuse | Phase 1 |

---

## Strict Conventions

> ⚠️ **CAUTION**: Every model/agent that touches this codebase MUST follow these rules. Violating any of these will break the architecture.

### 1. ZERO Hardcoding Policy

```typescript
// ❌ NEVER DO THIS
const model = "claude-3-5-sonnet-20241022";
const maxTokens = 4096;
const apiUrl = "https://api.anthropic.com/v1/messages";

// ✅ ALWAYS DO THIS — pull from config
import { aiConfig } from "@/lib/config/ai.config";
const { provider, model, maxTokens } = aiConfig.generation;
```

**What must be configurable** (via `ai.config.ts` + `.env.local`):
- AI provider name (`anthropic`, `openai`, `groq`)
- Model identifiers
- Max tokens, temperature, top_p
- API endpoints and keys
- Rate limits and retry counts
- File size limits
- Quota amounts per plan

### 2. Dynamic Prompt Composition (NOT Static Strings)

```typescript
// ❌ NEVER DO THIS — static prompt strings
const prompt = "You are a Twitter expert. Generate a thread from this transcript...";

// ✅ ALWAYS DO THIS — composable prompt builder
import { PromptBuilder } from "@/lib/prompts/builder";
const prompt = new PromptBuilder()
  .withRole("content_strategist")
  .withPlatform("twitter")            // loads platform rules from config
  .withContext(coreNarrative)         // injected dynamically
  .withTone(userPreferences.tone)     // user-configurable
  .withConstraints({ maxChars: 280, threadLength: 10 })  // from platform config
  .build();
```

### 3. Provider Abstraction Pattern

```typescript
// All AI calls go through a provider-agnostic interface
// Switching from Anthropic to OpenAI = change ONE env var, zero code changes
interface AIProvider {
  complete(params: CompletionParams): Promise<CompletionResult>;
  stream(params: CompletionParams): AsyncIterable<StreamChunk>;
}

// Factory selects provider based on config
const provider = AIProviderFactory.create(aiConfig.generation.provider);
```

### 4. File & Code Conventions

| Rule | Standard |
|------|----------|
| Config files | `src/lib/config/*.config.ts` — all tunables live here |
| Services | `src/lib/services/*.ts` — business logic, provider-agnostic |
| Server Actions | `src/lib/actions/*.ts` — form mutations only |
| API Routes | `src/app/api/*/route.ts` — webhooks and streaming endpoints |
| Components | `src/components/**/*.tsx` — reusable UI pieces |
| Types | `src/lib/types/*.ts` — shared TypeScript interfaces |
| Prompts | `src/lib/prompts/*.ts` — composable prompt templates |
| No `any` types | Use proper TypeScript types everywhere |
| No hardcoded strings | All config values from `*.config.ts` or `.env.local` |
| Error handling | Every async call wrapped in try/catch with user-friendly messages |

---

## Resolved Decisions

| Question | Decision |
|----------|----------|
| Google OAuth | Deferred — implement after all 6 phases (reminder in Phase 6) |
| AI Provider Keys | No keys yet — build with mock/placeholder mode, swap real keys later |
| Stripe Account | No account yet — full integration in test mode, connect later |
| File Size Limits | 500MB free, 2GB paid ✅ |
| Target Platforms | 10 platforms: Twitter/X, LinkedIn, Instagram, TikTok, YouTube Shorts, Blog, Newsletter, Facebook, Reddit, Threads |

---

## Phase 1: Authentication & Security Foundation

**Delivers**: Complete auth system — signup, login, signout, password reset, email verification, route protection, user profiles with RLS, and API rate limiting.

### Data Flow

```
Signup → Supabase Auth → Email Sent → User Clicks Link
  → /auth/confirm (verifies OTP) → /dashboard
  → Trigger: auto-creates `profiles` + `user_quotas` rows

Login → Supabase Auth → Session Cookie Set → Middleware validates
  → /dashboard (protected)

Signout → /auth/signout → Supabase signOut() → Cookies cleared → /login

Password Reset → /login/forgot-password → Email Sent → User Clicks Link
  → /auth/reset-password → Updates password → /dashboard
```

### Database SQL

```sql
-- profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','enterprise')),
  onboarding_completed BOOLEAN DEFAULT false,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- user_quotas table
CREATE TABLE public.user_quotas (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  minutes_total INT NOT NULL DEFAULT 30,
  minutes_used INT NOT NULL DEFAULT 0,
  projects_total INT NOT NULL DEFAULT 3,
  projects_used INT NOT NULL DEFAULT 0,
  reset_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days')
);

ALTER TABLE public.user_quotas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own quota" ON public.user_quotas FOR SELECT USING (auth.uid() = user_id);

-- Auto-create profile + quota on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name',''));
  INSERT INTO public.user_quotas (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Files to Create/Modify

| Action | File | Description |
|--------|------|-------------|
| NEW | `src/lib/types/database.ts` | TypeScript interfaces for all Supabase tables (Profile, UserQuota, Project, Subscription) |
| NEW | `src/app/auth/signout/route.ts` | POST route handler → `supabase.auth.signOut()` → redirect `/login` |
| NEW | `src/app/login/forgot-password/page.tsx` | Form with email input → calls `resetPassword` server action → success message |
| NEW | `src/app/auth/reset-password/page.tsx` | New password form → calls `supabase.auth.updateUser({ password })` |
| MODIFY | `src/app/login/page.tsx` | Convert to client component. Add: loading states, password toggle, validation, forgot-password link, success/error messages with proper styling |
| MODIFY | `src/app/login/actions.ts` | Add `resetPassword` action. Fix: `encodeURIComponent()` on all redirect messages. Add server-side email/password validation |
| MODIFY | `src/utils/supabase/middleware.ts` | Add: authenticated users on `/` redirect to `/dashboard` |
| NEW | `src/lib/middleware/rate-limiter.ts` | In-memory rate limiter (upgradeable to Redis later): per-IP limiting for auth routes (5 attempts/min) to prevent brute force; per-user limiting for API routes (configurable via `app.config.ts`); returns `429 Too Many Requests` with `Retry-After` header |

### Verification

- `npm run build` → zero errors
- Full auth flow test in browser
- Rate limit: 6th login attempt within 1 min returns `429`

---

## Phase 2: Dashboard & Project Management

**Delivers**: Dashboard shell with sidebar, project CRUD, user settings, responsive layout, conversion-optimized landing page, analytics tracking, and value dashboard.

### Data Flow

```
Dashboard loads → Server Component fetches user profile + projects via Supabase
  → Renders project grid with status badges
  → "New Project" → creates DB row (status: 'draft') → navigates to /dashboard/projects/[id]
  → Project page renders UI based on status field
```

### Database SQL

```sql
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled Project',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','uploading','transcribing','editing','generating','completed','failed')),
  source_file_name TEXT,
  source_file_url TEXT,
  source_file_size BIGINT,
  source_duration_seconds INT,
  transcript JSONB,
  generated_content JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users CRUD own projects" ON public.projects FOR ALL USING (auth.uid() = user_id);
CREATE INDEX idx_projects_user ON public.projects(user_id);
```

### Files to Create/Modify

| Action | File | Description |
|--------|------|-------------|
| NEW | `src/app/dashboard/layout.tsx` | Shell with sidebar + top bar |
| NEW | `src/components/dashboard/sidebar.tsx` | Nav links, user info, collapse |
| NEW | `src/components/dashboard/project-card.tsx` | Card with status badge |
| NEW | `src/components/dashboard/stats-bar.tsx` | Usage metrics + value display ("You saved X hours this month") |
| NEW | `src/components/dashboard/empty-state.tsx` | CTA when no projects |
| NEW | `src/lib/actions/projects.ts` | CRUD server actions |
| NEW | `src/app/dashboard/projects/[id]/page.tsx` | Project workspace (status-driven UI) |
| NEW | `src/app/dashboard/settings/page.tsx` | Profile + plan display |
| MODIFY | `src/app/dashboard/page.tsx` | Full rewrite with project grid |
| NEW | `src/app/(marketing)/page.tsx` | Conversion-optimized landing page: hero section with animated demo video/GIF, "How It Works" 3-step visual flow, platform logos strip (Twitter, LinkedIn, TikTok, etc.), feature comparison vs competitors (Castmagic, Opus Clip), pricing table with CTA buttons, social proof section (testimonials, logos, stats), FAQ accordion, footer with legal links |
| NEW | `src/app/(marketing)/layout.tsx` | Marketing pages layout (no sidebar, public nav) |
| NEW | `src/lib/analytics/tracker.ts` | Event tracking utility: `track(event, properties)` fires to PostHog or custom endpoint; key events: `signup`, `project_created`, `upload_completed`, `generation_completed`, `export_clicked`, `upgrade_clicked`; config-driven: provider URL from `app.config.ts`, disabled in dev by default |

### Verification

- Create/delete projects, responsive sidebar, settings persistence
- Landing page renders with all sections, pricing CTA links to Stripe
- Analytics events fire on key actions (check PostHog dashboard or network tab)

---

## Phase 3: File Ingestion & Transcription

**Delivers**: Upload to Supabase Storage, transcription via configurable provider, status polling for background jobs, interactive transcript editor.

### Data Flow

```
Upload button → checkQuota() → chunked upload to Supabase Storage
  → project.status = 'uploading' → on complete: 'transcribing'
  → API route: generate signed URL → send to transcription provider (from config)
  → CLIENT POLLS: GET /api/projects/[id]/status every 3s (no broken loading screens)
  → Parse response → save to projects.transcript (JSONB)
  → project.status = 'editing' → Transcript Editor renders
  → User edits text, fixes speakers → auto-saves with debounce
  → "Done Editing" → project.status = 'generating' (triggers Phase 4)
```

### Background Job Architecture

```
// No WebSockets needed — simple polling pattern
Client → POST /api/transcribe (fire-and-forget, returns { jobId })
  → API route processes asynchronously
  → Client polls GET /api/projects/[id]/status every 3 seconds
  → Returns { status, progress, estimatedTimeRemaining }
  → On status = 'editing'  → stop polling, render transcript editor
  → On status = 'failed'   → stop polling, show error with retry button
```

### Key Architecture: Provider Abstraction

```typescript
// src/lib/config/ai.config.ts — SINGLE SOURCE OF TRUTH
export const aiConfig = {
  transcription: {
    provider: env("AI_TRANSCRIPTION_PROVIDER", "groq"),       // or "openai", "deepgram"
    model: env("AI_TRANSCRIPTION_MODEL", "whisper-large-v3"),
    maxFileSizeMB: env("MAX_UPLOAD_SIZE_MB", 500),
  },
  generation: {
    provider: env("AI_GENERATION_PROVIDER", "anthropic"),      // or "openai"
    model: env("AI_GENERATION_MODEL", "claude-sonnet-4-20250514"),
    maxTokens: env("AI_MAX_TOKENS", 4096),
    temperature: env("AI_TEMPERATURE", 0.7),
  },
  // Every value comes from .env.local with sensible defaults
};
```

```typescript
// src/lib/services/providers/transcription-provider.ts
interface TranscriptionProvider {
  transcribe(audioUrl: string, options: TranscriptionOptions): Promise<TranscriptResult>;
}

// src/lib/services/providers/groq-provider.ts — implements interface
// src/lib/services/providers/openai-provider.ts — implements interface
// Factory pattern: switch provider by changing ONE env var
```

### Files to Create/Modify

| Action | File | Description |
|--------|------|-------------|
| NEW | `src/lib/config/ai.config.ts` | All AI config, zero hardcoding |
| NEW | `src/lib/config/app.config.ts` | File limits, quotas, plan definitions |
| NEW | `src/lib/services/providers/transcription-provider.ts` | Interface |
| NEW | `src/lib/services/providers/groq-transcription.ts` | Groq implementation |
| NEW | `src/lib/services/transcription.service.ts` | Orchestrator with retry logic |
| NEW | `src/app/api/transcribe/route.ts` | Triggers transcription pipeline (fire-and-forget, returns `{ jobId }`) |
| NEW | `src/app/api/projects/[id]/status/route.ts` | Status polling endpoint — returns `{ status, progress, estimatedTimeRemaining }` |
| NEW | `src/components/transcript-editor.tsx` | Editable transcript with timestamps |
| NEW | `src/components/audio-player.tsx` | Synced playback with speed control |
| MODIFY | `src/components/upload-zone.tsx` | Backend integration, progress, quota check |
| NEW | `src/lib/actions/upload.ts` | Upload + quota server actions |

### Verification

- Upload → transcription → editor renders → edits persist → build passes
- Status polling: client polls every 3s, stops on `editing` or `failed`
- Failed transcription shows error with retry button

---

## Phase 4: AI Content Generation Engine

**Delivers**: Dynamic prompt composition system, multi-platform parallel generation with streaming, output quality validation, brand voice learning, results dashboard with platform previews.

### Data Flow

```
User clicks "Generate" → selects platforms → POST /api/generate
  → Step 1: Context Mapping — AI reads full transcript, extracts:
    { coreNarrative, keyQuotes[], topicClusters[], toneAnalysis }
  → Step 2: Load Brand Voice — fetch user's voice profile from profiles.preferences
    { tone, vocabulary, writingStyle, examplePhrases, avoidWords }
  → Step 3: Parallel Generation — for each selected platform:
    PromptBuilder composes dynamic prompt from:
      - Platform rules (from platforms.config.ts)
      - Core narrative (from Step 1)
      - Brand voice profile (from Step 2)
      - Constraint rules (char limits, format rules)
    → AI provider generates → streams back to client
  → Step 4: Output Validation — programmatic enforcement:
    - Verify char limits per platform (truncate/split if exceeded)
    - Verify format structure (thread count, heading hierarchy)
    - Flag any outputs that fail validation for user review
  → Save validated results to projects.generated_content JSONB
  → project.status = 'completed'
```

### Key Architecture: Dynamic Prompt Composition

```typescript
// src/lib/config/platforms.config.ts — Platform rules as DATA, not code
export const platformsConfig = {
  twitter: {
    id: "twitter",
    label: "Twitter / X",
    icon: "twitter",
    maxChars: 280,
    threadLength: { min: 3, max: 15, default: 10 },
    formatRules: [
      "Each tweet must be self-contained and valuable standalone",
      "First tweet is the hook — must stop the scroll",
      "Last tweet is CTA",
      "Use line breaks for readability",
      "No hashtags in thread body, only last tweet",
    ],
    toneOptions: ["professional", "casual", "provocative", "educational"],
  },
  linkedin: { /* same structure */ },
  instagram: { /* ... */ },
  tiktok: { /* ... */ },
  youtube_shorts: { /* ... */ },
  blog: { /* ... */ },
  newsletter: { /* ... */ },
  facebook: { /* ... */ },
  reddit: { /* ... */ },
  threads: { /* ... */ },
};
```

```typescript
// src/lib/prompts/builder.ts — Composable prompt engine
class PromptBuilder {
  private sections: PromptSection[] = [];

  withRole(role: string)                    // Loads role definition from roles.config
  withPlatform(id: string)                  // Loads platform rules from platforms.config
  withContext(narrative: CoreNarrative)     // Injects extracted context
  withTone(tone: string)                    // Adjusts voice/style
  withConstraints(rules: object)            // Character limits, format rules
  withExamples(examples: string[])          // Few-shot examples from config
  build(): string                           // Composes final prompt from all sections
}

// The system is INTELLIGENT because:
// 1. Platform rules are DATA — add a new platform = add config, zero code
// 2. Prompts are COMPOSED, not written — each section is a building block
// 3. Tone adapts to user preferences stored in their profile
// 4. Constraints are enforced programmatically, not just asked in the prompt
```

### Files to Create/Modify

| Action | File | Description |
|--------|------|-------------|
| NEW | `src/lib/config/platforms.config.ts` | All 10 platform definitions as data |
| NEW | `src/lib/prompts/builder.ts` | PromptBuilder class |
| NEW | `src/lib/prompts/sections/` | Composable prompt section templates |
| NEW | `src/lib/services/providers/ai-provider.ts` | Generation provider interface |
| NEW | `src/lib/services/providers/anthropic-generation.ts` | Anthropic implementation |
| NEW | `src/lib/services/generation.service.ts` | Orchestrator (context map → brand voice load → parallel gen) |
| NEW | `src/lib/services/validation.service.ts` | Post-generation output validator: `validateOutput(content, platformConfig)` checks char limits and format rules; auto-fixes oversized tweets, trims LinkedIn posts, restructures blog headings; returns `{ valid: boolean, fixes: string[], content: string }` |
| NEW | `src/app/api/generate/route.ts` | Streaming generation endpoint |
| NEW | `src/components/generation-panel.tsx` | Platform selection + trigger UI |
| NEW | `src/components/results-dashboard.tsx` | Split-screen results viewer |
| NEW | `src/components/platform-preview.tsx` | Visual previews per platform |
| MODIFY | `src/app/dashboard/projects/[id]/page.tsx` | Wire up generation + results |
| NEW | `src/app/dashboard/settings/voice/page.tsx` | Brand Voice Settings: tone selector (professional, casual, witty, educational, provocative), custom vocabulary (brand-specific terms, product names), writing style examples (paste 2-3 examples of your writing), "Avoid" list (words/phrases to never use); saved to `profiles.preferences.brandVoice` JSONB |

### Verification

- Generate for 3+ platforms → streaming output → results render → copy/export works
- Output validation: generated tweet thread has no tweet over 280 chars
- Brand voice: set tone to "casual" → regenerate → output tone visibly changes
- Validation failures shown to user with auto-fix suggestions

---

## Phase 5: Monetization & Stripe Billing

**Delivers**: Stripe checkout, webhooks, subscription management, quota enforcement, billing UI.

### Data Flow

```
User clicks "Upgrade" → POST /api/stripe/checkout → Stripe Checkout page
  → Payment succeeds → Stripe fires webhook → POST /api/stripe/webhook
  → Webhook handler: creates subscription row, updates profile.plan, resets quotas
  → User redirected back to /dashboard/billing → sees Pro plan active

Quota enforcement (every upload):
  checkQuota(userId) → query user_quotas → compare used vs total
    → if exceeded: return { allowed: false, upgradeRequired: true }
    → UI shows upgrade prompt instead of upload
```

### Database SQL

```sql
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','canceled','past_due','trialing')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own sub" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
```

### Files to Create/Modify

| Action | File | Description |
|--------|------|-------------|
| NEW | `src/lib/config/plans.config.ts` | Plan tiers, pricing, quota definitions as data |
| NEW | `src/lib/stripe.ts` | Stripe SDK init + helpers (checkout, portal, subscription) |
| NEW | `src/app/api/stripe/checkout/route.ts` | Creates checkout session |
| NEW | `src/app/api/stripe/webhook/route.ts` | Handles Stripe events |
| NEW | `src/app/api/stripe/portal/route.ts` | Customer portal session |
| NEW | `src/app/dashboard/billing/page.tsx` | Billing page with plan comparison |
| NEW | `src/components/pricing-table.tsx` | Reusable pricing component |
| MODIFY | `src/lib/actions/upload.ts` | Quota enforcement gate |
| MODIFY | `src/components/upload-zone.tsx` | Quota bar + upgrade prompt |

### Verification

- Stripe test mode checkout → webhook fires → plan updates → quota increases

---

## Phase 6: Growth, Polish & Retention

**Delivers**: Demo mode, watermarking, onboarding wizard, shareable links, email drip campaigns, legal pages, and final polish.

### Files to Create/Modify

| Action | File | Description |
|--------|------|-------------|
| NEW | `src/app/dashboard/demo/page.tsx` | Pre-loaded interactive demo project |
| NEW | `src/lib/services/watermark.ts` | Free-tier watermark engine (config-driven) |
| NEW | `src/components/onboarding-wizard.tsx` | 3-step first-login flow |
| NEW | `src/app/api/webhooks/user-events/route.ts` | Email triggers via Resend |
| NEW | `src/app/shared/[id]/page.tsx` | Public shareable content page |
| MODIFY | `src/components/results-dashboard.tsx` | Share + watermark + download ZIP |
| NEW | `src/app/(marketing)/terms/page.tsx` | Terms of Service (required for Stripe) |
| NEW | `src/app/(marketing)/privacy/page.tsx` | Privacy Policy (required for GDPR/enterprise) |
| NEW | `src/app/(marketing)/pricing/page.tsx` | Standalone pricing page (SEO target) |

---

## Config File Map

```
src/lib/config/
├── ai.config.ts          # AI providers, models, tokens, temperatures
├── app.config.ts         # File limits, supported formats, feature flags
├── plans.config.ts       # Plan tiers, pricing, quota definitions
└── platforms.config.ts   # All 10 platform rules, char limits, format specs
```

---

## Environment Variables

```bash
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AI Providers
AI_TRANSCRIPTION_PROVIDER=groq        # "groq" | "openai" | "deepgram"
AI_TRANSCRIPTION_MODEL=whisper-large-v3
AI_GENERATION_PROVIDER=anthropic       # "anthropic" | "openai"
AI_GENERATION_MODEL=claude-sonnet-4-20250514
AI_MAX_TOKENS=4096
AI_TEMPERATURE=0.7

# API Keys
GROQ_API_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

# Email
RESEND_API_KEY=

# Limits
MAX_UPLOAD_SIZE_MB=500
```

---

## Verification Plan

### After Each Phase

1. `npm run build` → zero TypeScript errors
2. Browser test of the phase's complete feature flow
3. RLS verification: user A cannot access user B's data

### End-to-End (After Phase 6)

1. Full journey: signup → upload → transcribe → edit → generate → export → share
2. Stripe test payment → quota update → generation works
3. Mobile responsive at 375px / 768px / 1440px

---

## Post-Phase Reminders

- [ ] **Phase 6+**: Add Google OAuth (deferred from Phase 1)
- [ ] **Phase 6+**: Swap in real API keys (Groq, Anthropic)
- [ ] **Phase 6+**: Connect real Stripe account and go live
