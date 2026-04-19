"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Send, CheckCircle, Trash2, ArrowLeft, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TopBar } from "@/components/dashboard/TopBar";
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from "@/lib/utils";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/invoices/${id}`)
      .then((r) => r.json())
      .then((d) => { setInvoice(d); setLoading(false); });
  }, [id]);

  async function markPaid() {
    await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID", paidAt: new Date().toISOString() }),
    });
    setInvoice((p: any) => ({ ...p, status: "PAID" }));
  }

  async function sendInvoice() {
    await fetch(`/api/invoices/${id}/send`, { method: "POST" });
    setInvoice((p: any) => ({ ...p, status: "SENT" }));
  }

  async function deleteInvoice() {
    if (!confirm("Supprimer cette facture ?")) return;
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    router.push("/dashboard/invoices");
  }

  if (loading) return (
    <div>
      <TopBar />
      <div className="p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
    </div>
  );

  if (!invoice) return null;

  return (
    <div>
      <TopBar title={`Facture ${invoice.number}`} />
      <div className="p-6 space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> Retour
          </Button>
          <div className="flex gap-2">
            {invoice.status !== "PAID" && (
              <>
                <Button variant="outline" size="sm" className="gap-2" onClick={sendInvoice}>
                  <Send className="w-4 h-4" /> Envoyer
                </Button>
                <Button size="sm" className="gap-2" onClick={markPaid}>
                  <CheckCircle className="w-4 h-4" /> Marquer payée
                </Button>
              </>
            )}
            <Button variant="destructive" size="sm" className="gap-2" onClick={deleteInvoice}>
              <Trash2 className="w-4 h-4" /> Supprimer
            </Button>
          </div>
        </div>

        <Card className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">FACTURE</p>
              <h1 className="text-2xl font-semibold text-gray-900">{invoice.number}</h1>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium mt-2 ${getStatusColor(invoice.status)}`}>
                {getStatusLabel(invoice.status)}
              </span>
            </div>
            <div className="text-right">
              <p className="text-3xl font-semibold text-primary">{formatCurrency(invoice.total, invoice.currency)}</p>
              <p className="text-sm text-gray-500 mt-1">TTC</p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Calendar className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Date d&apos;émission</p>
                <p className="text-sm font-medium text-gray-700">{formatDate(invoice.issueDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Calendar className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Échéance</p>
                <p className="text-sm font-medium text-gray-700">{formatDate(invoice.dueDate)}</p>
              </div>
            </div>
          </div>

          {/* Client */}
          <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
            <User className="w-4 h-4 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-400">Client</p>
              <p className="text-sm font-medium text-gray-700">{invoice.client?.name}</p>
              {invoice.client?.email && <p className="text-xs text-gray-500">{invoice.client.email}</p>}
              {invoice.client?.address && <p className="text-xs text-gray-500">{invoice.client.address}, {invoice.client.city}</p>}
            </div>
          </div>

          {/* Items */}
          <div className="border border-gray-100 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Description</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Qté</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">P.U. HT</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">TVA</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Total HT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {invoice.items?.map((item: any, i: number) => (
                  <tr key={item.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/30"}>
                    <td className="px-4 py-3 text-gray-700">{item.description}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{item.quantity}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(item.unitPrice, invoice.currency)}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{item.taxRate}%</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-700">{formatCurrency(item.quantity * item.unitPrice, invoice.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Sous-total HT</span>
                <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>TVA</span>
                <span>{formatCurrency(invoice.taxTotal, invoice.currency)}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-200 text-base">
                <span>Total TTC</span>
                <span className="text-primary">{formatCurrency(invoice.total, invoice.currency)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs font-medium text-gray-500 mb-1">Notes</p>
              <p className="text-sm text-gray-700">{invoice.notes}</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
