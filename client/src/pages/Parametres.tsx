import {
  Settings, Palette, LayoutDashboard, Bell, Type, Paintbrush, Sparkles,
  BarChart3, Circle, Square, Gauge, Minus, Check, ChevronDown,
} from "lucide-react";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

// ─── Types & Constants ────────────────────────────────────────────────────────

const FONTS = [
  { value: "Inter", label: "Inter", style: "'Inter', sans-serif" },
  { value: "Poppins", label: "Poppins", style: "'Poppins', sans-serif" },
  { value: "Roboto", label: "Roboto", style: "'Roboto', sans-serif" },
  { value: "Montserrat", label: "Montserrat", style: "'Montserrat', sans-serif" },
  { value: "Nunito", label: "Nunito", style: "'Nunito', sans-serif" },
  { value: "Open Sans", label: "Open Sans", style: "'Open Sans', sans-serif" },
  { value: "Lato", label: "Lato", style: "'Lato', sans-serif" },
  { value: "Raleway", label: "Raleway", style: "'Raleway', sans-serif" },
];

const THEMES = [
  { value: "navy", label: "Bleu Marine", primary: "#1e2d5a", accent: "#f0b429", bg: "#f8fafc" },
  { value: "emerald", label: "Émeraude", primary: "#065f46", accent: "#34d399", bg: "#f0fdf4" },
  { value: "violet", label: "Violet", primary: "#5b21b6", accent: "#a78bfa", bg: "#f5f3ff" },
  { value: "rose", label: "Rose", primary: "#9f1239", accent: "#fb7185", bg: "#fff1f2" },
  { value: "amber", label: "Ambre", primary: "#92400e", accent: "#fbbf24", bg: "#fffbeb" },
  { value: "slate", label: "Ardoise", primary: "#334155", accent: "#94a3b8", bg: "#f8fafc" },
  { value: "ocean", label: "Océan", primary: "#0c4a6e", accent: "#38bdf8", bg: "#f0f9ff" },
  { value: "sunset", label: "Coucher de soleil", primary: "#9a3412", accent: "#fb923c", bg: "#fff7ed" },
];

const KPI_STYLES = [
  { value: "arrondi", label: "Arrondi", icon: Circle, desc: "Cards arrondies avec ombre douce" },
  { value: "compact", label: "Compact", icon: Square, desc: "Cards carrées, design minimal" },
  { value: "compteur", label: "Compteur", icon: Gauge, desc: "Animation compteur avec progression" },
  { value: "minimal", label: "Minimal", icon: Minus, desc: "Texte seul, ultra-épuré" },
  { value: "gradient", label: "Gradient", icon: Sparkles, desc: "Dégradé de couleurs dynamique" },
];

const KPI_PRESETS = [
  { label: "Classique", colors: ["oklch(0.40 0.15 240)", "oklch(0.40 0.15 145)", "oklch(0.50 0.17 70)", "oklch(0.40 0.12 270)"] },
  { label: "Océan", colors: ["oklch(0.40 0.15 230)", "oklch(0.45 0.12 200)", "oklch(0.50 0.10 180)", "oklch(0.40 0.15 260)"] },
  { label: "Forêt", colors: ["oklch(0.40 0.15 145)", "oklch(0.45 0.12 130)", "oklch(0.50 0.10 100)", "oklch(0.40 0.12 160)"] },
  { label: "Coucher", colors: ["oklch(0.50 0.20 25)", "oklch(0.50 0.17 50)", "oklch(0.50 0.15 70)", "oklch(0.45 0.18 0)"] },
  { label: "Monochrome", colors: ["oklch(0.30 0 0)", "oklch(0.40 0 0)", "oklch(0.50 0 0)", "oklch(0.60 0 0)"] },
];

const RAPPEL_OPTIONS = [
  { value: 15, label: "15 minutes avant" },
  { value: 30, label: "30 minutes avant" },
  { value: 60, label: "1 heure avant" },
  { value: 120, label: "2 heures avant" },
  { value: 1440, label: "1 jour avant" },
  { value: 2880, label: "2 jours avant" },
];

type Tab = "apparence" | "dashboard" | "notifications";

