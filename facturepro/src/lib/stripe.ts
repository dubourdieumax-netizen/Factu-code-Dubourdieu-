import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
  typescript: true,
});

export const PLANS = {
  FREE: {
    name: "Gratuit",
    price: 0,
    priceId: null,
    features: ["3 factures/mois", "1 client", "Export PDF basique"],
    limits: { invoices: 3, clients: 1 },
  },
  STARTER: {
    name: "Starter",
    price: 9,
    priceId: process.env.STRIPE_STARTER_PRICE_ID,
    features: [
      "Factures illimitées",
      "Clients illimités",
      "PDF personnalisé avec logo",
      "Relances automatiques",
    ],
    limits: { invoices: Infinity, clients: Infinity },
  },
  PRO: {
    name: "Pro",
    price: 29,
    priceId: process.env.STRIPE_PRO_PRICE_ID,
    features: [
      "Tout Starter +",
      "Multi-devises (EUR, USD, GBP)",
      "Statistiques avancées",
      "Priorité support",
    ],
    limits: { invoices: Infinity, clients: Infinity },
  },
};
