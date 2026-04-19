import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Webhook invalide" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const { userId, plan } = session.metadata ?? {};
      if (!userId || !plan) break;

      await prisma.user.update({ where: { id: userId }, data: { plan: plan as any } });
      await prisma.subscription.upsert({
        where: { userId },
        create: {
          userId,
          plan: plan as any,
          stripeSubId: session.subscription as string,
          status: "active",
        },
        update: {
          plan: plan as any,
          stripeSubId: session.subscription as string,
          status: "active",
        },
      });
      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const user = await prisma.user.findFirst({ where: { stripeCustomerId: sub.customer as string } });
      if (!user) break;

      await prisma.subscription.updateMany({
        where: { stripeSubId: sub.id },
        data: {
          status: sub.status,
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        },
      });
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const user = await prisma.user.findFirst({ where: { stripeCustomerId: sub.customer as string } });
      if (!user) break;

      await prisma.user.update({ where: { id: user.id }, data: { plan: "FREE" } });
      await prisma.subscription.updateMany({
        where: { stripeSubId: sub.id },
        data: { status: "canceled", plan: "FREE" },
      });
      break;
    }

    case "invoice.payment_failed": {
      const inv = event.data.object as Stripe.Invoice;
      const user = await prisma.user.findFirst({ where: { stripeCustomerId: inv.customer as string } });
      if (!user) break;
      await prisma.user.update({ where: { id: user.id }, data: { plan: "FREE" } });
      break;
    }
  }

  return NextResponse.json({ received: true });
}
