import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "EUR"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date));
}

export function generateInvoiceNumber(prefix = "FAC", lastNumber = 0): string {
  const year = new Date().getFullYear();
  const num = String(lastNumber + 1).padStart(4, "0");
  return `${prefix}-${year}-${num}`;
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    SENT: "Envoyée",
    PAID: "Payée",
    OVERDUE: "En retard",
  };
  return labels[status] ?? status;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-600",
    SENT: "bg-blue-100 text-blue-600",
    PAID: "bg-green-100 text-green-600",
    OVERDUE: "bg-red-100 text-red-600",
  };
  return colors[status] ?? "bg-gray-100 text-gray-600";
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    TRANSPORT: "Transport",
    MATERIEL: "Matériel",
    LOGICIELS: "Logiciels",
    FORMATION: "Formation",
    BUREAU: "Bureau",
    AUTRE: "Autre",
  };
  return labels[category] ?? category;
}

export function getPlanLabel(plan: string): string {
  const labels: Record<string, string> = {
    FREE: "Gratuit",
    STARTER: "Starter",
    PRO: "Pro",
  };
  return labels[plan] ?? plan;
}
