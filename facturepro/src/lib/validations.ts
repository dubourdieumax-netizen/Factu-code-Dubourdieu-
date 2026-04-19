import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().min(2, "Prénom requis"),
  lastName: z.string().min(2, "Nom requis"),
  email: z.string().email("Email invalide"),
  password: z.string().min(8, "Mot de passe minimum 8 caractères"),
});

export const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

export const businessSchema = z.object({
  name: z.string().min(2, "Nom requis"),
  siret: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().default("France"),
  logo: z.string().optional(),
  iban: z.string().optional(),
  bic: z.string().optional(),
  legalForm: z.enum(["AUTO_ENTREPRENEUR", "EIRL", "EURL", "SASU", "SARL", "SAS", "SA"]).default("AUTO_ENTREPRENEUR"),
  tvaNumber: z.string().optional(),
  website: z.string().optional(),
  phone: z.string().optional(),
});

export const clientSchema = z.object({
  name: z.string().min(2, "Nom requis"),
  email: z.string().email("Email invalide").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().default("France"),
  siret: z.string().optional(),
  tvaNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const invoiceItemSchema = z.object({
  description: z.string().min(1, "Description requise"),
  quantity: z.number().positive("Quantité positive"),
  unitPrice: z.number().nonnegative("Prix positif"),
  taxRate: z.number().min(0).max(100),
  total: z.number(),
});

export const invoiceSchema = z.object({
  clientId: z.string().min(1, "Client requis"),
  number: z.string().min(1, "Numéro requis"),
  issueDate: z.string(),
  dueDate: z.string(),
  items: z.array(invoiceItemSchema).min(1, "Au moins une ligne"),
  notes: z.string().optional(),
  paymentTerms: z.string().optional(),
  currency: z.string().default("EUR"),
});

export const expenseSchema = z.object({
  date: z.string(),
  category: z.enum(["TRANSPORT", "MATERIEL", "LOGICIELS", "FORMATION", "BUREAU", "AUTRE"]),
  description: z.string().min(1, "Description requise"),
  amount: z.number().positive("Montant requis"),
  receipt: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type BusinessInput = z.infer<typeof businessSchema>;
export type ClientInput = z.infer<typeof clientSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type InvoiceItemInput = z.infer<typeof invoiceItemSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
