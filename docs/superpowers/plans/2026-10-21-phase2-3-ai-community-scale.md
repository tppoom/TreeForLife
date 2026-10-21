# Phase 2 (AI Suite) & Phase 3 (Business & Community) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement full Phase 2 (Smart AI Suite with OpenRouter integration, cost quotas, plant doctor, assistant, planner, and budget recommender) and Phase 3 (Landscape quote requests, shop insights, community board, and Green Club member loyalty) into TreeForLife without deploying to production yet.

**Architecture:** Dedicated App Router pages and backend API endpoints with OpenRouter gateway (`OPENROUTER_API_KEY`) and deterministic offline mock fallback for zero-cost test reliability. Dual DDL database schema synchronization (`db/schema.ts` and `lib/db/schema-ddl.ts`).

**Tech Stack:** Next.js 15 App Router, TypeScript, Drizzle ORM, PGlite & PostgreSQL, OpenRouter REST API, Lucide React, Tailwind CSS, Vitest.

**Spec:** [`docs/superpowers/specs/2026-10-21-phase2-3-ai-community-scale-design.md`](../specs/2026-10-21-phase2-3-ai-community-scale-design.md)

## Global Constraints

- Preserve all existing 303 automated tests; zero regressions across test suites.
- Dual DDL Synchronization: any schema update in `db/schema.ts` must be mirrored additively in `lib/db/schema-ddl.ts`.
- When `OPENROUTER_API_KEY` is not provided, fall back seamlessly to deterministic mock responses so `npm test` runs 100% offline.
- Strict bilingual compliance: Thai mode contains natural Thai without English in parentheses; English mode contains clean English.
- Default to Light theme; preserve minimum 44px touch targets.
- Do NOT deploy to Vercel until explicitly requested by user.

---

### Task 1: Database Schema Expansion (Additive DDL)

**Files:**
- Modify: `db/schema.ts`
- Modify: `lib/db/schema-ddl.ts`
- Modify: `lib/db/index.ts`
- Test: `test/phase2-3-schema.test.ts`

**Interfaces:**
- Produces: `aiUsageLogs`, `aiSettings`, `quotes`, `communityPosts`, `memberPoints` tables and relations.

- [ ] **Step 1: Write the failing test**
Create `test/phase2-3-schema.test.ts` checking for existence of the new tables and inserting sample rows.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/phase2-3-schema.test.ts`
Expected: FAIL (tables not yet defined)

- [ ] **Step 3: Write minimal schema implementation**
Add table definitions in `db/schema.ts` and corresponding `CREATE TABLE IF NOT EXISTS` in `lib/db/schema-ddl.ts` and `lib/db/index.ts`.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/phase2-3-schema.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add db/schema.ts lib/db/schema-ddl.ts lib/db/index.ts test/phase2-3-schema.test.ts`
`git commit -m "feat(db): add schema for AI usage, quotes, community, and loyalty"`

---

### Task 2: OpenRouter AI Gateway & Fallback Client

**Files:**
- Create: `lib/ai/openrouter.ts`
- Create: `lib/ai/types.ts`
- Test: `test/ai-openrouter.test.ts`

**Interfaces:**
- Produces: `generateChatCompletion(messages, options)`, `generateVisionAnalysis(prompt, imagesBase64, options)`, `estimateCostThb(model, promptTokens, completionTokens)`.

- [ ] **Step 1: Write the failing test**
Create `test/ai-openrouter.test.ts` verifying mock fallback when no API key is present, token estimation, and error handling.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/ai-openrouter.test.ts`
Expected: FAIL

- [ ] **Step 3: Write OpenRouter client**
Implement `lib/ai/openrouter.ts` calling `https://openrouter.ai/api/v1/chat/completions` with OpenRouter headers, with deterministic mock fallback when `process.env.OPENROUTER_API_KEY` is empty.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/ai-openrouter.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add lib/ai/ test/ai-openrouter.test.ts`
`git commit -m "feat(ai): implement OpenRouter gateway with deterministic mock fallback"`

---

### Task 3: AI Quota & Budget Enforcement

**Files:**
- Create: `lib/ai/budget.ts`
- Create: `app/api/admin/ai-budget/route.ts`
- Test: `test/ai-budget.test.ts`

**Interfaces:**
- Produces: `checkAndRecordAiUsage(opts)`, `getAiBudgetStatus()`, `updateAiBudgetSettings()`.

- [ ] **Step 1: Write the failing test**
Test quota limits per guest/member and monthly spending ceiling cutoff.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/ai-budget.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement budget controller**
Implement `lib/ai/budget.ts` querying `ai_usage_logs` and `ai_settings`, enforcing limits, and updating settings.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/ai-budget.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add lib/ai/budget.ts app/api/admin/ai-budget/ test/ai-budget.test.ts`
`git commit -m "feat(ai): add AI budget controls, rate limits, and kill switch"`

---

### Task 4: Shop Assistant Chat System

**Files:**
- Create: `lib/ai/assistant.ts`
- Create: `app/api/ai/assistant/route.ts`
- Create: `app/assistant/page.tsx`
- Create: `components/ai/AssistantChatView.tsx`
- Test: `test/ai-assistant-api.test.ts`

**Interfaces:**
- Produces: `/assistant` page and `/api/ai/assistant` endpoint with botanical RAG and LINE handoff payload generation.

- [ ] **Step 1: Write the failing test**
Create `test/ai-assistant-api.test.ts` verifying chat endpoint response and LINE ref handoff creation.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/ai-assistant-api.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement assistant service & UI**
Build RAG pipeline injecting catalog context, route handler, and interactive chat UI.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/ai-assistant-api.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add app/assistant app/api/ai/assistant lib/ai/assistant.ts components/ai/ test/ai-assistant-api.test.ts`
`git commit -m "feat(ai): build Shop Assistant chat page and RAG API with LINE handoff"`

