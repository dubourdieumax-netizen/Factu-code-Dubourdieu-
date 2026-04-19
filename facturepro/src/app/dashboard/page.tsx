"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrendingUp, Clock, CheckCircle, Users, Plus, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TopBar } from "@/components/dashboard/TopBar";
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface DashboardData {
  monthRevenue: number;
  pendingCount: number;
  pendingAmount: number;
  paidCount: number;
  clientsCount: number;
  recentInvoices: any[];
  chartData: { month: string; revenue: number }[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  const kpis = data
    ? [
        { label: "Revenus ce mois", value: formatCurrency(data.monthRevenue), icon: TrendingUp, color: "text-primary", bg: "bg-primary/10" },
        { label: "En attente", value: `${data.pendingCount} · ${formatCurrency(data.pendingAmount)}`, icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
        { label: "Factures payées", value: String(data.paidCount), icon: CheckCircle, color: "text-success", bg: "bg-green-50" },
        { label: "Clients actifs", value: String(data.clientsCount), icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
      ]
    : [];

  return (
    <div>
      <TopBar title="Tableau de bord" />
      <div className="p-6 space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
            : kpis.map((kpi) => (
                <Card key={kpi.label}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">{kpi.label}</p>
                        <p className={`text-2xl font-semibold ${kpi.color}`}>{kpi.value}</p>
                      </div>
                      <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                        <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Revenue chart */}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Revenus des 6 derniers mois</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-48" />
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data?.chartData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}€`} />
                    <Tooltip
                      formatter={(value: any) => [formatCurrency(Number(value)), "Revenus"]}
                      contentStyle={{ borderRadius: 12, border: "1px solid #E5E7EB", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                    />
                    <Bar dataKey="revenue" fill="#6366F1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start gap-2" onClick={() => router.push("/dashboard/invoices/new")}>
                <Plus className="w-4 h-4" /> Nouvelle facture
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2" onClick={() => router.push("/dashboard/clients")}>
                <Users className="w-4 h-4" /> Nouveau client
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2" onClick={() => router.push("/dashboard/expenses")}>
                <Plus className="w-4 h-4" /> Ajouter dépense
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent invoices */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Factures récentes</CardTitle>
            <Link href="/dashboard/invoices" className="text-sm text-primary hover:underline flex items-center gap-1">
              Voir tout <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}
              </div>
            ) : data?.recentInvoices?.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-sm">Aucune facture pour le moment</p>
                <Button className="mt-3" size="sm" onClick={() => router.push("/dashboard/invoices/new")}>
                  Créer ma première facture
                </Button>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Numéro", "Client", "Date", "Montant", "Statut"].map((h) => (
                      <th key={h} className="text-left text-xs font-medium text-gray-500 pb-3 first:pl-0">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data?.recentInvoices?.map((inv: any) => (
                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => router.push(`/dashboard/invoices/${inv.id}`)}>
                      <td className="py-3 text-sm font-medium text-gray-900">{inv.number}</td>
                      <td className="py-3 text-sm text-gray-600">{inv.client?.name}</td>
                      <td className="py-3 text-sm text-gray-500">{formatDate(inv.issueDate)}</td>
                      <td className="py-3 text-sm font-medium text-gray-900">{formatCurrency(inv.total, inv.currency)}</td>
                      <td className="py-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(inv.status)}`}>
                          {getStatusLabel(inv.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
