import { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { trpc } from "@/lib/trpc";
import { Download, BarChart2, Users, CheckCircle, XCircle, Clock } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

interface SessionStatsProps {
  sessionId: number;
  sessionTitre: string;
}

export function SessionStats({ sessionId, sessionTitre }: SessionStatsProps) {
  const { data: stats, isLoading } = trpc.sessions.getStats.useQuery({ sessionId });
  const [filterTheorique, setFilterTheorique] = useState<"tous" | "reussi" | "echoue" | "en_attente">("tous");

  const filteredListing = useMemo(() => {
    if (!stats?.listing) return [];
    if (filterTheorique === "tous") return stats.listing;
    return stats.listing.filter(r => r.statutExamenTheorique === filterTheorique);
  }, [stats?.listing, filterTheorique]);

  const handleExportExcel = () => {
    if (!filteredListing.length) return;
    const headers = ["Nom", "Prénom", "Email", "Téléphone", "Formation", "Formule", "Théorique", "N° CMA"];
    const rows = filteredListing.map(r => [
      r.nom, r.prenom, r.email, r.phone, r.formation, r.formule,
      r.statutExamenTheorique === "reussi" ? "Réussi" : r.statutExamenTheorique === "echoue" ? "Échoué" : "En attente",
      r.numeroCMA,
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(v => `"${v}"`).join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stats-${sessionTitre.replace(/\s+/g, "-")}-${filterTheorique}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8 text-center text-muted-foreground text-sm">
        Aucune donnée disponible pour cette session.
      </div>
    );
  }

  // ── Graphique Donut : répartition théorique ──
  const donutData = {
    labels: ["Réussi", "Échoué", "En attente"],
    datasets: [{
      data: [stats.reussi, stats.echoue, stats.enAttente],
      backgroundColor: ["oklch(0.40 0.15 145)", "oklch(0.45 0.20 25)", "oklch(0.50 0.12 70)"],
      borderWidth: 0,
    }],
  };

  // ── Graphique Barres : par formule ──
  const formuleLabels = stats.parFormule.map(f => f.formule.replace("Initiale ", "Init. "));
  const formuleBarData = {
    labels: formuleLabels,
    datasets: [
      {
        label: "Réussi",
        data: stats.parFormule.map(f => f.reussi),
        backgroundColor: "oklch(0.40 0.15 145)",
        borderRadius: 4,
      },
      {
        label: "Échoué",
        data: stats.parFormule.map(f => f.echoue),
        backgroundColor: "oklch(0.45 0.20 25)",
        borderRadius: 4,
      },
    ],
  };

  // ── Graphique Barres : comparaison sessions ──
  const compLabels = stats.comparaison.slice(-8).map(s =>
    s.titre.length > 14 ? s.titre.slice(0, 14) + "…" : s.titre
  );
  const compData = {
    labels: compLabels,
    datasets: [{
      label: "Taux de réussite (%)",
      data: stats.comparaison.slice(-8).map(s => s.taux),
      backgroundColor: stats.comparaison.slice(-8).map(s =>
        s.id === sessionId ? "oklch(0.50 0.18 255)" : "oklch(0.40 0.15 145)"
      ),
      borderRadius: 4,
    }],
  };

  const barOptions = {
    responsive: true,
    plugins: { legend: { position: "bottom" as const, labels: { boxWidth: 12, font: { size: 11 } } } },
    scales: { y: { beginAtZero: true, ticks: { font: { size: 11 } } }, x: { ticks: { font: { size: 10 } } } },
  };

  const compOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, max: 100, ticks: { callback: (v: number | string) => `${v}%`, font: { size: 11 } } },
      x: { ticks: { font: { size: 10 } } },
    },
  };

  const theoriquelabel: Record<string, string> = {
    reussi: "Réussi", echoue: "Échoué", en_attente: "En attente",
  };

  return (
    <div className="space-y-5 p-1">
      {/* ── KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: <Users className="w-4 h-4" />, label: "Inscrits", value: String(stats.total), color: "var(--foreground)" },
          { icon: <CheckCircle className="w-4 h-4" />, label: "Réussi", value: String(stats.reussi), color: "oklch(0.40 0.15 145)" },
          { icon: <XCircle className="w-4 h-4" />, label: "Échoué", value: String(stats.echoue), color: "oklch(0.45 0.20 25)" },
          { icon: <Clock className="w-4 h-4" />, label: "En attente", value: String(stats.enAttente), color: "oklch(0.50 0.12 70)" },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-xl p-3 border" style={{ borderColor: "var(--border)", backgroundColor: "var(--card)" }}>
            <div className="flex items-center gap-1.5 mb-1" style={{ color: kpi.color }}>
              {kpi.icon}
              <span className="text-[10px] font-semibold uppercase tracking-wide">{kpi.label}</span>
            </div>
            <div className="text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* ── Taux de réussite global ── */}
      {stats.ayantPasse > 0 && (
        <div className="rounded-xl p-4 border" style={{ borderColor: "var(--border)", backgroundColor: "var(--card)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Taux de réussite</span>
            <span className="text-lg font-bold" style={{ color: stats.tauxReussite >= 70 ? "oklch(0.40 0.15 145)" : "oklch(0.45 0.20 25)" }}>
              {stats.tauxReussite}%
            </span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--muted)" }}>
            <div className="h-full rounded-full transition-all"
              style={{
                width: `${stats.tauxReussite}%`,
                backgroundColor: stats.tauxReussite >= 70 ? "oklch(0.40 0.15 145)" : "oklch(0.45 0.20 25)",
              }} />
          </div>
          <div className="text-[10px] text-muted-foreground mt-1">{stats.ayantPasse} candidats ayant passé l'examen</div>
        </div>
      )}

      {/* ── Graphiques ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Donut */}
        <div className="rounded-xl p-4 border" style={{ borderColor: "var(--border)", backgroundColor: "var(--card)" }}>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Répartition théorique</div>
          <div className="flex justify-center" style={{ maxHeight: 200 }}>
            <Doughnut data={donutData} options={{ responsive: true, plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } } }} />
          </div>
        </div>

        {/* Barres par formule */}
        {stats.parFormule.length > 0 && (
          <div className="rounded-xl p-4 border" style={{ borderColor: "var(--border)", backgroundColor: "var(--card)" }}>
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Résultats par formule</div>
            <Bar data={formuleBarData} options={barOptions} />
          </div>
        )}
      </div>

      {/* ── Tableau par formule ── */}
      {stats.parFormule.length > 0 && (
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
          <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground" style={{ backgroundColor: "var(--muted)" }}>
            Détail par formule
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr style={{ backgroundColor: "var(--card)" }}>
                <th className="text-left px-4 py-2 font-semibold text-muted-foreground">Formule</th>
                <th className="text-center px-3 py-2 font-semibold text-muted-foreground">Réussi</th>
                <th className="text-center px-3 py-2 font-semibold text-muted-foreground">Échoué</th>
                <th className="text-right px-4 py-2 font-semibold text-muted-foreground">Taux</th>
              </tr>
            </thead>
            <tbody>
              {stats.parFormule.map((f, i) => (
                <tr key={f.formule} style={{ backgroundColor: i % 2 === 0 ? "var(--background)" : "var(--card)" }}>
                  <td className="px-4 py-2 font-medium text-foreground">{f.formule}</td>
                  <td className="text-center px-3 py-2" style={{ color: "oklch(0.40 0.15 145)" }}>{f.reussi}</td>
                  <td className="text-center px-3 py-2" style={{ color: "oklch(0.45 0.20 25)" }}>{f.echoue}</td>
                  <td className="text-right px-4 py-2 font-bold" style={{ color: f.taux >= 70 ? "oklch(0.40 0.15 145)" : "oklch(0.45 0.20 25)" }}>
                    {f.taux}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Comparaison sessions ── */}
      {stats.comparaison.length > 1 && (
        <div className="rounded-xl p-4 border" style={{ borderColor: "var(--border)", backgroundColor: "var(--card)" }}>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Comparaison avec les autres sessions <span className="normal-case font-normal">(session actuelle en bleu)</span>
          </div>
          <Bar data={compData} options={compOptions} />
        </div>
      )}

      {/* ── Export CMA filtrable ── */}
      <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
        <div className="px-4 py-3 flex items-center justify-between" style={{ backgroundColor: "var(--muted)" }}>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <BarChart2 className="w-3.5 h-3.5" /> Listing candidats
          </span>
          <div className="flex items-center gap-2">
            <select
              value={filterTheorique}
              onChange={e => setFilterTheorique(e.target.value as typeof filterTheorique)}
              className="text-xs px-2 py-1 rounded border bg-background text-foreground"
              style={{ borderColor: "var(--border)" }}>
              <option value="tous">Tous ({stats.total})</option>
              <option value="reussi">Réussi ({stats.reussi})</option>
              <option value="echoue">Échoué ({stats.echoue})</option>
              <option value="en_attente">En attente ({stats.enAttente})</option>
            </select>
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-muted"
              style={{ borderColor: "oklch(0.40 0.15 145)", color: "oklch(0.35 0.15 145)" }}>
              <Download className="w-3 h-3" /> Export CSV
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ backgroundColor: "var(--card)" }}>
                <th className="text-left px-4 py-2 font-semibold text-muted-foreground">Nom</th>
                <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Formation</th>
                <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Formule</th>
                <th className="text-center px-3 py-2 font-semibold text-muted-foreground">Théorique</th>
                <th className="text-left px-4 py-2 font-semibold text-muted-foreground">N° CMA</th>
              </tr>
            </thead>
            <tbody>
              {filteredListing.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-muted-foreground">Aucun candidat dans ce filtre</td>
                </tr>
              ) : filteredListing.map((r, i) => (
                <tr key={r.id} style={{ backgroundColor: i % 2 === 0 ? "var(--background)" : "var(--card)" }}>
                  <td className="px-4 py-2 font-medium text-foreground">{r.prenom} {r.nom}</td>
                  <td className="px-3 py-2 text-muted-foreground">{r.formation || "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{r.formule || "—"}</td>
                  <td className="text-center px-3 py-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                      style={{
                        backgroundColor: r.statutExamenTheorique === "reussi" ? "oklch(0.94 0.05 145)" :
                          r.statutExamenTheorique === "echoue" ? "oklch(0.97 0.03 25)" : "oklch(0.97 0.04 70)",
                        color: r.statutExamenTheorique === "reussi" ? "oklch(0.40 0.15 145)" :
                          r.statutExamenTheorique === "echoue" ? "oklch(0.45 0.20 25)" : "oklch(0.45 0.12 70)",
                      }}>
                      {theoriquelabel[r.statutExamenTheorique]}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground font-mono">{r.numeroCMA || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
