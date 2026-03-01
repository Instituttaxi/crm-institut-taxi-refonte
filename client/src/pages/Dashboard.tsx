import { trpc } from "@/lib/trpc";
import { usePreferences } from "@/contexts/PreferencesContext";
import { useLocation } from "wouter";
import {
  Users, TrendingUp, Award, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Minus, UserPlus, GraduationCap,
  Phone, Calendar, UserCheck, Clock, CalendarClock, AlertCircle,
} from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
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

// ─── KPI Card Variants ────────────────────────────────────────────────────────

function KpiArrondi({ icon: Icon, label, value, sub, trend, color }: KpiProps) {
  const TrendIcon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;
  const trendColor = trend === "up" ? "oklch(0.40 0.15 145)" : trend === "down" ? "oklch(0.45 0.20 25)" : "oklch(0.55 0 0)";
  return (
    <div className="rounded-2xl p-5 flex flex-col gap-3 bg-card border border-border">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `color-mix(in oklch, ${color} 15%, white)` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {trend && sub && (
          <div className="flex items-center gap-1 text-xs font-semibold" style={{ color: trendColor }}>
            <TrendIcon className="w-3.5 h-3.5" />{sub}
          </div>
        )}
      </div>
      <div>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
      </div>
    </div>
  );
}

function KpiCompact({ icon: Icon, label, value, sub, color }: KpiProps) {
  return (
    <div className="rounded-lg p-4 bg-card border border-border">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" style={{ color }} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-xl font-bold text-foreground">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
      <div className="w-full h-1 rounded-full mt-3" style={{ backgroundColor: color }} />
    </div>
  );
}

