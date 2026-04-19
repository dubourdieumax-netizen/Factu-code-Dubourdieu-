"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TopBar } from "@/components/dashboard/TopBar";
import { formatCurrency, formatDate, getCategoryLabel } from "@/lib/utils";

const CATEGORIES = ["TRANSPORT", "MATERIEL", "LOGICIELS", "FORMATION", "BUREAU", "AUTRE"];

const CATEGORY_COLORS: Record<string, string> = {
  TRANSPORT: "bg-blue-100 text-blue-700",
  MATERIEL: "bg-purple-100 text-purple-700",
  LOGICIELS: "bg-indigo-100 text-indigo-700",
  FORMATION: "bg-amber-100 text-amber-700",
  BUREAU: "bg-green-100 text-green-700",
  AUTRE: "bg-gray-100 text-gray-700",
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState("ALL");
  const [filterMonth, setFilterMonth] = useState("");
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    category: "AUTRE",
    description: "",
    amount: "",
  });

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterCat !== "ALL") params.set("category", filterCat);
    if (filterMonth) params.set("month", filterMonth);
    const res = await fetch(`/api/expenses?${params}`);
    const data = await res.json();
    setExpenses(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [filterCat, filterMonth]);

  async function save() {
    if (!form.description || !form.amount) return;
    setSaving(true);
    await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }),
    });
    setSaving(false);
    setOpen(false);
    setForm({ date: new Date().toISOString().split("T")[0], category: "AUTRE", description: "", amount: "" });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Supprimer cette dépense ?")) return;
    await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    setExpenses((p) => p.filter((e) => e.id !== id));
  }

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = CATEGORIES.map((cat) => ({
    cat,
    total: expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.total > 0);

  return (
    <div>
      <TopBar title="Dépenses" />
      <div className="p-6 space-y-5">
        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-4">
          <Card className="p-5 col-span-1">
            <p className="text-sm text-gray-500 mb-1">Total dépenses</p>
            <p className="text-2xl font-semibold text-danger">{formatCurrency(total)}</p>
          </Card>
          {byCategory.slice(0, 3).map((c) => (
            <Card key={c.cat} className="p-5">
              <p className="text-sm text-gray-500 mb-1">{getCategoryLabel(c.cat)}</p>
              <p className="text-xl font-semibold text-gray-900">{formatCurrency(c.total)}</p>
            </Card>
          ))}
        </div>

        {/* Filters + Add */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >
              <option value="ALL">Toutes catégories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{getCategoryLabel(c)}</option>)}
            </select>
            <input
              type="month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
          <Button onClick={() => setOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Ajouter une dépense
          </Button>
        </div>

        {/* Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {["Date", "Catégorie", "Description", "Montant", ""].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 px-6 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <td key={j} className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                      ))}
                    </tr>
                  ))
                ) : expenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm">
                      <Receipt className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                      Aucune dépense enregistrée
                    </td>
                  </tr>
                ) : (
                  expenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-500">{formatDate(exp.date)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${CATEGORY_COLORS[exp.category] ?? "bg-gray-100 text-gray-700"}`}>
                          {getCategoryLabel(exp.category)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{exp.description}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-danger">{formatCurrency(exp.amount)}</td>
                      <td className="px-6 py-4">
                        <button onClick={() => remove(exp.id)} className="p-1.5 text-gray-300 hover:text-danger transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Add expense modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter une dépense</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
            />
            <Select value={form.category} onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}>
              <SelectTrigger label="Catégorie">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{getCategoryLabel(c)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input
              label="Description"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Ex: Abonnement Figma"
            />
            <Input
              label="Montant (€)"
              type="number"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              placeholder="0.00"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button onClick={save} loading={saving}>Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
