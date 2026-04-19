"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { TopBar } from "@/components/dashboard/TopBar";
import { formatCurrency, generateInvoiceNumber } from "@/lib/utils";

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  total: number;
}

const emptyItem = (): LineItem => ({ description: "", quantity: 1, unitPrice: 0, taxRate: 20, total: 0 });

export default function NewInvoicePage() {
  const router = useRouter();
  const [clients, setClients] = useState<any[]>([]);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [clientId, setClientId] = useState("");
  const [number, setNumber] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
  });
  const [notes, setNotes] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("Paiement à 30 jours");
  const [currency, setCurrency] = useState("EUR");
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);

  useEffect(() => {
    fetch("/api/clients").then((r) => r.json()).then(setClients);
    fetch("/api/business").then((r) => r.json()).then((b) => {
      setBusiness(b);
      if (b) setNumber(generateInvoiceNumber(b.name?.substring(0, 3).toUpperCase() ?? "FAC"));
    });
  }, []);

  function updateItem(i: number, field: keyof LineItem, value: any) {
    setItems((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: value };
      const q = field === "quantity" ? value : next[i].quantity;
      const p = field === "unitPrice" ? value : next[i].unitPrice;
      const t = field === "taxRate" ? value : next[i].taxRate;
      next[i].total = q * p;
      return next;
    });
  }

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const taxTotal = items.reduce((s, i) => s + (i.quantity * i.unitPrice * i.taxRate) / 100, 0);
  const total = subtotal + taxTotal;

  const selectedClient = clients.find((c) => c.id === clientId);

  async function save(andSend = false) {
    setLoading(true);
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, number, issueDate, dueDate, notes, paymentTerms, currency, items }),
    });
    const inv = await res.json();
    if (andSend && inv.id) {
      await fetch(`/api/invoices/${inv.id}/send`, { method: "POST" });
    }
    setLoading(false);
    router.push("/dashboard/invoices");
  }

  return (
    <div>
      <TopBar title="Nouvelle facture" />
      <div className="p-6">
        <div className="grid grid-cols-2 gap-6">
          {/* LEFT: Form */}
          <div className="space-y-5">
            {/* Client */}
            <Card className="p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Informations de facturation</h3>
              <div className="space-y-4">
                <Select value={clientId} onValueChange={setClientId}>
                  <SelectTrigger label="Client">
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                    <button
                      className="w-full text-left px-2 py-2 text-sm text-primary hover:bg-gray-50 rounded-lg flex items-center gap-1"
                      onClick={() => router.push("/dashboard/clients")}
                    >
                      <Plus className="w-3.5 h-3.5" /> Nouveau client
                    </button>
                  </SelectContent>
                </Select>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="N° Facture"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                  />
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger label="Devise">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Date d'émission"
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                  <Input
                    label="Date d'échéance"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
            </Card>

            {/* Line items */}
            <Card className="p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Prestations</h3>
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 mb-1">
                  <div className="col-span-4">Description</div>
                  <div className="col-span-2">Qté</div>
                  <div className="col-span-2">P.U. HT</div>
                  <div className="col-span-2">TVA %</div>
                  <div className="col-span-1">Total</div>
                  <div className="col-span-1" />
                </div>
                {items.map((item, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-start">
                    <div className="col-span-4">
                      <input
                        value={item.description}
                        onChange={(e) => updateItem(i, "description", e.target.value)}
                        placeholder="Description"
                        className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(i, "quantity", parseFloat(e.target.value) || 0)}
                        className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(i, "unitPrice", parseFloat(e.target.value) || 0)}
                        className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <select
                        value={item.taxRate}
                        onChange={(e) => updateItem(i, "taxRate", parseFloat(e.target.value))}
                        className="h-9 w-full rounded-xl border border-gray-200 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      >
                        <option value={0}>0%</option>
                        <option value={10}>10%</option>
                        <option value={20}>20%</option>
                      </select>
                    </div>
                    <div className="col-span-1 flex items-center h-9 text-sm font-medium text-gray-700">
                      {formatCurrency(item.quantity * item.unitPrice, currency)}
                    </div>
                    <div className="col-span-1 flex items-center h-9">
                      {items.length > 1 && (
                        <button
                          onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))}
                          className="text-gray-300 hover:text-danger transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setItems((p) => [...p, emptyItem()])}
                  className="gap-1 text-primary hover:text-primary"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter une ligne
                </Button>
              </div>

              {/* Totals */}
              <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Sous-total HT</span>
                  <span>{formatCurrency(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>TVA</span>
                  <span>{formatCurrency(taxTotal, currency)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-gray-900 pt-2 border-t border-gray-100">
                  <span>Total TTC</span>
                  <span className="text-primary">{formatCurrency(total, currency)}</span>
                </div>
              </div>
            </Card>

            {/* Notes */}
            <Card className="p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Notes & conditions</h3>
              <div className="space-y-3">
                <Textarea
                  label="Notes"
                  placeholder="Informations complémentaires…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
                <Input
                  label="Conditions de paiement"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                />
                <p className="text-xs text-gray-400">
                  Mention légale : &quot;Auto-entrepreneur dispensé d&apos;immatriculation au RCS et au RM. TVA non applicable, art. 293 B du CGI.&quot;
                </p>
              </div>
            </Card>
          </div>

          {/* RIGHT: Live preview */}
          <div className="sticky top-6 self-start">
            <Card className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">FACTURE</p>
                  <p className="text-xl font-semibold text-gray-900">{number || "—"}</p>
                </div>
                {business?.logo ? (
                  <img src={business.logo} alt="logo" className="h-12 object-contain" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">{business?.name?.[0] ?? "F"}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-medium text-gray-400 mb-1">DE</p>
                  <p className="font-medium text-gray-900">{business?.name ?? "Votre entreprise"}</p>
                  <p className="text-gray-500">{business?.address}</p>
                  <p className="text-gray-500">{business?.zipCode} {business?.city}</p>
                  {business?.siret && <p className="text-gray-500 text-xs mt-1">SIRET: {business.siret}</p>}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 mb-1">POUR</p>
                  {selectedClient ? (
                    <>
                      <p className="font-medium text-gray-900">{selectedClient.name}</p>
                      <p className="text-gray-500">{selectedClient.address}</p>
                      <p className="text-gray-500">{selectedClient.zipCode} {selectedClient.city}</p>
                    </>
                  ) : (
                    <p className="text-gray-400 text-xs">Sélectionner un client</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-400">Émission</p>
                  <p className="text-gray-700">{issueDate}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Échéance</p>
                  <p className="text-gray-700">{dueDate}</p>
                </div>
              </div>

              {/* Items preview */}
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 text-gray-500 font-medium">Description</th>
                      <th className="text-right px-3 py-2 text-gray-500 font-medium">Total HT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {items.filter((i) => i.description).map((item, i) => (
                      <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                        <td className="px-3 py-2 text-gray-700">{item.description} × {item.quantity}</td>
                        <td className="px-3 py-2 text-right text-gray-700">{formatCurrency(item.quantity * item.unitPrice, currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Sous-total HT</span><span>{formatCurrency(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>TVA</span><span>{formatCurrency(taxTotal, currency)}</span>
                </div>
                <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-100 text-base">
                  <span>Total TTC</span><span className="text-primary">{formatCurrency(total, currency)}</span>
                </div>
              </div>

              {business?.iban && (
                <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500">
                  <p className="font-medium text-gray-700 mb-1">Coordonnées bancaires</p>
                  <p>IBAN : {business.iban}</p>
                  {business.bic && <p>BIC : {business.bic}</p>}
                </div>
              )}

              <p className="text-xs text-gray-400">
                Auto-entrepreneur dispensé d&apos;immatriculation au RCS et au RM. TVA non applicable, art. 293 B du CGI.
              </p>
            </Card>

            <div className="flex gap-3 mt-4">
              <Button variant="outline" className="flex-1 gap-2" onClick={() => save(false)} loading={loading}>
                <Save className="w-4 h-4" /> Brouillon
              </Button>
              <Button className="flex-1 gap-2" onClick={() => save(true)} loading={loading}>
                <Send className="w-4 h-4" /> Envoyer
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
