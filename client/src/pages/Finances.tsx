import { TrendingUp, Euro, AlertCircle, CheckCircle2, Clock, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

const caData = [
  { mois: "Sep", encaisse: 0, facture: 0 },
  { mois: "Oct", encaisse: 2700, facture: 2700 },
  { mois: "Nov", encaisse: 1145, facture: 1145 },
  { mois: "Déc", encaisse: 2400, facture: 3600 },
  { mois: "Jan", encaisse: 3345, facture: 4545 },
  { mois: "Fév", encaisse: 9590, facture: 15439 },
];

const repartitionData = [
  { name: "Init. Taxi", value: 8100, color: "oklch(0.27 0.08 255)" },
  { name: "Init. VTC", value: 2700, color: "oklch(0.78 0.16 85)" },
  { name: "FCO Taxi", value: 1145, color: "oklch(0.55 0.15 145)" },
  { name: "Passerelle", value: 600, color: "oklch(0.55 0.15 240)" },
  { name: "Autres", value: 2894, color: "oklch(0.65 0.17 70)" },
];

export default function Finances() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--color-success-bg)" }}>
          <TrendingUp className="w-4.5 h-4.5" style={{ color: "var(--color-success)" }} />
        </div>
        <div>
          <h1 className="text-base sm:text-xl font-bold text-foreground">Finances</h1>
          <p className="text-xs text-muted-foreground">Vue d'ensemble financière</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "CA encaissé", value: "9 590 €", icon: CheckCircle2, color: "var(--color-success)", bg: "var(--color-success-bg)", trend: "+9 590 €" },
          { label: "Facturation totale", value: "15 439 €", icon: Euro, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)", trend: "+15 439 €" },
          { label: "Impayés", value: "2 661 €", icon: AlertCircle, color: "var(--color-danger)", bg: "var(--color-danger-bg)", trend: "3 dossiers" },
          { label: "CA potentiel", value: "39 000 €", icon: TrendingUp, color: "var(--brand-gold)", bg: "oklch(0.97 0.04 85)", trend: "Objectif" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
              <div className="flex items-start justify-between mb-2">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: k.bg }}>
                  <Icon className="w-4 h-4" style={{ color: k.color }} />
                </div>
                <span className="text-xs text-muted-foreground">{k.trend}</span>
              </div>
              <div className="text-base sm:text-xl font-bold text-foreground">{k.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{k.label}</div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
          <h3 className="font-semibold text-sm text-foreground mb-4">Évolution CA — 6 mois</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={caData} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.93 0 0)" />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fill: "oklch(0.57 0 0)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "oklch(0.57 0 0)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: "white", border: "1px solid oklch(0.93 0 0)", borderRadius: "8px", fontSize: "12px" }}
                formatter={(v: number) => [`${v.toLocaleString("fr-FR")} €`]}
              />
              <Bar dataKey="facture" fill="oklch(0.27 0.08 255 / 0.2)" radius={[4, 4, 0, 0]} name="Facturé" />
              <Bar dataKey="encaisse" fill="oklch(0.27 0.08 255)" radius={[4, 4, 0, 0]} name="Encaissé" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
          <h3 className="font-semibold text-sm text-foreground mb-4">Répartition par formation</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={repartitionData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {repartitionData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: "white", border: "1px solid oklch(0.93 0 0)", borderRadius: "8px", fontSize: "12px" }}
                formatter={(v: number) => [`${v.toLocaleString("fr-FR")} €`]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {repartitionData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-semibold text-foreground">{d.value.toLocaleString("fr-FR")} €</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
