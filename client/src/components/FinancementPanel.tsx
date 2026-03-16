import { useState } from "react";
import { X, CreditCard, Plus, Trash2, Save, CheckCircle2, Clock, XCircle, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { TYPES_FINANCEMENT, FINANCEMENT_COLORS, isCPF } from "@shared/financement";

interface FinancementPanelProps {
  inscriptionId: number;
  sessionId: number;
  stagiaireNom: string;
  /** Données initiales de l'inscription */
  inscription: {
    financement?: string | null;
    statutFinancement?: string | null;
    numeroDossierCPF?: string | null;
    dateEntreeFormation?: string | null;
    dateSortieFormation?: string | null;
    notifEntreeCPF?: string | null;
    notifSortieCPF?: string | null;
    commentaireFinancement?: string | null;
    montantTotal?: number | null;
    montantPaye?: number | null;
  };
  onClose: () => void;
}

const STATUT_FINANCEMENT_CFG: Record<string, { label: string; color: string; bg: string; icon: typeof CheckCircle2 }> = {
  en_attente: { label: "En attente", color: "oklch(0.45 0.12 70)", bg: "oklch(0.97 0.04 70)", icon: Clock },
  valide:     { label: "Validé",     color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)", icon: CheckCircle2 },
  refuse:     { label: "Refusé",     color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.03 25)", icon: XCircle },
};

export default function FinancementPanel({ inscriptionId, sessionId, stagiaireNom, inscription, onClose }: FinancementPanelProps) {
  const utils = trpc.useUtils();

  // Formulaire financement
  const [financement, setFinancement] = useState(inscription.financement ?? "CPF");
  const [statutFinancement, setStatutFinancement] = useState<"en_attente" | "valide" | "refuse">(
    (inscription.statutFinancement as "en_attente" | "valide" | "refuse") ?? "en_attente"
  );
  const [numeroDossierCPF, setNumeroDossierCPF] = useState(inscription.numeroDossierCPF ?? "");
  const [dateEntreeFormation, setDateEntreeFormation] = useState(inscription.dateEntreeFormation ?? "");
  const [dateSortieFormation, setDateSortieFormation] = useState(inscription.dateSortieFormation ?? "");
  const [notifEntreeCPF, setNotifEntreeCPF] = useState(inscription.notifEntreeCPF ?? "");
  const [notifSortieCPF, setNotifSortieCPF] = useState(inscription.notifSortieCPF ?? "");
  const [commentaireFinancement, setCommentaireFinancement] = useState(inscription.commentaireFinancement ?? "");
  const [montantTotal, setMontantTotal] = useState(String(inscription.montantTotal ?? 0));
  const [montantPaye, setMontantPaye] = useState(String(inscription.montantPaye ?? 0));
  const [saving, setSaving] = useState(false);
  const [confirmRegler, setConfirmRegler] = useState(false);

  // Paiements
  const [showAddPaiement, setShowAddPaiement] = useState(false);
  const [paiDate, setPaiDate] = useState(new Date().toISOString().split("T")[0]);
  const [paiMontant, setPaiMontant] = useState("");
  const [paiMode, setPaiMode] = useState("CB");
  const [paiRef, setPaiRef] = useState("");
  const [paiNotes, setPaiNotes] = useState("");

  const { data: paiements = [], refetch: refetchPaiements } = trpc.sessions.listPaiementsInscription.useQuery({ inscriptionId });

  const updateMutation = trpc.sessions.updateInscriptionFinancement.useMutation({
    onSuccess: () => {
      toast.success("Financement mis à jour");
      utils.sessions.getById.invalidate({ id: sessionId });
      setSaving(false);
    },
    onError: (e) => { toast.error(e.message); setSaving(false); },
  });

  const addPaiementMutation = trpc.sessions.addPaiementInscription.useMutation({
    onSuccess: () => {
      toast.success("Paiement ajouté");
      refetchPaiements();
      setShowAddPaiement(false);
      setPaiMontant("");
      setPaiRef("");
      setPaiNotes("");
    },
    onError: (e) => toast.error(e.message),
  });

  const deletePaiementMutation = trpc.sessions.deletePaiementInscription.useMutation({
    onSuccess: () => { toast.success("Paiement supprimé"); refetchPaiements(); },
    onError: (e) => toast.error(e.message),
  });

  function handleSave() {
    setSaving(true);
    updateMutation.mutate({
      inscriptionId,
      financement: financement || undefined,
      statutFinancement,
      numeroDossierCPF: numeroDossierCPF || undefined,
      dateEntreeFormation: dateEntreeFormation || undefined,
      dateSortieFormation: dateSortieFormation || undefined,
      notifEntreeCPF: notifEntreeCPF || undefined,
      notifSortieCPF: notifSortieCPF || undefined,
      commentaireFinancement: commentaireFinancement || undefined,
      montantTotal: parseFloat(montantTotal) || 0,
      montantPaye: parseFloat(montantPaye) || 0,
    });
  }

  function handleAddPaiement() {
    if (!paiMontant || parseFloat(paiMontant) <= 0) {
      toast.error("Montant invalide");
      return;
    }
    addPaiementMutation.mutate({
      inscriptionId,
      date: paiDate,
      montant: parseFloat(paiMontant),
      mode: paiMode,
      ref: paiRef || undefined,
      notes: paiNotes || undefined,
    });
  }

  const totalPaiements = paiements.reduce((s, p) => s + Number(p.montant), 0);
  const montantTotalNum = parseFloat(montantTotal) || 0;
  const reste = Math.max(0, montantTotalNum - totalPaiements);
  const statutCfg = STATUT_FINANCEMENT_CFG[statutFinancement] ?? STATUT_FINANCEMENT_CFG.en_attente;
  const showCPFFields = isCPF(financement);
  const financementColor = FINANCEMENT_COLORS[financement as keyof typeof FINANCEMENT_COLORS] ?? "bg-gray-100 text-gray-800";

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md h-full bg-background shadow-2xl flex flex-col overflow-hidden"
        style={{ borderLeft: "1px solid var(--border)" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "oklch(0.94 0.05 270)" }}>
              <CreditCard className="w-4.5 h-4.5" style={{ color: "oklch(0.35 0.15 270)" }} />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-foreground">Financement</h3>
              <p className="text-xs text-muted-foreground">{stagiaireNom}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Type de financement + statut */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Type de financement</label>
            <div className="grid grid-cols-2 gap-2">
              {TYPES_FINANCEMENT.map(f => {
                const isSelected = financement === f;
                return (
                  <button key={f} onClick={() => setFinancement(f)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold border transition-all"
                    style={{
                      backgroundColor: isSelected ? "var(--brand-navy)" : "transparent",
                      color: isSelected ? "#fff" : "var(--foreground)",
                      borderColor: isSelected ? "var(--brand-navy)" : "var(--border)",
                    }}>
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Statut financement */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Statut dossier</label>
            <div className="flex gap-2">
              {(["en_attente", "valide", "refuse"] as const).map(s => {
                const cfg = STATUT_FINANCEMENT_CFG[s];
                const Icon = cfg.icon;
                return (
                  <button key={s} onClick={() => setStatutFinancement(s)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all"
                    style={{
                      backgroundColor: statutFinancement === s ? cfg.bg : "transparent",
                      color: statutFinancement === s ? cfg.color : "var(--muted-foreground)",
                      borderColor: statutFinancement === s ? cfg.color : "var(--border)",
                    }}>
                    <Icon className="w-3.5 h-3.5" />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Champs CPF */}
          {showCPFFields && (
            <div className="space-y-3 p-4 rounded-xl" style={{ backgroundColor: "oklch(0.96 0.04 240)", border: "1px solid oklch(0.88 0.06 240)" }}>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "oklch(0.40 0.15 240)" }}>Dossier CPF</p>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">N° Dossier CPF</label>
                <input value={numeroDossierCPF} onChange={e => setNumeroDossierCPF(e.target.value)}
                  placeholder="Ex: 2026-XXXXXX"
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Date entrée formation</label>
                  <input type="date" value={dateEntreeFormation} onChange={e => setDateEntreeFormation(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Date sortie formation</label>
                  <input type="date" value={dateSortieFormation} onChange={e => setDateSortieFormation(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Notif. entrée CPF</label>
                  <input type="date" value={notifEntreeCPF} onChange={e => setNotifEntreeCPF(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Notif. sortie CPF</label>
                  <input type="date" value={notifSortieCPF} onChange={e => setNotifSortieCPF(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }} />
                </div>
              </div>
            </div>
          )}

          {/* Montants */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Montants</label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Montant total (€)</label>
                <input type="number" min="0" step="0.01" value={montantTotal} onChange={e => setMontantTotal(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Montant payé (€)</label>
                <input type="number" min="0" step="0.01" value={montantPaye} onChange={e => setMontantPaye(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }} />
              </div>
            </div>
            {/* Barre de progression */}
            {montantTotalNum > 0 && (
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Progression</span>
                  <span className="font-semibold" style={{ color: reste > 0 ? "var(--color-danger)" : "oklch(0.40 0.15 145)" }}>
                    {reste > 0 ? `Reste : ${reste.toFixed(0)} €` : "Soldé ✓"}
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--muted)" }}>
                  <div className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (totalPaiements / montantTotalNum) * 100)}%`,
                      backgroundColor: reste > 0 ? "oklch(0.50 0.17 70)" : "oklch(0.40 0.15 145)",
                    }} />
                </div>
              </div>
            )}
          </div>

          {/* Commentaire */}
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Commentaire</label>
            <textarea value={commentaireFinancement} onChange={e => setCommentaireFinancement(e.target.value)}
              rows={3} placeholder="Notes sur le financement..."
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none resize-none"
              style={{ borderColor: "var(--border)" }} />
          </div>

          {/* Paiements versements */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Versements ({paiements.length})</label>
              <button onClick={() => setShowAddPaiement(v => !v)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors hover:bg-muted"
                style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
                {showAddPaiement ? <ChevronUp className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                {showAddPaiement ? "Annuler" : "Ajouter"}
              </button>
            </div>

            {showAddPaiement && (
              <div className="p-3 rounded-xl space-y-3" style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Date</label>
                    <input type="date" value={paiDate} onChange={e => setPaiDate(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Montant (€)</label>
                    <input type="number" min="0" step="0.01" value={paiMontant} onChange={e => setPaiMontant(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Mode</label>
                    <select value={paiMode} onChange={e => setPaiMode(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }}>
                      {TYPES_FINANCEMENT.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Référence</label>
                    <input value={paiRef} onChange={e => setPaiRef(e.target.value)}
                      placeholder="N° chèque, virement..."
                      className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
                <input value={paiNotes} onChange={e => setPaiNotes(e.target.value)}
                  placeholder="Notes (optionnel)"
                  className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }} />
                <button onClick={handleAddPaiement} disabled={addPaiementMutation.isPending}
                  className="w-full py-2 text-xs font-semibold rounded-lg text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: "oklch(0.45 0.18 145)" }}>
                  {addPaiementMutation.isPending ? "Enregistrement..." : "Enregistrer le versement"}
                </button>
              </div>
            )}

            {/* Liste versements */}
            {paiements.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-3">Aucun versement enregistré</p>
            ) : (
              <div className="space-y-1.5">
                {paiements.map(p => (
                  <div key={p.id} className="flex items-center gap-2 px-3 py-2 rounded-xl"
                    style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">{Number(p.montant).toFixed(0)} €</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold" style={{ backgroundColor: "oklch(0.94 0.05 270)", color: "oklch(0.35 0.15 270)" }}>{p.mode}</span>
                        {p.ref && <span className="text-[10px] text-muted-foreground">#{p.ref}</span>}
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        {new Date(p.date).toLocaleDateString("fr-FR")}
                        {p.notes && ` · ${p.notes}`}
                      </div>
                    </div>
                    <button onClick={() => deletePaiementMutation.mutate({ id: p.id })}
                      disabled={deletePaiementMutation.isPending}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-red-50 transition-colors">
                      <Trash2 className="w-3 h-3" style={{ color: "var(--color-danger)" }} />
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl font-semibold text-sm"
                  style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
                  <span className="text-muted-foreground text-xs">Total versements</span>
                  <span className="text-foreground">{totalPaiements.toFixed(0)} €</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 px-5 py-4 border-t space-y-2" style={{ borderColor: "var(--border)" }}>
          {/* Bouton Tout régler — visible seulement si reste > 0 */}
          {reste > 0 && !confirmRegler && (
            <button onClick={() => setConfirmRegler(true)}
              className="w-full py-2.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all hover:opacity-90 border"
              style={{ backgroundColor: "oklch(0.97 0.04 70)", color: "oklch(0.40 0.14 70)", borderColor: "oklch(0.88 0.08 70)" }}>
              <Zap className="w-4 h-4" />
              Tout régler ({reste.toFixed(0)} € restant)
            </button>
          )}
          {/* Confirmation Tout régler */}
          {confirmRegler && (
            <div className="p-3 rounded-xl space-y-2" style={{ backgroundColor: "oklch(0.97 0.04 70)", border: "1px solid oklch(0.88 0.08 70)" }}>
              <p className="text-xs font-semibold text-center" style={{ color: "oklch(0.40 0.14 70)" }}>
                Solder les {reste.toFixed(0)} € restants en un versement ?
              </p>
              <div className="flex gap-2">
                <button onClick={() => setConfirmRegler(false)}
                  className="flex-1 py-2 text-xs font-semibold rounded-lg border transition-colors hover:bg-muted"
                  style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
                  Annuler
                </button>
                <button
                  onClick={() => {
                    setConfirmRegler(false);
                    addPaiementMutation.mutate({
                      inscriptionId,
                      date: new Date().toISOString().split("T")[0],
                      montant: reste,
                      mode: paiMode,
                      ref: "Solde",
                      notes: "Règlement solde",
                    });
                  }}
                  disabled={addPaiementMutation.isPending}
                  className="flex-1 py-2 text-xs font-semibold rounded-lg text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: "oklch(0.45 0.18 145)" }}>
                  <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                  Confirmer
                </button>
              </div>
            </div>
          )}
          <button onClick={handleSave} disabled={saving}
            className="w-full py-2.5 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: "oklch(0.45 0.18 145)" }}>
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
        </div>
      </div>
    </div>
  );
}
