import { useState } from "react";
import {
  UserSearch,
  Users,
  CalendarDays,
  FileText,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  BarChart3,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

// Mock data — will be replaced by tRPC queries
const kpiData = [
  {
    label: "Prospects actifs",
    value: "3",
    trend: "+2",
    trendUp: true,
    icon: UserSearch,
    color: "var(--color-info)",
    bgColor: "var(--color-info-bg)",
  },
  {
    label: "Signés ce mois",
    value: "6",
    trend: "+6",
    trendUp: true,
    icon: CheckCircle2,
    color: "var(--color-success)",
    bgColor: "var(--color-success-bg)",
  },
  {
    label: "Stagiaires ce mois",
    value: "15",
    trend: "+15",
    trendUp: true,
    icon: Users,
    color: "var(--brand-gold)",
    bgColor: "oklch(0.97 0.04 85)",
  },
  {
    label: "Sessions en cours",
    value: "0",
    trend: "0",
    trendUp: false,
    icon: CalendarDays,
    color: "var(--color-warning)",
    bgColor: "var(--color-warning-bg)",
  },
  {
    label: "Documents générés",
    value: "46",
    trend: "+12",
    trendUp: true,
    icon: FileText,
    color: "oklch(0.55 0.15 300)",
    bgColor: "oklch(0.96 0.04 300)",
  },
];

const inscriptionsData = [
  { month: "Sep", inscriptions: 0 },
  { month: "Oct", inscriptions: 2 },
  { month: "Nov", inscriptions: 1 },
  { month: "Déc", inscriptions: 3 },
  { month: "Jan", inscriptions: 4 },
  { month: "Fév", inscriptions: 15 },
];

const formationsData = [
  { name: "Init. Taxi", ca: 8100, color: "var(--brand-navy)" },
  { name: "Init. VTC", ca: 2700, color: "var(--brand-gold)" },
  { name: "FCO Taxi", ca: 1145, color: "oklch(0.55 0.15 145)" },
  { name: "Passerelle", ca: 600, color: "oklch(0.55 0.15 240)" },
];

const tabs = ["Vue générale", "Sessions", "Stagiaires", "Finances"];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("Vue générale");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Link href="/stagiaires">
          <Button
            className="text-sm font-semibold"
            style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
          >
            + Nouveau stagiaire
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiData.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-card rounded-xl p-4 border border-border transition-all duration-200 hover:-translate-y-0.5"
              style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: kpi.bgColor }}
                >
                  <Icon className="w-4.5 h-4.5" style={{ color: kpi.color }} />
                </div>
                <div
                  className="flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: kpi.trendUp ? "var(--color-success-bg)" : "var(--color-warning-bg)",
                    color: kpi.trendUp ? "var(--color-success)" : "var(--color-warning)",
                  }}
                >
                  {kpi.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {kpi.trend}
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 text-sm font-medium transition-all duration-150 border-b-2 -mb-px"
            style={{
              borderColor: activeTab === tab ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "Vue générale" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Analyse stratégique */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4" style={{ color: "var(--brand-gold)" }} />
                  <h3 className="font-semibold text-sm text-foreground">Analyse stratégique</h3>
                </div>
                <button
                  className="text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                  style={{ backgroundColor: "var(--muted)", color: "var(--muted-foreground)" }}
                >
                  Sessions <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: "var(--color-danger-bg)" }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: "var(--color-danger)" }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold" style={{ color: "var(--color-danger)" }}>Urgences sessions</div>
                    <div className="text-xs text-muted-foreground">Aucun élément</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: "var(--color-success-bg)" }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: "var(--color-success)" }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold" style={{ color: "var(--color-success)" }}>Sessions quasi pleines (&gt; 85%)</div>
                    <div className="text-xs text-muted-foreground">Aucun élément</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: "var(--color-warning-bg)" }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: "var(--color-warning)" }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold" style={{ color: "var(--color-warning)" }}>Argent à sécuriser</div>
                    <div className="text-xs text-muted-foreground">Bientôt</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: "var(--muted)" }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: "var(--muted-foreground)" }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground">Relances prioritaires</div>
                    <div className="text-xs text-muted-foreground">Bientôt</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Inscriptions chart */}
            <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
                <h3 className="font-semibold text-sm text-foreground">Inscriptions — 6 derniers mois</h3>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={inscriptionsData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="inscGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.27 0.08 255)" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="oklch(0.27 0.08 255)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.93 0 0)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "oklch(0.57 0 0)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "oklch(0.57 0 0)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid oklch(0.93 0 0)",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 6px oklch(0 0 0 / 0.08)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="inscriptions"
                    stroke="oklch(0.27 0.08 255)"
                    strokeWidth={2}
                    fill="url(#inscGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Top formations */}
            <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-4 h-4" style={{ color: "var(--brand-gold)" }} />
                <h3 className="font-semibold text-sm text-foreground">Top formations</h3>
              </div>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={formationsData} margin={{ top: 0, right: 0, bottom: 0, left: -30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.93 0 0)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "oklch(0.57 0 0)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "oklch(0.57 0 0)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid oklch(0.93 0 0)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(v) => [`${v} €`, "CA"]}
                  />
                  <Bar dataKey="ca" radius={[4, 4, 0, 0]}>
                    {formationsData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Quick stats */}
            <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
              <h3 className="font-semibold text-sm text-foreground mb-4">Résumé financier</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">CA encaissé</span>
                  <span className="text-sm font-bold" style={{ color: "var(--color-success)" }}>9 590 €</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Facturation totale</span>
                  <span className="text-sm font-semibold text-foreground">15 439 €</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Impayés</span>
                  <span className="text-sm font-bold" style={{ color: "var(--color-danger)" }}>−2 661 €</span>
                </div>
                <div className="h-px bg-border my-1" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground">CA potentiel</span>
                  <span className="text-sm font-bold" style={{ color: "var(--brand-navy)" }}>39 000 €</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab !== "Vue générale" && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <div className="text-center">
            <BarChart3 className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Contenu de l'onglet "{activeTab}" à venir</p>
          </div>
        </div>
      )}
    </div>
  );
}