function KpiCompteur({ label, value, sub, color }: KpiProps) {
  return (
    <div className="rounded-xl p-4 bg-card border border-border text-center">
      <div className="w-16 h-16 mx-auto rounded-full border-4 flex items-center justify-center mb-2 animate-count-up"
        style={{ borderColor: color }}>
        <span className="text-lg font-bold" style={{ color }}>{value}</span>
      </div>
      <div className="text-xs font-semibold text-foreground">{label}</div>
      {sub && <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function KpiMinimal({ label, value, sub, color }: KpiProps) {
  return (
    <div className="text-center py-4">
      <div className="text-3xl font-bold animate-count-up" style={{ color }}>{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

function KpiGradient({ icon: Icon, label, value, sub, color }: KpiProps) {
  return (
    <div className="rounded-xl p-5 text-white"
      style={{ background: `linear-gradient(135deg, ${color}, ${color}88)` }}>
      <Icon className="w-5 h-5 opacity-80 mb-2" />
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs opacity-80 mt-0.5">{label}</div>
      {sub && <div className="text-[10px] opacity-60 mt-0.5">{sub}</div>}
    </div>
  );
}

interface KpiProps {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  value: string | number;
  sub?: string;
  trend?: "up" | "down" | "flat";
  color: string;
}

function KpiCard(props: KpiProps & { style: string }) {
  switch (props.style) {
    case "compact": return <KpiCompact {...props} />;
    case "compteur": return <KpiCompteur {...props} />;
    case "minimal": return <KpiMinimal {...props} />;
    case "gradient": return <KpiGradient {...props} />;
    default: return <KpiArrondi {...props} />;
  }
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const STATUT_COLORS: Record<string, string> = {
  "Nouveau": "#94a3b8", "Contacté": "#3b82f6", "Intéressé": "#8b5cf6",
  "Inscrit": "#22c55e", "Perdu": "#ef4444", "Archivé": "#6b7280",
};
const FINANCEMENT_COLORS: Record<string, string> = {
  "CPF": "#3b82f6", "Pôle Emploi": "#f59e0b", "Autofinancement": "#22c55e",
  "OPCO": "#8b5cf6", "Autre": "#94a3b8",
};

export default function Dashboard() {
  const [, navigate] = useLocation();
  const prefs = usePreferences();
  const { data: stats, isLoading: loadingStats } = trpc.dashboard.stats.useQuery();
  const { data: activity, isLoading: loadingActivity } = trpc.dashboard.recentActivity.useQuery({ limit: 8 });
  const { data: prospectsStatut } = trpc.dashboard.prospectsParStatut.useQuery();
  const { data: stagiairesFinancement } = trpc.dashboard.stagiairesParFinancement.useQuery();
  const { data: alertes } = trpc.dashboard.alertesRelances.useQuery();
  const { data: rdvStats } = trpc.rdv.stats.useQuery();

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5 capitalize">{today}</p>
        </div>
        <button
          onClick={() => navigate("/stagiaires")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "var(--brand-navy)" }}
        >
          <UserPlus className="w-4 h-4" />
          + Nouveau stagiaire
        </button>
      </div>

      {/* Alertes RDV */}
      {rdvStats && (rdvStats.today > 0 || rdvStats.overdue > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {rdvStats.overdue > 0 && (
            <div className="flex items-center gap-3 p-4 rounded-xl border cursor-pointer"
              style={{ backgroundColor: "oklch(0.97 0.04 25)", borderColor: "oklch(0.85 0.10 25)" }}
              onClick={() => navigate("/prospects")}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: "oklch(0.92 0.06 25)" }}>
                <AlertCircle className="w-4.5 h-4.5" style={{ color: "oklch(0.50 0.20 25)" }} />
              </div>
              <div>
                <div className="text-sm font-bold" style={{ color: "oklch(0.50 0.20 25)" }}>{rdvStats.overdue} RDV en retard</div>
                <div className="text-xs text-muted-foreground">À reprogrammer</div>
              </div>
            </div>
          )}
          {rdvStats.today > 0 && (
            <div className="flex items-center gap-3 p-4 rounded-xl border cursor-pointer"
              style={{ backgroundColor: "oklch(0.97 0.04 240)", borderColor: "oklch(0.85 0.06 240)" }}
              onClick={() => navigate("/prospects")}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: "oklch(0.92 0.04 240)" }}>
                <CalendarClock className="w-4.5 h-4.5" style={{ color: "oklch(0.45 0.15 240)" }} />
              </div>
              <div>
                <div className="text-sm font-bold" style={{ color: "oklch(0.45 0.15 240)" }}>{rdvStats.today} RDV aujourd'hui</div>
                <div className="text-xs text-muted-foreground">À venir</div>
              </div>
            </div>
          )}
          {rdvStats.upcoming > 0 && (
            <div className="flex items-center gap-3 p-4 rounded-xl border cursor-pointer"
              style={{ backgroundColor: "oklch(0.97 0.04 145)", borderColor: "oklch(0.85 0.06 145)" }}
              onClick={() => navigate("/prospects")}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: "oklch(0.92 0.04 145)" }}>
                <Clock className="w-4.5 h-4.5" style={{ color: "oklch(0.45 0.15 145)" }} />
              </div>
              <div>
                <div className="text-sm font-bold" style={{ color: "oklch(0.45 0.15 145)" }}>{rdvStats.upcoming} RDV à venir</div>
                <div className="text-xs text-muted-foreground">7 prochains jours</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* KPI Cards */}
      {loadingStats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl p-5 h-28 animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard style={prefs.kpiStyle} icon={Users} label="Prospects actifs" value={stats?.prospectsActifs ?? 0}
            sub={`+${stats?.nouveauxProspectsMois ?? 0} ce mois`} trend="up"
            color={prefs.kpiColor1} />
          <KpiCard style={prefs.kpiStyle} icon={GraduationCap} label="Stagiaires inscrits" value={stats?.totalStagiaires ?? 0}
            sub={`+${stats?.nouveauxStagiairesMois ?? 0} ce mois`} trend="up"
            color={prefs.kpiColor2} />
          <KpiCard style={prefs.kpiStyle} icon={TrendingUp} label="CA encaissé" value={formatEuro(stats?.caEncaisse ?? 0)}
            sub={`/ ${formatEuro(stats?.caTotal ?? 0)} total`} trend="flat"
            color={prefs.kpiColor3} />
          <KpiCard style={prefs.kpiStyle} icon={Award} label="CMA validés" value={stats?.cmaValides ?? 0}
            sub={`${stats?.cmaEnAttente ?? 0} en attente`}
            trend={stats?.cmaEnAttente ? "down" : "flat"}
            color={prefs.kpiColor4} />
        </div>
      )}

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 bg-card border border-border">
          <h2 className="text-sm font-semibold text-foreground mb-4">Prospects par statut</h2>
          {prospectsStatut && prospectsStatut.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={prospectsStatut} dataKey="count" nameKey="statut"
                  cx="50%" cy="50%" outerRadius={75} innerRadius={45} paddingAngle={3}>
                  {prospectsStatut.map((entry, i) => (
                    <Cell key={i} fill={STATUT_COLORS[entry.statut] ?? "#94a3b8"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              Aucun prospect enregistré
            </div>
          )}
        </div>

        <div className="rounded-2xl p-5 bg-card border border-border">
          <h2 className="text-sm font-semibold text-foreground mb-4">Stagiaires par financement</h2>
          {stagiairesFinancement && stagiairesFinancement.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stagiairesFinancement} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="financement" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Stagiaires" radius={[6, 6, 0, 0]}>
                  {stagiairesFinancement.map((entry, i) => (
                    <Cell key={i} fill={FINANCEMENT_COLORS[entry.financement] ?? "#94a3b8"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              Aucun stagiaire enregistré
            </div>
          )}
        </div>
      </div>

      {/* Activités récentes + Alertes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Activités récentes */}
        <div className="lg:col-span-2 rounded-2xl p-5 bg-card border border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Activités récentes</h2>
            <span className="text-xs text-muted-foreground">Derniers ajouts</span>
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
                    className="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors"
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                    onClick={() => navigate(isProspect ? "/prospects" : "/stagiaires")}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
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
              <p className="text-sm text-muted-foreground">Aucune activité récente.</p>
              <p className="text-xs text-muted-foreground mt-1">Ajoutez vos premiers prospects ou stagiaires !</p>
            </div>
          )}
        </div>

        {/* Alertes relances */}
        <div className="rounded-2xl p-5 flex flex-col gap-3 bg-card border border-border">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4" style={{ color: "oklch(0.50 0.17 70)" }} />
            <h2 className="text-sm font-semibold text-foreground">Relances du jour</h2>
          </div>
          {alertes && alertes.length > 0 ? (
            <div className="space-y-2">
              {alertes.map((a, i) => (
                <div key={i}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer"
                  style={{ backgroundColor: "oklch(0.97 0.04 70)" }}
                  onClick={() => navigate("/prospects")}
                >
                  <Phone className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "oklch(0.50 0.17 70)" }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">{a.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{a.phone}</div>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate("/prospects")}
                className="w-full text-xs text-center py-2 rounded-lg font-semibold"
                style={{ color: "oklch(0.50 0.17 70)", backgroundColor: "oklch(0.97 0.04 70)" }}>
                Voir tous les prospects →
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2"
                style={{ backgroundColor: "oklch(0.94 0.05 145)" }}>
                <UserCheck className="w-5 h-5" style={{ color: "oklch(0.40 0.15 145)" }} />
              </div>
              <p className="text-sm font-semibold text-foreground">Tout est à jour !</p>
              <p className="text-xs text-muted-foreground mt-1">Aucune relance urgente aujourd'hui</p>
            </div>
          )}

          {/* Raccourcis */}
          <div className="mt-auto pt-3 border-t space-y-1" style={{ borderColor: "var(--border)" }}>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Accès rapide</p>
            {[
              { label: "Nouveau prospect", href: "/prospects", icon: UserPlus },
              { label: "Nouveau stagiaire", href: "/stagiaires", icon: GraduationCap },
              { label: "Voir les sessions", href: "/sessions", icon: Calendar },
            ].map(({ label, href, icon: Icon }) => (
              <button key={href} onClick={() => navigate(href)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left"
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-foreground">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
