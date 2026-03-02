import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useState, useMemo } from "react";
import {
  Users, TrendingUp, Award, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Minus, UserPlus, GraduationCap,
  Phone, Calendar, UserCheck, ChevronLeft, ChevronRight, MapPin,
  Clock, BarChart3,
} from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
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
      <button onClick={onPrev} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
        <ChevronLeft className="w-4 h-4 text-muted-foreground" />
      </button>
      <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: "var(--border)" }}>
        {(["day", "week", "month"] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className="px-3 py-1.5 text-xs font-medium transition-colors"
            style={period === p ? { backgroundColor: "var(--brand-navy)", color: "white" } : { color: "var(--muted-foreground)" }}
          >
            {labels[p]}
          </button>
        ))}
      </div>
      <button onClick={onNext} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
      </button>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, trend, color, bg, onClick }: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string; value: string | number; sub?: string;
  trend?: "up" | "down" | "flat"; color: string; bg: string;
  onClick?: () => void;
}) {
  const TrendIcon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;
  const trendColor = trend === "up" ? "oklch(0.40 0.15 145)" : trend === "down" ? "oklch(0.45 0.20 25)" : "oklch(0.55 0 0)";
  return (
    <div
      className={`rounded-2xl p-3 sm:p-5 flex flex-col gap-2 sm:gap-3 transition-all ${onClick ? "cursor-pointer hover:shadow-md hover:scale-[1.02]" : ""}`}
      style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center" style={{ backgroundColor: bg }}>
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color }} />
        </div>
        {trend && sub && (
          <div className="flex items-center gap-0.5 text-[10px] sm:text-xs font-semibold" style={{ color: trendColor }}>
            <TrendIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" /><span className="truncate max-w-[70px] sm:max-w-none">{sub}</span>
          </div>
        )}
      </div>
      <div>
        <div className="text-lg sm:text-2xl font-bold text-foreground leading-tight">{value}</div>
        <div className="text-xs sm:text-sm text-muted-foreground mt-0.5 leading-tight">{label}</div>
      </div>
    </div>
  );
}

const STATUT_COLORS: Record<string, string> = {
  "Nouveau": "#94a3b8", "Contacté": "#3b82f6", "Intéressé": "#8b5cf6",
  "Inscrit": "#22c55e", "Perdu": "#ef4444", "Archivé": "#6b7280",
};

