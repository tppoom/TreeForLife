# TreeForLife — Phase 2 (AI Suite) & Phase 3 (Business & Community) Design Spec

> **Version:** 2.0.0-design  
> **Date:** 2026-10-21  
> **Status:** Approved for Implementation  
> **Target Branch:** `main` (Ready for future production deployment, deploy deferred per user request)  
> **Related Documents:** [`docs/SPEC.md`](../../SPEC.md), [`docs/ROADMAP.md`](../../ROADMAP.md)

---

## 1. Executive Summary

This specification defines the complete end-to-end architecture and implementation plan for:
1. **Phase 2 (Smart AI Suite):**
   - **OpenRouter AI Gateway Client (`lib/ai/openrouter.ts`):** Universal client supporting LLM text models (`openai/gpt-4o-mini`, `google/gemini-2.0-flash`) and Vision models with automatic token cost estimation and a deterministic offline Mock fallback for zero-cost test stability.
   - **AI Cost & Quota Controller (`lib/ai/budget.ts` & `/admin/ai-budget`):** Hard per-user daily quotas, nursery-wide monthly budget ceilings, and an instant kill switch.
   - **Shop Assistant Chat (`/assistant` & `/api/ai/assistant`):** RAG-powered botanical conversational assistant grounded strictly in nursery catalog, Thai climate context, stock status, and LINE OA handoff with `TFL-XXXX` ref codes.
   - **Plant Doctor (`/doctor` & `/api/ai/doctor`):** Multimodal leaf disease and health diagnosis from uploaded photos (client-resized to 1024px), a 3-question symptom interview, confidence ratings, and 1-tap LINE consultation handoff.
   - **Garden Space Planner (`/planner` & `/api/ai/planner`):** Botanical room corner visual layout advice matching room lighting, humidity, and dimensions with suitable plant species.
   - **Budget Plant Recommender (`/budget` & `/api/ai/budget`):** Dynamic algorithmic bundle generator creating complete plant + pot + soil sets tailored to customer budgets.
2. **Phase 3 (Business Scale & Community):**
   - **Landscape Quote Request Builder (`/quote`, `/api/quote`, & `/admin/quotes`):** Structured balcony and home garden landscaping quote inquiry form with space measurements, photo uploads, and shop admin status tracking.
   - **Shop Insights & Demand Intelligence (`/admin/insights`):** Actionable analytics surfacing zero-result search misses, high-intent inquiry species, and retention trends without heavy third-party trackers.
   - **Botanical Community Board (`/community` & `/api/community`):** User garden showcases, community tips, like counts, and plant sharing.
   - **Green Club Member Loyalty (`/club` & `/api/club`):** Tiered loyalty system (`Sprout`, `Leaf`, `Blooming`, `Canopy`) awarding points for plant care streaks and nursery purchases.

---

## 2. Architecture & Data Model

### 2.1 Database Schema Extensions (Additive Migration)

All database changes are additive and synchronized across Drizzle ORM (`db/schema.ts`) and native SQL (`lib/db/schema-ddl.ts`):

```sql
-- 1. AI Usage Logs
CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  guest_token TEXT,
  feature TEXT NOT NULL, -- 'assistant' | 'doctor' | 'planner' | 'budget'
  model TEXT NOT NULL,
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  completion_tokens INTEGER NOT NULL DEFAULT 0,
  estimated_cost_thb NUMERIC(8, 4) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. AI System Settings & Budget Control
CREATE TABLE IF NOT EXISTS ai_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  monthly_budget_thb NUMERIC(10, 2) NOT NULL DEFAULT 1000.00,
  is_kill_switch_active BOOLEAN NOT NULL DEFAULT FALSE,
  alert_threshold_percent INTEGER NOT NULL DEFAULT 80,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Landscape & Custom Quotes
CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  guest_token TEXT,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  line_id TEXT,
  space_type TEXT NOT NULL, -- 'balcony' | 'indoor' | 'courtyard' | 'commercial'
  budget_range TEXT NOT NULL, -- '<5000' | '5000-15000' | '15000-50000' | '>50000'
  approx_dimensions TEXT,
  sunlight_direction TEXT, -- 'north' | 'south' | 'east' | 'west' | 'shaded'
  notes TEXT,
  image_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'reviewed' | 'quoted' | 'closed'
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Botanical Community Posts
CREATE TABLE IF NOT EXISTS community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  species_id UUID REFERENCES species(id) ON DELETE SET NULL,
  plant_nickname TEXT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  likes_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Green Club Member Points & Loyalty
CREATE TABLE IF NOT EXISTS member_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  total_points INTEGER NOT NULL DEFAULT 0,
  tier TEXT NOT NULL DEFAULT 'sprout', -- 'sprout' | 'leaf' | 'blooming' | 'canopy'
  points_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 3. Phase 2: Smart AI Engine Specification

### 3.1 OpenRouter Gateway (`lib/ai/openrouter.ts`)
- **API Endpoint:** `https://openrouter.ai/api/v1/chat/completions`
- **Environment Variable:** `OPENROUTER_API_KEY`
- **Default Models:**
  - Text: `google/gemini-2.0-flash-001` or `openai/gpt-4o-mini`
  - Vision: `google/gemini-2.0-flash-001`
