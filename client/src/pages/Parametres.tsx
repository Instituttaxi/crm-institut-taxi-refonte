import { Settings, Bell, Shield, Palette, Database, Users, ChevronRight } from "lucide-react";
import { useState } from "react";

const sections = [
  {
    icon: Palette,
    title: "Apparence",
    description: "Thème, couleurs et préférences d'affichage",
    color: "oklch(0.55 0.15 300)",
    bg: "oklch(0.96 0.04 300)",
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Alertes email, rappels de sessions et relances",
    color: "var(--brand-gold)",
    bg: "oklch(0.97 0.04 85)",
  },
  {
    icon: Users,
    title: "Utilisateurs & Rôles",
    description: "Gestion des accès et permissions",
    color: "var(--color-info)",
    bg: "var(--color-info-bg)",
  },
  {
    icon: Shield,
    title: "Sécurité",
    description: "Mot de passe, authentification à deux facteurs",
    color: "var(--color-success)",
    bg: "var(--color-success-bg)",
  },
  {
    icon: Database,
    title: "Données & Exports",
    description: "Sauvegarde, import/export CSV, RGPD",
    color: "var(--brand-navy)",
    bg: "oklch(0.96 0.02 255)",
  },
];

const notifSettings = [
  { label: "Rappel de session J-7", enabled: true },
  { label: "Nouveau prospect", enabled: true },
  { label: "Document généré", enabled: false },
  { label: "Relance stagiaire", enabled: true },
  { label: "Facture impayée", enabled: true },
];

export default function Parametres() {
  const [notifs, setNotifs] = useState(notifSettings);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
          <Settings className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Paramètres</h1>
          <p className="text-xs text-muted-foreground">Configuration du CRM</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sections */}
        <div className="lg:col-span-2 space-y-3">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.title}
                className="w-full flex items-center gap-4 p-4 bg-card rounded-xl border border-border text-left transition-all duration-150 hover:-translate-y-0.5"
                style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: s.bg }}>
                  <Icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-foreground">{s.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.description}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Notifications rapides */}
        <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
          <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4" style={{ color: "var(--brand-gold)" }} />
            Notifications rapides
          </h3>
          <div className="space-y-3">
            {notifs.map((n, i) => (
              <div key={n.label} className="flex items-center justify-between">
                <span className="text-xs text-foreground">{n.label}</span>
                <button
                  onClick={() => {
                    const updated = [...notifs];
                    updated[i] = { ...updated[i], enabled: !updated[i].enabled };
                    setNotifs(updated);
                  }}
                  className="relative w-9 h-5 rounded-full transition-all duration-200 flex-shrink-0"
                  style={{ backgroundColor: n.enabled ? "var(--brand-navy)" : "var(--muted)" }}
                >
                  <div
                    className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-200"
                    style={{ left: n.enabled ? "calc(100% - 1.125rem)" : "0.125rem" }}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