function formatDateFr(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [period, setPeriod] = useState<Period>("week");
  const [_offset, setOffset] = useState(0);

  const { data: stats, isLoading: loadingStats } = trpc.dashboard.stats.useQuery();
  const { data: activity, isLoading: loadingActivity } = trpc.dashboard.recentActivity.useQuery({ limit: 8 });
  const { data: prospectsStatut } = trpc.dashboard.prospectsParStatut.useQuery();
  const { data: sessionsParSemaine } = trpc.dashboard.sessionsParSemaine.useQuery();
  const { data: alertes } = trpc.dashboard.alertesRelances.useQuery();
  const { data: rendezVousData } = trpc.dashboard.rendezVousSemaine.useQuery();
  const rendezVous = rendezVousData?.sessions;
  const rdvProspects = rendezVousData?.rdvProspects;

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const periodLabel = useMemo(() => {
    const labels: Record<Period, string> = { day: "Aujourd'hui", week: "Cette semaine", month: "Ce mois" };
    return labels[period];
  }, [period]);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 capitalize">{today}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <PeriodSelector
            period={period}
            onChange={setPeriod}
            onPrev={() => setOffset(o => o - 1)}
            onNext={() => setOffset(o => o + 1)}
          />
          <button
            onClick={() => navigate("/stagiaires")}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--brand-navy)" }}
          >
            <UserPlus className="w-4 h-4" />
            + Nouveau stagiaire
          </button>
        </div>
      </div>

      {/* KPI Cards — cliquables */}
      {loadingStats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl p-3 sm:p-5 h-20 sm:h-28 animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          <KpiCard icon={Users} label="Prospects actifs" value={stats?.prospectsActifs ?? 0}
            sub={`+${stats?.nouveauxProspectsMois ?? 0} ce mois`} trend="up"
            color="oklch(0.40 0.15 240)" bg="oklch(0.96 0.04 240)"
            onClick={() => navigate("/prospects")} />
          <KpiCard icon={GraduationCap} label="Stagiaires inscrits" value={stats?.totalStagiaires ?? 0}
            sub={`+${stats?.nouveauxStagiairesMois ?? 0} ce mois`} trend="up"
            color="oklch(0.40 0.15 145)" bg="oklch(0.94 0.05 145)"
            onClick={() => navigate("/stagiaires")} />
          <KpiCard icon={TrendingUp} label="CA encaissé" value={formatEuro(stats?.caEncaisse ?? 0)}
            sub={`/ ${formatEuro(stats?.caTotal ?? 0)}`} trend="flat"
            color="oklch(0.50 0.17 70)" bg="oklch(0.97 0.04 70)"
            onClick={() => navigate("/facturation")} />
          <KpiCard icon={Award} label="CMA validés" value={stats?.cmaValides ?? 0}
            sub={`${stats?.cmaEnAttente ?? 0} en attente`}
            trend={stats?.cmaEnAttente ? "down" : "flat"}
            color="oklch(0.40 0.12 270)" bg="oklch(0.96 0.04 270)"
            onClick={() => navigate("/stagiaires")} />
        </div>
      )}

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {/* Prospects par statut — camembert dynamique */}
        <div className="rounded-2xl p-3 sm:p-5" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
          <h2 className="text-sm font-semibold text-foreground mb-3 sm:mb-4">Prospects par statut</h2>
          {prospectsStatut && prospectsStatut.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={prospectsStatut} dataKey="count" nameKey="statut"
                  cx="50%" cy="50%" outerRadius={65} innerRadius={40} paddingAngle={3}>
                  {prospectsStatut.map((entry, i) => (
                    <Cell key={i} fill={STATUT_COLORS[entry.statut] ?? "#94a3b8"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[180px] flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <Users className="w-8 h-8 opacity-20" />
              Aucun prospect enregistré
            </div>
          )}
        </div>

        {/* Sessions par semaine — graphique évolutif */}
        <div className="rounded-2xl p-3 sm:p-5" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <BarChart3 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
            <h2 className="text-sm font-semibold text-foreground">Sessions par semaine</h2>
          </div>
          {sessionsParSemaine && sessionsParSemaine.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={sessionsParSemaine}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }}
                  formatter={(value: number) => [`${value} session${value > 1 ? "s" : ""}`, "Sessions"]}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Sessions"
                  stroke="var(--brand-navy)"
                  strokeWidth={2.5}
                  dot={{ fill: "var(--brand-navy)", r: 4 }}
                  activeDot={{ r: 6, fill: "var(--brand-gold)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[180px] flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-8 h-8 opacity-20" />
              Aucune session planifiée
            </div>
          )}
        </div>
      </div>

      {/* Activités récentes + Rendez-vous prévus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        {/* Activités récentes */}
        <div className="lg:col-span-2 rounded-2xl p-3 sm:p-5" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="text-sm font-semibold text-foreground">Activités récentes</h2>
            <span className="text-xs text-muted-foreground">{periodLabel}</span>
          </div>
          {loadingActivity ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 rounded-lg animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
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
                    className="flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl cursor-pointer transition-colors"
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                    onClick={() => navigate(isProspect ? "/prospects" : "/stagiaires")}
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-foreground truncate">{item.name}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground truncate">{item.detail}</div>
                    </div>
                    <div className="flex-shrink-0 text-[10px] sm:text-xs text-muted-foreground hidden sm:block">{timeAgo(item.date)}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 sm:py-10 text-center">
              <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-20 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Aucune activité récente.</p>
              <p className="text-xs text-muted-foreground mt-1">Ajoutez vos premiers prospects ou stagiaires !</p>
            </div>
          )}
        </div>

        {/* Rendez-vous prévus (remplace "Accès rapide") */}
        <div className="rounded-2xl p-3 sm:p-5 flex flex-col gap-2 sm:gap-3" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
            <h2 className="text-sm font-semibold text-foreground">Rendez-vous prévus</h2>
          </div>
          <p className="text-[10px] text-muted-foreground -mt-1">Sessions & RDV prospects de la semaine</p>

          {/* RDV Prospects */}
          {rdvProspects && rdvProspects.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 mt-1">
                <Users className="w-3 h-3" style={{ color: "var(--color-success)" }} />
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">RDV Prospects ({rdvProspects.length})</span>
              </div>
              {rdvProspects.map((rdv: any) => (
                <div key={`rdv-${rdv.id}`}
                  className="p-2.5 rounded-xl cursor-pointer transition-colors border"
                  style={{ borderColor: "var(--color-success)", borderLeftWidth: 3 }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                  onClick={() => navigate("/prospects")}
                >
                  <div className="text-xs font-semibold text-foreground truncate mb-1">{rdv.prospectNom}</div>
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
          )}

          {/* Sessions */}
          {rendezVous && rendezVous.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 mt-1">
                <GraduationCap className="w-3 h-3" style={{ color: "var(--brand-navy)" }} />
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Sessions ({rendezVous.length})</span>
              </div>
              {rendezVous.map((rdv) => (
                <div key={rdv.id}
                  className="p-2.5 rounded-xl cursor-pointer transition-colors border"
                  style={{ borderColor: "var(--border)" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                  onClick={() => navigate("/sessions")}
                >
                  <div className="text-xs font-semibold text-foreground truncate mb-1">{rdv.titre}</div>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Calendar className="w-3 h-3 flex-shrink-0" />
                    <span>{formatDateFr(rdv.dateDebut)}</span>
                    {rdv.heureDebut && (
                      <>
                        <Clock className="w-3 h-3 flex-shrink-0 ml-1" />
                        <span>{rdv.heureDebut}</span>
                      </>
                    )}
                  </div>
                  {rdv.lieu && (
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-0.5">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{rdv.lieu}</span>
                    </div>
                  )}
                  <div className="mt-1">
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: rdv.statut === "En cours" ? "var(--color-success-bg)" : "oklch(0.96 0.04 240)",
                        color: rdv.statut === "En cours" ? "var(--color-success)" : "oklch(0.40 0.15 240)",
                      }}
                    >
                      {rdv.statut}
                    </span>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate("/sessions")}
                className="w-full text-xs text-center py-2 rounded-lg font-semibold transition-colors"
                style={{ color: "var(--brand-navy)", backgroundColor: "oklch(0.96 0.02 255)" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "oklch(0.93 0.03 255)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "oklch(0.96 0.02 255)")}
              >
                Voir toutes les sessions →
              </button>
            </div>
          ) : !rdvProspects?.length ? (
            <div className="flex-1 flex flex-col items-center justify-center py-4 sm:py-6 text-center">
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2"
                style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                <Calendar className="w-5 h-5" style={{ color: "var(--brand-navy)" }} />
              </div>
              <p className="text-sm font-semibold text-foreground">Aucun rendez-vous cette semaine</p>
              <p className="text-xs text-muted-foreground mt-1">Planifiez vos prochaines sessions ou RDV prospects</p>
            </div>
          ) : null}

          {/* Relances du jour — compact */}
          {alertes && alertes.length > 0 && (
            <div className="mt-auto pt-2 sm:pt-3 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-1.5 mb-2">
                <AlertTriangle className="w-3.5 h-3.5" style={{ color: "oklch(0.50 0.17 70)" }} />
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Relances du jour</span>
              </div>
              {alertes.slice(0, 3).map((a, i) => (
                <div key={i}
                  className="flex items-center gap-2 p-1.5 rounded-lg cursor-pointer"
                  style={{ backgroundColor: "oklch(0.97 0.04 70)" }}
                  onClick={() => navigate("/prospects")}
                >
                  <Phone className="w-3 h-3 flex-shrink-0" style={{ color: "oklch(0.50 0.17 70)" }} />
                  <span className="text-[10px] font-medium text-foreground truncate">{a.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
