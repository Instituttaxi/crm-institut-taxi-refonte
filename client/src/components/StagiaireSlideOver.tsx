import {
  Phone, Mail, MapPin, CreditCard, Wallet, FileCheck, Clock,
  Plus, Edit2, Check, X, ChevronDown, AlertCircle, History,
  CalendarDays, User, CheckCircle2, XCircle, Loader2, Receipt,
  FileText, Download, Trash2, Eye, ScanEye, Printer
} from "lucide-react";
import PdfPreviewModal from "./PdfPreviewModal";
import { useState, useEffect, useRef } from "react";
import AddressAutocomplete from "@/components/AddressAutocomplete";
import { useLocation, Link } from "wouter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { calcStatutPaiement, STATUT_PAIEMENT_CFG, getFinancementsByTypeSession } from "@/shared/financement";
import { FORMATIONS_ALL } from "@shared/formations";

const FORMULES_LIST = ["Initiale Jour", "Initiale Soir", "Initiale Week-end", "Passerelle", "Mobilité", "Formation Continue"];
// FINANCEMENTS_LIST remplacé par getFinancementsByTypeSession

export interface Stagiaire {
  id: number;
  initials: string;
  name: string;
  // Champs séparés pour l'édition
  nom?: string;
  prenom?: string;
  formation?: string;
  phone: string;
  email: string;
  adresse?: string;
  codePostal?: string;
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
  documentsDossier?: Record<string, boolean> | null;
  notes?: string;
  // Traçabilité prospect
  prospectId?: number | null;
  prospectNom?: string | null;
  prospectCommercial?: string | null;
  prospectSource?: string | null;
  // Formule et durée
  formule?: string | null;
  dureePersonnalisee?: number | null;
  // FCO
  typeFormationFCO?: string | null;
  dateAttestationFCO?: string | null;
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
  /** Quand la fiche est ouverte depuis une session, invalider sessions.getById à la fermeture et après mutation */
  openedFromSessionId?: number;
}


// ── Onglet Documents ──────────────────────────────────────────────────────────

// Documents pour sessions initiales
const DOC_TYPES_INITIALE = [
  { type: "bulletin_inscription", label: "Bulletin d'inscription", bloc: "inscription" },
  { type: "convention", label: "Convention de formation", bloc: "inscription" },
  { type: "contrat", label: "Contrat de formation", bloc: "inscription" },
  { type: "convocation", label: "Convocation", bloc: "inscription" },
  { type: "attestation_entree", label: "Attestation d'entrée en formation", bloc: "inscription" },
  { type: "reglement_interieur", label: "Règlement intérieur", bloc: "inscription" },
  { type: "livret_accueil", label: "Livret d'accueil", bloc: "inscription" },
  { type: "evaluation", label: "Évaluation intermédiaire", bloc: "intermediaire" },
  { type: "attestation_assiduite", label: "Attestation d'assiduité", bloc: "intermediaire" },
  { type: "attestation", label: "Attestation de fin de formation", bloc: "final" },
  { type: "attestation_competences", label: "Attestation de compétences", bloc: "final" },
  { type: "certificat_realisation", label: "Certificat de réalisation", bloc: "final" },
  { type: "questionnaire_satisfaction", label: "Questionnaire de satisfaction", bloc: "final" },
];

// Documents pour sessions FCO / Mobilité
const DOC_TYPES_FCO = [
  { type: "convocation_fco", label: "Convocation FCO/Mobilité", bloc: "inscription" },
  { type: "attestation_entree_fco", label: "Attestation d'entrée FCO", bloc: "inscription" },
  { type: "emargement_fco", label: "Feuille d'émargement FCO", bloc: "intermediaire" },
  { type: "attestation_fin_fco", label: "Attestation de fin FCO", bloc: "final" },
  { type: "attestation_fco_taxi", label: "Attestation réglementaire FCO TAXI", bloc: "final" },
  { type: "attestation_fco_vtc", label: "Attestation réglementaire FCO VTC", bloc: "final" },
  { type: "attestation_mobilite_75", label: "Attestation réglementaire Mobilité 75", bloc: "final" },
  { type: "attestation_mobilite_92", label: "Attestation réglementaire Mobilité 92", bloc: "final" },
];

function getDocTypesBySession(typeSession?: string | null, categorie?: string | null) {
  if (typeSession === "fco" || typeSession === "mobilite") {
    return DOC_TYPES_FCO.filter(d => {
      if (d.type === "attestation_fco_taxi") return !categorie || categorie === "taxi";
      if (d.type === "attestation_fco_vtc") return !categorie || categorie === "vtc";
      if (d.type === "attestation_mobilite_75" || d.type === "attestation_mobilite_92") return !categorie || categorie === "taxi";
      return true;
    });
  }
  return DOC_TYPES_INITIALE;
}

// Alias global (non filtré) pour compatibilité avec les usages existants
const DOC_TYPES_STAGIAIRE = [...DOC_TYPES_INITIALE, ...DOC_TYPES_FCO];

const BLOC_LABELS: Record<string, string> = {
  inscription: "Inscription",
  intermediaire: "Intermédiaire",
  final: "Final",
};

// ── Section Documents du dossier ──────────────────────────────────────────────

const DOCS_REQUIS = [
  { key: "permis_recto_verso", label: "Permis de conduire recto verso" },
  { key: "piece_identite", label: "Pièce d'identité recto verso" },
  { key: "photo_identite", label: "Photo d'identité" },
  { key: "justificatif_domicile", label: "Justificatif de domicile (- de 3 mois)" },
  { key: "signature", label: "Signature sur fond blanc" },
] as const;

// ── Règlement intérieur ────────────────────────────────────────────────────────
const REGLEMENT_PDF_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663391740015/PafkoL9eWKaEitRqEwqZBm/reglement_interieur_institut_taxi_b62e4f48.pdf";

type StatutRI = "Non remis" | "Remis" | "Signé";

const riStatuts: { value: StatutRI; label: string; bg: string; color: string }[] = [
  { value: "Non remis", label: "Non remis", bg: "oklch(0.93 0.06 25)", color: "oklch(0.40 0.18 25)" },
  { value: "Remis", label: "Remis", bg: "oklch(0.93 0.06 70)", color: "oklch(0.45 0.18 70)" },
  { value: "Signé", label: "Signé", bg: "oklch(0.93 0.06 145)", color: "oklch(0.35 0.15 145)" },
];

