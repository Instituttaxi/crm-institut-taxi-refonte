import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck, ChevronDown, ChevronRight, CheckCircle2, AlertTriangle,
  XCircle, Users, FileText, Loader2, Search, Filter, Download,
  ClipboardList, BookOpen, GraduationCap, AlertCircle,
} from "lucide-react";

// ─── Configuration ───────────────────────────────────────────────────────────

const BLOC_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  inscription: { label: "Inscription", icon: ClipboardList, color: "#2563eb", bg: "#eff6ff" },
  intermediaire: { label: "Intermédiaire", icon: BookOpen, color: "#7c3aed", bg: "#f5f3ff" },
  final: { label: "Final", icon: GraduationCap, color: "#059669", bg: "#ecfdf5" },
};

function getScoreColor(score: number): { color: string; bg: string; label: string; icon: any } {
  if (score >= 100) return { color: "#059669", bg: "#ecfdf5", label: "Conforme", icon: CheckCircle2 };
  if (score > 0) return { color: "#d97706", bg: "#fffbeb", label: "Partiel", icon: AlertTriangle };
  return { color: "#dc2626", bg: "#fef2f2", label: "Non conforme", icon: XCircle };
}

function ScoreRing({ score, size = 56 }: { score: number; size?: number }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const { color } = getScoreColor(score);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="oklch(0.92 0 0)" strokeWidth={4} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={4} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold" style={{ color }}>{score}%</span>
      </div>
    </div>
  );
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="h-2 rounded-full bg-gray-100 overflow-hidden flex-1">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

// ─── Détail d'une session ────────────────────────────────────────────────────

