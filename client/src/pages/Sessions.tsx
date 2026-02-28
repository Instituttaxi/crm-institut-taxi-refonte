import { useState } from "react";
import { CalendarDays, Plus, Search, ChevronRight, Users, MapPin, Clock, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  "En cours": { label: "En cours", color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  "Planifiée": { label: "Planifiée", color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Terminée": { label: "Terminée", color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" },
  "Annulée": { label: "Annulée", color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)" },
  "Complète": { label: "Complète", color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
};

const mockSessions = [
  {
    id: 1,
    formation: "Init. Taxi",
    code: "INIT-TAXI-001",
    dateDebut: "03/03/2026",
    dateFin: "14/03/2026",
    lieu: "Gennevilliers",
    inscrits: 6,
    capacite: 8,
    status: "Planifiée",
    formateur: "M. Dupont",
  },
  {
    id: 2,
    formation: "Init. VTC",
    code: "INIT-VTC-001",
    dateDebut: "10/03/2026",
    dateFin: "21/03/2026",
    lieu: "Gennevilliers",
    inscrits: 3,
    capacite: 8,
    status: "Planifiée",
    formateur: "M. Dupont",
  },
  {
    id: 3,
    formation: "FCO Taxi",
    code: "FCO-TAXI-001",
    dateDebut: "17/03/2026",
    dateFin: "18/03/2026",
    lieu: "Gennevilliers",
    inscrits: 5,
    capacite: 10,
    status: "Planifiée",
    formateur: "Mme Martin",
  },
  {
    id: 4,
    formation: "Passerelle Taxi→VTC",
    code: "PASS-001",
    dateDebut: "24/03/2026",
    dateFin: "25/03/2026",
    lieu: "Gennevilliers",
    inscrits: 1,
    capacite: 6,
    status: "Planifiée",
    formateur: "M. Dupont",
  },
  {
    id: 5,
    formation: "Init. Taxi",
    code: "INIT-TAXI-002",
    dateDebut: "07/04/2026",
    dateFin: "18/04/2026",
    lieu: "Gennevilliers",
    inscrits: 0,
    capacite: 8,
    status: "Planifiée",
    formateur: "—",
  },
];

const formationColors: Record<string, string> = {
  "Init. Taxi": "var(--brand-navy)",
  "Init. VTC": "var(--brand-gold)",
  "FCO Taxi": "oklch(0.55 0.15 145)",
  "Passerelle Taxi→VTC": "oklch(0.55 0.15 240)",
};

export default function Sessions() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filtered = mockSessions.filter((s) => {
    const matchSearch = !search || s.formation.toLowerCase().includes(search.toLowerCase()) || s.code.toLowerCase().includes(search.toLowerCase());
    const matchFilter = !activeFilter || s.status === activeFilter;
    return matchSearch && matchFilter;
  });

  const kpis = [
    { label: "Sessions planifiées", value: "5", color: "var(--color-info)", bg: "var(--color-info-bg)" },
    { label: "En cours", value: "0", color: "var(--color-success)", bg: "var(--color-success-bg)" },
    { label: "Terminées", value: "0", color: "var(--muted-foreground)", bg: "var(--muted)" },
    { label: "Stagiaires inscrits", value: "15", color: "var(--brand-gold)", bg: "oklch(0.97 0.04 85)" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--color-info-bg)" }}>
            <CalendarDays className="w-4.5 h-4.5" style={{ color: "var(--color-info)" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Sessions</h1>
            <p className="text-xs text-muted-foreground">{mockSessions.length} sessions</p>
          </div>
        </div>
        <Button className="text-sm font-semibold gap-2" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
          <Plus className="w-4 h-4" /> Nouvelle session
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <div className="text-2xl font-bold mb-1" style={{ color: k.color }}>{k.value}</div>
            <div className="text-xs text-muted-foreground">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(statusConfig).map((s) => {
          const cfg = statusConfig[s];
          const isActive = activeFilter === s;
          return (
            <button
              key={s}
              onClick={() => setActiveFilter(isActive ? null : s)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border"
              style={{
                backgroundColor: isActive ? cfg.bg : "transparent",
                color: isActive ? cfg.color : "var(--muted-foreground)",
                borderColor: isActive ? cfg.color : "var(--border)",
              }}
            >
              {s}
            </button>
          );
        })}
      </div>

      {/* Sessions Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((session) => {
          const cfg = statusConfig[session.status];
          const fillPct = Math.round((session.inscrits / session.capacite) * 100);
          const formColor = formationColors[session.formation] || "var(--brand-navy)";

          return (
            <div
              key={session.id}
              className="bg-card rounded-xl border border-border p-5 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${formColor}15` }}
                  >
                    <BookOpen className="w-4 h-4" style={{ color: formColor }} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-foreground">{session.formation}</div>
                    <div className="text-xs text-muted-foreground">{session.code}</div>
                  </div>
                </div>
                <span
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0"
                  style={{ backgroundColor: cfg.bg, color: cfg.color }}
                >
                  {session.status}
                </span>
              </div>

              {/* Details */}
              <div className="space-y-1.5 mb-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                  {session.dateDebut} → {session.dateFin}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  {session.lieu}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="w-3.5 h-3.5 flex-shrink-0" />
                  {session.inscrits} / {session.capacite} inscrits
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Remplissage</span>
                  <span className="font-semibold" style={{
                    color: fillPct >= 85 ? "var(--color-success)" : fillPct >= 50 ? "var(--color-warning)" : "var(--muted-foreground)"
                  }}>
                    {fillPct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${fillPct}%`,
                      backgroundColor: fillPct >= 85 ? "var(--color-success)" : fillPct >= 50 ? "var(--color-warning)" : "var(--brand-navy)",
                    }}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Formateur : {session.formateur}</span>
                <button
                  className="flex items-center gap-1 text-xs font-medium transition-colors px-2 py-1 rounded-lg"
                  style={{ color: "var(--brand-navy)" }}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = "oklch(0.27 0.08 255 / 0.08)"; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; }}
                >
                  Détails <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center text-muted-foreground">
          <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Aucune session trouvée</p>
        </div>
      )}
    </div>
  );
}
