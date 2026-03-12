import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { FORMATIONS_ALL } from "@shared/formations";
import { getFinancementsByTypeSession } from "@/shared/financement";
import { useState, useMemo } from "react";
import {
  Users, TrendingUp, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Minus, UserPlus, GraduationCap,
  Phone, Calendar, UserCheck, ChevronLeft, ChevronRight, MapPin,
  Clock, Plus, Zap, X, Loader2, Mail, User,
} from "lucide-react";
import { toast } from "sonner";
import {
  PieChart, Pie, Cell,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";

function formatEuro(n: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
}

function timeAgo(date: Date | string) {
  const d = new Date(date);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  return `Il y a ${Math.floor(diff / 86400)} j`;
}

type Period = "day" | "week" | "month";

function PeriodSelector({ period, onChange, onPrev, onNext }: {
  period: Period;
  onChange: (p: Period) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const labels: Record<Period, string> = { day: "Jour", week: "Semaine", month: "Mois" };
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onPrev}
        className="w-11 h-11 rounded-full flex items-center justify-center transition-colors"
        style={{ backgroundColor: "oklch(0.96 0.02 255)", color: "var(--brand-navy)" }}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div className="flex rounded-full overflow-hidden p-1 gap-1" style={{ backgroundColor: "oklch(0.94 0.02 255)" }}>
        {(["day", "week", "month"] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className="px-4 text-sm font-semibold transition-all rounded-full"
            style={{
              minHeight: "44px",
              ...(period === p
                ? { backgroundColor: "var(--brand-navy)", color: "white", boxShadow: "0 2px 8px rgba(30,45,90,0.25)" }
                : { color: "var(--muted-foreground)", backgroundColor: "transparent" }),
            }}
          >
            {labels[p]}
          </button>
        ))}
      </div>
      <button
        onClick={onNext}
        className="w-11 h-11 rounded-full flex items-center justify-center transition-colors"
        style={{ backgroundColor: "oklch(0.96 0.02 255)", color: "var(--brand-navy)" }}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, trend, color, bg, progress, onClick, kpiStyle = "arrondi" }: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string; value: string | number; sub?: string;
  trend?: "up" | "down" | "flat"; color: string; bg: string;
  progress?: number;
  onClick?: () => void;
  kpiStyle?: string;
}) {
  const TrendIcon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;
  const trendColor = trend === "up" ? "oklch(0.40 0.15 145)" : trend === "down" ? "oklch(0.45 0.20 25)" : "oklch(0.55 0 0)";

  // Styles selon kpiStyle
  const styleMap: Record<string, React.CSSProperties> = {
    arrondi: { backgroundColor: "var(--card)", borderRadius: "24px", padding: "18px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", border: "1px solid var(--border)" },
    compact: { backgroundColor: "var(--card)", borderRadius: "10px", padding: "12px 14px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", border: "1px solid var(--border)" },
    compteur: { backgroundColor: "var(--card)", borderRadius: "16px", padding: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.08)", border: `2px solid ${color}` },
    minimal: { backgroundColor: "transparent", borderRadius: "8px", padding: "14px", boxShadow: "none", border: "1px solid var(--border)" },
    gradient: { background: `linear-gradient(135deg, ${bg} 0%, var(--card) 100%)`, borderRadius: "20px", padding: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.10)", border: "1px solid var(--border)" },
  };
  const cardStyle = styleMap[kpiStyle] ?? styleMap.arrondi;

  return (
    <div
      className={`flex flex-col gap-2 transition-all ${onClick ? "cursor-pointer active:scale-[0.98]" : ""}`}
      style={cardStyle}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: kpiStyle === "minimal" ? "transparent" : bg }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {trend && sub && (
          <div className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: trendColor }}>
            <TrendIcon className="w-3.5 h-3.5" />
            <span className="truncate max-w-[80px]">{sub}</span>
          </div>
        )}
      </div>
      <div>
        <div className={`font-bold text-foreground leading-tight ${kpiStyle === "compact" ? "text-xl" : "text-2xl"}`}>{value}</div>
        <div className="text-xs text-muted-foreground mt-0.5 leading-tight">{label}</div>
      </div>
      {progress !== undefined && (
        <div className="w-full h-1 rounded-full overflow-hidden" style={{ backgroundColor: "var(--muted)" }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%`, backgroundColor: color }}
          />
        </div>
      )}
    </div>
  );
}

const STATUT_COLORS: Record<string, string> = {
  "Nouveau":     "#94a3b8",
  "Contacté":    "#3b82f6",
  "Rendez-vous": "#8b5cf6",
  "Intéressé":   "#06b6d4",
  "A inscrire":  "#22c55e",
  "Perdu":       "#ef4444",
  // Post-conversion
  "Inscrit":     "#16a34a",
  "Archivé":     "#6b7280",
};

// ── Constantes Modal Inscription Rapide ────────────────────────────────────────────
const EMAIL_DOMAINS = ["gmail.com", "hotmail.com", "outlook.com", "live.fr", "yahoo.fr"];
const FORMATIONS_RAPIDE = FORMATIONS_ALL;
const FORMULES = ["Jour", "Soir", "Week-end", "Repassage"] as const;
// FINANCEMENTS_RAPIDE remplacé par getFinancementsByTypeSession

function formatDateFr(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [period, setPeriod] = useState<Period>("week");
  const [_offset, setOffset] = useState(0);
  const [showInscriptionRapide, setShowInscriptionRapide] = useState(false);

  // Préférences utilisateur (kpiStyle)
  const { data: prefs } = trpc.preferences.get.useQuery();
  const kpiStyle = prefs?.kpiStyle ?? "arrondi";

  // Pass period to stats query so KPIs update on period change
  const { data: stats, isLoading: loadingStats } = trpc.dashboard.stats.useQuery({ period });
  const { data: activity, isLoading: loadingActivity } = trpc.dashboard.recentActivity.useQuery({ limit: 8 });
  const { data: prospectsStatut } = trpc.dashboard.prospectsParStatut.useQuery();
  const { data: topFormations } = trpc.dashboard.topFormations.useQuery({ period });
  const { data: alertes } = trpc.dashboard.alertesRelances.useQuery();
  const { data: rendezVousData, refetch: refetchRdv } = trpc.dashboard.rendezVousSemaine.useQuery();
  const rdvProspects = rendezVousData?.rdvProspects;
  const rdvStagiaires = rendezVousData?.rdvStagiaires;
  const updateRdvStatut = trpc.prospects.updateRdvStatut.useMutation({ onSuccess: () => refetchRdv() });

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const periodLabel = useMemo(() => {
    const labels: Record<Period, string> = { day: "Aujourd'hui", week: "Cette semaine", month: "Ce mois" };
    return labels[period];
  }, [period]);

  // Progress bar values
  const prospectsProgress = Math.min(100, ((stats?.prospectsActifs ?? 0) / Math.max(1, (stats?.totalProspects ?? 1))) * 100);
  const stagiaireProgress = Math.min(100, ((stats?.stagiairesEnFormation ?? 0) / Math.max(1, stats?.totalStagiaires ?? 1)) * 100);
  const inscriptionsProgress = Math.min(100, Math.min((stats?.inscriptionsPeriode ?? 0) / 10, 1) * 100);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-screen-xl mx-auto pb-20 lg:pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 capitalize">{today}</p>
        </div>
        {/* Period selector — visible on all sizes */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <PeriodSelector
            period={period}
            onChange={setPeriod}
            onPrev={() => setOffset(o => o - 1)}
            onNext={() => setOffset(o => o + 1)}
          />
          {/* CTA visible on desktop only — mobile uses FAB */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => setShowInscriptionRapide(true)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "oklch(0.45 0.18 145)" }}
            >
              <Zap className="w-4 h-4" />
              Inscription rapide
            </button>

          </div>
        </div>
      </div>

      {/* KPI Cards — 2×2 grid */}
      {loadingStats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse" style={{ borderRadius: "20px", backgroundColor: "var(--muted)" }} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiCard icon={Users} label="Prospects actifs" value={stats?.prospectsActifs ?? 0}
            sub={`+${stats?.nouveauxProspectsMois ?? 0} ${periodLabel.toLowerCase()}`} trend="up"
            color="oklch(0.40 0.15 240)" bg="oklch(0.96 0.04 240)"
            progress={prospectsProgress} kpiStyle={kpiStyle}
            onClick={() => navigate("/prospects")} />
          <KpiCard icon={GraduationCap} label="Stagiaires en formation" value={stats?.stagiairesEnFormation ?? 0}
            sub="Sessions en cours" trend="up"
            color="oklch(0.40 0.15 145)" bg="oklch(0.94 0.05 145)"
            progress={stagiaireProgress} kpiStyle={kpiStyle}
            onClick={() => navigate("/sessions?statut=En+cours")} />
          <KpiCard icon={TrendingUp} label="Inscriptions" value={stats?.inscriptionsPeriode ?? 0}
            sub={periodLabel} trend="up"
            color="oklch(0.50 0.17 70)" bg="oklch(0.97 0.04 70)"
            progress={inscriptionsProgress} kpiStyle={kpiStyle}
            onClick={() => navigate("/sessions")} />
          <div
            onClick={() => navigate("/prospects")}
            className="cursor-pointer"
            style={{ backgroundColor: "oklch(0.96 0.04 270)", borderRadius: "20px", padding: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "oklch(0.40 0.12 270)", opacity: 0.15 }} />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sources de prospects</span>
            </div>
            <div className="space-y-1">
              {(stats?.sourcesProspects ?? []).map(s => (
                <div key={s.source} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{s.icon} {s.source}</span>
                  <span className="font-bold text-foreground">{s.count}</span>
                </div>
              ))}
              {(!stats?.sourcesProspects || stats.sourcesProspects.length === 0) && (
                <p className="text-xs text-muted-foreground">Aucune source cette période</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {/* Prospects par statut — donut centré */}
        <div style={{ backgroundColor: "var(--card)", borderRadius: "20px", padding: "16px 16px 12px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", border: "1px solid var(--border)" }}>
          <h2 className="text-sm font-semibold text-foreground mb-3">Prospects par statut</h2>
          {prospectsStatut && prospectsStatut.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={prospectsStatut} dataKey="count" nameKey="statut"
                  cx="50%" cy="45%" outerRadius={72} innerRadius={44} paddingAngle={3}
                >
                  {prospectsStatut.map((entry, i) => (
                    <Cell key={i} fill={STATUT_COLORS[entry.statut] ?? "#94a3b8"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend
                  iconType="circle" iconSize={8}
                  wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                  layout="horizontal" align="center" verticalAlign="bottom"
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <Users className="w-8 h-8 opacity-20" />
              Aucun prospect enregistré
            </div>
          )}
        </div>

        {/* Top formations */}
        <div style={{ backgroundColor: "var(--card)", borderRadius: "20px", padding: "16px 16px 12px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
            <h2 className="text-sm font-semibold text-foreground">Top formations</h2>
            <span className="ml-auto text-xs text-muted-foreground">{periodLabel}</span>
          </div>
          {topFormations && topFormations.length > 0 ? (
            <div className="space-y-2">
              {topFormations.map((f, idx) => (
                <div
                  key={f.formation}
                  onClick={() => navigate(`/sessions?formation=${encodeURIComponent(f.formation)}`)}
                  className="flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors hover:opacity-80"
                  style={idx === 0
                    ? { backgroundColor: "oklch(0.94 0.05 145)", border: "1px solid oklch(0.85 0.08 145)" }
                    : { backgroundColor: "var(--muted)", border: "1px solid transparent" }
                  }
                >
                  <span className="text-sm font-medium text-foreground">
                    {idx === 0 ? "🥇 " : ""}{f.formation}
                  </span>
                  <span className="text-xs font-bold" style={{ color: idx === 0 ? "oklch(0.40 0.15 145)" : "var(--muted-foreground)" }}>
                    {f.count} inscription{f.count > 1 ? "s" : ""}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <GraduationCap className="w-8 h-8 opacity-20" />
              Aucune inscription sur cette période
            </div>
          )}
        </div>
      </div>

      {/* Activités récentes + Rendez-vous prévus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        {/* Activités récentes */}
        <div className="lg:col-span-2" style={{ backgroundColor: "var(--card)", borderRadius: "20px", padding: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground">Activités récentes</h2>
            <span className="text-xs text-muted-foreground">{periodLabel}</span>
          </div>
          {loadingActivity ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
              ))}
            </div>
          ) : activity && activity.length > 0 ? (
            <div className="space-y-1">
              {activity.map((item, i) => {
                const isProspect = item.type === "prospect";
                const Icon = isProspect ? UserPlus : GraduationCap;
                const color = isProspect ? "oklch(0.40 0.15 240)" : "oklch(0.40 0.15 145)";
                const bg = isProspect ? "oklch(0.96 0.04 240)" : "oklch(0.94 0.05 145)";
                return (
                  <div key={i}
                    className="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors"
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                    onClick={() => navigate(isProspect ? "/prospects" : "/stagiaires")}
                  >
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
                      <Icon className="w-4 h-4" style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-foreground truncate">{item.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{item.detail}</div>
                    </div>
                    <div className="flex-shrink-0 text-xs text-muted-foreground">{timeAgo(item.date)}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center">
              <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-20 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Aucune activité récente.</p>
            </div>
          )}
        </div>

        {/* Rendez-vous prévus */}
        <div className="flex flex-col gap-3" style={{ backgroundColor: "var(--card)", borderRadius: "20px", padding: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
            <h2 className="text-sm font-semibold text-foreground">Rendez-vous prévus</h2>
          </div>
          <p className="text-[10px] text-muted-foreground -mt-1">RDV pris via les fiches prospects</p>

          {rdvProspects && rdvProspects.length > 0 ? (
            <div className="space-y-2">
              {rdvProspects.map((rdv: any) => (
                <div key={`rdv-${rdv.id}`}
                  className="p-2.5 rounded-xl transition-colors border"
                  style={{ borderColor: "var(--color-success)", borderLeftWidth: 3 }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-xs font-semibold text-foreground truncate">{rdv.prospectNom}</div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateRdvStatut.mutate({ id: rdv.id, rdvStatut: "effectue" })}
                        className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-green-100 transition-colors"
                        title="Marquer effectué"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-green-600" />
                      </button>
                      <button
                        onClick={() => navigate(`/prospects?open=${rdv.prospectId}&tab=rdv`)}
                        className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-muted transition-colors"
                        title="Voir la fiche"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Calendar className="w-3 h-3 flex-shrink-0" />
                    <span>{formatDateFr(rdv.date)}</span>
                    {rdv.heure && (
                      <>
                        <Clock className="w-3 h-3 flex-shrink-0 ml-1" />
                        <span>{rdv.heure}</span>
                      </>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: "var(--color-success-bg)", color: "var(--color-success)" }}>
                      {rdv.type}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                      {rdv.statut}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2"
                style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                <Calendar className="w-5 h-5" style={{ color: "var(--brand-navy)" }} />
              </div>
              <p className="text-sm font-semibold text-foreground">Aucun rendez-vous cette semaine</p>
              <p className="text-xs text-muted-foreground mt-1">Prenez des RDV depuis les fiches prospects</p>
            </div>
          )}

          {/* RDV Stagiaires cette semaine */}
          {rdvStagiaires && rdvStagiaires.length > 0 && (
            <div className="mt-3 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-1.5 mb-2">
                <GraduationCap className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">RDV Stagiaires</span>
              </div>
              <div className="space-y-1.5">
                {rdvStagiaires.slice(0, 4).map((rdv: any) => (
                  <div key={`rdv-stag-${rdv.id}`}
                    className="flex items-center justify-between p-1.5 rounded-lg border"
                    style={{ borderColor: "var(--border)", borderLeftWidth: 3, borderLeftColor: "oklch(0.55 0.15 240)" }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold text-foreground truncate">{rdv.stagiaireNom} {rdv.stagiairePrenom ?? ""}</p>
                      <p className="text-[9px] text-muted-foreground">{rdv.date}{rdv.heure ? ` à ${rdv.heure}` : ""} · {rdv.type}</p>
                    </div>
                    <button
                      onClick={() => navigate(`/stagiaires?open=${rdv.stagiaireId}&tab=rdv`)}
                      className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
                      title="Voir la fiche"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {alertes && alertes.length > 0 && (
            <div className="mt-auto pt-3 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between gap-1.5 mb-2">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" style={{ color: "oklch(0.50 0.17 70)" }} />
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Relances du jour</span>
                </div>
                <button
                  onClick={() => navigate("/prospects?relances=today")}
                  className="text-[10px] font-semibold underline underline-offset-2 transition-opacity hover:opacity-70"
                  style={{ color: "oklch(0.50 0.17 70)" }}
                >
                  Voir les relances
                </button>
              </div>
              {alertes.slice(0, 3).map((a, i) => (
                <div key={i}
                  className="flex items-center gap-2 p-1.5 rounded-lg cursor-pointer mb-1"
                  style={{ backgroundColor: "oklch(0.97 0.04 70)" }}
                  onClick={() => navigate("/prospects?relances=today")}
                >
                  <Phone className="w-3 h-3 flex-shrink-0" style={{ color: "oklch(0.50 0.17 70)" }} />
                  <span className="text-[10px] font-medium text-foreground truncate">{a.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FAB — Mobile CTA "+ Nouveau" */}
      <button
        onClick={() => navigate("/stagiaires")}
        className="lg:hidden fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95"
        style={{
          backgroundColor: "var(--brand-navy)",
          boxShadow: "0 8px 24px rgba(30,45,90,0.35)",
        }}
        aria-label="Nouveau stagiaire"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal inscription rapide */}
      {showInscriptionRapide && (
        <InscriptionRapideModal onClose={() => setShowInscriptionRapide(false)} />
      )}
    </div>
  );
}

function InscriptionRapideModal({ onClose }: { onClose: () => void }) {
  const utils = trpc.useUtils();
  const { data: sessions = [] } = trpc.sessions.list.useQuery();

  const [form, setForm] = useState({
    nom: "", prenom: "", phone: "", email: "",
    formation: "VTC", formule: "Jour" as typeof FORMULES[number],
    financement: "CPF", sessionId: "",
    parcours: "initiale" as "initiale" | "passerelle" | "repassage",
    categorie: "taxi" as "taxi" | "vtc",
    zone: "",
  });
  const selectedSession = sessions.find(s => String(s.id) === form.sessionId);
  const sessionType = selectedSession?.typeSession ?? null;
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const createMutation = trpc.stagiaires.create.useMutation();
  const inscrireMutation = trpc.sessions.inscrire.useMutation();

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  const handleEmailChange = (val: string) => {
    set("email", val);
    if (val.includes("@")) {
      const [local, partial] = val.split("@");
      if (partial !== undefined) {
        setEmailSuggestions(
          EMAIL_DOMAINS.filter(d => d.startsWith(partial)).map(d => `${local}@${d}`)
        );
      }
    } else {
      setEmailSuggestions([]);
    }
  };

  const handleSubmit = async () => {
    if (!form.nom.trim() || !form.phone.trim()) {
      toast.error("Nom et téléphone obligatoires");
      return;
    }
    setSubmitting(true);
    try {
      const { id } = await createMutation.mutateAsync({
        nom: form.nom.trim(),
        prenom: form.prenom.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        formation: form.formation,
        financement: form.financement,
        statutCMA: "Non initié",
      } as any);
      if (form.sessionId) {
        await inscrireMutation.mutateAsync({
          stagiaireId: id,
          sessionId: Number(form.sessionId),
          creneau: form.formule.toLowerCase().replace("-", "") as any,
          financement: form.financement || undefined,
          ...(sessionType !== "preparation" ? {
            parcours: form.parcours,
            categorie: form.categorie,
            zone: form.categorie === "taxi" && form.zone ? form.zone : undefined,
          } : {}),
        } as any);
        toast.success("Stagiaire inscrit à la session !");
      } else {
        toast.success("Stagiaire créé !");
      }
      utils.stagiaires.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    } catch {
      toast.error("Erreur lors de la création");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md z-10">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5" style={{ color: "oklch(0.45 0.18 145)" }} />
            <h3 className="text-base font-bold text-foreground">Inscription rapide</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {/* Nom + Prénom */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Nom *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  value={form.nom} onChange={e => set("nom", e.target.value)}
                  placeholder="DUPONT"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none uppercase"
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Prénom</label>
              <input
                value={form.prenom} onChange={e => set("prenom", e.target.value)}
                placeholder="Jean"
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>

          {/* Téléphone */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Téléphone *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="tel" value={form.phone} onChange={e => set("phone", e.target.value)}
                placeholder="06 12 34 56 78"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>

          {/* Email avec autocomplétion domaine */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="email" value={form.email} onChange={e => handleEmailChange(e.target.value)}
                placeholder="jean.dupont@gmail.com"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
                list="ir-email-suggestions"
                autoComplete="off"
              />
              <datalist id="ir-email-suggestions">
                {emailSuggestions.map(s => <option key={s} value={s} />)}
              </datalist>
            </div>
          </div>

          {/* Formation + Formule */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Formation</label>
              <select
                value={form.formation} onChange={e => set("formation", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              >
                {FORMATIONS_RAPIDE.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Formule</label>
              <select
                value={form.formule} onChange={e => set("formule", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              >
                {FORMULES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          {/* Financement */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Financement</label>
            <select
              value={form.financement} onChange={e => set("financement", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
              style={{ borderColor: "var(--border)" }}
            >
              {getFinancementsByTypeSession(sessionType ?? undefined).map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          {/* Session */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Session (optionnel)</label>
            <select
              value={form.sessionId} onChange={e => set("sessionId", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
              style={{ borderColor: "var(--border)" }}
            >
              <option value="">— Aucune session —</option>
              {sessions.filter(s => s.statut !== "Terminée" && s.statut !== "Annulée").map(s => (
                <option key={s.id} value={s.id}>
                  {s.titre}{s.typeSession === "fco" ? " (FCO)" : s.typeSession === "mobilite" ? " (Mobilité)" : ""}
                </option>
              ))}
            </select>
          </div>
          {/* Parcours / Catégorie / Zone — uniquement si session FCO ou Mobilité */}
          {form.sessionId && sessionType && sessionType !== "preparation" && (
            <div className="space-y-3 p-3 rounded-xl" style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Détails inscription</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Parcours</label>
                  <select value={form.parcours} onChange={e => set("parcours", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}>
                    <option value="initiale">Initiale</option>
                    <option value="passerelle">Passerelle</option>
                    <option value="repassage">Repassage</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Catégorie</label>
                  <select value={form.categorie} onChange={e => set("categorie", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}>
                    <option value="taxi">Taxi</option>
                    <option value="vtc">VTC</option>
                  </select>
                </div>
              </div>
              {form.categorie === "taxi" && (
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Zone / Département</label>
                  <input type="text" value={form.zone} onChange={e => set("zone", e.target.value)}
                    placeholder="Ex: 75, 93, 94..."
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }} />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold rounded-xl border hover:bg-muted transition-colors" style={{ borderColor: "var(--border)" }}>
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-colors"
            style={{ backgroundColor: "oklch(0.45 0.18 145)" }}
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            Inscrire
          </button>
        </div>
      </div>
    </div>
  );
}
