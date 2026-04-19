import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfMonth, endOfMonth, subMonths } from "date-fns";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const userId = (session.user as any).id;

  const now = new Date();

  const [invoices, expenses, monthlyRevenue, clientRevenue] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId },
      select: {
        status: true, total: true, issueDate: true, dueDate: true, paidAt: true,
        client: { select: { name: true } },
      },
    }),
    prisma.expense.aggregate({ where: { userId }, _sum: { amount: true } }),
    Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const d = subMonths(now, 11 - i);
        return prisma.invoice.aggregate({
          where: { userId, status: "PAID", paidAt: { gte: startOfMonth(d), lte: endOfMonth(d) } },
          _sum: { total: true },
        }).then((r) => ({
          month: new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit" }).format(d),
          revenue: r._sum.total ?? 0,
        }));
      })
    ),
    prisma.invoice.groupBy({
      by: ["clientId"],
      where: { userId, status: "PAID" },
      _sum: { total: true },
      orderBy: { _sum: { total: "desc" } },
      take: 5,
    }).then(async (groups) => {
      const clients = await prisma.client.findMany({
        where: { id: { in: groups.map((g) => g.clientId) } },
        select: { id: true, name: true },
      });
      return groups.map((g) => ({
        name: clients.find((c) => c.id === g.clientId)?.name ?? "Inconnu",
        value: g._sum.total ?? 0,
      }));
    }),
  ]);

  const paid = invoices.filter((i) => i.status === "PAID");
  const unpaid = invoices.filter((i) => i.status !== "PAID" && i.status !== "DRAFT");
  const avgDelay = paid.filter((i) => i.paidAt).reduce((sum, inv) => {
    const days = Math.round((new Date(inv.paidAt!).getTime() - new Date(inv.issueDate).getTime()) / 86400000);
    return sum + days;
  }, 0) / (paid.length || 1);

  return NextResponse.json({
    totalRevenue: paid.reduce((s, i) => s + i.total, 0),
    totalExpenses: expenses._sum.amount ?? 0,
    paidCount: paid.length,
    unpaidCount: unpaid.length,
    avgPaymentDelay: Math.round(avgDelay),
    monthlyRevenue,
    clientRevenue,
    bestClient: clientRevenue[0] ?? null,
  });
}
