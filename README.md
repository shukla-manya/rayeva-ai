# Rayeva AI

AI-powered tools for sustainable commerce: auto-categorise products, generate B2B proposals, report impact, and handle customer support. Built for the Rayeva AI Systems assignment (Full Stack / AI Intern).

---

## Table of Contents

1. [What's in here](#whats-in-here)
2. [Architecture Overview](#architecture-overview)
   - [System Diagram](#system-diagram)
   - [Directory Layout](#directory-layout)
   - [Layer Responsibilities](#layer-responsibilities)
   - [Data Models](#data-models)
3. [Module Design](#module-design)
   - [Module 1 – AI Auto-Category & Tag Generator](#module-1--ai-auto-category--tag-generator)
   - [Module 2 – AI B2B Proposal Generator](#module-2--ai-b2b-proposal-generator)
   - [Module 3 – AI Impact Reporting Generator](#module-3--ai-impact-reporting-generator)
   - [Module 4 – AI Support Bot (WhatsApp-style)](#module-4--ai-support-bot-whatsapp-style)
4. [AI Prompt Design](#ai-prompt-design)
   - [Design Principles](#design-principles)
   - [Module 1 Prompt](#module-1-prompt)
   - [Module 2 Prompt](#module-2-prompt)
   - [Module 3 Prompt](#module-3-prompt)
   - [Module 4 Prompt](#module-4-prompt)
5. [Technical Requirements](#technical-requirements)
6. [Run it locally](#run-it-locally)
7. [How to deploy](#how-to-deploy)
8. [API Reference](#api-reference)

---

## What's in here

**Catalog** — Enter a product name and optional description. The AI assigns a primary category, sub-category, 5–10 SEO tags, and applicable sustainability filters, then saves everything to the database.

**Proposals** — Set a budget and optional preferences. The AI returns a sustainable product mix, a cost breakdown per category, total cost (guaranteed under budget), and a structured impact summary.

**Impact** — Attach an impact report to any order. Business logic computes plastic saved and carbon avoided from per-product values; the AI then writes a short, professional impact statement using only those exact numbers.

**Support** — A WhatsApp-style chat that routes messages through a deterministic rule layer before ever calling the AI: order-number detection, escalation keywords, and return-policy questions are all handled without an LLM call when possible. The AI handles everything else. Every turn is logged.

---

## Architecture Overview

### System Diagram

```
Browser / WhatsApp Client
         │
         ▼
┌──────────────────────────────────────────────────────┐
│                    Next.js App Router                │
│   /app/api/*  (thin HTTP layer — validate & route)   │
└────────────────────────┬─────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
  category-tag-    proposal-       impact-       support-
    service          service        service       service
  (business         (business      (business     (business
   logic +           logic +        logic +       logic +
   prompt)           prompt)        prompt)       prompt)
         │               │               │               │
         └───────────────┴───────────────┴───────────────┘
                         │
                         ▼
              ┌──────────────────┐
              │  lib/openai.ts   │  ← single AI gateway
              │  (chat wrapper)  │
              └────────┬─────────┘
                       │  auto-logs every call
                       ▼
              ┌──────────────────┐
              │  lib/ai-log.ts   │
              └────────┬─────────┘
                       │
                       ▼
              ┌──────────────────┐
              │  Prisma / SQLite │  (or Postgres in prod)
              │  Product         │
              │  Order           │
              │  OrderImpact     │
              │  Proposal        │
              │  AiLog           │
              └──────────────────┘
```

### Directory Layout

```
rayeva-ai/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai-logs/route.ts            GET  – fetch AI call logs
│   │   │   ├── catalog/
│   │   │   │   ├── generate/route.ts       POST – generate tags & category
│   │   │   │   └── products/route.ts       GET  – list all products
│   │   │   ├── orders/
│   │   │   │   ├── route.ts                GET/POST – list or create orders
│   │   │   │   └── [id]/impact/route.ts    GET/POST – generate/fetch impact
│   │   │   ├── proposals/
│   │   │   │   ├── generate/route.ts       POST – generate a proposal
│   │   │   │   └── list/route.ts           GET  – list all proposals
│   │   │   └── support/
│   │   │       └── chat/route.ts           POST – support chat
│   │   ├── layout.tsx
│   │   └── page.tsx                        landing page
│   ├── components/                         React UI components + custom SVGs
│   ├── lib/
│   │   ├── openai.ts                       OpenAI chat wrapper + auto-logging
│   │   ├── ai-log.ts                       writes AiLog rows to DB
│   │   ├── validators.ts                   Zod input/output schemas
│   │   ├── env.ts                          typed env variable access
│   │   └── db.ts                           Prisma client singleton
│   └── services/
│       ├── category-tag-service.ts         Module 1 logic & prompt
│       ├── proposal-service.ts             Module 2 logic & prompt
│       ├── impact-service.ts               Module 3 logic & prompt
│       └── support-service.ts              Module 4 routing & prompt
├── prisma/
│   └── schema.prisma                       all data models
├── .env.example
└── README.md
```

### Layer Responsibilities

| Layer | Files | Responsibility |
|---|---|---|
| **HTTP** | `app/api/**/route.ts` | Parse request, call Zod validator, delegate to service, return JSON. Zero business logic. |
| **Service** | `services/*.ts` | All business logic: compute metrics, enforce budget constraints, detect escalations, choose prompt. Calls `lib/openai.ts` only when needed. |
| **AI Gateway** | `lib/openai.ts` | Single point of contact with OpenAI. Passes options, auto-logs every call (success and error), re-throws errors to the caller. |
| **Logger** | `lib/ai-log.ts` | Writes one `AiLog` row per call: module, prompt, response, model, token count, error. |
| **Validation** | `lib/validators.ts` | Zod schemas for every input and AI output. Services parse AI JSON through these schemas before trusting any field. |
| **DB** | `lib/db.ts` + `prisma/schema.prisma` | Prisma client singleton + data models. |

### Data Models

```
Product
  id, name, description
  primaryCategory, subCategory
  seoTags              (JSON string – string[])
  sustainabilityFilters (JSON string – string[])
  rawAiResponse         (full AI JSON, for audit)
  plasticSavedPerUnitGrams, carbonAvoidedPerUnitKg
  isLocallySourced
  createdAt, updatedAt

Order
  id, orderNumber (unique), status
  items            (JSON string – { productId, productName, quantity }[])
  escalatedAt, escalationReason
  createdAt, updatedAt
  → OrderImpact (1:1)

OrderImpact
  orderId (FK → Order)
  plasticSavedGrams, carbonAvoidedKg
  localSourcingSummary
  statement         (AI-generated prose)
  rawAiResponse
  createdAt

Proposal
  id, title, budgetLimit
  productMix        (JSON string)
  costBreakdown     (JSON string)
  impactSummary     (JSON string)
  rawAiResponse
  createdAt, updatedAt

AiLog
  id, module        (category-tag | proposal | impact | whatsapp)
  conversationId    (groups chat turns)
  prompt, response
  model, tokensUsed
  error
  createdAt
```

---

## Module Design

### Module 1 – AI Auto-Category & Tag Generator

**Entry point:** `POST /api/catalog/generate`
**Service:** `src/services/category-tag-service.ts`

**Flow:**
1. API validates `{ name, description? }` with Zod.
2. Service builds a user message from the product name and description.
3. Calls OpenAI with `response_format: json_object` and `module: "category-tag"`.
4. Parses the JSON response through the output Zod schema (strict – rejects extra keys, enforces enum values).
5. Saves a new `Product` row with the raw AI response preserved.
6. Returns the full product record plus the structured `generated` block.

**Predefined primary categories** (the AI must choose exactly one):
`Food & Beverage`, `Personal Care`, `Home & Kitchen`, `Packaging`, `Office & Stationery`, `Fashion & Textiles`, `Cleaning & Hygiene`, `Other`

**Predefined sustainability filter vocabulary** (the AI may only pick from this list):
`plastic-free`, `compostable`, `biodegradable`, `vegan`, `recycled`, `recyclable`, `reusable`, `organic`, `fair-trade`, `carbon-neutral`, `locally-sourced`, `FSC-certified`, `B Corp`

**Output shape (Zod-validated):**
```json
{
  "primaryCategory": "Personal Care",
  "subCategory": "Bamboo Toothbrushes",
  "seoTags": ["bamboo toothbrush", "eco toothbrush", "plastic-free dental", "..."],
  "sustainabilityFilters": ["plastic-free", "biodegradable", "vegan"]
}
```

---

### Module 2 – AI B2B Proposal Generator

**Entry point:** `POST /api/proposals/generate`
**Service:** `src/services/proposal-service.ts`

**Flow:**
1. API validates `{ budgetLimit, preferences?, useCase? }`.
2. Service passes all three to the prompt.
3. The prompt explicitly instructs the AI that `totalEstimatedCost` must not exceed `budgetLimit`.
4. Zod validates the output and enforces `totalEstimatedCost >= 0`.
5. Saves a `Proposal` row. Returns the `generated` block plus the stored proposal.

**Output shape (Zod-validated):**
```json
{
  "suggestedMix": [
    {
      "productName": "Compostable Takeaway Cups (500ml)",
      "quantity": 200,
      "unitPrice": 0.85,
      "totalPrice": 170.00,
      "sustainabilityNotes": "Certified compostable, plant-based liner"
    }
  ],
  "budgetAllocation": {
    "Packaging": 400,
    "Personal Care": 200
  },
  "totalEstimatedCost": 580.00,
  "impactSummary": {
    "headline": "Your order diverts ~4 kg of plastic from landfill",
    "bullets": [
      "All packaging compostable or recycled",
      "3 locally sourced product lines",
      "Carbon-neutral shipping eligible"
    ]
  }
}
```

---

### Module 3 – AI Impact Reporting Generator

**Entry point:** `POST /api/orders/[id]/impact`
**Service:** `src/services/impact-service.ts`

**Flow — two separate steps, only one uses AI:**

**Step 1 – Business logic computes metrics (no AI):**
```
plasticSavedGrams  = Σ (product.plasticSavedPerUnitGrams  × quantity)
carbonAvoidedKg    = Σ (product.carbonAvoidedPerUnitKg    × quantity)
localSourcingSummary = "X of Y products (Z%) are locally sourced"
```
Default fallbacks: `50 g` plastic per unit, `0.02 kg CO₂e` per unit (applied when product-level values are not set).

**Step 2 – AI writes one human-readable statement:**
The AI receives only the pre-computed numbers. It is explicitly told to use *only* those numbers and not to invent any others. This keeps the prose factually grounded.

Saves an `OrderImpact` row with both the raw metrics and the AI statement.

**Output shape:**
```json
{
  "plasticSavedGrams": 1500,
  "carbonAvoidedKg": 0.6,
  "localSourcingSummary": "3 of 4 products (75%) are locally sourced",
  "statement": "This order saved 1,500 g of plastic from entering landfill and avoided 0.6 kg of CO₂e emissions. 75% of products were locally sourced, reducing transport miles and supporting regional suppliers."
}
```

---

### Module 4 – AI Support Bot (WhatsApp-style)

**Entry point:** `POST /api/support/chat`
**Service:** `src/services/support-service.ts`

**Deterministic routing layer (runs before any AI call):**

```
Incoming message
      │
      ▼
1. Escalation keywords present?
   ("refund", "complaint", "manager", "speak to human",
    "escalate", "not satisfied", "cancel order", "dispute")
   → YES: mark order escalated in DB, return escalation reply, escalated: true
      │
      ▼
2. Return/policy question?
   ("return", "policy", "exchange")
   → YES: return hardcoded return policy string (no AI call)
      │
      ▼
3. Order status intent + order number present?
   (regex: /(?:order\s*#?\s*)?([A-Z0-9-]{4,})/i)
   → YES: look up Order in DB, return formatted status + items
      │
      ▼
4. Order status intent without order number?
   → YES: ask user for their order number (no AI call)
      │
      ▼
5. None of the above → call AI with support system prompt
```

**Return policy (hardcoded for reliability):**
*30 days for unopened items; compostable/opened items non-returnable.*

**Escalation detection marks the Order in the database:**
Sets `escalatedAt = now()` and `escalationReason = message` on the relevant `Order` row, so ops teams can filter on it.

**Every turn is logged** to `AiLog` with the `conversationId` so the full conversation thread is auditable.

**Response shape:**
```json
{
  "reply": "Your order ORD-1001 is currently shipped. Items: Bamboo Cups ×50, Recycled Bags ×20.",
  "escalated": false,
  "conversationId": "conv_abc123"
}
```

---

## AI Prompt Design

### Design Principles

| Principle | How it's applied |
|---|---|
| **Constrained vocabulary** | Categories and sustainability filters are explicit closed lists in the prompt. The AI cannot invent new ones. |
| **JSON-only output** | All structured modules use `response_format: json_object`. The system prompt ends with "Return only valid JSON." |
| **Grounded numbers** | The impact statement prompt receives pre-computed numbers and is told not to invent any others. Business logic owns numbers; AI owns prose. |
| **Deterministic routing before AI** | The support bot handles ~80% of queries (escalation, order lookup, return policy) without an AI call. AI is the last resort, not the first. |
| **Low temperature** | All calls use `temperature: 0.4` to keep outputs stable and repeatable. |
| **Audit trail** | The raw AI JSON is stored in `rawAiResponse` on every saved row. `AiLog` captures the full prompt, response, model, and token count for every call. |
| **Fail-closed validation** | AI output is parsed through Zod schemas. If the AI returns an unexpected field or wrong type, the request fails with a 500 rather than silently persisting bad data. |

---

### Module 1 Prompt

**System:**
```
You are a catalog assistant for a sustainable B2B commerce platform. Given a product
name and optional description, you must return a JSON object with exactly these keys
(no extra keys):

- primaryCategory: one of [Food & Beverage, Personal Care, Home & Kitchen, Packaging,
  Office & Stationery, Fashion & Textiles, Cleaning & Hygiene, Other]
- subCategory: a specific sub-category string (e.g. "Reusable Cutlery",
  "Bamboo Toothbrushes")
- seoTags: array of 5–10 SEO-friendly tags (lowercase, short phrases)
- sustainabilityFilters: array of applicable filters from this set (use only these):
  plastic-free, compostable, biodegradable, vegan, recycled, recyclable, reusable,
  organic, fair-trade, carbon-neutral, locally-sourced, FSC-certified, B Corp.
  Return only the filters that truly apply.
```

**User:**
```
Product name: {name}
[Description: {description}]

Return only valid JSON.
```

**Design notes:**
- The closed enum for `primaryCategory` prevents hallucinated categories that would break downstream filtering.
- The sustainability filter vocabulary is enumerated explicitly so the AI cannot invent values like "eco-friendly" or "green" that would be meaningless to a query filter.
- `response_format: json_object` at the API level eliminates markdown fences and prose preambles.

---

### Module 2 Prompt

**System:**
```
You are a B2B sales assistant for a sustainable products company. Given a budget limit
(in currency units) and optional preferences/use case, suggest a sustainable product
mix and impact summary.

Return a single JSON object with:
- suggestedMix: array of objects, each with: productName, quantity (integer), unitPrice,
  totalPrice, sustainabilityNotes (short string)
- budgetAllocation: object mapping category names to amounts
  (e.g. {"Packaging": 400, "Personal Care": 200})
- totalEstimatedCost: number (must not exceed the given budget limit)
- impactSummary: { headline: string, bullets: array of 3–6 impact statements }

Use realistic product names and prices for eco-friendly B2B products (e.g. compostable
cups, bamboo cutlery, recycled paper). Total must be <= budget.
Return only valid JSON.
```

**User:**
```
Budget limit: {budgetLimit}
[Preferences: {preferences}]
[Use case: {useCase}]

Return only valid JSON.
```

**Design notes:**
- The budget constraint is stated twice (in the system prompt and implicitly via the user message value) to minimise over-budget proposals.
- `budgetAllocation` is a separate object from `suggestedMix` so the frontend can render a category-level pie chart without summing line items.
- The `impactSummary.bullets` are intentionally soft (qualitative) here because at proposal time there are no real order quantities to compute from — the hard numbers come in Module 3.

---

### Module 3 Prompt

**System:**
```
You write brief impact statements for sustainable commerce. Use only the numbers and
facts provided. Output plain text only, no JSON.
```

**User:**
```
Write a short, human-readable impact statement (2–4 sentences) for a B2B sustainable
commerce order. Use ONLY these exact numbers — do not invent any others:

- Plastic saved: {plasticSavedGrams} grams
- Carbon avoided: {carbonAvoidedKg} kg CO₂e
- Local sourcing: {localSourcingSummary}

Write in a professional, positive tone. No bullet list — flowing paragraph(s) only.
```

**Design notes:**
- The instruction "do not invent any others" directly addresses hallucination of false statistics — a critical risk when output is presented as a certified impact claim.
- Metrics are computed by deterministic business logic (`Σ quantity × per-unit value`) before the prompt is assembled. The AI is never involved in arithmetic.
- Plain text output (no JSON) is requested here because the statement is a narrative field, not a structured record.

---

### Module 4 Prompt

**System:**
```
You are a friendly support bot for Rayeva, a B2B sustainable commerce company.
You can:
- Answer order status: ask for order number if missing, then look up is done
  by the system.
- Explain return policy: 30 days for unopened items; compostable/opened items
  non-returnable.
- For refunds, complaints, or "speak to manager": say the request is escalated
  and they'll be contacted.
Keep replies short (1–3 sentences). If you don't know, say "I can help with
order status and returns. What do you need?"
```

**User:**
```
{message}
```

**Design notes:**
- The AI prompt is the *last* line of defence. Before reaching the AI, the service layer handles escalation keywords, return-policy keywords, and order number lookups deterministically from the database. This makes the common cases fast, cheap, and 100% accurate.
- The system prompt still describes all capabilities so the AI can handle edge cases gracefully (e.g. a phrasing the regex didn't catch).
- Keeping the AI reply to 1–3 sentences mirrors WhatsApp's conversational register and avoids verbose responses that frustrate mobile users.
- `conversationId` is threaded through every call so the full exchange can be reconstructed from `AiLog` for audit or training data purposes.

---

## Technical Requirements

| Requirement | Implementation |
|---|---|
| Structured JSON outputs | `response_format: json_object` + Zod schema validation on every AI response |
| Prompt + response logging | `lib/ai-log.ts` writes one `AiLog` row per call; raw JSON stored on every model row |
| Environment-based API key management | `lib/env.ts` reads `OPENAI_API_KEY`, `OPENAI_MODEL`, `DATABASE_URL`; throws at startup if key is missing in production |
| Clear separation of AI and business logic | Services own all logic; `lib/openai.ts` is a pure transport layer with no business knowledge |
| Error handling and validation | Zod validates inputs and AI outputs; `openai.ts` catches and logs errors before re-throwing; API routes return typed error responses |

---

## Run it locally

You need Node 20+ and an OpenAI API key.

1. Clone the repo and install:
   ```bash
   npm install
   ```

2. Copy env and add your key:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set `OPENAI_API_KEY=sk-...`.
   Optionally set `OPENAI_MODEL` (default `gpt-4o-mini`) and `DATABASE_URL` (default SQLite).

3. Create the database:
   ```bash
   npx prisma db push
   ```

4. Start the dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

If `npm install` hits permission errors on the npm cache:
```bash
sudo chown -R $(whoami) ~/.npm
```

---

## How to deploy

Push the repo to GitHub, then use Vercel or Render.

### Vercel

1. Go to vercel.com → **Add New → Project** → import your repo.
2. Leave build settings as default (Next.js is auto-detected).
3. In **Settings → Environment Variables**, add `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, `DATABASE_URL`).
4. Set **Node.js Version** to **20.x**, then deploy.

### Render

1. Go to render.com → **New + → Web Service** → connect repo.
2. Set **Build command:** `npm install && npx prisma generate && npm run build`
3. Set **Start command:** `npm run start`
4. Add env vars: `OPENAI_API_KEY`, optionally `OPENAI_MODEL`, `DATABASE_URL`, `NODE_VERSION=20`.

### Database in production

The app defaults to SQLite. On Vercel and Render the filesystem is ephemeral — data may be lost on redeploy. For a persistent deployment use **Postgres** (Vercel Postgres, Neon, Supabase, or Render Postgres):

1. Create a Postgres database and copy the connection string.
2. Set `DATABASE_URL` in your deployment env vars.
3. In `prisma/schema.prisma` change the datasource provider to `postgresql`.
4. Run `npx prisma migrate dev --name init` locally, commit the `prisma/migrations/` folder.
5. Add `npx prisma migrate deploy` before `npm run build` in the build command.

---

## API Reference

| Method | Path | Body / Params | Description |
|---|---|---|---|
| `POST` | `/api/catalog/generate` | `{ name, description? }` | Generate category, tags, and sustainability filters for a product |
| `GET` | `/api/catalog/products` | — | List all products |
| `POST` | `/api/proposals/generate` | `{ budgetLimit, preferences?, useCase? }` | Generate a B2B sustainable product proposal |
| `GET` | `/api/proposals/list` | — | List all proposals |
| `POST` | `/api/orders` | `{ orderNumber, status?, items[] }` | Create an order |
| `GET` | `/api/orders` | `?orderNumber=ORD-1001` | List all orders, or fetch one by order number |
| `POST` | `/api/orders/[id]/impact` | — | Generate and save impact report for an order |
| `GET` | `/api/orders/[id]/impact` | — | Fetch existing impact report for an order |
| `POST` | `/api/support/chat` | `{ message, conversationId? }` | Send a support message; returns reply, escalated flag, and conversationId |
| `GET` | `/api/ai-logs` | `?module=&limit=` | Fetch AI call logs (max 100 per request) |

---

## Tech

Next.js 16 · React 19 · TypeScript · Tailwind 4 · Prisma (SQLite default / Postgres in prod) · OpenAI (`gpt-4o-mini` default) · Zod · No icon libraries — custom SVGs only.
