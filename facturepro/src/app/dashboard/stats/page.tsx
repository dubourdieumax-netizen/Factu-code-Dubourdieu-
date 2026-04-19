"use client";
import { useEffect, useState } from "react";
import { TrendingUp, Clock, CheckCircle, XCircle, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TopBar } from "@/components/dashboard/TopBar";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function StatsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  const kpis = data ? [
    { label: "Revenus totaux", value: formatCurrency(data.totalRevenue), icon: TrendingUp, color: "text-primary", bg: "bg-primary/10" },
    { label: "Dépenses totales", value: formatCurrency(data.totalExpenses), icon: XCircle, color: "text-danger", bg: "bg-red-50" },
    { label: "Bénéfice net", value: formatCurrency(data.totalRevenue - data.totalExpenses), icon: CheckCircle, color: "text-success", bg: "bg-green-50" },
    { label: "Délai paiement moy.", value: `${data.avgPaymentDelay} jours`, icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
  ] : [];

  return (
    <div>
      <TopBar title="Statistiques" />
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
                        <p className={`text-xl font-semibold ${kpi.color}`}>{kpi.value}</p>
                      </div>
                      <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                        <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
          }
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Revenue by month */}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Revenus par mois (12 derniers mois)</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? <Skeleton className="h-56" /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data?.monthlyRevenue} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}€`} />
                    <Tooltip
                      formatter={(value: any) => [formatCurrency(Number(value)), "Revenus"]}
                      contentStyle={{ borderRadius: 12, border: "1px solid #E5E7EB" }}
                    />
                    <Bar dataKey="revenue" fill="#6366F1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Revenue by client */}
          <Card>
            <CardHeader>
              <CardTitle>Revenus par client</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? <Skeleton className="h-48" /> : data?.clientRevenue?.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Aucune donnée</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={data?.clientRevenue} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                      {data?.clientRevenue?.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Stats summary */}
          <Card>
            <CardHeader>
              <CardTitle>Résumé</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? <Skeleton className="h-48" /> : (
                <>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-success" />
                      <span className="text-sm text-gray-700">Factures payées</span>
                    </div>
                    <span className="font-semibold text-success">{data?.paidCount}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span className="text-sm text-gray-700">Factures impayées</span>
                    </div>
                    <span className="font-semibold text-amber-600">{data?.unpaidCount}</span>
                  </div>
                  {data?.bestClient && (
                    <div className="flex items-center justify-between p-3 bg-primary/5 rounded-xl">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-primary" />
                        <span className="text-sm text-gray-700">Meilleur client</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-primary">{data.bestClient.name}</p>
                        <p className="text-xs text-gray-500">{formatCurrency(data.bestClient.value)}</p>
                      </div>
                    </div>
                  )}
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-500">Taux de recouvrement</span>
                      <span className="font-semibold text-gray-900">
                        {data?.paidCount + data?.unpaidCount > 0
                          ? Math.round((data.paidCount / (data.paidCount + data.unpaidCount)) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-success h-2 rounded-full transition-all"
                        style={{
                          width: `${data?.paidCount + data?.unpaidCount > 0
                            ? (data.paidCount / (data.paidCount + data.unpaidCount)) * 100
                            : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
