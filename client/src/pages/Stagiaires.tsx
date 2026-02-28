import {
  Search, Plus, GraduationCap, Users, CreditCard, FileCheck, ChevronRight
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import SlideOver from "@/components/SlideOver";
import StagiaireSlideOver, { type Stagiaire } from "@/components/StagiaireSlideOver";
import StagiaireFormModal from "@/components/StagiaireFormModal";

const financementColors: Record<string, { color: string; bg: string }> = {
  CPF:              { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Pôle Emploi":   { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  Autofinancement:  { color: "oklch(0.55 0.18 85)",  bg: "oklch(0.97 0.04 85)" },
  OPCO:             { color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  "—":              { color: "oklch(0.44 0 0)",      bg: "oklch(0.93 0 0)" },
};

const cmaColors: Record<string, { color: string; bg: string }> = {
  "Validé CMA":       { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  "Payé traitement":  { color: "oklch(0.40 0.12 270)", bg: "oklch(0.96 0.04 270)" },
  "En attente":       { color: "oklch(0.50 0.17 70)",  bg: "oklch(0.97 0.04 70)" },
  "Dossier complexe": { color: "oklch(0.45 0.20 25)",  bg: "oklch(0.97 0.04 25)" },
  "Non initié":       { color: "oklch(0.44 0 0)",      bg: "oklch(0.87 0 0)" },
};

const initialStagiaires: Stagiaire[] = [
  { id: 1, initials: "HT", name: "Hanene TOUATI", phone: "06 12 34 56 78", email: "h.touati@email.com", ville: "L'île Saint-Denis", financement: "CPF", formations: 1, inscrit: "28/02/2026", statutCMA: "En attente", numeroCMA: "—", montantTotal: 1350, paiements: [{ date: "24/02/2026", montant: 500, mode: "Virement", ref: "VIR-001" }], customFields: [] },
  { id: 2, initials: "AC", name: "Ablasou CINDY", phone: "07 23 45 67 89", email: "a.cindy@email.com", ville: "Montreuil", financement: "Pôle Emploi", formations: 1, inscrit: "27/02/2026", statutCMA: "Validé CMA", numeroCMA: "CMA-2026-042", montantTotal: 0, paiements: [], customFields: [] },
  { id: 3, initials: "YL", name: "Youssef LAGTAR", phone: "07 45 67 89 01", email: "y.lagtar@email.com", ville: "Gennevilliers", financement: "Autofinancement", formations: 2, inscrit: "25/02/2026", statutCMA: "Payé traitement", numeroCMA: "CMA-2026-038", montantTotal: 1350, paiements: [{ date: "20/02/2026", montant: 1350, mode: "Virement", ref: "VIR-002" }], customFields: [] },
  { id: 4, initials: "JC", name: "Jamel CHATIR", phone: "06 56 78 90 12", email: "j.chatir@gmail.com", ville: "", financement: "Autofinancement", formations: 1, inscrit: "24/02/2026", statutCMA: "Non initié", montantTotal: 1350, paiements: [], customFields: [] },
  { id: 5, initials: "KK", name: "Karim KATI", phone: "06 67 89 01 23", email: "k.kati@gmail.com", ville: "", financement: "Autofinancement", formations: 1, inscrit: "24/02/2026", statutCMA: "Dossier complexe", numeroCMA: "CMA-2026-031", montantTotal: 1350, paiements: [{ date: "15/02/2026", montant: 675, mode: "CB", ref: "CB-003" }], customFields: [] },
  { id: 6, initials: "HD", name: "Houssein DIFTAR", phone: "—", email: "h.diftar@hotmail.com", ville: "95110", financement: "OPCO", formations: 1, inscrit: "24/02/2026", statutCMA: "En attente", montantTotal: 1350, paiements: [], customFields: [] },
  { id: 7, initials: "DO", name: "Didier OURMAN", phone: "02 34 56 78 90", email: "d.ourman@gmail.com", ville: "", financement: "—", formations: 1, inscrit: "24/02/2026", statutCMA: "Validé CMA", numeroCMA: "CMA-2026-025", montantTotal: 1350, paiements: [{ date: "10/02/2026", montant: 1350, mode: "Chèque", ref: "CHQ-004" }], customFields: [] },
];

export default function Stagiaires() {
  const [search, setSearch] = useState("");
  const [filterFinancement, setFilterFinancement] = useState("Tous");
  const [filterCMA, setFilterCMA] = useState("Tous");
  const [stagiaires, setStagiaires] = useState<Stagiaire[]>(initialStagiaires);
  const [selectedStagiaire, setSelectedStagiaire] = useState<Stagiaire | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [nextId, setNextId] = useState(200);

  const handleAddStagiaire = (data: Omit<Stagiaire, "id">) => {
    setStagiaires(prev => [{ ...data, id: nextId }, ...prev]);
    setNextId(n => n + 1);
  };

  const filtered = stagiaires.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchFin = filterFinancement === "Tous" || s.financement === filterFinancement;
    const matchCMA = filterCMA === "Tous" || s.statutCMA === filterCMA;
    return matchSearch && matchFin && matchCMA;
  });

  const kpiData = [
    { label: "Total stagiaires", value: stagiaires.length, icon: Users, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)" },
    { label: "CMA validés", value: stagiaires.filter(s => s.statutCMA === "Validé CMA").length, icon: FileCheck, color: "var(--color-success)", bg: "var(--color-success-bg)" },
    { label: "CMA en attente", value: stagiaires.filter(s => s.statutCMA === "En attente" || s.statutCMA === "Non initié").length, icon: FileCheck, color: "var(--color-warning)", bg: "var(--color-warning-bg)" },
    { label: "Financements actifs", value: stagiaires.filter(s => s.financement !== "—").length, icon: CreditCard, color: "var(--color-info)", bg: "var(--color-info-bg)" },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--color-success-bg)" }}>
            <GraduationCap className="w-4.5 h-4.5" style={{ color: "var(--color-success)" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Stagiaires</h1>
            <p className="text-xs text-muted-foreground">{filtered.length} stagiaire{filtered.length > 1 ? "s" : ""}</p>
          </div>
        </div>
        <Button onClick={() => setShowFormModal(true)} className="gap-2 text-sm font-semibold" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
          <Plus className="w-4 h-4" /> Nouveau stagiaire
        </Button>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpiData.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card rounded-xl p-4 border border-border" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: bg }}>
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-bold text-foreground">{value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Rechercher un stagiaire..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border bg-card focus:outline-none transition-colors"
            style={{ borderColor: "var(--border)" }}
            onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
            onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
          />
        </div>

        <select
          value={filterFinancement}
          onChange={e => setFilterFinancement(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-card focus:outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          <option>Tous</option>
          {["CPF", "Pôle Emploi", "Autofinancement", "OPCO"].map(f => <option key={f}>{f}</option>)}
        </select>

        <select
          value={filterCMA}
          onChange={e => setFilterCMA(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-card focus:outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          <option>Tous</option>
          {["Validé CMA", "Payé traitement", "En attente", "Dossier complexe", "Non initié"].map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: "var(--muted)" }}>
              <th className="w-1 px-0" />
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Stagiaire</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Financement</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">CMA</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Paiement</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Inscrit le</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => {
              const finCfg = financementColors[s.financement] || financementColors["—"];
              const cmaCfg = cmaColors[s.statutCMA || "Non initié"] || cmaColors["Non initié"];
              const montantPaye = (s.paiements || []).reduce((sum, p) => sum + p.montant, 0);
              const montantTotal = s.montantTotal || 0;
              const pct = montantTotal > 0 ? Math.round((montantPaye / montantTotal) * 100) : 100;
              const bandColor =
                s.statutCMA === "Dossier complexe" ? "oklch(0.55 0.20 25)" :
                s.statutCMA === "En attente" || s.statutCMA === "Non initié" ? "oklch(0.60 0.17 70)" :
                "oklch(0.55 0.15 145)";

              return (
                <tr
                  key={s.id}
                  onClick={() => setSelectedStagiaire(s)}
                  className="cursor-pointer transition-colors border-t"
                  style={{ borderColor: "var(--border)" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "var(--muted)"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = ""}
                >
                  <td className="p-0 w-1">
                    <div style={{ width: "4px", minHeight: "60px", backgroundColor: bandColor, borderRadius: "0 2px 2px 0" }} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ background: "linear-gradient(135deg, oklch(0.40 0.15 145), oklch(0.55 0.15 145))" }}>
                        {s.initials}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{s.name}</div>
                        <div className="text-xs text-muted-foreground">{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: finCfg.bg, color: finCfg.color }}>
                      {s.financement}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: cmaCfg.bg, color: cmaCfg.color }}>
                      {s.statutCMA || "Non initié"}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {montantTotal > 0 ? (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{montantPaye.toLocaleString("fr-FR")} / {montantTotal.toLocaleString("fr-FR")} €</span>
                          <span className="font-semibold" style={{ color: pct === 100 ? "var(--color-success)" : "var(--color-warning)" }}>{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden w-24">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: pct === 100 ? "var(--color-success)" : "var(--brand-gold)" }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Prise en charge</span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="text-xs text-muted-foreground">{s.inscrit}</span>
                  </td>
                  <td className="px-3 py-3">
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">Aucun stagiaire trouvé</div>
        )}
      </div>

      {/* Modal Nouveau Stagiaire */}
      <StagiaireFormModal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSubmit={handleAddStagiaire}
      />

      {/* SlideOver Stagiaire */}
      <SlideOver open={!!selectedStagiaire} onClose={() => setSelectedStagiaire(null)}>
        <StagiaireSlideOver
          stagiaire={selectedStagiaire}
          onClose={() => setSelectedStagiaire(null)}
        />
      </SlideOver>
    </div>
  );
}
