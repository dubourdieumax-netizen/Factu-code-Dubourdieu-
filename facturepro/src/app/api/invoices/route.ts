import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { invoiceSchema } from "@/lib/validations";
import { generateInvoiceNumber } from "@/lib/utils";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const userId = (session.user as any).id;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const clientId = searchParams.get("clientId");

  const where: any = { userId };
  if (status && status !== "ALL") where.status = status;
  if (clientId) where.clientId = clientId;

  const invoices = await prisma.invoice.findMany({
    where,
    include: { client: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(invoices);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const userId = (session.user as any).id;

  try {
    const body = await req.json();
    const data = invoiceSchema.parse(body);

    const lastInvoice = await prisma.invoice.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const business = await prisma.business.findUnique({ where: { userId } });
    const prefix = business?.name?.substring(0, 3).toUpperCase() ?? "FAC";
    const lastNum = lastInvoice
      ? parseInt(lastInvoice.number.split("-").pop() ?? "0")
      : 0;

    const subtotal = data.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const taxTotal = data.items.reduce(
      (s, i) => s + (i.unitPrice * i.quantity * i.taxRate) / 100,
      0
    );
    const total = subtotal + taxTotal;

    const invoice = await prisma.invoice.create({
      data: {
        userId,
        clientId: data.clientId,
        number: data.number || generateInvoiceNumber(prefix, lastNum),
        status: "DRAFT",
        issueDate: new Date(data.issueDate),
        dueDate: new Date(data.dueDate),
        subtotal,
        taxTotal,
        total,
        notes: data.notes,
        paymentTerms: data.paymentTerms,
        currency: data.currency,
        items: {
          create: data.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            taxRate: item.taxRate,
            total: item.quantity * item.unitPrice * (1 + item.taxRate / 100),
          })),
        },
      },
      include: { client: true, items: true },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") {
      return NextResponse.json({ error: err.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
