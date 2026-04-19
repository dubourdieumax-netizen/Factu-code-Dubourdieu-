"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Download, Send, CheckCircle, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TopBar } from "@/components/dashboard/TopBar";
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from "@/lib/utils";

const STATUS_TABS = [
  { label: "Toutes", value: "ALL" },
  { label: "Brouillon", value: "DRAFT" },
  { label: "Envoyée", value: "SENT" },
  { label: "Payée", value: "PAID" },
  { label: "En retard", value: "OVERDUE" },
];

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/invoices?status=${status}`)
      .then((r) => r.json())
      .then((d) => { setInvoices(Array.isArray(d) ? d : []); setLoading(false); });
  }, [status]);

  async function markPaid(id: string) {
    await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID", paidAt: new Date().toISOString() }),
    });
    setInvoices((prev) => prev.map((inv) => inv.id === id ? { ...inv, status: "PAID" } : inv));
  }

  async function sendInvoice(id: string) {
    await fetch(`/api/invoices/${id}/send`, { method: "POST" });
    setInvoices((prev) => prev.map((inv) => inv.id === id ? { ...inv, status: "SENT" } : inv));
  }

  async function deleteInvoice(id: string) {
    if (!confirm("Supprimer cette facture ?")) return;
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  }

  const filtered = invoices.filter(
    (inv) =>
      inv.number?.toLowerCase().includes(search.toLowerCase()) ||
      inv.client?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <TopBar title="Factures" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatus(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  status === tab.value
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <Button onClick={() => router.push("/dashboard/invoices/new")} className="gap-2">
            <Plus className="w-4 h-4" /> Nouvelle facture
          </Button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Rechercher par numéro ou client…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {["N° Facture", "Client", "Date", "Échéance", "Montant", "Statut", "Actions"].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 px-6 py-3 first:rounded-tl-2xl">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="px-6 py-4">
                          <Skeleton className="h-4 w-20" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-400 text-sm">
                      Aucune facture trouvée
                    </td>
                  </tr>
                ) : (
                  filtered.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-primary">{inv.number}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{inv.client?.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{formatDate(inv.issueDate)}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{formatDate(inv.dueDate)}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(inv.total, inv.currency)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(inv.status)}`}>
                          {getStatusLabel(inv.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => router.push(`/dashboard/invoices/${inv.id}`)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                            title="Voir"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {inv.status !== "PAID" && (
                            <button
                              onClick={() => sendInvoice(inv.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="Envoyer"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          {inv.status !== "PAID" && (
                            <button
                              onClick={() => markPaid(inv.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-success hover:bg-green-50 transition-colors"
                              title="Marquer payée"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => deleteInvoice(inv.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-danger hover:bg-red-50 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
