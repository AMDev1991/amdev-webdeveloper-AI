# VERTEX

VERTEX scalable app scaffold for fullstack services.

- Brand: VERTEX
- Services: fullstack web, .NET, automation, systems design, verified AI, scalable apps, maintenance; private + enterprise; later expansion
- Languages: ES/EN
- Location: `/home/alexmmesa/Escritorio/amdev/amdev/vertex/`
- Existing static `index.html` is preserved; Next app uses `app/`. Run the Next app instead of opening old `index.html` for scalable version.
- AMUI canonical remains `/home/alexmmesa/Escritorio/amdev/amui/`; not rewritten.

## Stack

TypeScript + React + Next.js 14 + Tailwind CSS + shadcn/ui-style components + PostgreSQL + Drizzle + Zod + Vitest + Playwright + CI/CD. `.NET` is a client service; app itself is Next/TS. No Prisma by default; choose one ORM. No secrets in frontend.

## What is implemented

- Next App Router, ES/EN routes `/es`, `/en`, root redirects `/es`.
- Scalable sales page: services, stack, process, commissioning, pricing no-fake, contracts, portfolio, AMUI separation, order form.
- shadcn-style UI components: Button, Card, Input, Textarea, Label, Badge, Separator.
- KB under `knowledge/`.
- Verified AI agent endpoint `/api/agent` with strict policy, KB retrieval, no secrets, no invented facts, no sales closing, optional OpenAI-compatible LLM via env.
- Lead endpoint `/api/leads`.
- Order endpoint `/api/orders` creates draft order + contract acceptance + pending advance payment + audit log if DB configured.
- Payment provider interface; `manual_verification` default; **no real online payment is configured**.
- PostgreSQL schema with Drizzle + `drizzle/0000_init.sql`.
- Vitest unit tests + Playwright e2e + CI workflow `.github/workflows/vertex-ci.yml`.
- Feature flags/modules/commissioning DB model.
- Contract templates under `contracts/` (not legal advice).

## Run

Requires Node.js >=18.17 for Next 14. This environment has Node 18.19.1.

```bash
cd /home/alexmmesa/Escritorio/amdev/amdev/vertex
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000`. `/` redirects to `/es`; `/en` English.

## Database

Set `DATABASE_URL`, then:

```bash
npm run db:migrate
# or apply drizzle/0000_init.sql manually
```

Leads/orders return 503 if DB is not configured. No DB is created automatically.

## Verified AI

```env
AGENT_ENABLED=true
LLM_BASE_URL=...
LLM_API_KEY=...
LLM_MODEL=...   # verified model id; not hardcoded/guessed
```

Uses OpenAI-compatible `POST /chat/completions`. Without env, agent returns verified KB fallback + human handoff; it does not pretend LLM is enabled. Agent cannot sign/pay/start/enable/close without explicit verified policy + human + testing.

## Payments

`PAYMENT_PROVIDER=manual_verification` default. No real online payment. No fake payment links. No card data. Before claiming online sales, configure a real provider + verified webhook + legal/tax + Cuba/worldwide + currency + commission + advance verification. `lib/payments.ts` is adapter point.

## Scripts

```bash
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
npm run db:generate
npm run db:migrate
```

Playwright e2e needs browsers: `npx playwright install chromium`.

## Honest pending

- Real public contact not invented.
- Real payment provider not configured.
- Real LLM provider not configured.
- Real PostgreSQL not required for build but required for orders.
- No verified current international market pricing included.
- No legal review.
- No invented portfolio/clients/results.
- No AMUI Pro/private files included.
- No claim online sales/closing works in production.
- No claim measurable compliance can be guaranteed outside stated conditions.
