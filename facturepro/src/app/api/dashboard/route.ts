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
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const [
    allInvoices,
    monthInvoices,
    clientsCount,
    recentInvoices,
    chartData,
  ] = await Promise.all([
    prisma.invoice.findMany({ where: { userId }, select: { status: true, total: true } }),
    prisma.invoice.findMany({
      where: { userId, issueDate: { gte: monthStart, lte: monthEnd } },
      select: { total: true, status: true },
    }),
    prisma.client.count({ where: { userId } }),
    prisma.invoice.findMany({
      where: { userId },
      include: { client: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    Promise.all(
      Array.from({ length: 6 }, (_, i) => {
        const d = subMonths(now, 5 - i);
        return prisma.invoice.aggregate({
          where: {
            userId,
            status: "PAID",
            paidAt: { gte: startOfMonth(d), lte: endOfMonth(d) },
          },
          _sum: { total: true },
        }).then((r) => ({
          month: new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(d),
          revenue: r._sum.total ?? 0,
        }));
      })
    ),
  ]);

  const paid = allInvoices.filter((i) => i.status === "PAID");
  const pending = allInvoices.filter((i) => i.status === "SENT" || i.status === "OVERDUE");
  const monthRevenue = monthInvoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.total, 0);

  return NextResponse.json({
    monthRevenue,
    pendingCount: pending.length,
    pendingAmount: pending.reduce((s, i) => s + i.total, 0),
    paidCount: paid.length,
    clientsCount,
    recentInvoices,
    chartData,
  });
}