---

### Task 5: Plant Doctor Vision & Diagnosis

**Files:**
- Create: `lib/ai/doctor.ts`
- Create: `app/api/ai/doctor/route.ts`
- Create: `app/doctor/page.tsx`
- Create: `components/ai/PlantDoctorView.tsx`
- Test: `test/ai-doctor-api.test.ts`

**Interfaces:**
- Produces: `/doctor` page and `/api/ai/doctor` endpoint handling photo upload, symptoms, and confidence scoring.

- [ ] **Step 1: Write the failing test**
Create `test/ai-doctor-api.test.ts` checking image upload validation and structured diagnosis response.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/ai-doctor-api.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement doctor vision analysis & UI**
Build multimodal prompt handler, structured diagnosis formatting, and interactive photo/symptom questionnaire UI.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/ai-doctor-api.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add app/doctor app/api/ai/doctor lib/ai/doctor.ts components/ai/PlantDoctorView.tsx test/ai-doctor-api.test.ts`
`git commit -m "feat(ai): implement Plant Doctor photo diagnosis and consultation handoff"`

---

### Task 6: Garden Space Planner & Budget Recommender

**Files:**
- Create: `app/planner/page.tsx`
- Create: `app/budget/page.tsx`
- Create: `app/api/ai/planner/route.ts`
- Create: `app/api/ai/budget/route.ts`
- Create: `components/ai/SpacePlannerView.tsx`
- Create: `components/ai/BudgetRecommenderView.tsx`
- Test: `test/ai-planner-budget.test.ts`

**Interfaces:**
- Produces: `/planner` and `/budget` pages with space matching algorithms and budget bundle generators.

- [ ] **Step 1: Write the failing test**
Test bundle generation within budget constraints and planner room-placement logic.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/ai-planner-budget.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement planner and budget services & UI**
Build endpoints and components connecting catalog stock to user room parameters and budget inputs.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/ai-planner-budget.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add app/planner app/budget app/api/ai/planner app/api/ai/budget components/ai/ test/ai-planner-budget.test.ts`
`git commit -m "feat(ai): add Garden Space Planner and Budget Plant Recommender"`

---

### Task 7: Landscape Quote Request System

**Files:**
- Create: `app/quote/page.tsx`
- Create: `app/api/quote/route.ts`
- Create: `app/admin/quotes/page.tsx`
- Create: `components/quote/QuoteRequestForm.tsx`
- Create: `components/admin/AdminQuotesClient.tsx`
- Test: `test/quotes-api.test.ts`

**Interfaces:**
- Produces: `/quote` client request flow and `/admin/quotes` dashboard for nursery staff.

- [ ] **Step 1: Write the failing test**
Test quote creation, validation with Zod, and admin status transitions.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/quotes-api.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement quote system**
Build multi-step quote request wizard, photo attachment, and nursery admin quote management view.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/quotes-api.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add app/quote app/admin/quotes app/api/quote components/quote components/admin/AdminQuotesClient.tsx test/quotes-api.test.ts`
`git commit -m "feat(quote): build landscape quote request flow and admin review portal"`

---

### Task 8: Botanical Community Board & Green Club

**Files:**
- Create: `app/community/page.tsx`
- Create: `app/club/page.tsx`
- Create: `app/api/community/route.ts`
- Create: `app/api/club/route.ts`
- Create: `components/community/CommunityView.tsx`
- Create: `components/club/GreenClubView.tsx`
- Test: `test/community-club.test.ts`

**Interfaces:**
- Produces: `/community` feed, like action, and `/club` member loyalty tiers with care streak point bonuses.

- [ ] **Step 1: Write the failing test**
Test community post creation, likes incrementing, and loyalty point awarding.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run test/community-club.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement community and Green Club**
Build interactive feed, like toggle, Green Club loyalty status, badge levels, and point history.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run test/community-club.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
`git add app/community app/club app/api/community app/api/club components/community components/club test/community-club.test.ts`
`git commit -m "feat(community): add plant community board and Green Club loyalty system"`

---

### Task 9: Navigation Integration & Full System Verification

**Files:**
- Modify: `components/layout/Navbar.tsx`
- Modify: `components/layout/Footer.tsx`
- Modify: `lib/i18n/translations.ts`
- Modify: `app/sitemap.ts`
- Modify: `app/admin/page.tsx`

- [ ] **Step 1: Update Navbar and Footer navigation**
Add links to "ผู้ช่วย AI" (`/assistant`), "หมอต้นไม้" (`/doctor`), "ขอใบเสนอราคา" (`/quote`), and "คอมมูนิตี้" (`/community`) with responsive mobile drawer support and strict bilingual translations.

- [ ] **Step 2: Update Admin Dashboard**
Add quick links to `/admin/ai-budget`, `/admin/quotes`, and `/admin/insights`.

- [ ] **Step 3: Run TypeScript typecheck**
Run: `npx tsc --noEmit`
Expected: 0 errors

- [ ] **Step 4: Run full test suite**
Run: `npm test`
Expected: 100% tests passing across all test files.

- [ ] **Step 5: Run Next.js production build**
Run: `npm run build`
Expected: Clean compile of all routes.

- [ ] **Step 6: Commit and create git tag**
`git add -A`
`git commit -m "feat(release): implement Phase 2 AI Suite & Phase 3 Business Scale"`
`git tag -a v2.0.0-phase2-3-complete -m "Release v2.0.0: Phase 2 AI Suite and Phase 3 Platform Scale"`
