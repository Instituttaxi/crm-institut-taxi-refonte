import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Calendar, Plus, Search, Users, MapPin, Clock,
  CheckCircle2, AlertCircle, PlayCircle, XCircle, PauseCircle, GraduationCap,
} from "lucide-react";
import SessionFormModal from "@/components/SessionFormModal";


const STATUT_CONFIG: Record<string, { color: string; bg: string; icon: React.ComponentType<{ className?: string }> }> = {
  "Planifiée": { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)", icon: PauseCircle },
  "En cours": { color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)", icon: PlayCircle },
  "Terminée": { color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)", icon: CheckCircle2 },
  "Annulée": { color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.03 25)", icon: XCircle },
  "Complète": { color: "oklch(0.40 0.12 270)", bg: "oklch(0.96 0.04 270)", icon: AlertCircle },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

function formatDateLong(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

const FILTRES_STATUT = ["Tous", "Planifiée", "En cours", "Terminée", "Annulée", "Complète"];

export default function Sessions() {
  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("Tous");
  const [filtreType, setFiltreType] = useState("Tous");
  const [showCreate, setShowCreate] = useState(false);
  const [, navigate] = useLocation();

  const utils = trpc.useUtils();
  const { data: sessions, isLoading } = trpc.sessions.list.useQuery();

  const filtered = (sessions ?? []).filter(s => {
    const matchSearch = !search.trim() ||
      s.titre.toLowerCase().includes(search.toLowerCase()) ||
      s.typeFormation.toLowerCase().includes(search.toLowerCase()) ||
      (s.lieu ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (s.formateur ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatut = filtreStatut === "Tous" || s.statut === filtreStatut;
    const matchType = filtreType === "Tous" || s.typeSession === filtreType;
    return matchSearch && matchStatut && matchType;
  });

  const total = sessions?.length ?? 0;
  const planifiees = sessions?.filter(s => s.statut === "Planifiée").length ?? 0;
  const enCours = sessions?.filter(s => s.statut === "En cours").length ?? 0;
  const terminees = sessions?.filter(s => s.statut === "Terminée").length ?? 0;
  const totalInscrits = sessions?.reduce((sum, s) => sum + (s.nbInscrits ?? 0), 0) ?? 0;
  const nbPreparation = sessions?.filter(s => s.typeSession === "preparation").length ?? 0;
  const nbFco = sessions?.filter(s => s.typeSession === "fco").length ?? 0;
  const nbMobilite = sessions?.filter(s => s.typeSession === "mobilite").length ?? 0;

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-foreground">Sessions de formation</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {total} session{total > 1 ? "s" : ""} · {totalInscrits} stagiaire{totalInscrits > 1 ? "s" : ""} inscrit{totalInscrits > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "var(--brand-navy)" }}
        >
          <Plus className="w-4 h-4" />
          Nouvelle session
        </button>
      </div>

      {/* KPI Cards — statuts */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {[
          { label: "Total sessions", value: total, color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
          { label: "Planifiées", value: planifiees, color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
          { label: "En cours", value: enCours, color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
          { label: "Terminées", value: terminees, color: "oklch(0.40 0.12 270)", bg: "oklch(0.96 0.04 270)" },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-2xl p-4 flex items-center gap-3"
            style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: kpi.bg }}>
              <Calendar className="w-5 h-5" style={{ color: kpi.color }} />
            </div>
            <div>
              <div className="text-base sm:text-xl font-bold text-foreground">{kpi.value}</div>
              <div className="text-xs text-muted-foreground">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>
      {/* KPI Cards — types */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: "Préparation examen", value: nbPreparation, color: "oklch(0.40 0.15 240)", bg: "oklch(0.94 0.05 240)" },
          { label: "FCO", value: nbFco, color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
          { label: "Mobilité", value: nbMobilite, color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-2xl p-3 flex items-center gap-3"
            style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: kpi.bg }}>
              <GraduationCap className="w-4 h-4" style={{ color: kpi.color }} />
            </div>
            <div>
              <div className="text-base font-bold text-foreground">{kpi.value}</div>
              <div className="text-xs text-muted-foreground">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher une session..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["Tous", "preparation", "fco", "mobilite"] as const).map(f => {
            const labels: Record<string, string> = { Tous: "Tous types", preparation: "Préparation", fco: "FCO", mobilite: "Mobilité" };
            const typeColors: Record<string, { bg: string; color: string }> = {
              preparation: { bg: "oklch(0.94 0.05 240)", color: "oklch(0.40 0.15 240)" },
              fco: { bg: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)" },
              mobilite: { bg: "oklch(0.94 0.05 70)", color: "oklch(0.45 0.12 70)" },
            };
            const isActiveType = filtreType === f;
            return (
              <button key={f} onClick={() => setFiltreType(f)}
                className="px-3 py-2 rounded-xl text-xs font-semibold transition-all border"
                style={{
                  backgroundColor: isActiveType ? (typeColors[f]?.bg ?? "var(--brand-navy)") : "transparent",
                  color: isActiveType ? (typeColors[f]?.color ?? "var(--brand-navy)") : "var(--muted-foreground)",
                  borderColor: isActiveType ? (typeColors[f]?.color ?? "var(--brand-navy)") : "var(--border)",
                }}>
                {labels[f]}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 flex-wrap">
          {FILTRES_STATUT.map(f => {
            const cfg = f !== "Tous" ? STATUT_CONFIG[f] : null;
            const isActive = filtreStatut === f;
            return (
              <button key={f} onClick={() => setFiltreStatut(f)}
                className="px-3 py-2 rounded-xl text-xs font-semibold transition-all border"
                style={{
                  backgroundColor: isActive ? (cfg?.bg ?? "var(--brand-navy)") : "transparent",
                  color: isActive ? (cfg?.color ?? "white") : "var(--muted-foreground)",
                  borderColor: isActive ? (cfg?.color ?? "var(--brand-navy)") : "var(--border)",
                }}>
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Liste */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl h-48 animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <p className="text-base font-semibold text-foreground">Aucune session trouvée</p>
          <p className="text-sm text-muted-foreground mt-1">
            {search || filtreStatut !== "Tous"
              ? "Modifiez vos filtres de recherche"
              : "Créez votre première session de formation"}
          </p>
          {!search && filtreStatut === "Tous" && (
            <button onClick={() => setShowCreate(true)}
              className="mt-4 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--brand-navy)" }}>
              + Créer une session
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(session => {
            const cfg = STATUT_CONFIG[session.statut] ?? STATUT_CONFIG["Planifiée"];
            const StatusIcon = cfg.icon;
            const nbInscrits = session.nbInscrits ?? 0;
            const tauxRemplissage = Math.round((nbInscrits / session.capaciteMax) * 100);
            const isComplet = nbInscrits >= session.capaciteMax;

            return (
              <div key={session.id} onClick={() => navigate(`/sessions/${session.id}`)}
                className="rounded-2xl p-5 cursor-pointer transition-all hover:-translate-y-0.5 flex flex-col gap-4"
                style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>

                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm text-foreground line-clamp-2">{session.titre}</h3>
                      {session.typeSession && (() => {
                        const cfg2 = session.typeSession === "preparation"
                          ? { bg: "oklch(0.92 0.06 240)", color: "oklch(0.35 0.15 240)", label: "Préparation" }
                          : session.typeSession === "fco"
                          ? { bg: "oklch(0.92 0.06 145)", color: "oklch(0.35 0.15 145)", label: "FCO" }
                          : { bg: "oklch(0.92 0.06 300)", color: "oklch(0.35 0.15 300)", label: "Mobilité" };
                        return (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0"
                            style={{ backgroundColor: cfg2.bg, color: cfg2.color }}>
                            {cfg2.label}
                          </span>
                        );
                      })()}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {session.typeFormation.split(",").map((f: string) => f.trim()).filter(Boolean).map((f: string, i: number) => (
                        <span key={i} className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium"
                          style={{ backgroundColor: "oklch(0.95 0.03 240)", color: "oklch(0.40 0.12 240)" }}>
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                    <StatusIcon className="w-3 h-3" />
                    {session.statut}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{formatDate(session.dateDebut)} → {formatDateLong(session.dateFin)}</span>
                  </div>
                  {session.heureDebut && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{session.heureDebut} — {session.heureFin}</span>
                    </div>
                  )}
                  {session.lieu && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{session.lieu}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="w-3.5 h-3.5" />
                      <span>{nbInscrits} / {session.capaciteMax} inscrits</span>
                    </div>
                    <span className="font-semibold"
                      style={{ color: isComplet ? "var(--color-danger)" : tauxRemplissage >= 80 ? "var(--color-warning)" : "oklch(0.40 0.15 145)" }}>
                      {tauxRemplissage}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--muted)" }}>
                    <div className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(tauxRemplissage, 100)}%`,
                        backgroundColor: isComplet ? "var(--color-danger)" :
                          tauxRemplissage >= 80 ? "var(--color-warning)" : "oklch(0.40 0.15 145)",
                      }} />
                  </div>
                </div>

                {session.formateur && (
                  <div className="text-xs text-muted-foreground border-t pt-3" style={{ borderColor: "var(--border)" }}>
                    Formateur : <span className="font-medium text-foreground">{session.formateur}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <SessionFormModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={() => utils.sessions.list.invalidate()}
      />


    </div>
  );
}