// ─── Toggle Switch ────────────────────────────────────────────────────────────

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="relative w-10 h-5.5 rounded-full transition-all duration-200 flex-shrink-0"
      style={{ backgroundColor: checked ? "var(--brand-navy)" : "var(--muted)" }}
    >
      <div
        className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-all duration-200 shadow-sm"
        style={{ left: checked ? "calc(100% - 1.25rem)" : "0.125rem" }}
      />
    </button>
  );
}

// ─── Color Picker Swatch ──────────────────────────────────────────────────────

function ColorSwatch({ color, selected, onClick, label }: { color: string; selected: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 group"
      title={label}
    >
      <div
        className="w-10 h-10 rounded-xl transition-all duration-200 flex items-center justify-center"
        style={{
          backgroundColor: color,
          boxShadow: selected ? `0 0 0 3px var(--background), 0 0 0 5px ${color}` : "0 1px 3px oklch(0 0 0 / 0.1)",
          transform: selected ? "scale(1.1)" : "scale(1)",
        }}
      >
        {selected && <Check className="w-4 h-4 text-white" />}
      </div>
      {label && <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>}
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Parametres() {
  const [tab, setTab] = useState<Tab>("apparence");
  const { data: prefs, isLoading } = trpc.preferences.get.useQuery();
  const utils = trpc.useUtils();
  const updateMut = trpc.preferences.update.useMutation({
    onSuccess: (newPrefs) => {
      utils.preferences.get.setData(undefined, newPrefs);
      toast.success("Préférences enregistrées");
    },
  });

  const save = (data: Parameters<typeof updateMut.mutate>[0]) => {
    updateMut.mutate(data);
  };

  const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "apparence", label: "Apparence", icon: Palette },
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "notifications", label: "Notifications & Alertes", icon: Bell },
  ];

  if (isLoading || !prefs) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-12 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
        <div className="h-96 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
          <Settings className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Paramètres</h1>
          <p className="text-xs text-muted-foreground">Personnalisez votre CRM</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: "var(--muted)" }}>
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex-1 justify-center"
            style={{
              backgroundColor: tab === key ? "var(--card)" : "transparent",
              color: tab === key ? "var(--foreground)" : "var(--muted-foreground)",
              boxShadow: tab === key ? "0 1px 3px oklch(0 0 0 / 0.08)" : "none",
            }}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-card rounded-2xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        {tab === "apparence" && (
          <div className="space-y-8">
            {/* Police */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Type className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm text-foreground">Police d'écriture</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {FONTS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => save({ police: f.value })}
                    className="p-3 rounded-xl border transition-all duration-200 text-left"
                    style={{
                      fontFamily: f.style,
                      borderColor: prefs.police === f.value ? "var(--brand-navy)" : "var(--border)",
                      backgroundColor: prefs.police === f.value ? "oklch(0.96 0.02 255)" : "transparent",
                    }}
                  >
                    <div className="text-sm font-semibold text-foreground">{f.label}</div>
                    <div className="text-xs text-muted-foreground mt-1" style={{ fontFamily: f.style }}>Aa Bb Cc 123</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Thème couleur */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Paintbrush className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm text-foreground">Thème de couleur</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => save({ theme: t.value })}
                    className="p-3 rounded-xl border transition-all duration-200 text-left"
                    style={{
                      borderColor: prefs.theme === t.value ? t.primary : "var(--border)",
                      backgroundColor: prefs.theme === t.value ? t.bg : "transparent",
                    }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full" style={{ backgroundColor: t.primary }} />
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: t.accent }} />
                      {prefs.theme === t.value && <Check className="w-3.5 h-3.5 ml-auto" style={{ color: t.primary }} />}
                    </div>
                    <div className="text-xs font-semibold text-foreground">{t.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Effet Glass */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm text-foreground">Effets visuels</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border">
                  <div>
                    <div className="text-sm font-semibold text-foreground">Effet Glassmorphism</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Transparence et flou sur les panneaux et cards</div>
                  </div>
                  <Toggle checked={prefs.glassEffect} onChange={(v) => save({ glassEffect: v })} />
                </div>
                {/* Preview */}
                <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: "var(--muted)" }}>
                  <div className="text-xs text-muted-foreground mb-2">Aperçu</div>
                  <div className="flex gap-3">
                    <div
                      className="w-32 h-20 rounded-xl flex items-center justify-center text-xs font-semibold"
                      style={{
                        backgroundColor: prefs.glassEffect ? "oklch(1 0 0 / 0.6)" : "var(--card)",
                        backdropFilter: prefs.glassEffect ? "blur(12px)" : "none",
                        border: prefs.glassEffect ? "1px solid oklch(1 0 0 / 0.3)" : "1px solid var(--border)",
                        color: "var(--foreground)",
                      }}
                    >
                      Card Glass
                    </div>
                    <div
                      className="w-32 h-20 rounded-xl flex items-center justify-center text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        color: "var(--foreground)",
                      }}
                    >
                      Card Normal
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "dashboard" && (
          <div className="space-y-8">
            {/* Style KPI */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm text-foreground">Style des KPI</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {KPI_STYLES.map((s) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.value}
                      onClick={() => save({ kpiStyle: s.value })}
                      className="p-4 rounded-xl border transition-all duration-200 text-center"
                      style={{
                        borderColor: prefs.kpiStyle === s.value ? "var(--brand-navy)" : "var(--border)",
                        backgroundColor: prefs.kpiStyle === s.value ? "oklch(0.96 0.02 255)" : "transparent",
                      }}
                    >
                      <Icon className="w-6 h-6 mx-auto mb-2" style={{ color: prefs.kpiStyle === s.value ? "var(--brand-navy)" : "var(--muted-foreground)" }} />
                      <div className="text-xs font-semibold text-foreground">{s.label}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{s.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Couleurs KPI */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Palette className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm text-foreground">Couleurs des KPI</h3>
              </div>
              {/* Presets */}
              <div className="flex flex-wrap gap-2 mb-4">
                {KPI_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => save({ kpiColor1: p.colors[0], kpiColor2: p.colors[1], kpiColor3: p.colors[2], kpiColor4: p.colors[3] })}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium transition-colors hover:border-foreground/30"
                  >
                    <div className="flex gap-0.5">
                      {p.colors.map((c, i) => (
                        <div key={i} className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    {p.label}
                  </button>
                ))}
              </div>
              {/* Individual colors */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { key: "kpiColor1" as const, label: "KPI 1 — Prospects" },
                  { key: "kpiColor2" as const, label: "KPI 2 — Stagiaires" },
                  { key: "kpiColor3" as const, label: "KPI 3 — CA" },
                  { key: "kpiColor4" as const, label: "KPI 4 — CMA" },
                ].map((kpi) => (
                  <div key={kpi.key} className="space-y-2">
                    <div className="text-xs font-medium text-muted-foreground">{kpi.label}</div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg border border-border" style={{ backgroundColor: prefs[kpi.key] }} />
                      <input
                        type="text"
                        value={prefs[kpi.key]}
                        onChange={(e) => save({ [kpi.key]: e.target.value })}
                        className="flex-1 text-xs px-2 py-1.5 rounded-lg border border-border bg-transparent text-foreground font-mono"
                        style={{ maxWidth: "160px" }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Preview KPI */}
              <div className="mt-6 p-4 rounded-xl border border-border" style={{ backgroundColor: "var(--muted)" }}>
                <div className="text-xs text-muted-foreground mb-3">Aperçu des KPI</div>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "Prospects", value: "24", color: prefs.kpiColor1 },
                    { label: "Stagiaires", value: "18", color: prefs.kpiColor2 },
                    { label: "CA", value: "45k€", color: prefs.kpiColor3 },
                    { label: "CMA", value: "12", color: prefs.kpiColor4 },
                  ].map((kpi) => {
                    if (prefs.kpiStyle === "minimal") {
                      return (
                        <div key={kpi.label} className="text-center py-3">
                          <div className="text-lg font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
                          <div className="text-[10px] text-muted-foreground">{kpi.label}</div>
                        </div>
                      );
                    }
                    if (prefs.kpiStyle === "compact") {
                      return (
                        <div key={kpi.label} className="p-3 rounded-lg bg-card border border-border">
                          <div className="text-sm font-bold text-foreground">{kpi.value}</div>
                          <div className="text-[10px] text-muted-foreground">{kpi.label}</div>
                          <div className="w-full h-0.5 rounded-full mt-2" style={{ backgroundColor: kpi.color }} />
                        </div>
                      );
                    }
                    if (prefs.kpiStyle === "compteur") {
                      return (
                        <div key={kpi.label} className="p-3 rounded-xl bg-card border border-border text-center">
                          <div className="w-10 h-10 mx-auto rounded-full border-4 flex items-center justify-center mb-1"
                            style={{ borderColor: kpi.color }}>
                            <span className="text-xs font-bold" style={{ color: kpi.color }}>{kpi.value}</span>
                          </div>
                          <div className="text-[10px] text-muted-foreground">{kpi.label}</div>
                        </div>
                      );
                    }
                    if (prefs.kpiStyle === "gradient") {
                      return (
                        <div key={kpi.label} className="p-3 rounded-xl text-white"
                          style={{ background: `linear-gradient(135deg, ${kpi.color}, ${kpi.color}88)` }}>
                          <div className="text-sm font-bold">{kpi.value}</div>
                          <div className="text-[10px] opacity-80">{kpi.label}</div>
                        </div>
                      );
                    }
                    // arrondi (default)
                    return (
                      <div key={kpi.label} className="p-3 rounded-2xl bg-card border border-border">
                        <div className="w-7 h-7 rounded-xl flex items-center justify-center mb-2"
                          style={{ backgroundColor: `${kpi.color}20` }}>
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: kpi.color }} />
                        </div>
                        <div className="text-sm font-bold text-foreground">{kpi.value}</div>
                        <div className="text-[10px] text-muted-foreground">{kpi.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "notifications" && (
          <div className="space-y-8">
            {/* Relances automatiques */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm text-foreground">Relances automatiques</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border">
                  <div>
                    <div className="text-sm font-semibold text-foreground">Relance prospects inactifs</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Alerte quand un prospect n'a pas été contacté</div>
                  </div>
                  <Toggle checked={prefs.notifRelanceActif} onChange={(v) => save({ notifRelanceActif: v })} />
                </div>
                {prefs.notifRelanceActif && (
                  <div className="ml-4 p-4 rounded-xl border border-border" style={{ backgroundColor: "var(--muted)" }}>
                    <div className="text-xs font-medium text-muted-foreground mb-2">Délai avant relance</div>
                    <div className="flex flex-wrap gap-2">
                      {[1, 2, 3, 5, 7, 14, 30].map((d) => (
                        <button
                          key={d}
                          onClick={() => save({ delaiRelanceJours: d })}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                          style={{
                            borderColor: prefs.delaiRelanceJours === d ? "var(--brand-navy)" : "var(--border)",
                            backgroundColor: prefs.delaiRelanceJours === d ? "oklch(0.96 0.02 255)" : "transparent",
                            color: prefs.delaiRelanceJours === d ? "var(--brand-navy)" : "var(--muted-foreground)",
                          }}
                        >
                          {d} jour{d > 1 ? "s" : ""}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Rappels RDV */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm text-foreground">Rappels de rendez-vous</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border">
                  <div>
                    <div className="text-sm font-semibold text-foreground">Rappel avant RDV</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Notification avant chaque rendez-vous prospect</div>
                  </div>
                  <Toggle checked={prefs.notifRdvActif} onChange={(v) => save({ notifRdvActif: v })} />
                </div>
                {prefs.notifRdvActif && (
                  <div className="ml-4 p-4 rounded-xl border border-border" style={{ backgroundColor: "var(--muted)" }}>
                    <div className="text-xs font-medium text-muted-foreground mb-2">Rappeler</div>
                    <div className="flex flex-wrap gap-2">
                      {RAPPEL_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => save({ rappelRdvMinutes: opt.value })}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                          style={{
                            borderColor: prefs.rappelRdvMinutes === opt.value ? "var(--brand-navy)" : "var(--border)",
                            backgroundColor: prefs.rappelRdvMinutes === opt.value ? "oklch(0.96 0.02 255)" : "transparent",
                            color: prefs.rappelRdvMinutes === opt.value ? "var(--brand-navy)" : "var(--muted-foreground)",
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: "oklch(0.97 0.04 85)" }}>
              <div className="text-xs font-semibold text-foreground mb-1">Configuration SMTP requise pour les emails</div>
              <div className="text-xs text-muted-foreground">
                Pour activer l'envoi réel d'emails (relances, rappels RDV, envoi de documents), configurez les variables SMTP_HOST, SMTP_PORT, SMTP_USER et SMTP_PASS dans les secrets du projet. En attendant, les emails sont simulés en mode test.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
