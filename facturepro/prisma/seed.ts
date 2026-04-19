import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Demo user
  const hash = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@facturepro.fr" },
    update: {},
    create: {
      email: "demo@facturepro.fr",
      name: "Marie Dupont",
      password: hash,
      plan: "STARTER",
      onboardingDone: true,
    },
  });

  // Business
  await prisma.business.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      name: "Marie Dupont Design",
      siret: "123 456 789 00012",
      address: "12 rue des Lilas",
      city: "Paris",
      zipCode: "75001",
      legalForm: "AUTO_ENTREPRENEUR",
      iban: "FR76 3000 6000 0112 3456 7890 189",
      bic: "BNPAFRPP",
    },
  });

  // Clients
  const c1 = await prisma.client.upsert({
    where: { id: "client-demo-1" },
    update: {},
    create: {
      id: "client-demo-1",
      userId: user.id,
      name: "StartupXYZ",
      email: "contact@startupxyz.fr",
      phone: "+33 1 23 45 67 89",
      address: "42 avenue de la République",
      city: "Lyon",
      zipCode: "69001",
    },
  });

  const c2 = await prisma.client.upsert({
    where: { id: "client-demo-2" },
    update: {},
    create: {
      id: "client-demo-2",
      userId: user.id,
      name: "AgenceParis",
      email: "direction@agenceparis.fr",
      phone: "+33 6 98 76 54 32",
      address: "8 boulevard Haussmann",
      city: "Paris",
      zipCode: "75009",
    },
  });

  // Invoices
  const inv1 = await prisma.invoice.upsert({
    where: { id: "invoice-demo-1" },
    update: {},
    create: {
      id: "invoice-demo-1",
      userId: user.id,
      clientId: c1.id,
      number: "MDD-2026-0001",
      status: "PAID",
      issueDate: new Date("2026-01-15"),
      dueDate: new Date("2026-02-15"),
      subtotal: 2000,
      taxTotal: 0,
      total: 2000,
      currency: "EUR",
      paidAt: new Date("2026-02-01"),
      notes: "Merci pour votre confiance !",
      paymentTerms: "Paiement à 30 jours",
    },
  });

  await prisma.invoiceItem.upsert({
    where: { id: "item-demo-1" },
    update: {},
    create: {
      id: "item-demo-1",
      invoiceId: inv1.id,
      description: "Design d'interface — Sprint 1",
      quantity: 10,
      unitPrice: 200,
      taxRate: 0,
      total: 2000,
    },
  });

  const inv2 = await prisma.invoice.upsert({
    where: { id: "invoice-demo-2" },
    update: {},
    create: {
      id: "invoice-demo-2",
      userId: user.id,
      clientId: c2.id,
      number: "MDD-2026-0002",
      status: "SENT",
      issueDate: new Date("2026-03-10"),
      dueDate: new Date("2026-04-10"),
      subtotal: 3500,
      taxTotal: 0,
      total: 3500,
      currency: "EUR",
      sentAt: new Date("2026-03-10"),
      paymentTerms: "Paiement à 30 jours",
    },
  });

  await prisma.invoiceItem.upsert({
    where: { id: "item-demo-2" },
    update: {},
    create: {
      id: "item-demo-2",
      invoiceId: inv2.id,
      description: "Refonte site web — Identité visuelle",
      quantity: 1,
      unitPrice: 3500,
      taxRate: 0,
      total: 3500,
    },
  });

  // Expenses
  const expData = [
    { category: "LOGICIELS" as const, description: "Figma Pro", amount: 15 },
    { category: "MATERIEL" as const, description: "Nouveau clavier", amount: 129 },
    { category: "FORMATION" as const, description: "Cours UX Design", amount: 299 },
    { category: "TRANSPORT" as const, description: "Train Lyon-Paris", amount: 87 },
  ];

  for (const exp of expData) {
    await prisma.expense.create({
      data: { userId: user.id, date: new Date(), ...exp },
    }).catch(() => {});
  }

  console.log("✅ Seed completed — demo@facturepro.fr / demo1234");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
