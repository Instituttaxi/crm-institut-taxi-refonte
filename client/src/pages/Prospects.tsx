import {
  Search, Plus, Filter, LayoutGrid, List, UserCheck,
  TrendingUp, Users, Clock, AlertCircle, ChevronRight
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import SlideOver from "@/components/SlideOver";
import ProspectSlideOver, { type Prospect } from "@/components/ProspectSlideOver";
import ProspectFormModal from "@/components/ProspectFormModal";

const statusConfig: Record<string, { color: string; bg: string; dot: string }> = {
  "Nouveau":         { color: "oklch(0.44 0 0)",       bg: "oklch(0.93 0 0)",       dot: "oklch(0.60 0 0)" },
  "Contacté":        { color: "oklch(0.40 0.15 240)",   bg: "oklch(0.96 0.04 240)",  dot: "oklch(0.55 0.15 240)" },
  "Intéressé":       { color: "oklch(0.40 0.12 270)",   bg: "oklch(0.96 0.04 270)",  dot: "oklch(0.55 0.12 270)" },
  "Accord verbal":   { color: "oklch(0.40 0.12 270)",   bg: "oklch(0.94 0.05 270)",  dot: "oklch(0.50 0.15 270)" },
  "Docs en attente": { color: "oklch(0.50 0.17 70)",    bg: "oklch(0.97 0.04 70)",   dot: "oklch(0.60 0.17 70)" },
  "Docs reçus":      { color: "oklch(0.45 0.15 145)",   bg: "oklch(0.96 0.04 145)",  dot: "oklch(0.55 0.15 145)" },
  "Inscrit":         { color: "oklch(0.40 0.15 145)",   bg: "oklch(0.94 0.05 145)",  dot: "oklch(0.50 0.15 145)" },
  "Silencieux":      { color: "oklch(0.44 0 0)",        bg: "oklch(0.87 0 0)",       dot: "oklch(0.55 0 0)" },
  "Perdu":           { color: "oklch(0.45 0.20 25)",    bg: "oklch(0.97 0.04 25)",   dot: "oklch(0.55 0.20 25)" },
};

const prioriteConfig: Record<string, string> = {
  haute:   "oklch(0.55 0.20 25)",
  moyenne: "oklch(0.60 0.17 70)",
  basse:   "oklch(0.55 0.15 145)",
};

const kanbanColumns = ["Nouveau", "Contacté", "Intéressé", "Accord verbal", "Docs en attente", "Docs reçus", "Inscrit"];

const initialProspects: Prospect[] = [
  { id: 1, initials: "MA", name: "Mohamed Amara", phone: "06 12 34 56 78", email: "m.amara@email.com", source: "MaFormation", commercial: "Institut Admin", status: "Intéressé", relance: "Demain", ville: "Paris 18e", formation: "Initiale Taxi", priorite: "haute", nbRelances: 3, nbRepositionnements: 1, notes: "Très motivé, attend confirmation financement CPF.", customFields: [] },
  { id: 2, initials: "SB", name: "Sophie Bernard", phone: "07 23 45 67 89", email: "s.bernard@email.com", source: "Google Ads", commercial: "Institut Admin", status: "Docs en attente", relance: "J+2", ville: "Montreuil", formation: "Initiale VTC", priorite: "haute", nbRelances: 5, nbRepositionnements: 2, notes: "Attend la réponse Pôle Emploi.", customFields: [] },
  { id: 3, initials: "KD", name: "Karim Diallo", phone: "06 34 56 78 90", email: "k.diallo@email.com", source: "Bouche à oreille", commercial: "Institut Admin", status: "Nouveau", relance: "Aujourd'hui", ville: "Saint-Denis", formation: "Passerelle VTC", priorite: "moyenne", nbRelances: 0, nbRepositionnements: 0, notes: "", customFields: [] },
  { id: 4, initials: "LM", name: "Laura Martin", phone: "07 45 67 89 01", email: "l.martin@email.com", source: "Facebook", commercial: "Institut Admin", status: "Accord verbal", relance: "J+5", ville: "Vincennes", formation: "FCO Taxi", priorite: "basse", nbRelances: 2, nbRepositionnements: 0, notes: "Accord pour session mars.", customFields: [] },
  { id: 5, initials: "AT", name: "Ali Toure", phone: "06 56 78 90 12", email: "a.toure@email.com", source: "MaFormation", commercial: "Institut Admin", status: "Contacté", relance: "J+3", ville: "Bobigny", formation: "Initiale Taxi", priorite: "moyenne", nbRelances: 1, nbRepositionnements: 0, notes: "", customFields: [] },
  { id: 6, initials: "FN", name: "Fatou Ndiaye", phone: "07 67 89 01 23", email: "f.ndiaye@email.com", source: "Recommandation", commercial: "Institut Admin", status: "Silencieux", relance: "J+7", ville: "Aubervilliers", formation: "Initiale VTC", priorite: "basse", nbRelances: 4, nbRepositionnements: 1, notes: "Plus de réponse depuis 2 semaines.", customFields: [] },
];

export default function Prospects() {
  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Tous");
  const [prospects, setProspects] = useState<Prospect[]>(initialProspects);
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
  const [showInscriptionModal, setShowInscriptionModal] = useState(false);
  const [inscriptionProspect, setInscriptionProspect] = useState<Prospect | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [nextId, setNextId] = useState(100);

  const filtered = prospects.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search);
    const matchStatus = filterStatus === "Tous" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleAddProspect = (data: Omit<Prospect, "id">) => {
    setProspects(prev => [{ ...data, id: nextId }, ...prev]);
    setNextId(n => n + 1);
  };

  const handleInscrire = (prospect: Prospect) => {
    setInscriptionProspect(prospect);
    setShowInscriptionModal(true);
  };

  const confirmInscription = () => {
    if (!inscriptionProspect) return;
    setProspects(prev => prev.map(p =>
      p.id === inscriptionProspect.id ? { ...p, status: "Inscrit" } : p
    ));
    setShowInscriptionModal(false);
    toast.success(`✓ ${inscriptionProspect.name} inscrit avec succès !`);
    setInscriptionProspect(null);
  };

  const kpiData = [
    { label: "Total prospects", value: prospects.length, icon: Users, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)" },
    { label: "À relancer", value: prospects.filter(p => p.relance === "Aujourd'hui" || p.relance === "Demain").length, icon: Clock, color: "var(--color-warning)", bg: "var(--color-warning-bg)" },
    { label: "Docs en attente", value: prospects.filter(p => p.status === "Docs en attente").length, icon: AlertCircle, color: "var(--color-danger)", bg: "var(--color-danger-bg)" },
    { label: "Inscrits", value: prospects.filter(p => p.status === "Inscrit").length, icon: UserCheck, color: "var(--color-success)", bg: "var(--color-success-bg)" },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
            <TrendingUp className="w-4.5 h-4.5" style={{ color: "oklch(0.40 0.15 240)" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Prospects</h1>
            <p className="text-xs text-muted-foreground">{filtered.length} prospect{filtered.length > 1 ? "s" : ""}</p>
          </div>
        </div>
        <Button onClick={() => setShowFormModal(true)} className="gap-2 text-sm font-semibold" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
          <Plus className="w-4 h-4" /> Nouveau prospect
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
            placeholder="Rechercher un prospect..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border bg-card focus:outline-none transition-colors"
            style={{ borderColor: "var(--border)" }}
            onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
            onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
          />
        </div>

        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-card focus:outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          <option>Tous</option>
          {Object.keys(statusConfig).map(s => <option key={s}>{s}</option>)}
        </select>

        <div className="flex rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
          {(["list", "kanban"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className="px-3 py-2 transition-colors"
              title={v === "list" ? "Vue liste" : "Vue Kanban"}
              style={{
                backgroundColor: view === v ? "var(--brand-navy)" : "var(--card)",
                color: view === v ? "white" : "var(--muted-foreground)",
              }}
            >
              {v === "list" ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* LIST VIEW */}
      {view === "list" && (
        <div className="bg-card rounded-2xl border border-border overflow-hidden" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: "var(--muted)" }}>
                <th className="w-1 px-0" />
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Prospect</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Source</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Statut</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Formation</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Relance</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const sc = statusConfig[p.status] || statusConfig["Nouveau"];
                const pc = prioriteConfig[p.priorite || "basse"];
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedProspect(p)}
                    className="cursor-pointer transition-colors border-t"
                    style={{ borderColor: "var(--border)" }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = "var(--muted)"}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = ""}
                  >
                    <td className="p-0 w-1">
                      <div style={{ width: "4px", minHeight: "56px", backgroundColor: pc, borderRadius: "0 2px 2px 0" }} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, oklch(0.27 0.08 255), oklch(0.40 0.12 255))" }}>
                          {p.initials}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-foreground">{p.name}</div>
                          <div className="text-xs text-muted-foreground">{p.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs text-muted-foreground">{p.source}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: sc.bg, color: sc.color }}>
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: sc.dot }} />
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs text-foreground">{p.formation || "—"}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs font-medium" style={{
                        color: p.relance === "Aujourd'hui" || p.relance === "Demain"
                          ? "var(--color-danger)" : "var(--muted-foreground)"
                      }}>
                        {p.relance}
                      </span>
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
            <div className="text-center py-12 text-muted-foreground text-sm">Aucun prospect trouvé</div>
          )}
        </div>
      )}

      {/* KANBAN VIEW */}
      {view === "kanban" && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3 min-w-max">
            {kanbanColumns.map(col => {
              const colProspects = filtered.filter(p => p.status === col);
              const sc = statusConfig[col] || statusConfig["Nouveau"];
              return (
                <div key={col} className="w-52 flex-shrink-0">
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sc.dot }} />
                    <span className="text-xs font-semibold text-foreground truncate">{col}</span>
                    <span className="ml-auto text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full flex-shrink-0">{colProspects.length}</span>
                  </div>
                  <div className="space-y-2">
                    {colProspects.map(p => (
                      <div
                        key={p.id}
                        onClick={() => setSelectedProspect(p)}
                        className="bg-card rounded-xl border border-border p-3 cursor-pointer transition-all hover:-translate-y-0.5"
                        style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ background: "linear-gradient(135deg, oklch(0.27 0.08 255), oklch(0.40 0.12 255))" }}>
                            {p.initials}
                          </div>
                          <div className="font-semibold text-xs text-foreground truncate">{p.name}</div>
                        </div>
                        <div className="text-xs text-muted-foreground truncate mb-2">{p.formation || "—"} · {p.source}</div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium" style={{
                            color: p.relance === "Aujourd'hui" || p.relance === "Demain"
                              ? "var(--color-danger)" : "var(--muted-foreground)"
                          }}>
                            {p.relance}
                          </span>
                          {p.status !== "Inscrit" && p.status !== "Perdu" && (
                            <button
                              onClick={e => { e.stopPropagation(); handleInscrire(p); }}
                              className="text-xs font-semibold px-2 py-0.5 rounded-full transition-colors"
                              style={{ backgroundColor: "var(--color-success-bg)", color: "var(--color-success)" }}
                            >
                              Inscrire
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    {colProspects.length === 0 && (
                      <div className="border-2 border-dashed rounded-xl p-4 text-center text-xs text-muted-foreground" style={{ borderColor: "var(--border)" }}>
                        Vide
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Nouveau Prospect */}
      <ProspectFormModal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSubmit={handleAddProspect}
      />

      {/* SlideOver Prospect */}
      <SlideOver open={!!selectedProspect} onClose={() => setSelectedProspect(null)}>
        <ProspectSlideOver
          prospect={selectedProspect}
          onClose={() => setSelectedProspect(null)}
          onInscrire={handleInscrire}
        />
      </SlideOver>

      {/* Modal Inscription Express */}
      {showInscriptionModal && inscriptionProspect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "oklch(0 0 0 / 0.4)" }}>
          <div className="bg-card rounded-2xl p-6 w-80 text-center" style={{ boxShadow: "0 8px 40px oklch(0 0 0 / 0.2)" }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: "var(--color-success-bg)" }}>
              <UserCheck className="w-6 h-6" style={{ color: "var(--color-success)" }} />
            </div>
            <h3 className="text-base font-bold text-foreground mb-1">Confirmer l'inscription</h3>
            <p className="text-sm text-muted-foreground mb-5">
              <span className="font-semibold text-foreground">{inscriptionProspect.name}</span> sera inscrit comme stagiaire.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { setShowInscriptionModal(false); setInscriptionProspect(null); }}
                className="flex-1 py-2.5 text-sm font-semibold rounded-xl border"
                style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
              >
                Annuler
              </button>
              <button
                onClick={confirmInscription}
                className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white"
                style={{ backgroundColor: "var(--color-success)" }}
              >
                Inscrire
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
