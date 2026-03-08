import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import {
  FileText, Plus, Download, Trash2, ChevronDown, Search,
  TrendingUp, Clock, CheckCircle2, AlertCircle, Loader2, X, Euro, Eye, Mail
} from "lucide-react";
import { toast } from "sonner";
import AddressAutocomplete from "@/components/AddressAutocomplete";
import PdfPreviewModal from "@/components/PdfPreviewModal";

// ── Types ─────────────────────────────────────────────────────────────────────

type LigneFacture = { description: string; quantite: number; prixUnitaire: number; tva: number };

type Facture = {
  id: number;
  numero: string;
  type: "devis" | "facture";
  statut: string;
  nomClient: string;
  emailClient?: string | null;
  totalHT: string;
  totalTTC: string;
  dateEmission: string;
  dateEcheance?: string | null;
  lignes: LigneFacture[];
  notes?: string | null;
  pdfUrl?: string | null;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const statutConfig: Record<string, { label: string; color: string; bg: string }> = {
  Accepté: { label: "Accepté", color: "#7c3aed", bg: "#ede9fe" },
  Brouillon: { label: "Brouillon", color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" },
  Envoyé:    { label: "Envoyé",    color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  Payé:      { label: "Payé",      color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  Annulé:    { label: "Annulé",    color: "oklch(0.45 0.20 25)",  bg: "oklch(0.97 0.04 25)" },
  Refusé:    { label: "Refusé",    color: "#b91c1c",              bg: "#fee2e2" },
};

const fmt = (v: string | number | null | undefined) =>
  parseFloat(String(v || "0")).toLocaleString("fr-FR", { minimumFractionDigits: 2 }) + " €";

// ── Formulaire ────────────────────────────────────────────────────────────────

function FactureFormModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [type, setType] = useState<"facture" | "devis">("facture");
  const [nomClient, setNomClient] = useState("");
  const [emailClient, setEmailClient] = useState("");
  const [adresseClient, setAdresseClient] = useState("");
  const [codePostalClient, setCodePostalClient] = useState("");
  const [villeClient, setVilleClient] = useState("");
  const [dateEmission, setDateEmission] = useState(new Date().toISOString().split("T")[0]);
  const [dateEcheance, setDateEcheance] = useState("");
  const [remise, setRemise] = useState(0);
  const [notes, setNotes] = useState("");
  const [conditionsPaiement, setConditionsPaiement] = useState("");
  const [telephoneClient, setTelephoneClient] = useState("");
  const [ajouterProspect, setAjouterProspect] = useState(false);
  const [lignes, setLignes] = useState<LigneFacture[]>([
    { description: "Formation Taxi/VTC", quantite: 1, prixUnitaire: 1350, tva: 0 },
  ]);

  const { data: stagiaires } = trpc.stagiaires.list.useQuery();
  const [stagiaireId, setStagiaireId] = useState<number | undefined>();

  const createMutation = trpc.factures.create.useMutation({
    onSuccess: () => { toast.success("Document créé avec succès !"); onSuccess(); onClose(); },
    onError: () => toast.error("Erreur lors de la création"),
  });

  const totalHT = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0) * (1 - remise / 100);
  const totalTVA = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire * (l.tva / 100), 0);
  const totalTTC = totalHT + totalTVA;

  const addLigne = () => setLignes([...lignes, { description: "", quantite: 1, prixUnitaire: 0, tva: 0 }]);
  const removeLigne = (i: number) => setLignes(lignes.filter((_, idx) => idx !== i));
  const updateLigne = (i: number, field: keyof LigneFacture, value: string | number) =>
    setLignes(lignes.map((l, idx) => idx === i ? { ...l, [field]: value } : l));

  const handleStagiaire = (id: string) => {
    const sid = parseInt(id);
    setStagiaireId(isNaN(sid) ? undefined : sid);
    if (!isNaN(sid) && stagiaires) {
      const s = stagiaires.find(st => st.id === sid);
      if (s) setNomClient(`${s.prenom ?? ""} ${s.nom}`.trim());
      if (s?.email) setEmailClient(s.email);
      // Préremplir l'adresse depuis le stagiaire
      if (s?.adresse) setAdresseClient(s.adresse);
      if (s?.codePostal) setCodePostalClient(s.codePostal);
      if (s?.ville) setVilleClient(s.ville);
    }
  };

  const handleSubmit = () => {
    if (!nomClient.trim()) { toast.error("Le nom du client est requis"); return; }
    if (lignes.length === 0) { toast.error("Ajoutez au moins une ligne"); return; }
    createMutation.mutate({
      type, stagiaireId, nomClient,
      emailClient: emailClient || undefined,
      telephoneClient: telephoneClient || undefined,
      adresseClient: [adresseClient, codePostalClient, villeClient].filter(Boolean).join(", ") || undefined,
      lignes, remise,
      dateEmission, dateEcheance: dateEcheance || undefined,
      notes: notes || undefined,
      conditionsPaiement: conditionsPaiement || undefined,
      ajouterProspect: type === "devis" ? ajouterProspect : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-bold text-foreground">Nouveau document</h2>
            <p className="text-xs text-muted-foreground">Créer une facture ou un devis</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-5">
          {/* Type */}
          <div className="grid grid-cols-2 gap-3">
            {(["facture", "devis"] as const).map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                className="p-3 rounded-xl border-2 text-sm font-semibold capitalize transition-all"
                style={{
                  borderColor: type === t ? "var(--brand-navy)" : "var(--border)",
                  backgroundColor: type === t ? "oklch(0.97 0.02 240)" : "transparent",
                  color: type === t ? "var(--brand-navy)" : "var(--muted-foreground)",
                }}
              >
                {t === "facture" ? "📄 Facture" : "📋 Devis"}
              </button>
            ))}
          </div>

          {/* Client */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Client</h3>
            <select
              value={stagiaireId ?? ""}
              onChange={e => handleStagiaire(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none focus:ring-2"
              style={{ borderColor: "var(--border)" }}
            >
              <option value="">— Sélectionner un stagiaire (optionnel)</option>
              {stagiaires?.map(s => (
                <option key={s.id} value={s.id}>{s.prenom} {s.nom} · {s.financement}</option>
              ))}
            </select>
            <input
              type="text" placeholder="Nom du client *" value={nomClient}
              onChange={e => setNomClient(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none focus:ring-2"
              style={{ borderColor: "var(--border)" }}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="email" placeholder="Email" value={emailClient}
                onChange={e => setEmailClient(e.target.value)}
                className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              />
              <input
                type="tel" placeholder="Téléphone" value={telephoneClient}
                onChange={e => setTelephoneClient(e.target.value)}
                className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              />
              <div className="col-span-2 space-y-2">
                <AddressAutocomplete
                  value={adresseClient}
                  onChange={v => setAdresseClient(v)}
                  onSelect={({ adresse, codePostal, ville }) => { setAdresseClient(adresse); setCodePostalClient(codePostal); setVilleClient(ville); }}
                  placeholder="Adresse"
                  className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none w-full"
                  style={{ borderColor: "var(--border)" }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text" placeholder="Code postal" value={codePostalClient}
                    onChange={e => setCodePostalClient(e.target.value)}
                    className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <input
                    type="text" placeholder="Ville" value={villeClient}
                    onChange={e => setVilleClient(e.target.value)}
                    className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Date d'émission *</label>
              <input type="date" value={dateEmission} onChange={e => setDateEmission(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Date d'échéance</label>
              <input type="date" value={dateEcheance} onChange={e => setDateEcheance(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }} />
            </div>
          </div>

          {/* Lignes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-foreground">Prestations</h3>
              <button onClick={addLigne} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-navy)" }}>
                <Plus className="w-3 h-3" /> Ajouter une ligne
              </button>
            </div>
            <div className="space-y-2">
              {/* En-têtes */}
              <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-muted-foreground px-1">
                <span className="col-span-5">Description</span>
                <span className="col-span-2 text-center">Qté</span>
                <span className="col-span-2 text-right">P.U. HT</span>
                <span className="col-span-2 text-center">TVA %</span>
                <span className="col-span-1" />
              </div>
              {lignes.map((ligne, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className="col-span-5 px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                    placeholder="Description"
                    value={ligne.description}
                    onChange={e => updateLigne(i, "description", e.target.value)}
                  />
                  <input
                    className="col-span-2 px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none text-center"
                    style={{ borderColor: "var(--border)" }}
                    type="number" min="1" value={ligne.quantite}
                    onChange={e => updateLigne(i, "quantite", parseFloat(e.target.value) || 1)}
                  />
                  <input
                    className="col-span-2 px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none text-right"
                    style={{ borderColor: "var(--border)" }}
                    type="number" min="0" step="0.01" value={ligne.prixUnitaire}
                    onChange={e => updateLigne(i, "prixUnitaire", parseFloat(e.target.value) || 0)}
                  />
                  <select
                    className="col-span-2 px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                    value={ligne.tva}
                    onChange={e => updateLigne(i, "tva", parseFloat(e.target.value))}
                  >
                    {[0, 5.5, 10, 20].map(t => <option key={t} value={t}>{t}%</option>)}
                  </select>
                  <button onClick={() => removeLigne(i)} className="col-span-1 flex items-center justify-center w-7 h-7 rounded-lg hover:bg-red-50 transition-colors" style={{ color: "var(--color-danger)" }}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Remise + Totaux */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Remise (%)</label>
              <input type="number" min="0" max="100" value={remise}
                onChange={e => setRemise(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }} />
            </div>
            <div className="bg-muted/40 rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Total HT</span><span className="font-semibold text-foreground">{totalHT.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>TVA</span><span className="font-semibold text-foreground">{totalTVA.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-border pt-1.5" style={{ color: "var(--brand-navy)" }}>
                <span>Total TTC</span><span>{totalTTC.toFixed(2)} €</span>
              </div>
            </div>
          </div>

          {/* Conditions de paiement */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Conditions de paiement</label>
            <input
              type="text"
              value={conditionsPaiement}
              onChange={e => setConditionsPaiement(e.target.value)}
              placeholder="Ex : Paiement comptant, Paiement à 30 jours..."
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              placeholder="Informations complémentaires..."
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none resize-none"
              style={{ borderColor: "var(--border)" }} />
          </div>

          {/* Option prospect (devis uniquement) */}
          {type === "devis" && (
            <div className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: "var(--border)", backgroundColor: "oklch(0.97 0.02 240)" }}>
              <input
                type="checkbox"
                id="ajouterProspect"
                checked={ajouterProspect}
                onChange={e => setAjouterProspect(e.target.checked)}
                className="w-4 h-4 rounded cursor-pointer"
                style={{ accentColor: "var(--brand-navy)" }}
              />
              <label htmlFor="ajouterProspect" className="text-sm font-medium cursor-pointer" style={{ color: "var(--brand-navy)" }}>
                Ajouter ce contact dans les prospects
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-card border-t border-border px-6 py-4 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold rounded-xl border transition-colors hover:bg-muted" style={{ borderColor: "var(--border)" }}>
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white transition-colors flex items-center justify-center gap-2"
            style={{ backgroundColor: "var(--brand-navy)" }}
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            Créer {type === "facture" ? "la facture" : "le devis"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page principale ───────────────────────────────────────────────────────────

export default function Facturation() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"tous" | "facture" | "devis">("tous");
  const [filterStatut, setFilterStatut] = useState("tous");
  const [generatingPdf, setGeneratingPdf] = useState<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string>("");
  const [emailDialog, setEmailDialog] = useState<{ facture: Facture; email: string; message: string } | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);

  const { data: factures, isLoading, refetch } = trpc.factures.list.useQuery();
  const { data: stats } = trpc.factures.stats.useQuery();

  const envoyerEmailMutation = trpc.factures.envoyerParEmail.useMutation({
    onSuccess: () => { toast.success("Email envoyé avec succès !"); setSendingEmail(false); setEmailDialog(null); },
    onError: (err) => { toast.error("Erreur : " + err.message); setSendingEmail(false); },
  });
  const updateStatutMutation = trpc.factures.updateStatut.useMutation({
    onSuccess: () => { toast.success("Statut mis à jour"); refetch(); },
  });
  const deleteMutation = trpc.factures.delete.useMutation({
    onSuccess: () => { toast.success("Document supprimé"); refetch(); },
  });
  const convertirMutation = trpc.factures.convertirEnFacture.useMutation({
    onSuccess: ({ numero }) => { toast.success(`Facture ${numero} créée avec succès !`); refetch(); },
    onError: (err) => toast.error("Erreur : " + err.message),
  });
  const generatePdfMutation = trpc.factures.generatePdf.useMutation({
    onSuccess: ({ url }) => {
      window.open(url, "_blank");
      setGeneratingPdf(null);
      refetch();
    },
    onError: () => { toast.error("Erreur lors de la génération du PDF"); setGeneratingPdf(null); },
  });

  const filtered = useMemo(() => {
    if (!factures) return [];
    return factures.filter(f => {
      const matchSearch = !search || f.nomClient.toLowerCase().includes(search.toLowerCase()) || f.numero.toLowerCase().includes(search.toLowerCase());
      const matchType = filterType === "tous" || f.type === filterType;
      const matchStatut = filterStatut === "tous" || f.statut === filterStatut;
      return matchSearch && matchType && matchStatut;
    });
  }, [factures, search, filterType, filterStatut]);

  const handleDownload = (facture: Facture) => {
    if (facture.pdfUrl) {
      window.open(facture.pdfUrl, "_blank");
    } else {
      setGeneratingPdf(facture.id);
      generatePdfMutation.mutate({ id: facture.id });
    }
  };

  const handlePreview = (facture: Facture) => {
    if (facture.pdfUrl) {
      setPreviewTitle(`${facture.type === "facture" ? "Facture" : "Devis"} ${facture.numero} — ${facture.nomClient}`);
      setPreviewUrl(facture.pdfUrl);
    } else {
      setGeneratingPdf(facture.id);
      generatePdfMutation.mutate({ id: facture.id }, {
        onSuccess: ({ url }) => {
          setGeneratingPdf(null);
          setPreviewTitle(`${facture.type === "facture" ? "Facture" : "Devis"} ${facture.numero} — ${facture.nomClient}`);
          setPreviewUrl(url);
          refetch();
        },
      });
    }
  };

  const kpiCards = [
    { label: "Total facturé", value: fmt(stats?.totalFacture), icon: Euro, color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
    { label: "Encaissé", value: fmt(stats?.totalEncaisse), icon: CheckCircle2, color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
    { label: "En attente", value: fmt(stats?.totalEnAttente), icon: Clock, color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
    { label: "En retard", value: fmt(stats?.totalEnRetard), icon: AlertCircle, color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)" },
  ];

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold text-foreground">Facturation</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Gérez vos devis et factures</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: "var(--brand-navy)" }}
          >
            <Plus className="w-4 h-4" /> Nouveau document
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {kpiCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-card rounded-2xl p-4 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
                  <Icon className="w-4 h-4" style={{ color }} />
                </div>
                <span className="text-xs font-medium text-muted-foreground">{label}</span>
              </div>
              <div className="text-base sm:text-xl font-bold" style={{ color }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Filtres */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text" placeholder="Rechercher..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none focus:ring-2"
              style={{ borderColor: "var(--border)" }}
            />
          </div>
          <div className="flex gap-2">
            {(["tous", "facture", "devis"] as const).map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border transition-all capitalize"
                style={{
                  backgroundColor: filterType === t ? "var(--brand-navy)" : "transparent",
                  color: filterType === t ? "white" : "var(--muted-foreground)",
                  borderColor: filterType === t ? "var(--brand-navy)" : "var(--border)",
                }}
              >
                {t === "tous" ? "Tous" : t === "facture" ? "Factures" : "Devis"}
              </button>
            ))}
          </div>
          <select
            value={filterStatut}
            onChange={e => setFilterStatut(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-xl border bg-background focus:outline-none"
            style={{ borderColor: "var(--border)" }}
          >
            <option value="tous">Tous statuts</option>
            {Object.keys(statutConfig).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Liste */}
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--brand-navy)" }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FileText className="w-12 h-12 mb-4" style={{ color: "var(--muted-foreground)" }} />
              <p className="text-base font-semibold text-foreground">Aucun document</p>
              <p className="text-sm text-muted-foreground mt-1">Créez votre première facture ou devis</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 px-4 py-2 text-sm font-semibold rounded-xl text-white"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                Créer un document
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Numéro</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Montant TTC</th>
                  <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Statut</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((facture, idx) => {
                  const cfg = statutConfig[facture.statut] ?? statutConfig["Brouillon"];
                  const isGenerating = generatingPdf === facture.id;
                  return (
                    <tr key={facture.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      {/* Bande colorée type */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-1 h-8 rounded-full flex-shrink-0"
                            style={{ backgroundColor: facture.type === "facture" ? "var(--brand-navy)" : "var(--brand-gold)" }}
                          />
                          <div>
                            <div className="text-sm font-bold text-foreground">{facture.numero}</div>
                            <div className="text-xs text-muted-foreground capitalize">{facture.type}</div>
                            {(facture as any).sourceDevisNumero && (
                              <div className="text-xs" style={{ color: "oklch(0.40 0.18 290)" }}>Issu du devis {(facture as any).sourceDevisNumero}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-sm font-semibold text-foreground">{facture.nomClient}</div>
                        {facture.emailClient && <div className="text-xs text-muted-foreground">{facture.emailClient}</div>}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-sm text-foreground">{facture.dateEmission}</div>
                        {facture.dateEcheance && <div className="text-xs text-muted-foreground">Éch. {facture.dateEcheance}</div>}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="text-sm font-bold text-foreground">{fmt(facture.totalTTC)}</div>
                        <div className="text-xs text-muted-foreground">HT {fmt(facture.totalHT)}</div>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="relative inline-block">
                          <select
                            value={facture.statut}
                            onChange={e => updateStatutMutation.mutate({ id: facture.id, statut: e.target.value })}
                            className="appearance-none pl-2.5 pr-6 py-1 rounded-full text-xs font-semibold cursor-pointer border-0 focus:outline-none focus:ring-2"
                            style={{ backgroundColor: cfg.bg, color: cfg.color }}
                          >
                            {Object.keys(statutConfig).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" style={{ color: cfg.color }} />
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handlePreview(facture as Facture)}
                            disabled={isGenerating}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
                            style={{ backgroundColor: "oklch(0.96 0.04 145)", color: "oklch(0.40 0.15 145)" }}
                            title="Prévisualiser PDF"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Voir
                          </button>
                          <button
                            onClick={() => handleDownload(facture as Facture)}
                            disabled={isGenerating}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
                            style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}
                            title="Télécharger PDF"
                          >
                            {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                            PDF
                          </button>
                          <button
                            onClick={() => setEmailDialog({ facture: facture as Facture, email: facture.emailClient ?? "", message: "" })}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
                            style={{ backgroundColor: "oklch(0.96 0.04 30)", color: "oklch(0.45 0.18 30)" }}
                            title="Envoyer par email"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            Email
                          </button>
                          {facture.type === "devis" && facture.statut !== "Accepté" && (
                            <button
                              onClick={() => { if (confirm(`Convertir le devis ${facture.numero} en facture ?`)) convertirMutation.mutate({ id: facture.id }); }}
                              disabled={convertirMutation.isPending}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
                              style={{ backgroundColor: "oklch(0.96 0.04 290)", color: "oklch(0.40 0.18 290)" }}
                              title="Convertir en facture"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Facturer
                            </button>
                          )}
                          <button
                            onClick={() => { if (confirm("Supprimer ce document ?")) deleteMutation.mutate({ id: facture.id }); }}
                            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors"
                            style={{ color: "var(--color-danger)" }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      {showForm && (
        <FactureFormModal onClose={() => setShowForm(false)} onSuccess={() => refetch()} />
      )}
      {previewUrl && (
        <PdfPreviewModal
          url={previewUrl}
          title={previewTitle}
          onClose={() => setPreviewUrl(null)}
        />
      )}

      {/* Dialog envoi email */}
      {emailDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => !sendingEmail && setEmailDialog(null)} />
          <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md z-10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-foreground">Envoyer par email</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {emailDialog.facture.type === "devis" ? "Devis" : "Facture"} {emailDialog.facture.numero} — {emailDialog.facture.nomClient}
                </p>
              </div>
              <button onClick={() => !sendingEmail && setEmailDialog(null)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Email destinataire *</label>
                <input
                  type="email"
                  value={emailDialog.email}
                  onChange={e => setEmailDialog(d => d ? { ...d, email: e.target.value } : null)}
                  placeholder="email@exemple.fr"
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none focus:ring-2"
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Message personnalisé (optionnel)</label>
                <textarea
                  value={emailDialog.message}
                  onChange={e => setEmailDialog(d => d ? { ...d, message: e.target.value } : null)}
                  placeholder="Laisser vide pour utiliser le message par défaut"
                  rows={4}
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none focus:ring-2 resize-none"
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setEmailDialog(null)}
                disabled={sendingEmail}
                className="flex-1 py-2.5 text-sm font-semibold rounded-xl border transition-colors"
                style={{ borderColor: "var(--border)" }}
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  if (!emailDialog.email.trim()) { toast.error("Email requis"); return; }
                  setSendingEmail(true);
                  envoyerEmailMutation.mutate({
                    id: emailDialog.facture.id,
                    emailDestinataire: emailDialog.email.trim(),
                    messagePersonnalise: emailDialog.message.trim() || undefined,
                  });
                }}
                disabled={sendingEmail}
                className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white transition-colors flex items-center justify-center gap-2"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                {sendingEmail ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                {sendingEmail ? "Envoi..." : "Envoyer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
