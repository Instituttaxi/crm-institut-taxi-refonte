import {
  Phone, Mail, MapPin, CreditCard, Wallet, FileCheck, Clock,
  Plus, Edit2, Check, X, ChevronDown, AlertCircle, History
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export interface Stagiaire {
  id: number;
  initials: string;
  name: string;
  phone: string;
  email: string;
  ville?: string;
  financement: string;
  formations: number;
  inscrit: string;
  // CMA
  numeroCMA?: string;
  statutCMA?: string;
  datePaiementCMA?: string;
  dateEnvoiCMA?: string;
  dateValidationCMA?: string;
  // Financement
  montantTotal?: number;
  montantPaye?: number;
  paiements?: { date: string; montant: number; mode: string; ref: string }[];
  // Custom
  customFields?: { key: string; label: string; value: string }[];
  notes?: string;
}

const cmaStatuts = [
  { value: "Validé CMA", color: "white", bg: "oklch(0.40 0.15 145)" },
  { value: "Payé traitement", color: "white", bg: "oklch(0.40 0.12 270)" },
  { value: "En attente", color: "white", bg: "oklch(0.50 0.17 70)" },
  { value: "Dossier complexe", color: "white", bg: "oklch(0.45 0.20 25)" },
  { value: "Non initié", color: "oklch(0.44 0 0)", bg: "oklch(0.87 0 0)" },
];

const financementColors: Record<string, { color: string; bg: string }> = {
  CPF: { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Pôle Emploi": { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  Autofinancement: { color: "oklch(0.55 0.18 85)", bg: "oklch(0.97 0.04 85)" },
  OPCO: { color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  Autre: { color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" },
};

interface StagiaireSlideOverProps {
  stagiaire: Stagiaire | null;
  onClose: () => void;
}

export default function StagiaireSlideOver({ stagiaire, onClose }: StagiaireSlideOverProps) {
  const [activeTab, setActiveTab] = useState<"infos" | "cma" | "financement">("infos");
  const [statutCMA, setStatutCMA] = useState(stagiaire?.statutCMA || "Non initié");
  const [showCMAStatuts, setShowCMAStatuts] = useState(false);
  const [showAddPaiement, setShowAddPaiement] = useState(false);
  const [showCustomFieldForm, setShowCustomFieldForm] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [customFields, setCustomFields] = useState<{ key: string; label: string; value: string }[]>(
    stagiaire?.customFields || []
  );
  const [paiements, setPaiements] = useState(stagiaire?.paiements || [
    { date: "24/02/2026", montant: 500, mode: "Virement", ref: "VIR-001" },
  ]);
  const [newPaiement, setNewPaiement] = useState({ date: "", montant: "", mode: "Virement", ref: "" });

  if (!stagiaire) return null;

  const montantTotal = stagiaire.montantTotal || 1350;
  const montantPaye = paiements.reduce((sum, p) => sum + p.montant, 0);
  const montantReste = montantTotal - montantPaye;
  const cmaStatutCfg = cmaStatuts.find(s => s.value === statutCMA) || cmaStatuts[4];
  const finCfg = financementColors[stagiaire.financement] || { color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" };

  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;
    setCustomFields([...customFields, { key: `custom_${Date.now()}`, label: newFieldLabel, value: newFieldValue }]);
    setNewFieldLabel(""); setNewFieldValue("");
    setShowCustomFieldForm(false);
    toast.success("Champ ajouté");
  };

  const handleAddPaiement = () => {
    if (!newPaiement.montant) return;
    setPaiements([...paiements, { ...newPaiement, montant: Number(newPaiement.montant), date: newPaiement.date || new Date().toLocaleDateString("fr-FR") }]);
    setNewPaiement({ date: "", montant: "", mode: "Virement", ref: "" });
    setShowAddPaiement(false);
    toast.success("Paiement ajouté");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-border flex-shrink-0">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 145), oklch(0.45 0.15 145))" }}
            >
              {stagiaire.initials}
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">{stagiaire.name}</h2>
              <p className="text-xs text-muted-foreground">Inscrit le {stagiaire.inscrit}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {stagiaire.financement !== "—" && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: finCfg.bg, color: finCfg.color }}>
              {stagiaire.financement}
            </span>
          )}
          <span
            className="px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: cmaStatutCfg.bg, color: cmaStatutCfg.color }}
          >
            CMA : {statutCMA}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border px-5 flex-shrink-0">
        {(["infos", "cma", "financement"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-3 py-2.5 text-xs font-semibold capitalize border-b-2 -mb-px transition-all"
            style={{
              borderColor: activeTab === tab ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab === "infos" ? "Informations" : tab === "cma" ? "CMA" : "Financement"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* ── INFOS ── */}
        {activeTab === "infos" && (
          <>
            <div className="bg-muted/40 rounded-xl p-4 space-y-2.5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Coordonnées</h4>
              {[
                { icon: Phone, label: "Téléphone", value: stagiaire.phone },
                { icon: Mail, label: "Email", value: stagiaire.email },
                { icon: MapPin, label: "Ville", value: stagiaire.ville || "—" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.04 145)" }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: "var(--color-success)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className="text-sm font-medium text-foreground truncate">{value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Champs personnalisés */}
            <div className="bg-muted/40 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Champs personnalisés</h4>
                <button onClick={() => setShowCustomFieldForm(!showCustomFieldForm)} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-navy)" }}>
                  <Plus className="w-3 h-3" /> Ajouter
                </button>
              </div>
              {customFields.map((field) => (
                <div key={field.key} className="flex items-center gap-2 mb-2 group">
                  <div className="flex-1 bg-card rounded-lg px-3 py-2">
                    <div className="text-xs text-muted-foreground">{field.label}</div>
                    <div className="text-sm font-medium text-foreground">{field.value || "—"}</div>
                  </div>
                  <button onClick={() => setCustomFields(customFields.filter(f => f.key !== field.key))} className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--color-danger)" }}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {showCustomFieldForm && (
                <div className="mt-3 space-y-2 p-3 bg-card rounded-lg border border-border">
                  <input type="text" placeholder="Nom du champ" value={newFieldLabel} onChange={e => setNewFieldLabel(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  <input type="text" placeholder="Valeur" value={newFieldValue} onChange={e => setNewFieldValue(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  <div className="flex gap-2">
                    <button onClick={handleAddCustomField} className="flex-1 py-1.5 text-xs font-semibold rounded-lg" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>Ajouter</button>
                    <button onClick={() => setShowCustomFieldForm(false)} className="flex-1 py-1.5 text-xs font-semibold rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>Annuler</button>
                  </div>
                </div>
              )}
              {customFields.length === 0 && !showCustomFieldForm && (
                <p className="text-xs text-muted-foreground italic">Aucun champ personnalisé.</p>
              )}
            </div>
          </>
        )}

        {/* ── CMA ── */}
        {activeTab === "cma" && (
          <>
            <div className="bg-muted/40 rounded-xl p-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Statut CMA</h4>
              <button
                onClick={() => setShowCMAStatuts(!showCMAStatuts)}
                className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm font-semibold"
                style={{ backgroundColor: cmaStatutCfg.bg, color: cmaStatutCfg.color }}
              >
                {statutCMA}
                <ChevronDown className="w-4 h-4" />
              </button>
              {showCMAStatuts && (
                <div className="mt-2 space-y-1.5">
                  {cmaStatuts.map(s => (
                    <button
                      key={s.value}
                      onClick={() => { setStatutCMA(s.value); setShowCMAStatuts(false); toast.success(`CMA mis à jour : ${s.value}`); }}
                      className="w-full px-3 py-2 rounded-lg text-sm font-semibold text-left transition-all"
                      style={{ backgroundColor: s.bg, color: s.color }}
                    >
                      {s.value}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-muted/40 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Informations CMA</h4>
              {[
                { label: "Numéro CMA", value: stagiaire.numeroCMA || "—" },
                { label: "Date de paiement", value: stagiaire.datePaiementCMA || "—" },
                { label: "Date d'envoi", value: stagiaire.dateEnvoiCMA || "—" },
                { label: "Date de validation", value: stagiaire.dateValidationCMA || "—" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-sm font-semibold text-foreground">{value}</span>
                </div>
              ))}
            </div>

            <div className="bg-muted/40 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <History className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Historique CMA</h4>
              </div>
              <div className="space-y-2">
                {[
                  { date: "28/02/2026", action: `Statut changé → ${statutCMA}`, auteur: "Institut Admin" },
                  { date: "24/02/2026", action: "Dossier CMA créé", auteur: "Institut Admin" },
                ].map((h, i) => (
                  <div key={i} className="flex gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: "var(--brand-navy)" }} />
                    <div>
                      <div className="text-xs font-medium text-foreground">{h.action}</div>
                      <div className="text-xs text-muted-foreground">{h.date} · {h.auteur}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── FINANCEMENT ── */}
        {activeTab === "financement" && (
          <>
            {/* Résumé */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Total", value: `${montantTotal.toLocaleString("fr-FR")} €`, color: "var(--foreground)" },
                { label: "Payé", value: `${montantPaye.toLocaleString("fr-FR")} €`, color: "var(--color-success)" },
                { label: "Reste", value: `${montantReste.toLocaleString("fr-FR")} €`, color: montantReste > 0 ? "var(--color-danger)" : "var(--color-success)" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-muted/40 rounded-xl p-3 text-center">
                  <div className="text-base font-bold" style={{ color }}>{value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            {/* Barre de progression */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Progression du paiement</span>
                <span className="font-semibold" style={{ color: montantReste === 0 ? "var(--color-success)" : "var(--color-warning)" }}>
                  {Math.round((montantPaye / montantTotal) * 100)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.round((montantPaye / montantTotal) * 100))}%`,
                    backgroundColor: montantReste === 0 ? "var(--color-success)" : "var(--brand-gold)",
                  }}
                />
              </div>
            </div>

            {/* Liste paiements */}
            <div className="bg-muted/40 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Paiements</h4>
                <button onClick={() => setShowAddPaiement(!showAddPaiement)} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-navy)" }}>
                  <Plus className="w-3 h-3" /> Ajouter
                </button>
              </div>
              <div className="space-y-2">
                {paiements.map((p, i) => (
                  <div key={i} className="flex items-center justify-between bg-card rounded-lg px-3 py-2">
                    <div>
                      <div className="text-sm font-semibold text-foreground">{p.montant.toLocaleString("fr-FR")} €</div>
                      <div className="text-xs text-muted-foreground">{p.date} · {p.mode} · {p.ref || "—"}</div>
                    </div>
                    <Check className="w-4 h-4" style={{ color: "var(--color-success)" }} />
                  </div>
                ))}
              </div>

              {showAddPaiement && (
                <div className="mt-3 space-y-2 p-3 bg-card rounded-lg border border-border">
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Montant (€)" value={newPaiement.montant} onChange={e => setNewPaiement({ ...newPaiement, montant: e.target.value })} className="px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                    <input type="text" placeholder="Date (JJ/MM/AAAA)" value={newPaiement.date} onChange={e => setNewPaiement({ ...newPaiement, date: e.target.value })} className="px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select value={newPaiement.mode} onChange={e => setNewPaiement({ ...newPaiement, mode: e.target.value })} className="px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                      {["Virement", "Chèque", "Espèces", "CB", "CPF", "Pôle Emploi"].map(m => <option key={m}>{m}</option>)}
                    </select>
                    <input type="text" placeholder="Référence" value={newPaiement.ref} onChange={e => setNewPaiement({ ...newPaiement, ref: e.target.value })} className="px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleAddPaiement} className="flex-1 py-1.5 text-xs font-semibold rounded-lg" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>Ajouter</button>
                    <button onClick={() => setShowAddPaiement(false)} className="flex-1 py-1.5 text-xs font-semibold rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>Annuler</button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
