import { TrendingUp, Euro, AlertCircle, CheckCircle2, CreditCard, Download } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { trpc } from "@/lib/trpc";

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

const FINANCEMENT_COLORS: Record<string, string> = {
  "CPF": "oklch(0.27 0.08 255)",
  "ALMA": "oklch(0.55 0.15 145)",
  "CB": "oklch(0.78 0.16 85)",
  "Virement": "oklch(0.55 0.15 240)",
  "Chèque": "oklch(0.65 0.17 70)",
  "Espèce": "oklch(0.65 0.17 30)",
  "Financement entreprise": "oklch(0.55 0.15 310)",
  "Pôle emploi": "oklch(0.65 0.17 190)",
  "Non renseigné": "oklch(0.80 0 0)",
};

function getColor(type: string, index: number) {
  return FINANCEMENT_COLORS[type] ?? `oklch(0.65 0.15 ${(index * 47) % 360})`;
}

export default function Finances() {
  const { data: statsFinancement, isLoading } = trpc.finances.statsFinancement.useQuery();
  const { data: factureStats } = trpc.factures.stats.useQuery();
  const totalFinancement = statsFinancement?.reduce((s, r) => s + r.montant, 0) ?? 0;

  function handleExportCSV() {
    if (!statsFinancement) return;
    const rows = [["Type de financement", "Nb inscriptions", "Montant encaissé (€)"],
      ...statsFinancement.map(r => [r.type, String(r.count), r.montant.toFixed(2)])];
    const csv = rows.map(r => r.join(";")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "rapport-financement.csv"; a.click(); URL.revokeObjectURL(url);
  }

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
          { label: "CA encaissé", value: factureStats ? `${Math.round(factureStats.totalEncaisse).toLocaleString("fr-FR")} €` : "—", icon: CheckCircle2, color: "var(--color-success)", bg: "var(--color-success-bg)", trend: factureStats ? `Factures payées` : "" },
          { label: "Facturation totale", value: factureStats ? `${Math.round(factureStats.totalFacture).toLocaleString("fr-FR")} €` : "—", icon: Euro, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)", trend: factureStats ? `TTC toutes factures` : "" },
          { label: "Impayés", value: factureStats ? `${Math.round(factureStats.totalEnAttente).toLocaleString("fr-FR")} €` : "—", icon: AlertCircle, color: "var(--color-danger)", bg: "var(--color-danger-bg)", trend: factureStats ? `${Math.round(factureStats.totalEnRetard).toLocaleString("fr-FR")} € en retard` : "" },
          { label: "Reste à encaisser", value: factureStats ? `${Math.round(factureStats.totalFacture - factureStats.totalEncaisse).toLocaleString("fr-FR")} €` : "—", icon: TrendingUp, color: "var(--brand-gold)", bg: "oklch(0.97 0.04 85)", trend: "En attente" },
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

      {/* Rapport par type de financement */}
      <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Répartition par type de financement</h3>
          <button onClick={handleExportCSV} disabled={!statsFinancement || statsFinancement.length === 0} className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        {isLoading ? (
          <div className="h-32 flex items-center justify-center text-xs text-muted-foreground">Chargement…</div>
        ) : !statsFinancement || statsFinancement.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-xs text-muted-foreground">Aucune inscription avec financement renseigné</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique */}
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statsFinancement} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="count">
                  {statsFinancement.map((entry, index) => (
                    <Cell key={index} fill={getColor(entry.type, index)} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "white", border: "1px solid oklch(0.93 0 0)", borderRadius: "8px", fontSize: "12px" }}
                  formatter={(v: number, name: string) => [`${v} inscription${v > 1 ? "s" : ""}`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Tableau */}
            <div className="space-y-2">
              {statsFinancement.map((row, index) => {
                const pct = totalFinancement > 0 ? Math.round((row.montant / totalFinancement) * 100) : 0;
                const color = getColor(row.type, index);
                return (
                  <div key={row.type} className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs mb-0.5">
                        <span className="font-medium text-foreground truncate">{row.type}</span>
                        <span className="text-muted-foreground ml-2 flex-shrink-0">{row.count} inscr. · {row.montant.toLocaleString("fr-FR")} €</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground w-8 text-right flex-shrink-0">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