function SessionDetail({ session }: { session: any }) {
  const [expandedBloc, setExpandedBloc] = useState<string | null>(null);

  return (
    <div className="space-y-3 animate-fade-in">
      {session.blocs.map((bloc: any) => {
        const config = BLOC_CONFIG[bloc.bloc];
        const BlocIcon = config.icon;
        const isExpanded = expandedBloc === bloc.bloc;
        const scoreConf = getScoreColor(bloc.score);

        return (
          <div key={bloc.bloc} className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
            {/* Header du bloc */}
            <button
              onClick={() => setExpandedBloc(isExpanded ? null : bloc.bloc)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: config.bg }}>
                <BlocIcon className="w-4 h-4" style={{ color: config.color }} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-foreground">{config.label}</div>
                <div className="text-[11px] text-muted-foreground">{bloc.generes}/{bloc.requis} documents</div>
              </div>
              <ProgressBar value={bloc.generes} max={bloc.requis} color={scoreConf.color} />
              <span className="text-xs font-bold ml-2 px-2 py-0.5 rounded-full" style={{ backgroundColor: scoreConf.bg, color: scoreConf.color }}>
                {bloc.score}%
              </span>
              {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
            </button>

            {/* Détail par type de document */}
            {isExpanded && (
              <div className="border-t" style={{ borderColor: "var(--border)" }}>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/30">
                      <th className="text-left px-4 py-2 font-semibold text-muted-foreground">Document</th>
                      <th className="text-center px-2 py-2 font-semibold text-muted-foreground w-20">Requis</th>
                      <th className="text-center px-2 py-2 font-semibold text-muted-foreground w-20">Générés</th>
                      <th className="text-center px-2 py-2 font-semibold text-muted-foreground w-20">Statut</th>
                      <th className="text-left px-4 py-2 font-semibold text-muted-foreground">Manquants</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bloc.detailTypes.map((dt: any) => {
                      const isComplete = dt.generes >= dt.requis;
                      return (
                        <tr key={dt.type} className="border-t hover:bg-muted/20" style={{ borderColor: "var(--border)" }}>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2">
                              <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                              <span className="font-medium text-foreground">{dt.label}</span>
                              {dt.needsStagiaire && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">par stagiaire</span>
                              )}
                            </div>
                          </td>
                          <td className="text-center px-2 py-2.5 text-muted-foreground">{dt.requis}</td>
                          <td className="text-center px-2 py-2.5 font-medium" style={{ color: isComplete ? "#059669" : "#d97706" }}>
                            {dt.generes}
                          </td>
                          <td className="text-center px-2 py-2.5">
                            {isComplete ? (
                              <CheckCircle2 className="w-4 h-4 mx-auto" style={{ color: "#059669" }} />
                            ) : dt.generes > 0 ? (
                              <AlertTriangle className="w-4 h-4 mx-auto" style={{ color: "#d97706" }} />
                            ) : (
                              <XCircle className="w-4 h-4 mx-auto" style={{ color: "#dc2626" }} />
                            )}
                          </td>
                          <td className="px-4 py-2.5">
                            {dt.stagiairesManquants.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {dt.stagiairesManquants.slice(0, 5).map((s: any) => (
                                  <span key={s.id} className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">
                                    {s.nom}
                                  </span>
                                ))}
                                {dt.stagiairesManquants.length > 5 && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500">
                                    +{dt.stagiairesManquants.length - 5}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[10px] text-green-600">Tous couverts</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Page principale ─────────────────────────────────────────────────────────

export default function ConformiteQualiopi() {
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<"tous" | "conforme" | "partiel" | "non_conforme">("tous");
  const [selectedSession, setSelectedSession] = useState<number | null>(null);

  const { data: conformiteData = [], isLoading } = trpc.qualiopiDocs.conformite.useQuery();
  const exportPdf = trpc.qualiopiDocs.exportConformitePdf.useMutation();

  // Filtrage
  const filtered = useMemo(() => {
    return (conformiteData as any[]).filter((s: any) => {
      const matchSearch = !search || (s.titre || "").toLowerCase().includes(search.toLowerCase());
      let matchStatut = true;
      if (filterStatut === "conforme") matchStatut = s.scoreGlobal >= 100;
      else if (filterStatut === "partiel") matchStatut = s.scoreGlobal > 0 && s.scoreGlobal < 100;
      else if (filterStatut === "non_conforme") matchStatut = s.scoreGlobal === 0;
      return matchSearch && matchStatut;
    });
  }, [conformiteData, search, filterStatut]);

  // Stats
  const stats = useMemo(() => {
    const all = conformiteData as any[];
    return {
      total: all.length,
      conformes: all.filter((s: any) => s.scoreGlobal >= 100).length,
      partiels: all.filter((s: any) => s.scoreGlobal > 0 && s.scoreGlobal < 100).length,
      nonConformes: all.filter((s: any) => s.scoreGlobal === 0).length,
      scoreMoyen: all.length > 0 ? Math.round(all.reduce((sum: number, s: any) => sum + s.scoreGlobal, 0) / all.length) : 0,
    };
  }, [conformiteData]);

  const selectedSessionData = useMemo(() => {
    return (conformiteData as any[]).find((s: any) => s.sessionId === selectedSession);
  }, [conformiteData, selectedSession]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <ShieldCheck className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-foreground">Conformité Qualiopi</h1>
            <p className="text-xs text-muted-foreground">Suivi des documents par session — document généré = document délivré</p>
          </div>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Sessions", value: stats.total, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)", icon: FileText },
          { label: "Conformes", value: stats.conformes, color: "#059669", bg: "#ecfdf5", icon: CheckCircle2 },
          { label: "Partielles", value: stats.partiels, color: "#d97706", bg: "#fffbeb", icon: AlertTriangle },
          { label: "Non conformes", value: stats.nonConformes, color: "#dc2626", bg: "#fef2f2", icon: XCircle },
          { label: "Score moyen", value: `${stats.scoreMoyen}%`, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)", icon: ShieldCheck },
        ].map(({ label, value, color, bg, icon: Icon }) => (
          <div key={label} className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <div className="flex items-center gap-2 mb-1">
              <Icon className="w-3.5 h-3.5" style={{ color }} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <div className="text-lg sm:text-2xl font-bold" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher une session..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        <div className="flex gap-1">
          {([
            { key: "tous", label: "Toutes", color: "var(--brand-navy)" },
            { key: "conforme", label: "Conformes", color: "#059669" },
            { key: "partiel", label: "Partielles", color: "#d97706" },
            { key: "non_conforme", label: "Non conformes", color: "#dc2626" },
          ] as const).map(f => (
            <button
              key={f.key}
              onClick={() => setFilterStatut(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterStatut === f.key ? "text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
              style={filterStatut === f.key ? { backgroundColor: f.color } : {}}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--brand-navy)" }} />
        </div>
      ) : (conformiteData as any[]).length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <ShieldCheck className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <p className="text-sm font-medium text-foreground">Aucune session trouvée</p>
          <p className="text-xs text-muted-foreground mt-1">Créez des sessions et générez des documents pour suivre la conformité</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Liste des sessions */}
          <div className="lg:col-span-1 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">Sessions ({filtered.length})</p>
            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
              {filtered.map((s: any) => {
                const scoreConf = getScoreColor(s.scoreGlobal);
                const StatusIcon = scoreConf.icon;
                const isSelected = selectedSession === s.sessionId;

                return (
                  <button
                    key={s.sessionId}
                    onClick={() => setSelectedSession(s.sessionId)}
                    className={`w-full text-left rounded-xl border p-3 transition-all ${
                      isSelected ? "ring-2 shadow-sm" : "hover:bg-muted/50"
                    }`}
                    style={{
                      borderColor: isSelected ? scoreConf.color : "var(--border)",
                      backgroundColor: isSelected ? scoreConf.bg : undefined,
                      ...(isSelected ? { boxShadow: `0 0 0 2px ${scoreConf.color}` } : {}),
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <ScoreRing score={s.scoreGlobal} size={44} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-foreground truncate">{s.titre}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {s.typeFormation || "—"}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="flex items-center gap-1 text-[10px]" style={{ color: scoreConf.color }}>
                            <StatusIcon className="w-3 h-3" />
                            {scoreConf.label}
                          </span>
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {s.nbStagiaires} stagiaire{s.nbStagiaires > 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Détail de la session sélectionnée */}
          <div className="lg:col-span-2">
            {selectedSessionData ? (
              <div className="space-y-4">
                {/* Header session */}
                <div className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
                  <div className="flex items-center gap-4">
                    <ScoreRing score={selectedSessionData.scoreGlobal} size={64} />
                    <div className="flex-1">
                      <h2 className="text-base font-bold text-foreground">{selectedSessionData.titre}</h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {selectedSessionData.typeFormation || "—"} · {selectedSessionData.nbStagiaires} stagiaire{selectedSessionData.nbStagiaires > 1 ? "s" : ""}
                      </p>
                      <div className="flex gap-3 mt-2">
                        {selectedSessionData.blocs.map((b: any) => {
                          const bConf = BLOC_CONFIG[b.bloc];
                          return (
                            <span key={b.bloc} className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: bConf.bg, color: bConf.color }}>
                              {bConf.label}: {b.score}%
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      {(() => {
                        const sc = getScoreColor(selectedSessionData.scoreGlobal);
                        const ScIcon = sc.icon;
                        return (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ backgroundColor: sc.bg }}>
                            <ScIcon className="w-4 h-4" style={{ color: sc.color }} />
                            <span className="text-xs font-bold" style={{ color: sc.color }}>{sc.label}</span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                  {/* Bouton Export PDF */}
                  <div className="mt-3 flex justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-2 text-xs"
                      disabled={exportPdf.isPending}
                      onClick={() => {
                        exportPdf.mutate({ sessionId: selectedSessionData.sessionId }, {
                          onSuccess: (data: any) => {
                            window.open(data.url, "_blank");
                          },
                        });
                      }}
                    >
                      {exportPdf.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      Exporter le rapport PDF
                    </Button>
                  </div>
                </div>

                {/* Détail par bloc */}
                <SessionDetail session={selectedSessionData} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 bg-card rounded-xl border border-border">
                <AlertCircle className="w-10 h-10 text-muted-foreground opacity-30 mb-3" />
                <p className="text-sm font-medium text-foreground">Sélectionnez une session</p>
                <p className="text-xs text-muted-foreground mt-1">Cliquez sur une session à gauche pour voir le détail de conformité</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
