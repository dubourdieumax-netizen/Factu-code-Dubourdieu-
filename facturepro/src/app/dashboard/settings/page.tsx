"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Save, CreditCard, ExternalLink, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TopBar } from "@/components/dashboard/TopBar";
import { PLANS } from "@/lib/stripe";
import { getPlanLabel } from "@/lib/utils";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const [business, setBusiness] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [stripeLoading, setStripeLoading] = useState(false);

  useEffect(() => {
    fetch("/api/business")
      .then((r) => r.json())
      .then((d) => d && setBusiness(d));
  }, []);

  async function saveBusiness() {
    setSaving(true);
    await fetch("/api/business", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(business),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function openPortal() {
    setStripeLoading(true);
    const res = await fetch("/api/stripe/portal", { method: "POST" });
    const { url } = await res.json();
    if (url) window.location.href = url;
    setStripeLoading(false);
  }

  async function upgrade(plan: string) {
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const { url } = await res.json();
    if (url) window.location.href = url;
  }

  const currentPlan = (session?.user as any)?.plan ?? "FREE";

  return (
    <div>
      <TopBar title="Paramètres" />
      <div className="p-6 max-w-3xl">
        <Tabs defaultValue="entreprise">
          <TabsList className="mb-6">
            <TabsTrigger value="profil">Profil</TabsTrigger>
            <TabsTrigger value="entreprise">Entreprise</TabsTrigger>
            <TabsTrigger value="facturation">Facturation</TabsTrigger>
            <TabsTrigger value="abonnement">Abonnement</TabsTrigger>
          </TabsList>

          {/* Profil */}
          <TabsContent value="profil">
            <Card>
              <CardHeader><CardTitle>Informations personnelles</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input label="Nom complet" defaultValue={session?.user?.name ?? ""} />
                <Input label="Email" type="email" defaultValue={session?.user?.email ?? ""} disabled />
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm font-medium text-gray-700 mb-3">Changer de mot de passe</p>
                  <Input label="Mot de passe actuel" type="password" placeholder="••••••••" />
                  <div className="mt-3">
                    <Input label="Nouveau mot de passe" type="password" placeholder="••••••••" />
                  </div>
                </div>
                <Button className="gap-2"><Save className="w-4 h-4" /> Enregistrer</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Entreprise */}
          <TabsContent value="entreprise">
            <Card>
              <CardHeader><CardTitle>Informations de l&apos;entreprise</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="Nom de l'entreprise"
                  value={business.name ?? ""}
                  onChange={(e) => setBusiness((p: any) => ({ ...p, name: e.target.value }))}
                />
                <Input
                  label="SIRET"
                  value={business.siret ?? ""}
                  onChange={(e) => setBusiness((p: any) => ({ ...p, siret: e.target.value }))}
                />
                <Select
                  value={business.legalForm ?? "AUTO_ENTREPRENEUR"}
                  onValueChange={(v) => setBusiness((p: any) => ({ ...p, legalForm: v }))}
                >
                  <SelectTrigger label="Forme juridique"><SelectValue /></SelectTrigger>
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
                  value={business.address ?? ""}
                  onChange={(e) => setBusiness((p: any) => ({ ...p, address: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Code postal"
                    value={business.zipCode ?? ""}
                    onChange={(e) => setBusiness((p: any) => ({ ...p, zipCode: e.target.value }))}
                  />
                  <Input
                    label="Ville"
                    value={business.city ?? ""}
                    onChange={(e) => setBusiness((p: any) => ({ ...p, city: e.target.value }))}
                  />
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm font-medium text-gray-700 mb-3">Coordonnées bancaires</p>
                  <Input
                    label="IBAN"
                    value={business.iban ?? ""}
                    onChange={(e) => setBusiness((p: any) => ({ ...p, iban: e.target.value }))}
                    placeholder="FR76 ..."
                  />
                  <div className="mt-3">
                    <Input
                      label="BIC"
                      value={business.bic ?? ""}
                      onChange={(e) => setBusiness((p: any) => ({ ...p, bic: e.target.value }))}
                      placeholder="BNPAFRPP"
                    />
                  </div>
                </div>
                <Button onClick={saveBusiness} loading={saving} className="gap-2">
                  {saved ? <><CheckCircle className="w-4 h-4" /> Enregistré</> : <><Save className="w-4 h-4" /> Enregistrer</>}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Facturation */}
          <TabsContent value="facturation">
            <Card>
              <CardHeader><CardTitle>Préférences de facturation</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input label="Préfixe de numéro de facture" defaultValue="FAC" placeholder="FAC" />
                <Input label="Conditions de paiement par défaut" defaultValue="Paiement à 30 jours" />
                <Textarea label="Mentions légales par défaut" defaultValue="Auto-entrepreneur dispensé d'immatriculation au RCS et au RM. TVA non applicable, art. 293 B du CGI." rows={3} />
                <Textarea label="Notes par défaut" rows={2} placeholder="Notes apparaissant sur toutes les factures…" />
                <Button className="gap-2"><Save className="w-4 h-4" /> Enregistrer</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Abonnement */}
          <TabsContent value="abonnement">
            <Card>
              <CardHeader>
                <CardTitle>Mon abonnement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-xl mb-6">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Plan actuel : <span className="text-primary">{getPlanLabel(currentPlan)}</span></p>
                    <p className="text-xs text-gray-500">
                      {currentPlan === "FREE" ? "Gratuit · 3 factures/mois" : currentPlan === "STARTER" ? "9€/mois · Factures illimitées" : "29€/mois · Toutes fonctionnalités"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { id: "STARTER", name: "Starter", price: "9€/mois", features: ["Factures illimitées", "Relances auto"] },
                    { id: "PRO", name: "Pro", price: "29€/mois", features: ["Multi-devises", "Stats avancées"] },
                  ].filter((p) => p.id !== currentPlan).map((plan) => (
                    <div key={plan.id} className="border border-gray-100 rounded-xl p-4">
                      <p className="font-semibold text-gray-900">{plan.name}</p>
                      <p className="text-primary font-medium text-sm">{plan.price}</p>
                      <ul className="mt-2 space-y-1">
                        {plan.features.map((f) => <li key={f} className="text-xs text-gray-500">✓ {f}</li>)}
                      </ul>
                      <Button size="sm" className="w-full mt-3" onClick={() => upgrade(plan.id)}>
                        Passer {plan.name}
                      </Button>
                    </div>
                  ))}
                </div>

                {currentPlan !== "FREE" && (
                  <Button variant="outline" className="gap-2" onClick={openPortal} loading={stripeLoading}>
                    <ExternalLink className="w-4 h-4" /> Gérer mon abonnement
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
