import { Sparkles, MessageSquare, FileText, TrendingUp, Zap, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const suggestions = [
  "Analyser les tendances d'inscription du mois",
  "Générer un rapport de performance des sessions",
  "Identifier les prospects à relancer en priorité",
  "Rédiger un email de suivi pour les stagiaires",
  "Prédire le taux de remplissage des prochaines sessions",
];

const features = [
  {
    icon: TrendingUp,
    title: "Analyse prédictive",
    description: "Prévisions de remplissage, tendances d'inscription et alertes proactives",
    color: "var(--color-success)",
    bg: "var(--color-success-bg)",
  },
  {
    icon: FileText,
    title: "Génération de documents",
    description: "Conventions, attestations, convocations générées automatiquement",
    color: "var(--brand-navy)",
    bg: "oklch(0.96 0.02 255)",
  },
  {
    icon: MessageSquare,
    title: "Assistant CRM",
    description: "Réponses aux questions sur vos données, suggestions d'actions",
    color: "oklch(0.55 0.15 300)",
    bg: "oklch(0.96 0.04 300)",
  },
  {
    icon: Zap,
    title: "Automatisations",
    description: "Relances automatiques, rappels de sessions, suivi des impayés",
    color: "var(--brand-gold)",
    bg: "oklch(0.97 0.04 85)",
  },
];

export default function IntelligenceIA() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: "Bonjour ! Je suis votre assistant IA pour l'Institut Taxi. Je peux vous aider à analyser vos données, générer des documents ou répondre à vos questions. Comment puis-je vous aider ?" },
  ]);

  const handleSend = () => {
    if (!message.trim()) return;
    setMessages([...messages, { role: "user", text: message }, { role: "ai", text: "Je traite votre demande... Cette fonctionnalité sera bientôt disponible." }]);
    setMessage("");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.55 0.15 240))" }}>
          <Sparkles className="w-4.5 h-4.5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Intelligence IA</h1>
          <p className="text-xs text-muted-foreground">Assistant intelligent pour votre centre de formation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border overflow-hidden flex flex-col" style={{ height: "480px", boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
          <div className="p-4 border-b border-border flex items-center gap-2">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: "var(--color-success)" }} />
            <span className="text-sm font-semibold text-foreground">Assistant IA Institut Taxi</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className="max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm"
                  style={{
                    backgroundColor: m.role === "user" ? "var(--brand-navy)" : "var(--muted)",
                    color: m.role === "user" ? "white" : "var(--foreground)",
                    borderRadius: m.role === "user" ? "1rem 1rem 0.25rem 1rem" : "1rem 1rem 1rem 0.25rem",
                  }}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-border">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Posez votre question..."
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border bg-background focus:outline-none transition-colors"
                style={{ borderColor: "var(--border)" }}
                onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
              />
              <Button
                onClick={handleSend}
                className="px-3"
                style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  onClick={() => setMessage(s)}
                  className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                  style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--brand-navy)"; e.currentTarget.style.color = "var(--brand-navy)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--muted-foreground)"; }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="space-y-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: f.bg }}>
                    <Icon className="w-4 h-4" style={{ color: f.color }} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-foreground">{f.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{f.description}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
