"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Building2, CreditCard, Star, ChevronRight, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

const STEPS = [
  { id: 1, title: "Votre entreprise", icon: Building2 },
  { id: 2, title: "Coordonnées bancaires", icon: CreditCard },
  { id: 3, title: "Choisir votre plan", icon: Star },
];

const PLANS = [
  { id: "FREE", name: "Gratuit", price: "0€/mois", features: ["3 factures/mois", "1 client"] },
  { id: "STARTER", name: "Starter", price: "9€/mois", features: ["Factures illimitées", "Clients illimités", "Relances auto"], popular: true },
  { id: "PRO", name: "Pro", price: "29€/mois", features: ["Tout Starter +", "Multi-devises", "Stats avancées"] },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("FREE");
  const [business, setBusiness] = useState({
    name: "", siret: "", address: "", city: "", zipCode: "", legalForm: "AUTO_ENTREPRENEUR", iban: "", bic: "",
  });

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  async function handleFinish() {
    setLoading(true);
    await fetch("/api/business", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(business),
    });

    if (selectedPlan !== "FREE") {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
    }

    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">FacturePro</span>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">
            Étape {step} sur {STEPS.length} — {STEPS[step - 1].title}
          </h1>
        </div>

        <div className="mb-8">
          <Progress value={progress} />
          <div className="flex justify-between mt-2">
            {STEPS.map((s) => (
              <span key={s.id} className={`text-xs font-medium ${s.id <= step ? "text-primary" : "text-gray-400"}`}>
                {s.title}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          {step === 1 && (
            <div className="space-y-4">
              <Input
                label="Nom de l'entreprise / prénom nom"
                placeholder="Marie Dupont"
                value={business.name}
                onChange={(e) => setBusiness((p) => ({ ...p, name: e.target.value }))}
              />
              <Input
                label="SIRET (optionnel)"
                placeholder="123 456 789 00012"
                value={business.siret}
                onChange={(e) => setBusiness((p) => ({ ...p, siret: e.target.value }))}
              />
              <Select
                value={business.legalForm}
                onValueChange={(v) => setBusiness((p) => ({ ...p, legalForm: v }))}
              >
                <SelectTrigger label="Forme juridique">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AUTO_ENTREPRENEUR">Auto-entrepreneur</SelectItem>
                  <SelectItem value="EIRL">EIRL</SelectItem>
                  <SelectItem value="EURL">EURL</SelectItem>
                  <SelectItem value="SASU">SASU</SelectItem>
                  <SelectItem value="SARL">SARL</SelectItem>
                  <SelectItem value="SAS">SAS</SelectItem>
                </SelectContent>
              </Select>
              <Input
                label="Adresse"
                placeholder="12 rue des Lilas"
                value={business.address}
                onChange={(e) => setBusiness((p) => ({ ...p, address: e.target.value }))}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Code postal"
                  placeholder="75001"
                  value={business.zipCode}
                  onChange={(e) => setBusiness((p) => ({ ...p, zipCode: e.target.value }))}
                />
                <Input
                  label="Ville"
                  placeholder="Paris"
                  value={business.city}
                  onChange={(e) => setBusiness((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 mb-4">Ces informations apparaîtront sur vos factures pour faciliter les virements.</p>
              <Input
                label="IBAN"
                placeholder="FR76 3000 6000 0112 3456 7890 189"
                value={business.iban}
                onChange={(e) => setBusiness((p) => ({ ...p, iban: e.target.value }))}
              />
              <Input
                label="BIC / SWIFT"
                placeholder="BNPAFRPP"
                value={business.bic}
                onChange={(e) => setBusiness((p) => ({ ...p, bic: e.target.value }))}
              />
              <div className="p-3 bg-blue-50 rounded-xl text-sm text-blue-700">
                Vos coordonnées bancaires sont chiffrées et sécurisées. Elles ne sont visibles que sur vos factures.
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              {PLANS.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedPlan === plan.id
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{plan.name}</span>
                        {plan.popular && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                            Populaire
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{plan.features.join(" · ")}</p>
                    </div>
                    <span className={`text-sm font-semibold ${selectedPlan === plan.id ? "text-primary" : "text-gray-900"}`}>
                      {plan.price}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-6">
          {step > 1 ? (
            <Button variant="ghost" onClick={() => setStep(step - 1)} className="gap-1">
              <ChevronLeft className="w-4 h-4" /> Précédent
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => router.push("/dashboard")}>
              Passer
            </Button>
          )}

          {step < STEPS.length ? (
            <Button onClick={() => setStep(step + 1)} className="gap-1">
              Suivant <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleFinish} loading={loading}>
              {selectedPlan !== "FREE" ? "Choisir ce plan →" : "Accéder au tableau de bord →"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