- **Graceful Fallback:** If `OPENROUTER_API_KEY` is undefined or network errors occur, call `getDeterministicMockResponse(feature, prompt)` so tests and offline development operate with zero failures.

### 3.2 AI Safety & Cost Guards (`lib/ai/budget.ts`)
- **Per-User Quotas:**
  - Guest: 10 chat messages/day, 1 doctor scan/month, 1 budget rec/day.
  - Member (Logged-in): 50 chat messages/day, 5 doctor scans/month, 3 space plans/month.
- **Budget Check:** Before every call to OpenRouter, calculate sum of `estimated_cost_thb` for the current calendar month. If >= `monthly_budget_thb` or `is_kill_switch_active === true`, throw `AIQuotaExceededError` returning a friendly Thai apology + 1-tap LINE OA consultation button.

### 3.3 Core AI User Flows
1. **`/assistant`**:
   - Chat box with instant suggestions ("มอนสเตอร่ารดน้ำยังไง?", "ต้นไม้ห้องแอร์มีอะไรบ้าง?").
   - Grounds responses in local catalog data.
   - Handoff condition triggers an embedded "ทักสอบถามร้านผ่าน LINE" button with generated `TFL-XXXX` ref code.
2. **`/doctor`**:
   - Camera / File upload (Max 3 photos, client compressed).
   - 3-step questionnaire: When noticed? Spreading? Recent repot/location change?
   - Output cards: Diagnoses ranked by confidence, actionable nursery instructions, and red warning badges for severe root rot.
3. **`/planner`**:
   - Upload room photo, select lighting & room type.
   - AI matches best species from shop stock with visual coordinate placement overlays.
4. **`/budget`**:
   - Slider for budget (e.g. 500 – 10,000 THB).
   - Generates 3 tiered bundles (Essential, Green Oasis, Collector) with exact items from catalog.

---

## 4. Phase 3: Platform Scale & Community Specification

### 4.1 Custom Landscape Quotes (`/quote` & `/admin/quotes`)
- Client form capturing space type, photos, dimensions, sunlight, and contact info.
- Creates row in `quotes` table with status `pending`.
- Shop Admin dashboard view to review quotes, add estimated pricing, and trigger LINE OA handoff.

### 4.2 Shop Insights & Demand Dashboard (`/admin/insights`)
- Top search misses ranked by query frequency (high demand inventory gap).
- Most inquired species via LINE OA.
- Care retention metrics (Daily active users checking in on `/today`).

### 4.3 Community Board (`/community`)
- Feed of plant posts with photo, nickname, and care tips.
- Like button with optimistic UI updates.
- Filter by species.

### 4.4 Green Club (`/club`)
- Point balance, badge tier visual progression.
- Daily check-in point reward ("รดน้ำครบ 7 วัน รับ 50 แต้ม").
- Redeemable benefits (e.g., Free nursery soil mix on next order).

---

## 5. UI & Design Integrity

- **Theme Compliance:** Strict botanical luxury palette (`forest-*`, `sand-*`, `emerald-*`).
- **Default Theme:** Light theme by default, persistent dark mode toggle.
- **Bilingual Cleanliness:** Pure Thai in `th` locale without parenthetical translations; pure English in `en` locale.
- **Mobile Touch Targets:** Minimum 44px on all interactive controls.
- **Accessibility:** Semantic HTML with ARIA labels and focus visible rings.

---

## 6. Testing Strategy

1. `test/ai-openrouter.test.ts`: Verify OpenRouter client, mock fallback, token counter, and cost calculation.
2. `test/ai-budget.test.ts`: Verify user daily quota limits and monthly budget kill-switch enforcement.
3. `test/ai-assistant-api.test.ts`: Verify `/api/ai/assistant` endpoint with RAG context and LINE handoff payload.
4. `test/ai-doctor-api.test.ts`: Verify `/api/ai/doctor` endpoint handling photo input and confidence ratings.
5. `test/quotes-api.test.ts`: Verify `/api/quote` creation, validation, and admin status updates.
6. `test/community-club.test.ts`: Verify community posts and Green Club point additions.
7. Full regression: `npm test` passing 100% across all 35+ test files, `npx tsc --noEmit` 0 errors, `npm run build` passing.
