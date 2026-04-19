# FacturePro

Application SaaS de facturation pour les freelances français. Construite avec Next.js 14, PostgreSQL et Stripe.

## Prérequis

- Node.js 18+
- PostgreSQL 14+
- Compte Stripe
- Compte Resend
- Compte Google Cloud (pour OAuth)

## Installation

```bash
npm install
cp .env.example .env
# Remplir les variables dans .env
```

## Variables d'environnement

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | URL de connexion PostgreSQL |
| `NEXTAUTH_SECRET` | Secret NextAuth (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | URL de l'app (`http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` | Client ID OAuth Google |
| `GOOGLE_CLIENT_SECRET` | Secret OAuth Google |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe (`sk_test_...`) |
| `STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe (`pk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe (`whsec_...`) |
| `STRIPE_STARTER_PRICE_ID` | ID prix Stripe plan Starter |
| `STRIPE_PRO_PRICE_ID` | ID prix Stripe plan Pro |
| `RESEND_API_KEY` | Clé API Resend |
| `RESEND_FROM_EMAIL` | Email d'expédition |
| `NEXT_PUBLIC_APP_URL` | URL publique de l'app |

## Base de données

```bash
npm run db:generate    # Générer le client Prisma
npm run db:migrate     # Appliquer les migrations
npm run db:seed        # Insérer les données de démo
npm run db:studio      # Ouvrir Prisma Studio
```

## Développement

```bash
npm run dev
```

Accès : [http://localhost:3000](http://localhost:3000)

**Compte démo :** `demo@facturepro.fr` / `demo1234`

## Configuration Stripe

### 1. Créer les produits

Dans [Stripe Dashboard](https://dashboard.stripe.com) → Products :
1. "FacturePro Starter" → prix récurrent 9€/mois → copier le `price_ID` → `STRIPE_STARTER_PRICE_ID`
2. "FacturePro Pro" → prix récurrent 29€/mois → copier le `price_ID` → `STRIPE_PRO_PRICE_ID`

### 2. Webhook local

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copier le whsec_... dans STRIPE_WEBHOOK_SECRET
```

Événements requis : `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

### 3. Portail client

Stripe Dashboard → Billing → Customer portal → Activer.

## Déploiement

### Vercel (Frontend)

```bash
npm i -g vercel
vercel --prod
```

Configurer toutes les variables dans Vercel Dashboard → Settings → Environment Variables.

### Railway (Base de données)

1. Créer un projet Railway avec un service PostgreSQL
2. Copier l'URL dans `DATABASE_URL`
3. `npx prisma migrate deploy`

## Architecture

```
src/
├── app/
│   ├── api/                 # Routes API REST
│   │   ├── auth/            # NextAuth
│   │   ├── invoices/        # CRUD factures + envoi email
│   │   ├── clients/         # CRUD clients
│   │   ├── expenses/        # CRUD dépenses
│   │   ├── stripe/          # Checkout, portail, webhooks
│   │   ├── dashboard/       # Données KPIs
│   │   └── stats/           # Statistiques avancées
│   ├── dashboard/           # Interface connectée (protégée)
│   ├── login/               # Connexion
│   ├── register/            # Inscription
│   └── onboarding/          # Configuration initiale (3 étapes)
├── components/
│   ├── ui/                  # Button, Card, Input, Dialog, Select…
│   └── dashboard/           # Sidebar, TopBar
├── lib/
│   ├── auth.ts              # NextAuth (Google + credentials)
│   ├── prisma.ts            # Singleton client Prisma
│   ├── stripe.ts            # Plans + client Stripe
│   ├── resend.ts            # Client email
│   ├── utils.ts             # formatCurrency, formatDate, getStatusColor…
│   └── validations.ts       # Schémas Zod
├── middleware.ts             # Protection /dashboard et /onboarding
prisma/
├── schema.prisma            # Modèles DB
└── seed.ts                  # Données de démo
```
