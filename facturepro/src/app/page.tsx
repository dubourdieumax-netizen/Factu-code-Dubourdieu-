import Link from "next/link";
import { CheckCircle, Zap, Bell, FileText, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: FileText,
    title: "Factures professionnelles",
    desc: "Créez des factures conformes à la législation française en quelques clics. PDF soignés avec votre logo.",
  },
  {
    icon: Zap,
    title: "Suivi des paiements",
    desc: "Visualisez vos revenus en temps réel. Identifiez les factures impayées et agissez rapidement.",
  },
  {
    icon: Bell,
    title: "Relances automatiques",
    desc: "Oubliez les relances manuelles. FacturePro envoie des rappels automatiques à vos clients.",
  },
];

const plans = [
  {
    name: "Gratuit",
    price: "0€",
    period: "/mois",
    features: ["3 factures/mois", "1 client", "Export PDF basique"],
    cta: "Commencer",
    href: "/register",
    highlight: false,
  },
  {
    name: "Starter",
    price: "9€",
    period: "/mois",
    features: ["Factures illimitées", "Clients illimités", "PDF personnalisé avec logo", "Relances automatiques"],
    cta: "Essayer 14 jours gratuit",
    href: "/register?plan=STARTER",
    highlight: true,
    badge: "Le plus populaire",
  },
  {
    name: "Pro",
    price: "29€",
    period: "/mois",
    features: ["Tout Starter +", "Multi-devises (EUR, USD, GBP)", "Statistiques avancées", "Priorité support"],
    cta: "Passer Pro",
    href: "/register?plan=PRO",
    highlight: false,
  },
];

const testimonials = [
  {
    name: "Sophie Martin",
    role: "Designer graphique freelance",
    avatar: "SM",
    content: "FacturePro a transformé ma gestion administrative. Je passe 10x moins de temps sur la facturation !",
    stars: 5,
  },
  {
    name: "Thomas Leroy",
    role: "Développeur web indépendant",
    avatar: "TL",
    content: "Les relances automatiques m'ont permis de réduire mes délais de paiement de 30 jours à 8 jours en moyenne.",
    stars: 5,
  },
  {
    name: "Camille Dubois",
    role: "Consultante marketing",
    avatar: "CD",
    content: "Interface claire, factures professionnelles, et un support réactif. Exactement ce dont j'avais besoin.",
    stars: 5,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">FacturePro</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              Connexion
            </Link>
            <Button asChild size="sm">
              <Link href="/register">Commencer gratuitement</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-8">
          <Zap className="w-3.5 h-3.5" />
          Nouveau : Relances automatiques disponibles
        </div>
        <h1 className="text-5xl md:text-6xl font-semibold text-gray-900 leading-tight mb-6">
          Facturez en 2 minutes,<br />
          <span className="text-primary">soyez payé plus vite</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
          L&apos;outil de facturation pensé pour les freelances français. Conforme à la législation, simple à utiliser, et gratuit pour commencer.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg">
            <Link href="/register" className="gap-2">
              Commencer gratuitement <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">Se connecter</Link>
          </Button>
        </div>
        <p className="text-sm text-gray-400 mt-4">Aucune carte bancaire requise · Gratuit jusqu&apos;à 3 factures/mois</p>

        {/* Dashboard preview mockup */}
        <div className="mt-16 rounded-2xl border border-gray-100 shadow-xl overflow-hidden bg-gray-50 p-4">
          <div className="bg-white rounded-xl border border-gray-100 p-6 text-left">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900">Tableau de bord</h3>
              <span className="text-xs text-gray-400">Avril 2026</span>
            </div>
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[
                { label: "Revenus ce mois", value: "8 450 €", color: "text-primary" },
                { label: "En attente", value: "3 200 €", color: "text-amber-500" },
                { label: "Factures payées", value: "12", color: "text-success" },
                { label: "Clients actifs", value: "8", color: "text-gray-700" },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">{kpi.label}</p>
                  <p className={`text-xl font-semibold ${kpi.color}`}>{kpi.value}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              {["En retard", "Envoyée", "Payée"].map((s, i) => (
                <span key={s} className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  i === 0 ? "bg-red-100 text-red-600" : i === 1 ? "bg-blue-100 text-blue-600" : "bg-green-100 text-green-600"
                }`}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">Tout ce dont un freelance a besoin</h2>
            <p className="text-gray-500">Conçu spécialement pour les auto-entrepreneurs et freelances français</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <Card key={f.title} className="p-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24" id="pricing">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">Des tarifs simples et transparents</h2>
            <p className="text-gray-500">Pas de surprise, pas de frais cachés</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 items-start">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-6 border transition-all ${
                  plan.highlight
                    ? "border-primary bg-primary text-white shadow-lg shadow-primary/20 scale-105"
                    : "border-gray-100 bg-white"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-900 text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                    {plan.badge}
                  </span>
                )}
                <h3 className={`font-semibold text-lg mb-1 ${plan.highlight ? "text-white" : "text-gray-900"}`}>
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className={`text-4xl font-semibold ${plan.highlight ? "text-white" : "text-gray-900"}`}>
                    {plan.price}
                  </span>
                  <span className={plan.highlight ? "text-white/70" : "text-gray-400"}>{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className={`flex items-center gap-2 text-sm ${plan.highlight ? "text-white/90" : "text-gray-600"}`}>
                      <CheckCircle className={`w-4 h-4 flex-shrink-0 ${plan.highlight ? "text-white" : "text-success"}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`block text-center py-2.5 px-4 rounded-xl font-medium text-sm transition-all ${
                    plan.highlight
                      ? "bg-white text-primary hover:bg-white/90"
                      : "bg-primary text-white hover:bg-primary-dark"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">Ils nous font confiance</h2>
            <p className="text-gray-500">Des milliers de freelances gèrent leur facturation avec FacturePro</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <Card key={t.name} className="p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4">&ldquo;{t.content}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-semibold text-gray-900 mb-4">Prêt à simplifier votre facturation ?</h2>
          <p className="text-gray-500 mb-8">Rejoignez des milliers de freelances qui gagnent du temps chaque mois.</p>
          <Button asChild size="lg">
            <Link href="/register" className="gap-2">
              Commencer gratuitement <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <FileText className="w-3 h-3 text-white" />
            </div>
            <span className="font-semibold text-gray-900">FacturePro</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/mentions-legales" className="hover:text-gray-700 transition-colors">Mentions légales</Link>
            <Link href="/confidentialite" className="hover:text-gray-700 transition-colors">Confidentialité</Link>
            <Link href="/cgv" className="hover:text-gray-700 transition-colors">CGV</Link>
            <Link href="/contact" className="hover:text-gray-700 transition-colors">Contact</Link>
          </div>
          <p className="text-sm text-gray-400">© 2026 FacturePro. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
