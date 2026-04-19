# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FacturePro is a production-ready SaaS invoicing application for French freelancers. Built with Next.js 14 App Router, PostgreSQL/Prisma, NextAuth.js, Stripe, and Resend.

All application code lives in the `facturepro/` subdirectory.

## Commands

All commands must be run from `facturepro/`:

```bash
npm run dev          # Start dev server on localhost:3000
npm run build        # Production build
npm run lint         # ESLint
npm run db:generate  # Generate Prisma client after schema changes
npm run db:migrate   # Apply schema migrations (requires DATABASE_URL)
npm run db:seed      # Seed demo data (demo@facturepro.fr / demo1234)
npm run db:studio    # Open Prisma Studio GUI
```

## Architecture

### Route Protection
`src/middleware.ts` blocks unauthenticated access to `/dashboard/*` and `/onboarding/*` using NextAuth's built-in middleware.

### API Routes (`src/app/api/`)
All routes use `getServerSession(authOptions)` to extract `userId` from the session. User data is always scoped by `userId` — never expose data across users.

Key API routes:
- `/api/register` — creates user, hashes password with bcrypt
- `/api/auth/[...nextauth]` — handles all NextAuth flows (credentials + Google OAuth)
- `/api/invoices/[id]/send` — sends invoice PDF by email via Resend
- `/api/stripe/checkout` — creates Stripe checkout session
- `/api/stripe/webhook` — handles Stripe events (plan changes, cancellations)
- `/api/stripe/portal` — redirects to Stripe billing portal
- `/api/dashboard` — aggregated KPIs using Promise.all for parallel queries
- `/api/stats` — revenue/expense analytics with 12-month history

### Database (Prisma)
Schema at `prisma/schema.prisma`. Key relationships:
- `User` → `Business` (1:1), `Client[]`, `Invoice[]`, `Expense[]`, `Subscription` (1:1)
- `Invoice` → `InvoiceItem[]` (cascade delete), `Client` (reference)
- All user-owned models have `userId` and are always filtered by it

After any schema change: `npm run db:generate` then `npm run db:migrate`.

### Authentication (`src/lib/auth.ts`)
NextAuth with JWT strategy. The JWT and session include `id`, `plan`, and `onboardingDone` custom fields. Use `(session.user as any).id` to access userId in API routes.

### Stripe Plans (`src/lib/stripe.ts`)
Three plans: `FREE`, `STARTER`, `PRO`. Plan upgrades go through Stripe Checkout. Webhooks at `/api/stripe/webhook` update `User.plan` and `Subscription` table on events.

### UI Components (`src/components/ui/`)
Manual shadcn-style components (no shadcn CLI — network unavailable). Components use `class-variance-authority` for variants and Radix UI primitives. All use the Tailwind design tokens defined in `tailwind.config.ts`.

### Design System
- Primary: `#6366F1` (indigo)
- Cards: `rounded-2xl border border-gray-100 shadow-sm`
- Inputs/Buttons: `rounded-xl`
- All dashboard pages use `<TopBar title="..." />` + content in `<div className="p-6">`

### Key Utilities (`src/lib/utils.ts`)
- `formatCurrency(amount, currency)` — French locale formatting
- `formatDate(date)` — French locale date
- `getStatusColor(status)` / `getStatusLabel(status)` — invoice status badges
- `generateInvoiceNumber(prefix, lastNum)` — auto-numbering

## French-Specific Requirements
- All user-facing text is in French
- Legal mention on invoices: *"Auto-entrepreneur dispensé d'immatriculation au RCS et au RM. TVA non applicable, art. 293 B du CGI."*
- TVA rates: 0%, 10%, 20%
- Currency default: EUR; Pro plan adds USD, GBP
- SIRET field on both business and client profiles

## Environment Setup
Copy `.env.example` to `.env` in the `facturepro/` directory. Requires: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, Google OAuth credentials, Stripe keys (secret, publishable, webhook, price IDs), Resend API key.