export default function StagiaireSlideOver({ stagiaire, onClose, openedFromSessionId }: StagiaireSlideOverProps) {
  const [activeTab, setActiveTab] = useState<"infos" | "cma" | "financement" | "sessions" | "documents" | "rdv">("infos");
  const [showAddRdv, setShowAddRdv] = useState(false);
  const [rdvDate, setRdvDate] = useState("");
  const [rdvHeure, setRdvHeure] = useState("");
  const [rdvType, setRdvType] = useState("telephone");
  const [rdvNotes, setRdvNotes] = useState("");
  const [selectedDocSession, setSelectedDocSession] = useState<number | null>(null);
  const [generatingDocType, setGeneratingDocType] = useState<string | null>(null);
  const [showInscriptionModal, setShowInscriptionModal] = useState(false);
  const [showFactureModal, setShowFactureModal] = useState(false);
  const [statutCMA, setStatutCMA] = useState(stagiaire?.statutCMA || "Non initié");
  const [showCMAStatuts, setShowCMAStatuts] = useState(false);
  const [numeroCMA, setNumeroCMA] = useState(stagiaire?.numeroCMA || "");
  const [datePaiementCMA, setDatePaiementCMA] = useState(stagiaire?.datePaiementCMA || "");
  const [dateEnvoiCMA, setDateEnvoiCMA] = useState(stagiaire?.dateEnvoiCMA || "");
  const [dateValidationCMA, setDateValidationCMA] = useState(stagiaire?.dateValidationCMA || "");
  const [showAddPaiement, setShowAddPaiement] = useState(false);
  const [showCustomFieldForm, setShowCustomFieldForm] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [customFields, setCustomFields] = useState<{ key: string; label: string; value: string }[]>(
    stagiaire?.customFields || []
  );
  const [paiements, setPaiements] = useState<{ id?: number; date: string; montant: number; mode: string; ref: string }[]>(stagiaire?.paiements || []);
  const [situationPdfUrl, setSituationPdfUrl] = useState<string | null>(null);
  const [situationLoading, setSituationLoading] = useState<number | null>(null);
  const [editingPaiementId, setEditingPaiementId] = useState<number | null>(null);
  const [editingPaiementData, setEditingPaiementData] = useState<{ montant: string; date: string; mode: string; ref: string }>({ montant: "", date: "", mode: "Virement", ref: "" });
  const [prixFormation, setPrixFormation] = useState<number>(stagiaire?.montantTotal ?? 0);
  const [prixFormationInput, setPrixFormationInput] = useState<string>(String(stagiaire?.montantTotal ?? 0));

  // ── Modal « Modifier la fiche »
  const [showEditFiche, setShowEditFiche] = useState(false);
  const [editNom, setEditNom] = useState(stagiaire?.nom ?? "");
  const [editPrenom, setEditPrenom] = useState(stagiaire?.prenom ?? "");
  const [editPhone, setEditPhone] = useState(stagiaire?.phone ?? "");
  const [editEmail, setEditEmail] = useState(stagiaire?.email ?? "");
  const [editFormation, setEditFormation] = useState(stagiaire?.formation ?? "");
  const [editFormule, setEditFormule] = useState(stagiaire?.formule ?? "");
  const [editFinancement, setEditFinancement] = useState(stagiaire?.financement ?? "—");
  const [editAdresseF, setEditAdresseF] = useState(stagiaire?.adresse ?? "");
  const [editCodePostalF, setEditCodePostalF] = useState(stagiaire?.codePostal ?? "");
  const [editVilleF, setEditVilleF] = useState(stagiaire?.ville ?? "");
  const [editNotes, setEditNotes] = useState(stagiaire?.notes ?? "");
  // FCO / Mobilité
  const [editDateNaissance, setEditDateNaissance] = useState((stagiaire as any)?.dateNaissance ?? "");
  const [editLieuNaissance, setEditLieuNaissance] = useState((stagiaire as any)?.lieuNaissance ?? "");
  const [editNumCarteProf, setEditNumCarteProf] = useState((stagiaire as any)?.numCarteProf ?? "");
  const [editPrefectureDelivrance, setEditPrefectureDelivrance] = useState((stagiaire as any)?.prefectureDelivrance ?? "");
  const [editTypeFormationFCO, setEditTypeFormationFCO] = useState((stagiaire as any)?.typeFormationFCO ?? "");
  const [editDateAttestationFCO, setEditDateAttestationFCO] = useState((stagiaire as any)?.dateAttestationFCO ?? "");

  // ── RDV Stagiaires
  const { data: rdvList, refetch: refetchRdv } = trpc.stagiaires.listRdv.useQuery(
    { stagiaireId: stagiaire?.id ?? 0 },
    { enabled: !!stagiaire?.id && activeTab === "rdv" }
  );
  const addRdvMutation = trpc.stagiaires.addRdv.useMutation({
    onSuccess: () => { toast.success("RDV ajouté"); setShowAddRdv(false); setRdvDate(""); setRdvHeure(""); setRdvType("telephone"); setRdvNotes(""); refetchRdv(); },
    onError: () => toast.error("Erreur lors de l'ajout du RDV"),
  });
  const updateRdvMutation = trpc.stagiaires.updateRdv.useMutation({ onSuccess: () => refetchRdv() });
  const deleteRdvMutation = trpc.stagiaires.deleteRdv.useMutation({ onSuccess: () => { toast.success("RDV supprimé"); refetchRdv(); } });
  const sendRdvReminderMutation = trpc.stagiaires.sendRdvReminder.useMutation({
    onSuccess: () => toast.success("Rappel envoyé par email"),
    onError: (err) => toast.error(err.message || "Erreur lors de l'envoi du rappel"),
  });

  // Mutation pour modifier la fiche complète
  const updateFicheMutation = trpc.stagiaires.update.useMutation({
    onSuccess: () => {
      toast.success("Fiche mise à jour");
      utils.stagiaires.list.invalidate();
      utils.stagiaires.getById.invalidate({ id: stagiaire?.id ?? 0 });
      invalidateParentSession();
      setShowEditFiche(false);
    },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const handleSaveFiche = () => {
    if (!stagiaire) return;
    if (!editNom.trim()) { toast.error("Le nom est obligatoire"); return; }
    updateFicheMutation.mutate({
      id: stagiaire.id,
      data: {
        nom: editNom.trim(),
        prenom: editPrenom.trim() || undefined,
        phone: editPhone.trim(),
        email: editEmail.trim() || undefined,
        formation: editFormation || undefined,
        formule: editFormule || undefined,
        financement: editFinancement || "—",
        adresse: editAdresseF || undefined,
        codePostal: editCodePostalF || undefined,
        ville: editVilleF || undefined,
        notes: editNotes || undefined,
        dateNaissance: editDateNaissance || undefined,
        lieuNaissance: editLieuNaissance || undefined,
        numCarteProf: editNumCarteProf || undefined,
        prefectureDelivrance: editPrefectureDelivrance || undefined,
        typeFormationFCO: editTypeFormationFCO || undefined,
        dateAttestationFCO: editDateAttestationFCO || undefined,
      },
    });
  };

  // Sync states when stagiaire changes (prevents stale values when switching between stagiaires)
  // NOTE: no tab reset — user keeps their current tab when navigating between stagiaires
  useEffect(() => {
    if (!stagiaire) return;
    setStatutCMA(stagiaire.statutCMA || "Non initié");
    setNumeroCMA(stagiaire.numeroCMA || "");
    setDatePaiementCMA(stagiaire.datePaiementCMA || "");
    setDateEnvoiCMA(stagiaire.dateEnvoiCMA || "");
    setDateValidationCMA(stagiaire.dateValidationCMA || "");
    setCustomFields(stagiaire.customFields || []);
    // Resync paiements depuis les données fraîches du serveur (après addPaiement ou invalidation)
    setPaiements(stagiaire.paiements || []);
    setPrixFormation(stagiaire.montantTotal ?? 0);
    setPrixFormationInput(String(stagiaire.montantTotal ?? 0));
    // Resync champs fiche
    setEditNom(stagiaire.nom ?? "");
    setEditPrenom(stagiaire.prenom ?? "");
    setEditPhone(stagiaire.phone ?? "");
    setEditEmail(stagiaire.email ?? "");
    setEditFormation(stagiaire.formation ?? "");
    setEditFormule(stagiaire.formule ?? "");
    setEditFinancement(stagiaire.financement ?? "—");
    setEditAdresseF(stagiaire.adresse ?? "");
    setEditCodePostalF(stagiaire.codePostal ?? "");
    setEditVilleF(stagiaire.ville ?? "");
    setEditNotes(stagiaire.notes ?? "");
    setEditDateNaissance((stagiaire as any).dateNaissance ?? "");
    setEditLieuNaissance((stagiaire as any).lieuNaissance ?? "");
    setEditNumCarteProf((stagiaire as any).numCarteProf ?? "");
    setEditPrefectureDelivrance((stagiaire as any).prefectureDelivrance ?? "");
    setEditTypeFormationFCO((stagiaire as any).typeFormationFCO ?? "");
    setEditDateAttestationFCO((stagiaire as any).dateAttestationFCO ?? "");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stagiaire?.id, stagiaire?.paiements]);
  const [newPaiement, setNewPaiement] = useState({ date: "", montant: "", mode: "Virement", ref: "" });

  // Query dédiée pour les paiements — source de vérité fraîche (fonctionne même depuis SessionSlideOver)
  const { data: paiementsFromServer } = trpc.stagiaires.getPaiements.useQuery(
    { stagiaireId: stagiaire?.id ?? 0 },
    { enabled: !!stagiaire, staleTime: 0 }
  );

  // Sync paiements depuis le serveur quand les données fraîches arrivent
  useEffect(() => {
    if (!paiementsFromServer) return;
    const mapped = paiementsFromServer.map(p => ({
      id: (p as { id?: number }).id,
      date: p.date,
      montant: Number(p.montant),
      mode: p.mode,
      ref: p.ref ?? "",
    }));
    setPaiements(mapped);
  }, [paiementsFromServer]);

  // tRPC queries pour les sessions
  const { data: sessionsDuStagiaire, isLoading: loadingSessions, refetch: refetchSessions } =
    trpc.stagiaires.getSessions.useQuery(
      { stagiaireId: stagiaire?.id ?? 0 },
      { enabled: !!stagiaire && (activeTab === "sessions" || activeTab === "documents") }
    );

  const { data: sessionsDisponibles, isLoading: loadingDispo } =
    trpc.stagiaires.sessionsDisponibles.useQuery(
      { stagiaireId: stagiaire?.id ?? 0 },
      { enabled: !!stagiaire && showInscriptionModal }
    );

  const utils = trpc.useUtils();
  const [, navigate] = useLocation();

  // Invalider la session parente si la fiche a été ouverte depuis une session
  function invalidateParentSession() {
    if (openedFromSessionId) utils.sessions.getById.invalidate({ id: openedFromSessionId });
  }

  const updateCMAMutation = trpc.stagiaires.updateCMA.useMutation({
    onSuccess: () => {
      utils.stagiaires.list.invalidate();
      utils.stagiaires.getById.invalidate({ id: stagiaire?.id ?? 0 });
      utils.sessions.list.invalidate();
      invalidateParentSession();
    },
    onError: () => toast.error("Erreur lors de la mise à jour CMA"),
  });

  // Helper to save all CMA fields at once
  function saveCMAFields(overrides: { numeroCMA?: string; datePaiementCMA?: string; dateEnvoiCMA?: string; dateValidationCMA?: string; statutCMA?: string }) {
    if (!stagiaire) return;
    updateCMAMutation.mutate({
      id: stagiaire.id,
      statutCMA: overrides.statutCMA ?? statutCMA,
      numeroCMA: (overrides.numeroCMA ?? numeroCMA) || undefined,
      datePaiementCMA: (overrides.datePaiementCMA ?? datePaiementCMA) || undefined,
      dateEnvoiCMA: (overrides.dateEnvoiCMA ?? dateEnvoiCMA) || undefined,
      dateValidationCMA: (overrides.dateValidationCMA ?? dateValidationCMA) || undefined,
    });
  }

  const updateMontantTotalMutation = trpc.stagiaires.updateMontantTotal.useMutation({
    onSuccess: () => toast.success("Prix mis à jour"),
    onError: () => toast.error("Erreur lors de la mise à jour du prix"),
  });
  const updatePaiementMutation = trpc.stagiaires.updatePaiement.useMutation({
    onSuccess: () => {
      utils.stagiaires.getPaiements.invalidate({ stagiaireId: stagiaire?.id ?? 0 });
      toast.success("Paiement modifié");
    },
    onError: () => toast.error("Erreur lors de la modification"),
  });
  const deletePaiementMutation = trpc.stagiaires.deletePaiement.useMutation({
    onSuccess: () => {
      utils.stagiaires.getPaiements.invalidate({ stagiaireId: stagiaire?.id ?? 0 });
      utils.stagiaires.list.invalidate();
      toast.success("Paiement supprimé");
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });
  const situationFinanciereMutation = trpc.stagiaires.situationFinanciere.useMutation({
    onError: () => { setSituationLoading(null); toast.error("Erreur lors de la génération"); },
  });
  const addPaiementMutation = trpc.stagiaires.addPaiement.useMutation({
    onSuccess: () => {
      utils.stagiaires.list.invalidate();
      utils.stagiaires.getPaiements.invalidate({ stagiaireId: stagiaire?.id ?? 0 });
      invalidateParentSession();
    },
    onError: () => toast.error("Erreur lors de l'ajout du paiement"),
  });

  const updateCreneauMutation = trpc.sessions.updateCreneau.useMutation({
    onSuccess: (_data, variables) => {
      utils.stagiaires.getSessions.invalidate({ stagiaireId: stagiaire?.id ?? 0 });
      // Also invalidate the session detail so tab counters update
      utils.sessions.getById.invalidate();
    },
    onError: () => toast.error("Erreur lors de la mise à jour du créneau"),
  });

  const inscrireMutation = trpc.sessions.inscrire.useMutation({
    onSuccess: () => {
      toast.success("Stagiaire inscrit à la session !");
      setShowInscriptionModal(false);
      refetchSessions();
    },
    onError: () => toast.error("Erreur lors de l'inscription"),
  });
  const desinscrireMutation = trpc.sessions.desinscrire.useMutation({
    onSuccess: () => {
      toast.success("Stagiaire désinscrit de la session.");
      refetchSessions();
      utils.stagiaires.list.invalidate();
      invalidateParentSession();
    },
    onError: () => toast.error("Erreur lors de la désinscription"),
  });
  const annulerInscriptionMutation = trpc.sessions.annulerInscription.useMutation({
    onSuccess: () => {
      toast.success("Inscription annulée.");
      refetchSessions();
      utils.stagiaires.list.invalidate();
      invalidateParentSession();
    },
    onError: () => toast.error("Erreur lors de l'annulation"),
  });
  const [filtreHistorique, setFiltreHistorique] = useState<"actif" | "annule" | "tous">("actif");
  const [confirmAnnulInscription, setConfirmAnnulInscription] = useState<{ id: number; titre: string } | null>(null);

   if (!stagiaire) return null;
  const montantTotal = prixFormation;
  const montantPaye = paiements.reduce((sum, p) => sum + p.montant, 0);
  const montantReste = montantTotal > 0 ? Math.max(0, montantTotal - montantPaye) : 0;
  const progressionPct = montantTotal > 0 ? Math.min(100, Math.round((montantPaye / montantTotal) * 100)) : 0;
  const statutPaiement = calcStatutPaiement(montantTotal, montantPaye);
  const paiementCfg = STATUT_PAIEMENT_CFG[statutPaiement];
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
    const montantNum = Number(newPaiement.montant);
    const dateStr = newPaiement.date || new Date().toLocaleDateString("fr-FR");
    setPaiements([...paiements, { ...newPaiement, montant: montantNum, date: dateStr }]);
    addPaiementMutation.mutate({
      stagiaireId: stagiaire.id,
      date: dateStr,
      montant: montantNum,
      mode: newPaiement.mode,
      ref: newPaiement.ref || undefined,
    });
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

        {/* Boutons d'action */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => setShowEditFiche(true)}
            className="flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-colors border"
            style={{ borderColor: "var(--brand-navy)", color: "var(--brand-navy)", backgroundColor: "oklch(0.97 0.02 255)" }}
          >
            <Edit2 className="w-3.5 h-3.5" />
            Modifier la fiche
          </button>
          <button
            onClick={() => setShowFactureModal(true)}
            className="flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-colors border"
            style={{ borderColor: "var(--brand-gold)", color: "oklch(0.50 0.18 85)", backgroundColor: "oklch(0.97 0.04 85)" }}
          >
            <Receipt className="w-3.5 h-3.5" />
            Créer une facture
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap mt-2">
          {stagiaire.financement !== "—" && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: finCfg.bg, color: finCfg.color }}>
              {stagiaire.financement}
            </span>
          )}
          {stagiaire.formule && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "oklch(0.93 0.03 250)", color: "oklch(0.35 0.12 250)" }}>
              {stagiaire.formule}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: paiementCfg.bg, color: paiementCfg.color }}>
            {statutPaiement}
          </span>
          <span
            className="px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: cmaStatutCfg.bg, color: cmaStatutCfg.color }}
          >
            CMA : {statutCMA}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border px-5 flex-shrink-0 overflow-x-auto">
         {(["infos", "cma", "financement", "sessions", "documents", "rdv"] as const).filter(tab => {
            if (tab !== "cma") return true;
            // CMA uniquement pour les stagiaires sans typeFormationFCO (= sessions préparation)
            return !(stagiaire as any)?.typeFormationFCO;
          }).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-3 py-2.5 text-xs font-semibold capitalize border-b-2 -mb-px transition-all whitespace-nowrap"
            style={{
              borderColor: activeTab === tab ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab === "infos" ? "Informations" : tab === "cma" ? "CMA" : tab === "financement" ? "Financement" : tab === "sessions" ? "Sessions" : tab === "rdv" ? "RDV" : "Documents"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* ── INFOS ── */}
        {activeTab === "infos" && (
          <>
            {/* Traçabilité prospect */}
            {stagiaire.prospectId && (
              <div className="rounded-xl border p-3 space-y-2" style={{ borderColor: "oklch(0.88 0.06 240)", backgroundColor: "oklch(0.97 0.02 240)" }}>
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "oklch(0.40 0.15 240)" }} />
                  <span className="text-xs text-muted-foreground">Converti depuis :</span>
                  <Link href={`/prospects/${stagiaire.prospectId}`} className="text-xs font-semibold hover:underline" style={{ color: "oklch(0.40 0.15 240)" }}>
                    {stagiaire.prospectNom || `#${stagiaire.prospectId}`}
                  </Link>
                </div>
                {stagiaire.prospectCommercial && (
                  <div className="flex items-center gap-2 pl-5">
                    <span className="text-xs text-muted-foreground w-20 flex-shrink-0">Commercial :</span>
                    <span className="text-xs font-semibold text-foreground">{stagiaire.prospectCommercial}</span>
                  </div>
                )}
                {stagiaire.prospectSource && (
                  <div className="flex items-center gap-2 pl-5">
                    <span className="text-xs text-muted-foreground w-20 flex-shrink-0">Source :</span>
                    <span className="text-xs font-semibold text-foreground">{stagiaire.prospectSource}</span>
                  </div>
                )}
              </div>
            )}

<StagiaireAdresseEdit stagiaire={stagiaire} onUpdated={() => utils.stagiaires.getById.invalidate({ id: stagiaire.id })} />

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
            {/* Documents du dossier */}
            <DocumentsDossierSection stagiaireId={stagiaire.id} documentsDossier={stagiaire.documentsDossier} onAfterMutation={invalidateParentSession} />
          </>
        )}

        {/* ── CMA ── */}
        {activeTab === "cma" && !(stagiaire as any)?.typeFormationFCO && (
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
                      onClick={() => {
                        setStatutCMA(s.value);
                        setShowCMAStatuts(false);
                        toast.success(`CMA mis à jour : ${s.value}`);
                        updateCMAMutation.mutate({ id: stagiaire.id, statutCMA: s.value });
                      }}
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
              {/* Numéro CMA — actif si statut ≠ Non initié */}
              {(() => {
                const activeNumero = statutCMA !== "Non initié";
                const activePaiement = statutCMA === "Payé traitement" || statutCMA === "Envoyé CMA" || statutCMA === "Validé CMA";
                const activeEnvoi = statutCMA === "Envoyé CMA" || statutCMA === "Validé CMA";
                const activeValidation = statutCMA === "Validé CMA";
                const inputCls = (active: boolean) =>
                  `w-full px-2.5 py-1.5 rounded-lg text-sm border outline-none bg-background text-foreground transition-opacity ${active ? "opacity-100" : "opacity-40 cursor-not-allowed"}`;
                return (
                  <>
                    <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">Numéro CMA</label>
                      <input
                        type="text"
                        value={numeroCMA}
                        disabled={!activeNumero}
                        onChange={e => setNumeroCMA(e.target.value)}
                        onBlur={() => activeNumero && saveCMAFields({ numeroCMA })}
                        placeholder="Ex : CMA-2026-001"
                        className={inputCls(activeNumero)}
                        style={{ borderColor: "var(--border)" }}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">Date de paiement</label>
                      <input
                        type="date"
                        value={datePaiementCMA}
                        disabled={!activePaiement}
                        onChange={e => { setDatePaiementCMA(e.target.value); saveCMAFields({ datePaiementCMA: e.target.value }); }}
                        className={inputCls(activePaiement)}
                        style={{ borderColor: "var(--border)" }}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">Date d'envoi</label>
                      <input
                        type="date"
                        value={dateEnvoiCMA}
                        disabled={!activeEnvoi}
                        onChange={e => { setDateEnvoiCMA(e.target.value); saveCMAFields({ dateEnvoiCMA: e.target.value }); }}
                        className={inputCls(activeEnvoi)}
                        style={{ borderColor: "var(--border)" }}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">Date de validation</label>
                      <input
                        type="date"
                        value={dateValidationCMA}
                        disabled={!activeValidation}
                        onChange={e => { setDateValidationCMA(e.target.value); saveCMAFields({ dateValidationCMA: e.target.value }); }}
                        className={inputCls(activeValidation)}
                        style={{ borderColor: "var(--border)" }}
                      />
                    </div>
                  </>
                );
              })()}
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
            {/* Prix de la formation */}
            <div className="bg-muted/40 rounded-xl px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Prix de la formation</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="10"
                  value={prixFormationInput}
                  onChange={e => setPrixFormationInput(e.target.value)}
                  onBlur={() => {
                    const val = Math.max(0, Number(prixFormationInput) || 0);
                    setPrixFormation(val);
                    setPrixFormationInput(String(val));
                    updateMontantTotalMutation.mutate({ id: stagiaire.id, montantTotal: val });
                  }}
                  placeholder="0"
                  className="flex-1 px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none font-semibold"
                  style={{ borderColor: "var(--border)" }}
                />
                <span className="text-sm text-muted-foreground font-medium">€</span>
              </div>
              {prixFormation === 0 && (
                <p className="text-[11px] text-amber-600 mt-1.5">Saisissez le prix pour calculer la progression</p>
              )}
            </div>
            {/* Statut paiement calculé */}
            <div className="flex items-center justify-between bg-muted/40 rounded-xl px-4 py-3">
              <span className="text-xs text-muted-foreground font-medium">Statut paiement</span>
              <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: paiementCfg.bg, color: paiementCfg.color }}>
                {statutPaiement}
              </span>
            </div>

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
                  {progressionPct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressionPct}%`,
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
                {paiements.map((p, i) => {
                  const sessionId = sessionsDuStagiaire?.[0]?.session?.id;
                  const isLoading = situationLoading === (p.id ?? i);
                  const isEditing = editingPaiementId === (p.id ?? i);
                  return (
                    <div key={p.id ?? i} className="bg-card rounded-lg px-3 py-2 gap-2">
                      {isEditing ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-muted-foreground">Montant (€)</label>
                              <input type="number" min="0" step="1" value={editingPaiementData.montant} onChange={e => setEditingPaiementData(d => ({ ...d, montant: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none font-semibold" style={{ borderColor: "var(--border)" }} />
                            </div>
                            <div>
                              <label className="text-[10px] text-muted-foreground">Date</label>
                              <input type="date" value={editingPaiementData.date} onChange={e => setEditingPaiementData(d => ({ ...d, date: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-muted-foreground">Mode</label>
                              <select value={editingPaiementData.mode} onChange={e => setEditingPaiementData(d => ({ ...d, mode: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                                {["Virement", "Chèque", "Espèces", "CB", "CPF", "Pôle Emploi"].map(m => <option key={m}>{m}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="text-[10px] text-muted-foreground">Référence</label>
                              <input type="text" placeholder="Référence" value={editingPaiementData.ref} onChange={e => setEditingPaiementData(d => ({ ...d, ref: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                            </div>
                          </div>
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => {
                                if (!p.id) return;
                                const montant = Number(editingPaiementData.montant);
                                if (!montant || !editingPaiementData.date) { toast.error("Montant et date requis"); return; }
                                if (!confirm(`Modifier ce paiement : ${p.montant.toLocaleString("fr-FR")} € → ${montant.toLocaleString("fr-FR")} € ?`)) return;
                                updatePaiementMutation.mutate({ id: p.id, montant, date: editingPaiementData.date, mode: editingPaiementData.mode, ref: editingPaiementData.ref });
                                setEditingPaiementId(null);
                              }}
                              className="flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
                              style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
                            >
                              <Check className="w-3 h-3" /> Confirmer
                            </button>
                            <button
                              onClick={() => setEditingPaiementId(null)}
                              className="flex-1 py-1.5 text-xs font-semibold rounded-lg border"
                              style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-foreground">{p.montant.toLocaleString("fr-FR")} €</div>
                            <div className="text-xs text-muted-foreground">{p.date} · {p.mode} · {p.ref || "—"}</div>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {sessionId && (
                              <>
                                <button title="Prévisualiser la situation financière" disabled={isLoading}
                                  onClick={async () => {
                                    setSituationLoading(p.id ?? i);
                                    try {
                                      const res = await situationFinanciereMutation.mutateAsync({ stagiaireId: stagiaire.id, sessionId, paiementJusquAuId: p.id });
                                      setSituationPdfUrl(res.url);
                                    } finally { setSituationLoading(null); }
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-muted transition-colors" style={{ color: "var(--brand-navy)" }}
                                >
                                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                                <a title="Télécharger la situation financière" href="#"
                                  onClick={async (e) => {
                                    e.preventDefault();
                                    setSituationLoading(p.id ?? i);
                                    try {
                                      const res = await situationFinanciereMutation.mutateAsync({ stagiaireId: stagiaire.id, sessionId, paiementJusquAuId: p.id });
                                      const a = document.createElement("a"); a.href = res.url; a.download = "situation_financiere.pdf"; a.click();
                                    } finally { setSituationLoading(null); }
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-muted transition-colors" style={{ color: "oklch(0.40 0.15 145)" }}
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                              </>
                            )}
                            {p.id && (
                              <>
                                <button title="Modifier ce paiement"
                                  onClick={() => {
                                    setEditingPaiementId(p.id ?? i);
                                    setEditingPaiementData({ montant: String(p.montant), date: p.date, mode: p.mode, ref: p.ref || "" });
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-muted transition-colors" style={{ color: "var(--brand-gold)" }}
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button title="Supprimer ce paiement"
                                  onClick={() => {
                                    if (!confirm(`Supprimer le paiement de ${p.montant.toLocaleString("fr-FR")} € du ${p.date} ?`)) return;
                                    deletePaiementMutation.mutate({ id: p.id! });
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-muted transition-colors" style={{ color: "var(--color-danger)" }}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {showAddPaiement && (
                <div className="mt-3 space-y-2 p-3 bg-card rounded-lg border border-border">
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Montant (€)" value={newPaiement.montant} onChange={e => setNewPaiement({ ...newPaiement, montant: e.target.value })} className="px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                    <input type="date" value={newPaiement.date} onChange={e => setNewPaiement({ ...newPaiement, date: e.target.value })} className="px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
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
        {/* ── MODALE SITUATION FINANCIÈRE ── */}
        {situationPdfUrl && (
          <PdfPreviewModal
            url={situationPdfUrl}
            title="Situation financière stagiaire"
            onClose={() => setSituationPdfUrl(null)}
          />
        )}
        {/* ── MODALE CONFIRMATION ANNULATION ── */}
        {confirmAnnulInscription && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmAnnulInscription(null)} />
            <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10">
              <h3 className="text-base font-bold text-foreground mb-2">Confirmer l'annulation</h3>
              <p className="text-sm text-muted-foreground mb-6">Confirmer l'annulation de l'inscription à <strong>{confirmAnnulInscription.titre}</strong> ?</p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setConfirmAnnulInscription(null)} className="px-4 py-2 text-sm rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>Annuler</button>
                <button
                  onClick={() => { annulerInscriptionMutation.mutate({ inscriptionId: confirmAnnulInscription.id }); setConfirmAnnulInscription(null); }}
                  disabled={annulerInscriptionMutation.isPending}
                  className="px-4 py-2 text-sm rounded-lg font-semibold text-white disabled:opacity-50"
                  style={{ backgroundColor: "oklch(0.45 0.20 25)" }}
                >Confirmer</button>
              </div>
            </div>
          </div>
        )}
        {/* ── SESSIONS ── */}
        {activeTab === "sessions" && (
          <>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sessions de formation</h4>
              <button
                onClick={() => setShowInscriptionModal(true)}
                className="text-xs font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors"
                style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
              >
                <Plus className="w-3 h-3" /> Inscrire
              </button>
            </div>

            {/* Filtre Actif / Archivé / Tous */}
            <div className="flex gap-1 mt-2 mb-3">
              {(["actif", "annule", "tous"] as const).map(f => (
                <button key={f} onClick={() => setFiltreHistorique(f)}
                  className="px-3 py-1 text-xs rounded-full font-medium transition-colors"
                  style={filtreHistorique === f ? { backgroundColor: "var(--brand-navy)", color: "white" } : { backgroundColor: "var(--muted)", color: "var(--muted-foreground)" }}
                >{f === "actif" ? "Actif" : f === "annule" ? "Archivé" : "Tous"}</button>
              ))}
            </div>
            {loadingSessions ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin" style={{ color: "var(--brand-navy)" }} />
              </div>
            ) : !sessionsDuStagiaire || sessionsDuStagiaire.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <CalendarDays className="w-10 h-10 mb-3" style={{ color: "var(--muted-foreground)" }} />
                <p className="text-sm font-medium text-foreground">Aucune session</p>
                <p className="text-xs text-muted-foreground mt-1">Ce stagiaire n'est inscrit à aucune session.</p>
              </div>
            ) : (
              <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead style={{ backgroundColor: "var(--muted)" }}>
                      <tr>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Formation</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Session</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Dept</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Formule</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Financement</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Total</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Payé</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Reste</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>CMA</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Statut</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Date</th>
                        <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px]" style={{ color: "var(--muted-foreground)" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessionsDuStagiaire.filter(({ inscription, session }) => {
                        const today = new Date();
                        const fin = session.dateFin ? new Date(session.dateFin) : null;
                        const isTerminee = fin ? fin < today : false;
                        const isAnnulee = (inscription as any).statut === "annule";
                        if (filtreHistorique === "actif") return !isAnnulee && !isTerminee;
                        if (filtreHistorique === "annule") return isAnnulee || isTerminee;
                        return true;
                      }).map(({ inscription, session }, idx) => {
                        const montantTotal = Number(stagiaire.montantTotal ?? 0);
                        const montantPaye = Number((stagiaire as any).montantPaye ?? 0);
                        const reste = Math.max(0, montantTotal - montantPaye);
                        const statutColor = inscription.present ? "oklch(0.40 0.15 145)" : inscription.statutPresence === "Absent" ? "oklch(0.45 0.20 25)" : "oklch(0.40 0.15 240)";
                        const statutBg = inscription.present ? "oklch(0.96 0.04 145)" : inscription.statutPresence === "Absent" ? "oklch(0.97 0.04 25)" : "oklch(0.96 0.04 240)";
                        const cmaVal = stagiaire.statutCMA ?? "Non initié";
                        const cmaBg: Record<string, string> = { "Validé CMA": "oklch(0.94 0.05 145)", "En cours": "oklch(0.97 0.04 70)", "Payé traitement": "oklch(0.96 0.04 240)", "Non initié": "oklch(0.97 0.03 25)", "En attente": "oklch(0.97 0.01 0)" };
                        const cmaColor: Record<string, string> = { "Validé CMA": "oklch(0.40 0.15 145)", "En cours": "oklch(0.45 0.12 70)", "Payé traitement": "oklch(0.40 0.15 240)", "Non initié": "oklch(0.45 0.20 25)", "En attente": "oklch(0.50 0.00 0)" };
                        return (
                          <tr key={inscription.id} style={{ backgroundColor: idx % 2 === 0 ? "var(--card)" : "var(--background)", borderTop: "1px solid var(--border)" }}>
                            <td className="px-3 py-2 whitespace-nowrap font-medium text-foreground">{session.typeFormation ?? "—"}</td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span className="text-foreground font-semibold cursor-pointer hover:underline" onClick={() => navigate(`/sessions/${session.id}`)}>{session.titre}</span>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {(inscription as any).zone ? (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>{(inscription as any).zone}</span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {inscription.creneau ? (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: inscription.creneau === "soir" ? "oklch(0.94 0.05 145)" : inscription.creneau === "weekend" ? "oklch(0.93 0.06 290)" : inscription.creneau === "repassage" ? "oklch(0.97 0.04 70)" : "oklch(0.96 0.04 240)", color: inscription.creneau === "soir" ? "oklch(0.40 0.15 145)" : inscription.creneau === "weekend" ? "oklch(0.35 0.15 290)" : inscription.creneau === "repassage" ? "oklch(0.45 0.12 70)" : "oklch(0.40 0.15 240)" }}>{inscription.creneau === "jour" ? "Jour" : inscription.creneau === "soir" ? "Soir" : inscription.creneau === "weekend" ? "Week-end" : "Repassage"}</span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {(inscription as any).financement ? (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.94 0.05 270)", color: "oklch(0.35 0.15 270)" }}>{(inscription as any).financement}</span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap font-semibold text-foreground">{montantTotal > 0 ? `${montantTotal.toFixed(0)} €` : "—"}</td>
                            <td className="px-3 py-2 whitespace-nowrap font-semibold" style={{ color: montantPaye >= montantTotal && montantTotal > 0 ? "oklch(0.40 0.15 145)" : "var(--foreground)" }}>{montantPaye.toFixed(0)} €</td>
                            <td className="px-3 py-2 whitespace-nowrap font-semibold" style={{ color: reste > 0 ? "var(--color-danger)" : "oklch(0.40 0.15 145)" }}>{reste.toFixed(0)} €</td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {session.typeSession === "preparation" ? (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: cmaBg[cmaVal] ?? "oklch(0.97 0.01 0)", color: cmaColor[cmaVal] ?? "oklch(0.50 0.00 0)" }}>{cmaVal}</span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: statutBg, color: statutColor }}>{inscription.statutPresence || "Inscrit"}</span>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                              {(inscription as any).createdAt ? new Date((inscription as any).createdAt).toLocaleDateString("fr-FR") : "—"}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <button
                                onClick={() => setConfirmAnnulInscription({ id: inscription.id, titre: session.titre })}
                                disabled={desinscrireMutation.isPending}
                                className="w-6 h-6 rounded flex items-center justify-center hover:bg-red-50 transition-colors disabled:opacity-50"
                                title="Désinscrire"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-400" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Modal inscription */}
            {showInscriptionModal && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/40" onClick={() => setShowInscriptionModal(false)} />
                <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-foreground">Inscrire à une session</h3>
                    <button onClick={() => setShowInscriptionModal(false)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
                      <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>

                  {loadingDispo ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-5 h-5 animate-spin" style={{ color: "var(--brand-navy)" }} />
                    </div>
                  ) : !sessionsDisponibles || sessionsDisponibles.length === 0 ? (
                    <div className="text-center py-6">
                      <CalendarDays className="w-8 h-8 mx-auto mb-2" style={{ color: "var(--muted-foreground)" }} />
                      <p className="text-sm text-muted-foreground">Aucune session disponible.<br />Ce stagiaire est déjà inscrit à toutes les sessions.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {sessionsDisponibles.map(session => (
                        <button
                          key={session.id}
                          onClick={() => inscrireMutation.mutate({ sessionId: session.id, stagiaireId: stagiaire.id })}
                          disabled={inscrireMutation.isPending}
                          className="w-full text-left p-3 rounded-xl border border-border hover:border-blue-300 hover:bg-blue-50 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold text-foreground">{session.titre}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(session.dateDebut).toLocaleDateString("fr-FR")} → {new Date(session.dateFin).toLocaleDateString("fr-FR")}
                                {session.lieu ? ` · ${session.lieu}` : ""}
                              </p>
                            </div>
                            <span
                              className="text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0"
                              style={{
                                backgroundColor: session.statut === "En cours" ? "oklch(0.96 0.04 145)" : "oklch(0.96 0.04 240)",
                                color: session.statut === "En cours" ? "oklch(0.40 0.15 145)" : "oklch(0.40 0.15 240)",
                              }}
                            >
                              {session.statut}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* ── RDV ── */}
        {activeTab === "rdv" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">Rendez-vous</h4>
              <button
                onClick={() => setShowAddRdv(!showAddRdv)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                <Plus className="w-3.5 h-3.5" /> Nouveau RDV
              </button>
            </div>

            {showAddRdv && (
              <div className="bg-muted/40 rounded-xl p-4 space-y-3 border" style={{ borderColor: "var(--border)" }}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Date</label>
                    <input type="date" value={rdvDate} onChange={e => setRdvDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Heure</label>
                    <input type="time" value={rdvHeure} onChange={e => setRdvHeure(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Type</label>
                  <select value={rdvType} onChange={e => setRdvType(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}>
                    <option value="telephone">Téléphone</option>
                    <option value="email">Email</option>
                    <option value="presentiel">Présentiel</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
                  <textarea value={rdvNotes} onChange={e => setRdvNotes(e.target.value)} rows={2}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none resize-none"
                    style={{ borderColor: "var(--border)" }} placeholder="Objet du RDV..." />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { if (!rdvDate || !stagiaire) return; addRdvMutation.mutate({ stagiaireId: stagiaire.id, date: rdvDate, heure: rdvHeure || undefined, type: rdvType, notes: rdvNotes || undefined }); }}
                    disabled={!rdvDate || addRdvMutation.isPending}
                    className="flex-1 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-50"
                    style={{ backgroundColor: "var(--brand-navy)" }}
                  >{addRdvMutation.isPending ? "Enregistrement..." : "Enregistrer"}</button>
                  <button onClick={() => setShowAddRdv(false)} className="px-4 py-2 rounded-lg text-xs font-semibold border" style={{ borderColor: "var(--border)" }}>Annuler</button>
                </div>
              </div>
            )}

            {!rdvList || rdvList.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">Aucun RDV planifié pour ce stagiaire.</p>
            ) : (
              <div className="space-y-2">
                {rdvList.map(rdv => (
                  <div key={rdv.id} className="flex items-start justify-between px-3 py-2.5 rounded-xl border" style={{ borderColor: "var(--border)" }}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-foreground">{rdv.date}{rdv.heure ? ` à ${rdv.heure}` : ""}</span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: rdv.statut === "effectue" ? "oklch(0.96 0.04 145)" : rdv.statut === "annule" ? "oklch(0.96 0.04 25)" : "oklch(0.96 0.04 240)", color: rdv.statut === "effectue" ? "oklch(0.40 0.15 145)" : rdv.statut === "annule" ? "oklch(0.45 0.20 25)" : "oklch(0.40 0.15 240)" }}>{rdv.statut === "effectue" ? "Effectué" : rdv.statut === "annule" ? "Annulé" : "Prévu"}</span>
                        <span className="text-xs text-muted-foreground capitalize">{rdv.type}</span>
                      </div>
                      {rdv.notes && <p className="text-xs text-muted-foreground mt-1 truncate">{rdv.notes}</p>}
                    </div>
                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                      {rdv.statut === "prevu" && stagiaire?.email && (
                        <button
                          onClick={() => sendRdvReminderMutation.mutate({ rdvId: rdv.id, stagiaireId: stagiaire.id })}
                          disabled={sendRdvReminderMutation.isPending}
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-blue-50 transition-colors disabled:opacity-50"
                          title="Envoyer un rappel par email"
                        >
                          <Mail className="w-3.5 h-3.5 text-blue-500" />
                        </button>
                      )}
                      {rdv.statut === "prevu" && (
                        <button onClick={() => updateRdvMutation.mutate({ id: rdv.id, data: { statut: "effectue" } })} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-green-50 transition-colors" title="Marquer effectué">
                          <Check className="w-3.5 h-3.5 text-green-500" />
                        </button>
                      )}
                      <button onClick={() => deleteRdvMutation.mutate({ id: rdv.id })} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors" title="Supprimer">
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── DOCUMENTS ── */}
        {activeTab === "documents" && (
          <DocumentsTab
            stagiaireId={stagiaire.id}
            sessions={sessionsDuStagiaire ?? []}
            selectedDocSession={selectedDocSession}
            setSelectedDocSession={setSelectedDocSession}
            generatingDocType={generatingDocType}
            setGeneratingDocType={setGeneratingDocType}
          />
        )}
      </div>

      {/* Modal Créer Facture pré-remplie */}
      {showFactureModal && (
        <FactureRapideModal
          stagiaire={stagiaire}
          onClose={() => setShowFactureModal(false)}
        />
      )}

      {/* ── Modal Modifier la fiche ── */}
      {showEditFiche && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh]" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
            {/* En-tête modal */}
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
                <span className="font-bold text-sm text-foreground">Modifier la fiche</span>
              </div>
              <button onClick={() => setShowEditFiche(false)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Contenu scrollable */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Identité */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Identité</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Prénom</label>
                    <input type="text" value={editPrenom} onChange={e => setEditPrenom(e.target.value)} placeholder="Jean" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Nom <span className="text-red-500">*</span></label>
                    <input type="text" value={editNom} onChange={e => setEditNom(e.target.value)} placeholder="DUPONT" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
              </div>

              {/* Coordonnées */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Coordonnées</h4>
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Téléphone</label>
                    <input type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="06 00 00 00 00" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Email</label>
                    <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="jean@exemple.fr" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Adresse</label>
                    <AddressAutocomplete
                      value={editAdresseF}
                      onChange={setEditAdresseF}
                      onSelect={({ adresse: a, codePostal: cp, ville: v }) => { setEditAdresseF(a); setEditCodePostalF(cp); setEditVilleF(v); }}
                      placeholder="Adresse..."
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Code postal</label>
                      <input type="text" value={editCodePostalF} onChange={e => setEditCodePostalF(e.target.value)} placeholder="75000" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Ville</label>
                      <input type="text" value={editVilleF} onChange={e => setEditVilleF(e.target.value)} placeholder="Paris" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Formation */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Formation</h4>
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Formation visée</label>
                    <select value={editFormation} onChange={e => setEditFormation(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                      <option value="">Non définie</option>
                      {FORMATIONS_ALL.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Formule</label>
                    <select value={editFormule} onChange={e => setEditFormule(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                      <option value="">Non définie</option>
                      {FORMULES_LIST.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  {/* Financement géré au niveau de l'inscription — non modifiable ici */}
                </div>
              </div>

              {/* FCO / Mobilité */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Informations FCO / Mobilité</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Date de naissance</label>
                    <input type="text" value={editDateNaissance} onChange={e => setEditDateNaissance(e.target.value)} placeholder="JJ/MM/AAAA" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Lieu de naissance</label>
                    <input type="text" value={editLieuNaissance} onChange={e => setEditLieuNaissance(e.target.value)} placeholder="Paris" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">N° carte professionnelle</label>
                    <input type="text" value={editNumCarteProf} onChange={e => setEditNumCarteProf(e.target.value)} placeholder="VTC-2024-XXXXX" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Préfecture de délivrance</label>
                    <input type="text" value={editPrefectureDelivrance} onChange={e => setEditPrefectureDelivrance(e.target.value)} placeholder="Paris" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Type formation FCO</label>
                    <select value={editTypeFormationFCO} onChange={e => setEditTypeFormationFCO(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                      <option value="">— Sélectionner —</option>
                      <optgroup label="FCO">
                        <option value="FCO Taxi">FCO Taxi</option>
                        <option value="FCO VTC">FCO VTC</option>
                      </optgroup>
                      <optgroup label="Mobilité">
                        <option value="Mobilité Taxi">Mobilité Taxi</option>
                        <option value="Mobilité VTC">Mobilité VTC</option>
                      </optgroup>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Date attestation FCO</label>
                    <input type="text" value={editDateAttestationFCO} onChange={e => setEditDateAttestationFCO(e.target.value)} placeholder="JJ/MM/AAAA" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
              </div>
              {/* Notes */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Notes</h4>
                <textarea value={editNotes} onChange={e => setEditNotes(e.target.value)} rows={3} placeholder="Notes..." className="w-full px-3 py-2 text-sm rounded-lg border bg-background resize-none focus:outline-none" style={{ borderColor: "var(--border)" }} />
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 border-t" style={{ borderColor: "var(--border)" }}>
              <button
                onClick={() => setShowEditFiche(false)}
                className="flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors hover:bg-muted"
                style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
              >
                Annuler
              </button>
              <button
                onClick={handleSaveFiche}
                disabled={updateFicheMutation.isPending}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                {updateFicheMutation.isPending ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Enregistrement...</span>
                ) : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Modal Facture Rapide ──────────────────────────────────────────────────────

function FactureRapideModal({ stagiaire, onClose }: { stagiaire: Stagiaire; onClose: () => void }) {
  const [type, setType] = useState<"facture" | "devis">("facture");
  const [dateEmission] = useState(new Date().toISOString().split("T")[0]);
  const [dateEcheance, setDateEcheance] = useState("");
  const [description, setDescription] = useState(`Formation ${stagiaire.financement !== "—" ? stagiaire.financement + " - " : ""}Taxi/VTC`);
  const [prixUnitaire, setPrixUnitaire] = useState(stagiaire.montantTotal || 1350);
  const [tva, setTva] = useState(0);
  const [notes, setNotes] = useState("");

  const totalHT = prixUnitaire;
  const totalTVA = prixUnitaire * (tva / 100);
  const totalTTC = totalHT + totalTVA;

  const createMutation = trpc.factures.create.useMutation({
    onSuccess: ({ numero }) => {
      toast.success(`${type === "facture" ? "Facture" : "Devis"} ${numero} créé(e) !`, {
        description: "Retrouvez-la dans la section Facturation",
        action: { label: "Voir", onClick: () => window.location.href = "/facturation" },
      });
      onClose();
    },
    onError: () => toast.error("Erreur lors de la création"),
  });

  const handleSubmit = () => {
    createMutation.mutate({
      type,
      stagiaireId: stagiaire.id,
      nomClient: stagiaire.name,
      emailClient: stagiaire.email || undefined,
      lignes: [{ description, quantite: 1, prixUnitaire, tva }],
      remise: 0,
      dateEmission,
      dateEcheance: dateEcheance || undefined,
      notes: notes || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md z-10">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-foreground">Créer un document</h3>
            <p className="text-xs text-muted-foreground">Pour {stagiaire.name}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Type */}
          <div className="grid grid-cols-2 gap-2">
            {(["facture", "devis"] as const).map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                className="py-2.5 rounded-xl border-2 text-sm font-semibold capitalize transition-all"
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

          {/* Client (pré-rempli) */}
          <div className="bg-muted/40 rounded-xl p-3 flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 145), oklch(0.45 0.15 145))" }}
            >
              {stagiaire.initials}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{stagiaire.name}</p>
              <p className="text-xs text-muted-foreground">{stagiaire.financement} · {stagiaire.email || "Pas d'email"}</p>
            </div>
          </div>

          {/* Prestation */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Description de la prestation</label>
            <input
              type="text" value={description} onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Montant HT (€)</label>
              <input
                type="number" min="0" step="0.01" value={prixUnitaire}
                onChange={e => setPrixUnitaire(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">TVA</label>
              <select
                value={tva} onChange={e => setTva(parseFloat(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              >
                {[0, 5.5, 10, 20].map(t => <option key={t} value={t}>{t}%</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Date d'échéance</label>
            <input
              type="date" value={dateEcheance} onChange={e => setDateEcheance(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          {/* Résumé */}
          <div className="bg-muted/40 rounded-xl p-3 space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Total HT</span><span className="font-semibold text-foreground">{totalHT.toFixed(2)} €</span>
            </div>
            {tva > 0 && (
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>TVA ({tva}%)</span><span className="font-semibold text-foreground">{totalTVA.toFixed(2)} €</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold border-t border-border pt-1.5" style={{ color: "var(--brand-navy)" }}>
              <span>Total TTC</span><span>{totalTTC.toFixed(2)} €</span>
            </div>
          </div>

          <textarea
            value={notes} onChange={e => setNotes(e.target.value)} rows={2}
            placeholder="Notes (optionnel)..."
            className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none resize-none"
            style={{ borderColor: "var(--border)" }}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold rounded-xl border hover:bg-muted transition-colors" style={{ borderColor: "var(--border)" }}>
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-colors"
            style={{ backgroundColor: "var(--brand-navy)" }}
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Receipt className="w-4 h-4" />}
            Créer {type === "facture" ? "la facture" : "le devis"}
          </button>
        </div>
      </div>
    </div>
  );
}


type SessionItem = { inscription: { id: number; sessionId: number; creneau?: string | null; categorie?: string | null; zone?: string | null; parcours?: string | null }; session: { id: number; titre: string; typeSession?: string | null } };

function DocumentsTab({
  stagiaireId,
  sessions,
  selectedDocSession,
  setSelectedDocSession,
  generatingDocType,
  setGeneratingDocType,
}: {
  stagiaireId: number;
  sessions: SessionItem[];
  selectedDocSession: number | null;
  setSelectedDocSession: (id: number | null) => void;
  generatingDocType: string | null;
  setGeneratingDocType: (t: string | null) => void;
}) {
  const utils = trpc.useUtils();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string>("");
  const [previewingDocType, setPreviewingDocType] = useState<string | null>(null);

  const { data: docs, isLoading: loadingDocs, refetch: refetchDocs } =
    trpc.qualiopiDocs.list.useQuery(
      { stagiaireId, sessionId: selectedDocSession ?? undefined },
      { enabled: true }
    );

  const generateMutation = trpc.qualiopiDocs.generate.useMutation({
    onSuccess: (data) => {
      toast.success(`Document généré : ${data.titre}`);
      setGeneratingDocType(null);
      refetchDocs();
    },
    onError: () => {
      toast.error("Erreur lors de la génération du document");
      setGeneratingDocType(null);
    },
  });

  const previewMutation = trpc.qualiopiDocs.preview.useMutation({
    onSuccess: (data) => {
      setPreviewUrl(data.url);
      setPreviewingDocType(null);
    },
    onError: () => {
      toast.error("Erreur lors de la prévisualisation");
      setPreviewingDocType(null);
    },
  });

  const deleteMutation = trpc.qualiopiDocs.delete.useMutation({
    onSuccess: () => {
      toast.success("Document supprimé");
      refetchDocs();
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  const handleGenerate = (docType: string) => {
    if (!selectedDocSession) {
      toast.error("Veuillez sélectionner une session");
      return;
    }
    setGeneratingDocType(docType);
    generateMutation.mutate({ type: docType, stagiaireId, sessionId: selectedDocSession });
  };

  const handlePreview = (docType: string, label: string) => {
    if (!selectedDocSession) {
      toast.error("Veuillez sélectionner une session");
      return;
    }
    setPreviewingDocType(docType);
    setPreviewTitle(label);
    previewMutation.mutate({ type: docType, stagiaireId, sessionId: selectedDocSession });
  };

  const [printingDocType, setPrintingDocType] = useState<string | null>(null);
  const [printingBloc, setPrintingBloc] = useState<string | null>(null);

  const handlePrint = async (docType: string) => {
    if (!selectedDocSession) { toast.error("Veuillez sélectionner une session"); return; }
    setPrintingDocType(docType);
    try {
      const data = await previewMutation.mutateAsync({ type: docType, stagiaireId, sessionId: selectedDocSession });
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      iframe.src = data.url;
      document.body.appendChild(iframe);
      iframe.onload = () => { iframe.contentWindow?.print(); setTimeout(() => document.body.removeChild(iframe), 3000); };
    } catch { toast.error("Erreur lors de l'impression"); }
    setPrintingDocType(null);
  };

  const handlePrintBloc = async (bloc: string) => {
    if (!selectedDocSession) { toast.error("Veuillez sélectionner une session"); return; }
    const typesBloc = ACTIVE_DOC_TYPES.filter(d => d.bloc === bloc);
    setPrintingBloc(bloc);
    const urls: string[] = [];
    for (const d of typesBloc) {
      try {
        const data = await previewMutation.mutateAsync({ type: d.type, stagiaireId, sessionId: selectedDocSession });
        urls.push(data.url);
      } catch { /* skip */ }
    }
    if (urls.length === 0) { toast.error("Aucun document à imprimer"); setPrintingBloc(null); return; }
    // Ouvrir chaque PDF dans une iframe d'impression
    for (const url of urls) {
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      iframe.src = url;
      document.body.appendChild(iframe);
      await new Promise<void>(resolve => {
        iframe.onload = () => { iframe.contentWindow?.print(); setTimeout(() => { document.body.removeChild(iframe); resolve(); }, 2000); };
      });
    }
    setPrintingBloc(null);
  };

   const blocs = ["inscription", "intermediaire", "final"] as const;
  const [generatingBloc, setGeneratingBloc] = useState<string | null>(null);
  const [generatingBlocProgress, setGeneratingBlocProgress] = useState<{ current: number; total: number } | null>(null);
  // Résoudre le typeSession et la catégorie de la session sélectionnée pour filtrer les documents
  const selectedSessionItem = selectedDocSession
    ? sessions.find(s => s.session.id === selectedDocSession)
    : null;
  const selectedSessionTypeSession = selectedSessionItem?.session.typeSession ?? null;
  const selectedSessionCategorie = selectedSessionItem?.inscription.categorie ?? null;
  const ACTIVE_DOC_TYPES = getDocTypesBySession(selectedSessionTypeSession, selectedSessionCategorie);
  const handleGenerateBloc = async (bloc: string) => {
    if (!selectedDocSession) {
      toast.error("Veuillez sélectionner une session");
      return;
    }
    const typesBloc = ACTIVE_DOC_TYPES.filter(d => d.bloc === bloc);
    setGeneratingBloc(bloc);
    setGeneratingBlocProgress({ current: 0, total: typesBloc.length });
    let generated = 0;
    let skipped = 0;
    for (let i = 0; i < typesBloc.length; i++) {
      const doc = typesBloc[i];
      // Vérifier si le document existe déjà
      const alreadyExists = docs?.some(
        d => d.type === doc.type && d.sessionId === selectedDocSession && d.stagiaireId === stagiaireId
      );
      if (alreadyExists) {
        skipped++;
        setGeneratingBlocProgress({ current: i + 1, total: typesBloc.length });
        continue;
      }
      try {
        await generateMutation.mutateAsync({ type: doc.type, stagiaireId, sessionId: selectedDocSession });
        generated++;
      } catch {
        // ignore individual errors, continue
      }
      setGeneratingBlocProgress({ current: i + 1, total: typesBloc.length });
    }
    setGeneratingBloc(null);
    setGeneratingBlocProgress(null);
    refetchDocs();
    if (skipped > 0 && generated === 0) {
      toast.info(`Tous les documents sont déjà générés (${skipped} ignorés)`);
    } else if (skipped > 0) {
      toast.success(`${generated} document(s) généré(s), ${skipped} déjà existant(s) ignoré(s)`);
    } else {
      toast.success(`${generated} document(s) généré(s) avec succès`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Modale de prévisualisation */}
      <PdfPreviewModal
        url={previewUrl}
        title={previewTitle}
        onClose={() => setPreviewUrl(null)}
      />

      {/* Sélecteur de session */}
      <div>
        <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Session concernée</label>
        <select
          value={selectedDocSession ?? ""}
          onChange={e => setSelectedDocSession(e.target.value ? Number(e.target.value) : null)}
          className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          <option value="">— Choisir une session —</option>
          {sessions.map(s => (
            <option key={s.session.id} value={s.session.id}>{s.session.titre}</option>
          ))}
        </select>
      </div>

      {/* Boutons de génération par bloc */}
      {blocs.map(bloc => {
        const typesBloc = ACTIVE_DOC_TYPES.filter(d => d.bloc === bloc);
        return (
          <div key={bloc}>
            <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{BLOC_LABELS[bloc]}</h5>
            <div className="space-y-1.5">
              {typesBloc.map(doc => {
                const alreadyExists = docs?.some(
                  d => d.type === doc.type && d.sessionId === selectedDocSession && d.stagiaireId === stagiaireId
                );
                return (
                  <div key={doc.type} className="flex items-center gap-1.5">
                    {/* Bouton prévisualiser */}
                    <button
                      onClick={() => handlePreview(doc.type, doc.label)}
                      disabled={!selectedDocSession || previewingDocType === doc.type || previewMutation.isPending}
                      className="flex-shrink-0 w-8 h-9 rounded-xl border flex items-center justify-center transition-all hover:border-violet-300 hover:bg-violet-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ borderColor: "var(--border)" }}
                      title="Prévisualiser"
                    >
                      {previewingDocType === doc.type ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-500" />
                      ) : (
                        <ScanEye className="w-3.5 h-3.5 text-violet-500" />
                      )}
                    </button>
                    {/* Bouton imprimer */}
                    <button
                      onClick={() => handlePrint(doc.type)}
                      disabled={!selectedDocSession || printingDocType === doc.type}
                      className="flex-shrink-0 w-8 h-9 rounded-xl border flex items-center justify-center transition-all hover:border-orange-300 hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ borderColor: "var(--border)" }}
                      title="Imprimer"
                    >
                      {printingDocType === doc.type ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
                      ) : (
                        <Printer className="w-3.5 h-3.5 text-orange-500" />
                      )}
                    </button>
                    {/* Bouton générer */}
                    <button
                      onClick={() => handleGenerate(doc.type)}
                      disabled={!selectedDocSession || generatingDocType === doc.type || generatingBloc === bloc}
                      className={`flex-1 flex items-center justify-between px-3 py-2 rounded-xl border text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        alreadyExists
                          ? "border-green-200 bg-green-50 hover:bg-green-100"
                          : "hover:border-blue-300 hover:bg-blue-50"
                      }`}
                      style={alreadyExists ? {} : { borderColor: "var(--border)" }}
                      title={alreadyExists ? "Document déjà généré — cliquer pour régénérer" : "Générer et sauvegarder"}
                    >
                      <div className="flex items-center gap-2">
                        <FileText className={`w-3.5 h-3.5 flex-shrink-0 ${alreadyExists ? "text-green-600" : "text-muted-foreground"}`} />
                        <span className={`font-medium ${alreadyExists ? "text-green-700" : "text-foreground"}`}>{doc.label}</span>
                        {alreadyExists && <span className="text-xs text-green-600 font-normal">(généré)</span>}
                      </div>
                      {generatingDocType === doc.type ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                      ) : (
                        <Download className={`w-3.5 h-3.5 ${alreadyExists ? "text-green-600" : "text-muted-foreground"}`} />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
            {/* Boutons Générer tous + Imprimer tous */}
            <div className="mt-2 flex gap-1.5">
              <button
                onClick={() => handleGenerateBloc(bloc)}
                disabled={!selectedDocSession || generatingBloc === bloc || !!generatingDocType}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all border-2 border-dashed hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ borderColor: generatingBloc === bloc ? "var(--brand-navy)" : "var(--border)" }}
              >
                {generatingBloc === bloc ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: "var(--brand-navy)" }} />
                    <span style={{ color: "var(--brand-navy)" }}>
                      {generatingBlocProgress ? `Génération ${generatingBlocProgress.current}/${generatingBlocProgress.total}...` : "Génération en cours..."}
                    </span>
                  </>
                ) : (
                  <>
                    <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Générer tous</span>
                  </>
                )}
              </button>
              <button
                onClick={() => handlePrintBloc(bloc)}
                disabled={!selectedDocSession || printingBloc === bloc}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all border-2 border-dashed hover:border-orange-400 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ borderColor: printingBloc === bloc ? "oklch(0.70 0.15 60)" : "var(--border)" }}
              >
                {printingBloc === bloc ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
                    <span className="text-orange-600">Impression en cours...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-3.5 h-3.5 text-orange-500" />
                    <span className="text-orange-600">Imprimer tous</span>
                  </>
                )}
              </button>
            </div>
          </div>
        );
      })}

      {/* Documents déjà générés */}
      {selectedDocSession && (
        <div>
          <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Documents générés</h5>
          {loadingDocs ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: "var(--brand-navy)" }} />
            </div>
          ) : !docs || docs.filter(d => d.sessionId === selectedDocSession && d.stagiaireId === stagiaireId).length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-3">Aucun document généré pour cette session.</p>
          ) : (
            <div className="space-y-1.5">
              {docs.filter(d => d.sessionId === selectedDocSession && d.stagiaireId === stagiaireId).map(doc => (
                <div key={doc.id} className="flex items-center justify-between px-3 py-2 rounded-xl border" style={{ borderColor: "var(--border)" }}>
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs font-medium text-foreground truncate">{doc.titre}</span>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                    {doc.pdfUrl && (
                      <>
                        <a
                          href={doc.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                          title="Visualiser"
                        >
                          <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                        </a>
                        <a
                          href={doc.pdfUrl}
                          download
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                          title="Télécharger"
                        >
                          <Download className="w-3.5 h-3.5 text-muted-foreground" />
                        </a>
                      </>
                    )}
                    <button
                      onClick={() => deleteMutation.mutate({ id: doc.id })}
                      disabled={deleteMutation.isPending}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


function DocumentsDossierSection({ stagiaireId, documentsDossier, onAfterMutation }: {
  stagiaireId: number;
  documentsDossier?: Record<string, boolean> | null;
  onAfterMutation?: () => void;
}) {
  const utils = trpc.useUtils();
  const [docs, setDocs] = useState<Record<string, boolean>>(documentsDossier ?? {});
  useEffect(() => {
    setDocs(documentsDossier ?? {});
  }, [stagiaireId]);
  const updateMutation = trpc.stagiaires.updateDocumentsDossier.useMutation({
    onSuccess: () => { utils.stagiaires.list.invalidate(); onAfterMutation?.(); },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const toggle = (key: string) => {
    const next = { ...docs, [key]: !docs[key] };
    setDocs(next);
    updateMutation.mutate({ id: stagiaireId, documentsDossier: next });
  };

  const nbRecu = DOCS_REQUIS.filter(d => docs[d.key]).length;
  const total = DOCS_REQUIS.length;

  return (
    <div className="bg-muted/40 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Documents du dossier</h4>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{
          backgroundColor: nbRecu === total ? "oklch(0.93 0.06 145)" : "oklch(0.93 0.06 70)",
          color: nbRecu === total ? "oklch(0.35 0.15 145)" : "oklch(0.45 0.18 70)",
        }}>
          {nbRecu}/{total}
        </span>
      </div>
      <div className="space-y-1.5">
        {DOCS_REQUIS.map(doc => (
          <button
            key={doc.key}
            onClick={() => toggle(doc.key)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl border transition-all text-left"
            style={{
              borderColor: docs[doc.key] ? "oklch(0.40 0.15 145)" : "var(--border)",
              backgroundColor: docs[doc.key] ? "oklch(0.96 0.04 145)" : "transparent",
            }}
          >
            <div
              className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-colors"
              style={{
                backgroundColor: docs[doc.key] ? "oklch(0.40 0.15 145)" : "transparent",
                border: docs[doc.key] ? "none" : "1.5px solid var(--border)",
              }}
            >
              {docs[doc.key] && <Check className="w-3 h-3 text-white" />}
            </div>
            <span className="text-sm font-medium" style={{ color: docs[doc.key] ? "oklch(0.35 0.15 145)" : "var(--foreground)" }}>
              {doc.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Composant d'édition inline adresse/CP/ville ────────────────────────────────
function StagiaireAdresseEdit({ stagiaire, onUpdated }: { stagiaire: Stagiaire; onUpdated: () => void }) {
  const [editMode, setEditMode] = useState(false);
  const [adresse, setAdresse] = useState(stagiaire.adresse ?? "");
  const [codePostal, setCodePostal] = useState(stagiaire.codePostal ?? "");
  const [ville, setVille] = useState(stagiaire.ville ?? "");
  const utils = trpc.useUtils();

  const updateMutation = trpc.stagiaires.update.useMutation({
    onSuccess: () => {
      toast.success("Adresse mise à jour");
      utils.stagiaires.getById.invalidate({ id: stagiaire.id });
      utils.stagiaires.list.invalidate();
      setEditMode(false);
      onUpdated();
    },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  // Sync si le stagiaire change (ex: navigation)
  useEffect(() => {
    setAdresse(stagiaire.adresse ?? "");
    setCodePostal(stagiaire.codePostal ?? "");
    setVille(stagiaire.ville ?? "");
  }, [stagiaire.id]);

  const handleSave = () => {
    updateMutation.mutate({ id: stagiaire.id, data: { adresse: adresse || undefined, codePostal: codePostal || undefined, ville: ville || undefined } });
  };

  return (
    <div className="bg-muted/40 rounded-xl p-4 space-y-2.5">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Coordonnées</h4>
        {!editMode ? (
          <button onClick={() => setEditMode(true)} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-navy)" }}>
            <Edit2 className="w-3 h-3" /> Modifier
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button onClick={handleSave} disabled={updateMutation.isPending} className="text-xs font-semibold flex items-center gap-1 px-2 py-1 rounded-lg" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
              {updateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Sauvegarder
            </button>
            <button onClick={() => { setEditMode(false); setAdresse(stagiaire.adresse ?? ""); setCodePostal(stagiaire.codePostal ?? ""); setVille(stagiaire.ville ?? ""); }} className="text-xs font-medium flex items-center gap-1 px-2 py-1 rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
              <X className="w-3 h-3" /> Annuler
            </button>
          </div>
        )}
      </div>

      {/* Téléphone & Email — toujours en lecture seule ici */}
      {[
        { icon: Phone, label: "Téléphone", value: stagiaire.phone },
        { icon: Mail, label: "Email", value: stagiaire.email },
      ].map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.04 145)" }}>
            <Icon className="w-3.5 h-3.5" style={{ color: "var(--color-success)" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-sm font-medium text-foreground truncate">{value || "—"}</div>
          </div>
        </div>
      ))}

      {/* Adresse — éditable */}
      {!editMode ? (
        <>
          {[
            { icon: MapPin, label: "Adresse", value: stagiaire.adresse || "—" },
            { icon: MapPin, label: "Code postal", value: stagiaire.codePostal || "—" },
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
        </>
      ) : (
        <div className="space-y-2 pt-1">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Adresse</label>
            <AddressAutocomplete
              value={adresse}
              onChange={setAdresse}
              onSelect={({ adresse: a, codePostal: cp, ville: v }) => {
                setAdresse(a);
                setCodePostal(cp);
                setVille(v);
              }}
              placeholder="Adresse..."
              className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
              style={{ borderColor: "var(--border)" }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Code postal</label>
              <input
                type="text"
                value={codePostal}
                onChange={e => setCodePostal(e.target.value)}
                placeholder="75000"
                className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Ville</label>
              <input
                type="text"
                value={ville}
                onChange={e => setVille(e.target.value)}
                placeholder="Paris"
                className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReglementInterieurSection({ stagiaireId, statut, onUpdated }: {
  stagiaireId: number;
  statut: StatutRI;
  onUpdated?: () => void;
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const updateMutation = trpc.stagiaires.updateReglementInterieur.useMutation({
    onSuccess: () => { toast.success("Statut règlement mis à jour"); onUpdated?.(); },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const cfg = riStatuts.find(s => s.value === statut) ?? riStatuts[0];

  return (
    <div className="bg-muted/40 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Règlement intérieur</h4>
        <a
          href={REGLEMENT_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          download="Reglement_Interieur_Institut_Taxi.pdf"
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
          style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
        >
          <Download className="w-3 h-3" />
          Télécharger
        </a>
      </div>

      <div className="space-y-2">
        <div className="text-xs text-muted-foreground mb-1">Statut de remise</div>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors"
          style={{ backgroundColor: cfg.bg, color: cfg.color }}
        >
          {cfg.label}
          <ChevronDown className="w-4 h-4" />
        </button>
        {showDropdown && (
          <div className="mt-1 space-y-1">
            {riStatuts.map(s => (
              <button
                key={s.value}
                onClick={() => {
                  updateMutation.mutate({ id: stagiaireId, statut: s.value });
                  setShowDropdown(false);
                }}
                disabled={updateMutation.isPending}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:opacity-80"
                style={{ backgroundColor: s.bg, color: s.color }}
              >
                {s.value === statut && <Check className="w-3.5 h-3.5" />}
                {s.label}
              </button>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          Conformité Qualiopi — traçabilité de la remise du règlement intérieur (art. L.6352-3 CT).
        </p>
      </div>
    </div>
  );
}

// ── Livret d'accueil ──────────────────────────────────────────────────────────
function LivretAccueilSection({ stagiaireId, signe, onUpdated }: {
  stagiaireId: number;
  signe: boolean;
  onUpdated?: () => void;
}) {
  const updateMutation = trpc.stagiaires.updateLivretAccueil.useMutation({
    onSuccess: () => { toast.success(signe ? "Livret d'accueil non signé" : "Livret d'accueil marqué signé"); onUpdated?.(); },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  return (
    <div className="bg-muted/40 rounded-xl p-4">
      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Livret d'accueil</h4>
      <button
        onClick={() => updateMutation.mutate({ id: stagiaireId, signe: !signe })}
        disabled={updateMutation.isPending}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-left"
        style={{
          borderColor: signe ? "oklch(0.40 0.15 145)" : "var(--border)",
          backgroundColor: signe ? "oklch(0.96 0.04 145)" : "transparent",
        }}
      >
        <div
          className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-colors"
          style={{
            backgroundColor: signe ? "oklch(0.40 0.15 145)" : "transparent",
            border: signe ? "none" : "1.5px solid var(--border)",
          }}
        >
          {signe && <Check className="w-3 h-3 text-white" />}
        </div>
        <span className="text-sm font-medium" style={{ color: signe ? "oklch(0.35 0.15 145)" : "var(--foreground)" }}>
          Livret d'accueil signé par le stagiaire
        </span>
      </button>
    </div>
  );
}
