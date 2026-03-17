import { useState, useRef, type ReactNode } from "react";
import FinancementPanel from "./FinancementPanel";
import CMAPanel from "./CMAPanel";
import EmargementPanel from "./EmargementPanel";
import DocumentsStagiairePanel from "./DocumentsStagiairePanel";
import {
  X, Calendar, MapPin, User, Users, Clock, CheckCircle2,
  XCircle, UserPlus, Trash2, Edit2, AlertCircle, Upload, FileImage, Trash, ExternalLink,
  FileText, Download, Eye, Loader2, ChevronDown, ChevronRight, ArrowUpDown, Search,
  AlertTriangle, CreditCard, FolderOpen, Send, ScanEye, BarChart2, Zap, Mail, Award,
} from "lucide-react";
import { FORMATIONS_ALL } from "@shared/formations";
import { getFinancementsByTypeSession } from "@/shared/financement";
import { SessionStats } from "./SessionStats";
import PdfPreviewModal from "./PdfPreviewModal";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import SessionFormModal from "./SessionFormModal";
import StagiaireSlideOver, { type Stagiaire as UIStagiaire } from "./StagiaireSlideOver";
import StagiaireFormModal from "./StagiaireFormModal";
import { calcStatutPaiement, STATUT_PAIEMENT_CFG } from "@/shared/financement";
import { NouvelleInscriptionSlideOver } from "@/components/NouvelleInscriptionSlideOver";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const DOCS_REQUIS_KEYS = ["permis_recto_verso", "piece_identite", "photo_identite", "justificatif_domicile", "signature"] as const;
const DOCS_REQUIS_LABELS: Record<string, string> = {
  permis_recto_verso: "Permis recto verso",
  piece_identite: "Pièce d'identité",
  photo_identite: "Photo d'identité",
  justificatif_domicile: "Justificatif domicile",
  signature: "Signature",
};

const STATUT_SESSION_COLORS: Record<string, { color: string; bg: string }> = {
  "Planifiée": { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "En cours": { color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
  "Terminée": { color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
  "Annulée": { color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.03 25)" },
  "Complète": { color: "oklch(0.40 0.12 270)", bg: "oklch(0.96 0.04 270)" },
};

const EXAMEN_CFG: Record<string, { label: string; color: string; bg: string }> = {
  en_attente: { label: "En attente", color: "oklch(0.45 0.12 70)", bg: "oklch(0.97 0.04 70)" },
  reussi: { label: "Réussi", color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
  echoue: { label: "Échoué", color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.03 25)" },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

function exportExcel(rows: any[], filename: string) {
  if (!rows.length) return;
  import("xlsx").then(XLSX => {
    const ws = XLSX.utils.json_to_sheet(rows);
    // Largeur des colonnes auto
    const colWidths = Object.keys(rows[0]).map(k => ({
      wch: Math.max(k.length, ...rows.map(r => String(r[k] ?? "").length)) + 2,
    }));
    ws["!cols"] = colWidths;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Candidats");
    XLSX.writeFile(wb, filename);
  });
}

function exportCSV(rows: any[], filename: string) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(";"),
    ...rows.map(r => headers.map(h => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(";")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface SessionSlideOverProps {
  sessionId: number | null;
  onClose: () => void;
  onDeleted: () => void;
  /** Mode plein écran inline : supprime le wrapper fixed et l'overlay */
  inline?: boolean;
}

export default function SessionSlideOver({ sessionId, onClose, onDeleted, inline }: SessionSlideOverProps) {
  const [showEdit, setShowEdit] = useState(false);
  const [showInscription, setShowInscription] = useState(false);
  const [searchStagiaire, setSearchStagiaire] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [creneauTouched, setCreneauTouched] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [selectedCreneau, setSelectedCreneau] = useState<string>("");
  const [selectedParcours, setSelectedParcours] = useState<"initiale" | "passerelle" | "repassage">("initiale");
  const [selectedCategorie, setSelectedCategorie] = useState<"taxi" | "vtc">("taxi");
  const [selectedZone, setSelectedZone] = useState<string>("");
  // Desktop table state
  const [tableSearch, setTableSearch] = useState("");
  const [filterFormation, setFilterFormation] = useState("Tous");
  const [filterFormule, setFilterFormule] = useState("Tous");
  const [filterCMA, setFilterCMA] = useState("Tous");
  const [filterPaiement, setFilterPaiement] = useState("Tous");
  const [filterTheorie, setFilterTheorie] = useState("Tous");
  const [filterCategorie, setFilterCategorie] = useState("Tous");
  const [sortCol, setSortCol] = useState<string>("nom");
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedStagiaire, setSelectedStagiaire] = useState<UIStagiaire | null>(null);
  const [showNewStagiaire, setShowNewStagiaire] = useState(false);
  const [showProspectInscription, setShowProspectInscription] = useState(false);
  const [showInscriptionRapide, setShowInscriptionRapide] = useState(false);
  const [searchProspect, setSearchProspect] = useState("");
  const [showDeleteSessionConfirm, setShowDeleteSessionConfirm] = useState(false);
  const [pendingDesinscrireId, setPendingDesinscrireId] = useState<number | null>(null);
  const [activeMainSection, setActiveMainSection] = useState<"inscrits" | "stats">("inscrits");
  // Panneaux Financement et CMA
  const [financementPanelInscription, setFinancementPanelInscription] = useState<{ inscriptionId: number; stagiaireNom: string; inscription: any } | null>(null);
  const [cmaPanelInscription, setCmaPanelInscription] = useState<{ inscriptionId: number; stagiaireNom: string; inscription: any } | null>(null);
  const [showEmargementPanel, setShowEmargementPanel] = useState(false);
  const [documentsStagiairePanel, setDocumentsStagiairePanel] = useState<{ stagiaireId: number; stagiaireNom: string; stagiairePrenom?: string | null } | null>(null);

  const utils = trpc.useUtils();

  const { data: session, isLoading } = trpc.sessions.getById.useQuery(
    { id: sessionId! },
    { enabled: !!sessionId }
  );

  const { data: allStagiaires, isLoading: loadingStagiaires } = trpc.stagiaires.list.useQuery(undefined, { enabled: showInscription, staleTime: 0 });
  const { data: allProspects = [] } = trpc.prospects.list.useQuery(undefined, { enabled: showProspectInscription, staleTime: 0 });
  const inscrireEnSessionMutation = trpc.prospects.inscrireEnSession.useMutation({
    onSuccess: () => {
      toast.success("Prospect converti et inscrit !");
      utils.sessions.getById.invalidate({ id: sessionId! });
      utils.sessions.list.invalidate();
      utils.prospects.list.invalidate();
      setShowProspectInscription(false);
      setSearchProspect("");
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const deleteMutation = trpc.sessions.delete.useMutation({
    onSuccess: () => {
      toast.success("Session supprimée");
      utils.sessions.list.invalidate();
      onDeleted();
      onClose();
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const inscrireMutation = trpc.sessions.inscrire.useMutation({
    onSuccess: () => {
      toast.success("Stagiaire inscrit !");
      utils.sessions.getById.invalidate({ id: sessionId! });
      utils.sessions.list.invalidate();
      setShowInscription(false);
      setSearchStagiaire("");
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const desinscrireMutation = trpc.sessions.desinscrire.useMutation({
    onSuccess: () => {
      toast.success("Stagiaire désinscrit");
      utils.sessions.getById.invalidate({ id: sessionId! });
      utils.sessions.list.invalidate();
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const annulerInscriptionMutation = trpc.sessions.annulerInscription.useMutation({
    onSuccess: () => {
      toast.success("Inscription annulée");
      utils.sessions.getById.invalidate({ id: sessionId! });
      utils.sessions.list.invalidate();
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const [pendingResultatId, setPendingResultatId] = useState<number | null>(null);
  const updateResultatMutation = trpc.sessions.updateResultatExamen.useMutation({
    onMutate: (vars) => { setPendingResultatId(vars.inscriptionId); },
    onSettled: () => { setPendingResultatId(null); },
    onSuccess: () => { utils.sessions.getById.invalidate({ id: sessionId! }); },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const presenceMutation = trpc.sessions.marquerPresence.useMutation({
    onMutate: async (vars) => {
      await utils.sessions.getById.cancel({ id: sessionId! });
      const prev = utils.sessions.getById.getData({ id: sessionId! });
      utils.sessions.getById.setData({ id: sessionId! }, (old) => {
        if (!old) return old;
        return {
          ...old,
          inscrits: old.inscrits.map((i: any) =>
            i.inscription.id === vars.inscriptionId
              ? { ...i, inscription: { ...i.inscription, present: vars.present, statutPresence: vars.statutPresence } }
              : i
          ),
        };
      });
      return { prev };
    },
    onError: (e, _vars, ctx) => {
      if (ctx?.prev) utils.sessions.getById.setData({ id: sessionId! }, ctx.prev);
      toast.error("Erreur : " + e.message);
    },
    onSettled: () => { utils.sessions.getById.invalidate({ id: sessionId! }); },
  });

  const [pendingExamenStagId, setPendingExamenStagId] = useState<number | null>(null);
  const updateExamenMutation = trpc.stagiaires.update.useMutation({
    onMutate: (vars) => { setPendingExamenStagId(vars.id); },
    onSettled: () => { setPendingExamenStagId(null); },
    onSuccess: () => { utils.sessions.getById.invalidate({ id: sessionId! }); },
  });

  const [pendingRowId, setPendingRowId] = useState<number | null>(null);
  const updateCreneauMutation = trpc.sessions.updateCreneau.useMutation({
    onMutate: async (vars) => {
      setPendingRowId(vars.inscriptionId);
      await utils.sessions.getById.cancel({ id: sessionId! });
      const prev = utils.sessions.getById.getData({ id: sessionId! });
      utils.sessions.getById.setData({ id: sessionId! }, (old) => {
        if (!old) return old;
        return {
          ...old,
          inscrits: old.inscrits.map((i: any) =>
            i.inscription.id === vars.inscriptionId
              ? { ...i, inscription: { ...i.inscription, creneau: vars.creneau } }
              : i
          ),
        };
      });
      return { prev };
    },
    onError: (_e, _vars, ctx) => {
      if (ctx?.prev) utils.sessions.getById.setData({ id: sessionId! }, ctx.prev);
    },
    onSettled: () => {
      setPendingRowId(null);
      utils.sessions.getById.invalidate({ id: sessionId! });
    },
  });

  const updateStatutMutation = trpc.sessions.update.useMutation({
    onSuccess: () => {
      utils.sessions.getById.invalidate({ id: sessionId! });
      utils.sessions.list.invalidate();
      toast.success("Statut mis à jour");
    },
  });

  if (!sessionId) return null;

  const statutStyle = session ? (STATUT_SESSION_COLORS[session.statut] ?? STATUT_SESSION_COLORS["Planifiée"]) : STATUT_SESSION_COLORS["Planifiée"];
  const nbInscrits = session?.inscrits?.filter((i: any) => i.inscription?.statut !== "annule").length ?? 0;
  const isFull = nbInscrits >= (session?.capaciteMax ?? 30);
  const tauxRemplissage = session ? Math.round((nbInscrits / (session.capaciteMax ?? 30)) * 100) : 0;

  const inscritIds = new Set(session?.inscrits?.map(i => i.stagiaire.id) ?? []);

  // Tous les stagiaires correspondant à la recherche (sans exclure les inscrits)
  const stagiairesDisponibles = (allStagiaires ?? []).filter(s => {
    if (!searchStagiaire.trim()) return !inscritIds.has(s.id); // sans recherche : exclure les inscrits
    const q = searchStagiaire.toLowerCase();
    return (
      `${s.prenom ?? ""} ${s.nom}`.toLowerCase().includes(q) ||
      (s.phone ?? "").includes(q) ||
      (s.email ?? "").toLowerCase().includes(q)
    );
  });

  // ─── KPI temps réel depuis le backend ─────────────────────────────────────
  const { data: kpiData } = trpc.sessions.kpi.useQuery(
    { sessionId: session?.id ?? 0 },
    { enabled: !!session?.id }
  );
  const kpiInscrits = session?.inscrits ?? [];
  const nbKpiInscrits = kpiData?.nbInscrits ?? kpiInscrits.length;
  const kpiFinancementsValides = kpiData?.financementsValides ?? 0;
  const kpiDossiersComplets = kpiData?.dossiersComplets ?? 0;
  const kpiPaiementsManquants = kpiData?.paiementsManquants ?? 0;
  const isSessionInitiale = session?.typeSession === "preparation";

  // ─── Desktop table helpers ───────────────────────────────────────────────────
  function getTabInscrits() {
    if (!session) return [];
    const all = session.inscrits ?? [];
    if (session.typeSession === "preparation") {
      if (activeTab === "all") return all;
      const tab = ["jour", "soir", "weekend", "repassage"].includes(activeTab) ? activeTab : "all";
      if (tab === "all") return all;
      return all.filter(i => i.inscription.creneau === tab);
    }
    if (session.typeSession === "fco") {
      const tab = ["taxi", "vtc"].includes(activeTab) ? activeTab : "taxi";
      return all.filter(i => (i.stagiaire.formation ?? "").toLowerCase().includes(tab));
    }
    return all;
  }

  function sortAndFilter(rows: typeof kpiInscrits) {
    const q = tableSearch.toLowerCase();
    let filtered = rows;
    if (q) {
      filtered = filtered.filter(({ stagiaire }) =>
        `${stagiaire.prenom ?? ""} ${stagiaire.nom}`.toLowerCase().includes(q) ||
        (stagiaire.formation ?? "").toLowerCase().includes(q)
      );
    }
    if (filterFormation !== "Tous") {
      filtered = filtered.filter(({ inscription, stagiaire }) =>
        ((inscription as any).formationSuivie ?? stagiaire.formation ?? "") === filterFormation
      );
    }
    if (filterFormule !== "Tous") {
      filtered = filtered.filter(({ inscription }) => (inscription.creneau ?? "jour") === filterFormule);
    }
    if (filterCMA !== "Tous") {
      filtered = filtered.filter(({ stagiaire }) => (stagiaire.statutCMA ?? "Non initié") === filterCMA);
    }
    if (filterPaiement !== "Tous") {
      filtered = filtered.filter(({ stagiaire }) => {
        const p = Number((stagiaire as any).montantPaye ?? 0);
        const t = Number(stagiaire.montantTotal ?? 0);
        if (filterPaiement === "Non payé") return p <= 0;
        if (filterPaiement === "En cours") return p > 0 && p < t;
        if (filterPaiement === "Payé") return p >= t;
        return true;
      });
    }
    if (filterTheorie !== "Tous") {
      filtered = filtered.filter(({ stagiaire }) => ((stagiaire as any).statutExamenTheorique ?? "en_attente") === filterTheorie);
    }
    if (filterCategorie !== "Tous") {
      filtered = filtered.filter(({ inscription }) => (inscription as any).categorie === filterCategorie);
    }
    return [...filtered].sort((a, b) => {
      let va = "";
      let vb = "";
      if (sortCol === "nom") { va = `${a.stagiaire.prenom ?? ""} ${a.stagiaire.nom}`; vb = `${b.stagiaire.prenom ?? ""} ${b.stagiaire.nom}`; }
      else if (sortCol === "formation") {
        const formOrder: Record<string, number> = {
          "Taxi 75": 0, "Taxi 93": 1, "VTC": 2,
          "Passerelle Taxi 75": 3, "Passerelle Taxi 93": 4, "Passerelle VTC": 5,
          "Continue Taxi": 6, "Continue VTC": 7,
        };
        const fo_a = formOrder[a.stagiaire.formation ?? ""] ?? 99;
        const fo_b = formOrder[b.stagiaire.formation ?? ""] ?? 99;
        return sortAsc ? fo_a - fo_b : fo_b - fo_a;
      }
      else if (sortCol === "cma") {
        const cmaOrder: Record<string, number> = { "Non initié": 0, "En cours": 1, "Validé CMA": 2, "Payé traitement": 3 };
        const cma_a = cmaOrder[a.stagiaire.statutCMA ?? "Non initié"] ?? 0;
        const cma_b = cmaOrder[b.stagiaire.statutCMA ?? "Non initié"] ?? 0;
        return sortAsc ? cma_a - cma_b : cma_b - cma_a;
      }
      else if (sortCol === "creneau") {
        const crOrder: Record<string, number> = { jour: 0, soir: 1, weekend: 2, repassage: 3 };
        const ca = crOrder[a.inscription.creneau ?? "jour"] ?? 0;
        const cb = crOrder[b.inscription.creneau ?? "jour"] ?? 0;
        return sortAsc ? ca - cb : cb - ca;
      }
      else if (sortCol === "theorique") {
        const exOrder: Record<string, number> = { en_attente: 0, reussi: 1, echoue: 2 };
        const ea = exOrder[(a.stagiaire as any).statutExamenTheorique ?? "en_attente"] ?? 0;
        const eb = exOrder[(b.stagiaire as any).statutExamenTheorique ?? "en_attente"] ?? 0;
        return sortAsc ? ea - eb : eb - ea;
      }
      else if (sortCol === "paye") { return sortAsc ? Number((a.stagiaire as any).montantPaye ?? 0) - Number((b.stagiaire as any).montantPaye ?? 0) : Number((b.stagiaire as any).montantPaye ?? 0) - Number((a.stagiaire as any).montantPaye ?? 0); }
      else if (sortCol === "reste") {
        const ra = Math.max(0, Number(a.stagiaire.montantTotal ?? 0) - Number((a.stagiaire as any).montantPaye ?? 0));
        const rb = Math.max(0, Number(b.stagiaire.montantTotal ?? 0) - Number((b.stagiaire as any).montantPaye ?? 0));
        return sortAsc ? ra - rb : rb - ra;
      }
      return sortAsc ? va.localeCompare(vb, "fr") : vb.localeCompare(va, "fr");
    });
  }

  function toggleSort(col: string) {
    if (sortCol === col) setSortAsc(v => !v);
    else { setSortCol(col); setSortAsc(true); }
  }

  function handleExportCSV() {
    if (!session) return;
    const rows = sortAndFilter(getTabInscrits()).map(({ inscription, stagiaire }) => {
      const montantPaye = Number((stagiaire as any).montantPaye ?? 0);
      const reste = Math.max(0, Number(stagiaire.montantTotal ?? 0) - montantPaye);
      const presence = inscription.statutPresence === "Présent" ? "Présent" : inscription.statutPresence === "Absent" ? "Absent" : "Inscrit";
      const base: Record<string, string | number> = {
        "Nom": `${stagiaire.prenom ?? ""} ${stagiaire.nom}`,
        "Présence": presence,
        "Payé (€)": montantPaye,
        "Numéro carte pro": stagiaire.numeroCMA ?? "",
      };
      if (session.typeSession === "preparation") {
        base["Formation"] = stagiaire.formation ?? "";
        base["Statut CMA"] = stagiaire.statutCMA ?? "";
        base["Reste (€)"] = reste;
        base["Examen théorique"] = EXAMEN_CFG[(stagiaire as any).statutExamenTheorique ?? "en_attente"]?.label ?? "";
        base["Formule"] = inscription.creneau ?? "";
      }
      if (session.typeSession === "fco" || session.typeSession === "mobilite") {
        base["Parcours"] = (inscription as any).parcours ?? "";
        base["Catégorie"] = (inscription as any).categorie ?? "";
        base["Zone / Département"] = (inscription as any).zone ?? "";
        base["Type FCO"] = (stagiaire as any).typeFormationFCO ?? "";
        base["Date attestation FCO"] = (stagiaire as any).dateAttestationFCO ?? "";
      }
      return base;
    });
    exportCSV(rows, `session-${session.id}-${session.typeSession ?? "export"}.csv`);
  }

  function handleExportExcel() {
    if (!session) return;
    const rows = sortAndFilter(getTabInscrits()).map(({ inscription, stagiaire }) => {
      const montantPaye = Number((stagiaire as any).montantPaye ?? 0);
      const montantTotal = Number(stagiaire.montantTotal ?? 0);
      const reste = Math.max(0, montantTotal - montantPaye);
      const base: Record<string, string | number> = {
        "Nom": `${stagiaire.prenom ?? ""} ${stagiaire.nom}`.trim(),
        "Téléphone": stagiaire.phone ?? "",
        "Email": stagiaire.email ?? "",
        "Présence": inscription.statutPresence ?? "Inscrit",
        "Financement": (inscription as any).financement ?? "",
        "Total (€)": montantTotal,
        "Payé (€)": montantPaye,
        "Reste (€)": reste,
        "Résultat": EXAMEN_CFG[(inscription as any).resultatExamen ?? "en_attente"]?.label ?? "",
      };
      if (session.typeSession === "preparation") {
        base["Formation"] = stagiaire.formation ?? "";
        base["Formule"] = (inscription as any).creneau ?? "";
        base["Statut CMA"] = (inscription as any).statutCMA ?? "";
        base["N° CMA"] = (inscription as any).numeroCMA ?? "";
      }
      if (session.typeSession === "fco" || session.typeSession === "mobilite") {
        base["Catégorie"] = (inscription as any).categorie ?? "";
        base["Zone"] = (inscription as any).zone ?? "";
        base["Type FCO"] = (stagiaire as any).typeFormationFCO ?? "";
        base["Date attestation FCO"] = (stagiaire as any).dateAttestationFCO ?? "";
      }
      return base;
    });
    if (!rows.length) { toast.error("Aucun candidat à exporter"); return; }
    const sessionNom = (session.titre ?? `session-${session.id}`).replace(/\s+/g, "_").toLowerCase();
    exportExcel(rows, `session_${sessionNom}_${new Date().toISOString().split("T")[0]}.xlsx`);
    toast.success(`${rows.length} candidat(s) exporté(s) en Excel`);
  }

  function handleExportCMA() {
    if (!session) return;
    const sessionNom = (session.titre ?? `session-${session.id}`).replace(/\s+/g, "_").toLowerCase();
    const rows = (session.inscrits ?? []).filter(({ stagiaire }) => {
      const examen = (stagiaire as any).statutExamenTheorique ?? "en_attente";
      return examen === "reussi";
    }).map(({ stagiaire }) => ({
      "Nom": stagiaire.nom,
      "Prénom": stagiaire.prenom ?? "",
      "Téléphone": stagiaire.phone ?? "",
      "Email": stagiaire.email ?? "",
      "Formation": stagiaire.formation ?? "",
    }));
    if (!rows.length) { toast.error("Aucun candidat avec théorie validée"); return; }
    exportCSV(rows, `export_cma_${sessionNom}.csv`);
    toast.success(`${rows.length} candidat(s) exporté(s)`);
  }

  return (
    <>
      {/* Overlay — caché en mode inline (page plein écran) */}
      {!inline && <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />}
      {/* Panel — fixed en mode slideover, relatif en mode inline */}
      <div
        className={inline
          ? "flex flex-col min-h-full bg-background w-full"
          : "fixed right-0 top-0 bottom-0 z-50 bg-background shadow-2xl flex flex-col w-full lg:w-[900px] xl:w-[1060px]"
        }
        style={inline ? {} : { borderLeft: "1px solid var(--border)" }}
      >
        {/* ─── HEADER DESKTOP ──────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
              <Calendar className="w-4.5 h-4.5" style={{ color: "oklch(0.40 0.15 240)" }} />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-sm text-foreground line-clamp-1">
                {isLoading ? "Chargement..." : session?.titre ?? "Session"}
              </h2>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                {session?.typeSession && (
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold"
                    style={{
                      backgroundColor: session.typeSession === "preparation" ? "oklch(0.93 0.06 240)" : session.typeSession === "fco" ? "oklch(0.93 0.06 145)" : "oklch(0.93 0.06 290)",
                      color: session.typeSession === "preparation" ? "oklch(0.35 0.15 240)" : session.typeSession === "fco" ? "oklch(0.35 0.15 145)" : "oklch(0.35 0.15 290)",
                    }}
                  >
                    {session.typeSession === "preparation" ? "Préparation" : session.typeSession === "fco" ? "FCO" : "Mobilité"}
                  </span>
                )}
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  10 rue de la Sablière 92230 Gennevilliers
                </span>
              </div>
            </div>
          </div>

          {/* Right actions — always visible */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setShowInscriptionRapide(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "oklch(0.45 0.18 145)" }}>
              <UserPlus className="w-3.5 h-3.5" /> Nouvelle inscription
            </button>
            <button
              onClick={() => setShowEmargementPanel(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-muted"
              style={{ borderColor: "oklch(0.45 0.18 85)", color: "oklch(0.45 0.18 85)" }}
              title="Générer les feuilles d'émargement">
              <FileText className="w-3.5 h-3.5" /> Émargement
            </button>
            <button
              onClick={handleExportExcel}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-muted"
              style={{ borderColor: "oklch(0.40 0.15 145)", color: "oklch(0.35 0.15 145)" }}
              title="Exporter le tableau en Excel (.xlsx)">
              <Download className="w-3.5 h-3.5" /> Excel
            </button>
            <button
              onClick={handleExportCSV}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-muted"
              style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
{session?.typeSession === "preparation" && (
            <button
              onClick={handleExportCMA}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-muted"
              style={{ borderColor: "oklch(0.40 0.15 145)", color: "oklch(0.35 0.15 145)" }}
              title="Exporter les candidats avec théorie validée">
              <Download className="w-3.5 h-3.5" /> Export CMA
            </button>
            )}
            <button onClick={() => setShowEdit(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-muted"
              style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
              <Edit2 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Modifier</span>
            </button>
            <button
              onClick={() => setShowDeleteSessionConfirm(true)}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
              <Trash2 className="w-3.5 h-3.5" style={{ color: "var(--color-danger)" }} />
            </button>
            <button onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
              ))}
            </div>
          ) : session ? (
            <>
              {/* ─── KPI BAR (temps réel) ───────────────────────────────────────────── */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: "Inscrits", value: String(nbKpiInscrits) },
                  { label: "Financements validés", value: String(kpiFinancementsValides) },
                  { label: "Dossiers complets", value: String(kpiDossiersComplets) },
                  { label: "Paiements manquants", value: String(kpiPaiementsManquants), danger: kpiPaiementsManquants > 0 },
                ].map(kpi => (
                  <div key={kpi.label} className="rounded-xl p-3 border" style={{ borderColor: "var(--border)", backgroundColor: "var(--card)" }}>
                    <div className="text-[10px] text-muted-foreground mb-1">{kpi.label}</div>
                    <div className="text-lg font-bold" style={{ color: (kpi as any).danger ? "oklch(0.55 0.18 30)" : "var(--foreground)" }}>
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Statut + Remplissage */}
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: statutStyle.bg, color: statutStyle.color }}>
                  {session.statut}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Remplissage</span>
                    <span className="font-semibold text-foreground">{nbInscrits} inscrits</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--muted)" }}>
                    <div className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(tauxRemplissage, 100)}%`,
                        backgroundColor: tauxRemplissage >= 100 ? "var(--color-danger)" :
                          tauxRemplissage >= 80 ? "var(--color-warning)" : "oklch(0.40 0.15 145)",
                      }} />
                  </div>
                </div>
              </div>

              {/* Infos */}
              <div className="rounded-xl p-4 space-y-3" style={{ backgroundColor: "var(--muted)" }}>
                <InfoRow icon={Calendar} label="Période">
                  {formatDate(session.dateDebut)} → {formatDate(session.dateFin)}
                </InfoRow>
                {(session.heureDebut || session.heureFin) && (
                  <InfoRow icon={Clock} label="Horaires">
                    {session.heureDebut} — {session.heureFin}
                  </InfoRow>
                )}
                {session.lieu && <InfoRow icon={MapPin} label="Lieu">{session.lieu}</InfoRow>}
                {session.formateur && <InfoRow icon={User} label="Formateur">{session.formateur}</InfoRow>}

              </div>

              {/* Changer statut */}
              <div>
                <label className="text-xs font-semibold text-foreground mb-2 block">Changer le statut</label>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(STATUT_SESSION_COLORS).map(s => {
                    const style = STATUT_SESSION_COLORS[s];
                    const isActive = session.statut === s;
                    return (
                      <button key={s}
                        onClick={() => updateStatutMutation.mutate({ id: session.id, data: { statut: s } })}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border"
                        style={{
                          backgroundColor: isActive ? style.bg : "transparent",
                          color: isActive ? style.color : "var(--muted-foreground)",
                          borderColor: isActive ? style.color : "var(--border)",
                        }}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              {session.notes && (
                <div className="rounded-xl p-4" style={{ backgroundColor: "var(--muted)" }}>
                  <p className="text-xs font-semibold text-foreground mb-1">Notes</p>
                  <p className="text-sm text-muted-foreground">{session.notes}</p>
                </div>
              )}



              {/* ─── INSCRITS ──────────────────────────────────────────────── */}
              <div>
                {/* Header mobile : titre + bouton inscrire */}
                <div className="flex items-center justify-between mb-3 lg:hidden">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">Inscriptions</h3>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                      {nbInscrits}
                    </span>
                  </div>
                  {!isFull ? (
                    <div className="flex gap-1">
                      <button onClick={() => setShowInscriptionRapide(true)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90"
                        style={{ backgroundColor: "oklch(0.45 0.18 145)" }}>
                        <UserPlus className="w-3.5 h-3.5" /> Inscrire
                      </button>
                    </div>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg"
                      style={{ backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)" }}>
                      <AlertCircle className="w-3 h-3" /> Session complète
                    </span>
                  )}
                </div>

                {/* Recherche + sélection stagiaire */}
                {showInscription && (
                  <div className="mb-3 rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                    <div className="p-3 border-b space-y-2" style={{ borderColor: "var(--border)" }}>
                      <input
                        value={searchStagiaire}
                        onChange={e => { setSearchStagiaire(e.target.value); setDropdownOpen(true); }}
                        onFocus={() => setDropdownOpen(true)}
                        onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
                        placeholder="Rechercher un stagiaire..."
                        className="w-full px-3 py-2 rounded-lg text-sm border outline-none bg-background text-foreground"
                        style={{ borderColor: "var(--border)" }} autoFocus />
                      {session.typeSession === "preparation" && (
                        <select
                          value={selectedCreneau}
                          onChange={e => { setSelectedCreneau(e.target.value); setCreneauTouched(true); }}
                          className="w-full px-3 py-2 rounded-lg text-sm border outline-none bg-background text-foreground"
                          style={{ borderColor: (creneauTouched && selectedCreneau === "") ? "var(--color-danger)" : "var(--border)" }}>
                          <option value="">Sélectionner un créneau</option>
                          <option value="jour">Jour</option>
                          <option value="soir">Soir</option>
                          <option value="weekend">Week-end</option>
                          <option value="repassage">Repassage</option>
                        </select>
                      )}
                      {/* Parcours (initiale / passerelle / repassage) */}
                      <select
                        value={selectedParcours}
                        onChange={e => setSelectedParcours(e.target.value as "initiale" | "passerelle" | "repassage")}
                        className="w-full px-3 py-2 rounded-lg text-sm border outline-none bg-background text-foreground"
                        style={{ borderColor: "var(--border)" }}>
                        <option value="initiale">Initiale</option>
                        <option value="passerelle">Passerelle</option>
                        <option value="repassage">Repassage</option>
                      </select>
                      {/* Catégorie taxi / VTC */}
                      <select
                        value={selectedCategorie}
                        onChange={e => { setSelectedCategorie(e.target.value as "taxi" | "vtc"); if (e.target.value === "vtc") setSelectedZone(""); }}
                        className="w-full px-3 py-2 rounded-lg text-sm border outline-none bg-background text-foreground"
                        style={{ borderColor: "var(--border)" }}>
                        <option value="taxi">Taxi</option>
                        <option value="vtc">VTC</option>
                      </select>
                      {/* Zone / département (taxi uniquement) */}
                      {selectedCategorie === "taxi" && (
                        <input
                          type="text"
                          value={selectedZone}
                          onChange={e => setSelectedZone(e.target.value)}
                          placeholder="Zone / Département (ex: 75, 93)"
                          maxLength={8}
                          className="w-full px-3 py-2 rounded-lg text-sm border outline-none bg-background text-foreground"
                          style={{ borderColor: "var(--border)" }} />
                      )}
                    </div>
                    {dropdownOpen && (
                    <div className="max-h-60 overflow-y-auto z-10 rounded-md shadow-md">
                      {loadingStagiaires ? (
                        <p className="text-xs text-muted-foreground text-center py-4">Chargement...</p>
                      ) : stagiairesDisponibles.length === 0 ? (
                        <p className="text-xs text-muted-foreground text-center py-4">
                          {searchStagiaire ? "Aucun résultat" : "Tous les stagiaires sont déjà inscrits"}
                        </p>
                      ) : stagiairesDisponibles.map(s => {
                        const dejaInscrit = inscritIds.has(s.id);
                        return (
                        <button key={s.id}
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => {
                            if (dejaInscrit) return;
                            if (session.typeSession === "preparation" && !selectedCreneau) {
                              setCreneauTouched(true);
                              toast.error("Veuillez sélectionner un créneau avant d'inscrire");
                              return;
                            }
                            // Fermer le dropdown et le panneau
                            setDropdownOpen(false);
                            setSearchStagiaire("");
                            setShowInscription(false);
                            inscrireMutation.mutate({
                              sessionId: session.id,
                              stagiaireId: s.id,
                              ...(session.typeSession === "preparation" && selectedCreneau
                                ? { creneau: selectedCreneau as "jour" | "soir" | "weekend" | "repassage" }
                                : {}),
                              parcours: selectedParcours,
                              categorie: selectedCategorie,
                              ...(selectedCategorie === "taxi" && selectedZone ? { zone: selectedZone } : {}),
                            });
                          }}
                          disabled={inscrireMutation.isPending || dejaInscrit}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                          style={{ opacity: dejaInscrit ? 0.5 : 1, cursor: dejaInscrit ? "default" : "pointer" }}
                          onMouseEnter={e => { if (!dejaInscrit) e.currentTarget.style.backgroundColor = "var(--muted)"; }}
                          onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}>
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ backgroundColor: dejaInscrit ? "var(--muted-foreground)" : "var(--brand-navy)" }}>
                            {(s.prenom?.[0] ?? s.nom[0]).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-foreground truncate">{s.prenom} {s.nom}</div>
                            <div className="text-xs text-muted-foreground">{dejaInscrit ? "✓ Déjà inscrit" : (s.formation ?? "—")}</div>
                          </div>
                          {!dejaInscrit && <UserPlus className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />}
                        </button>
                        );
                      })}
                    </div>
                    )}
                  </div>
                )}
                {/* ─── ONGLETS ──────────────────────────────────────────────────────── */}
                {session.typeSession === "preparation" && (() => {
                  const TABS = [
                    { key: "all", label: "Tous" },
                    { key: "jour", label: "Jour" },
                    { key: "soir", label: "Soir" },
                    { key: "weekend", label: "Week-end" },
                    { key: "repassage", label: "Repassage" },
                  ] as const;
                  const allInscrits = session.inscrits ?? [];
                  const counts: Record<string, number> = {
                    all: allInscrits.length,
                    jour: allInscrits.filter(i => i.inscription.creneau === "jour").length,
                    soir: allInscrits.filter(i => i.inscription.creneau === "soir").length,
                    weekend: allInscrits.filter(i => i.inscription.creneau === "weekend").length,
                    repassage: allInscrits.filter(i => i.inscription.creneau === "repassage").length,
                  };
                  const tab = TABS.some(t => t.key === activeTab) ? activeTab : "all";
                  return (
                    <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
                      {TABS.map(t => (
                        <button key={t.key} onClick={() => setActiveTab(t.key)}
                          className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border"
                          style={{
                            backgroundColor: tab === t.key ? "var(--brand-navy)" : "transparent",
                            color: tab === t.key ? "#fff" : "var(--muted-foreground)",
                            borderColor: tab === t.key ? "var(--brand-navy)" : "var(--border)",
                          }}>
                          {t.label}
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                            style={{ backgroundColor: tab === t.key ? "rgba(255,255,255,0.25)" : "var(--muted)", color: tab === t.key ? "#fff" : "var(--foreground)" }}>
                            {counts[t.key]}
                          </span>
                        </button>
                      ))}
                    </div>
                  );
                })()}

                {session.typeSession === "fco" && (() => {
                  const TABS = [{ key: "taxi", label: "Taxi" }, { key: "vtc", label: "VTC" }] as const;
                  const counts = TABS.reduce((acc, t) => {
                    acc[t.key] = (session.inscrits ?? []).filter(i => (i.stagiaire.formation ?? "").toLowerCase().includes(t.key)).length;
                    return acc;
                  }, {} as Record<string, number>);
                  const tab = TABS.some(t => t.key === activeTab) ? activeTab : "taxi";
                  return (
                    <div className="flex gap-1 mb-3">
                      {TABS.map(t => (
                        <button key={t.key} onClick={() => setActiveTab(t.key)}
                          className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border"
                          style={{
                            backgroundColor: tab === t.key ? "var(--brand-navy)" : "transparent",
                            color: tab === t.key ? "#fff" : "var(--muted-foreground)",
                            borderColor: tab === t.key ? "var(--brand-navy)" : "var(--border)",
                          }}>
                          {t.label}
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                            style={{ backgroundColor: tab === t.key ? "rgba(255,255,255,0.25)" : "var(--muted)", color: tab === t.key ? "#fff" : "var(--foreground)" }}>
                            {counts[t.key]}
                          </span>
                        </button>
                      ))}
                    </div>
                  );
                })()}

                {session.typeSession === "mobilite" && (
                  <div className="flex gap-1 mb-3">
                    <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                      style={{ backgroundColor: "var(--brand-navy)" }}>
                      Taxi
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-white/25">{(session.inscrits ?? []).length}</span>
                    </span>
                  </div>
                )}

                {/* DESKTOP TABLE */}
                <div className="hidden lg:block">
                  {/* Search + filter bar */}
                  {(() => {
                    const isInit = session.typeSession === "preparation";
                    const formations = ["Tous", ...FORMATIONS_ALL];
                    const formules = [{ v: "Tous", l: "Tous" }, { v: "jour", l: "Jour" }, { v: "soir", l: "Soir" }, { v: "weekend", l: "Week-end" }, { v: "repassage", l: "Repassage" }];
                    const cmaOpts = ["Tous", "Non initié", "En attente", "En cours", "Validé CMA", "Payé traitement", "Dossier complexe"];
                    const paiOpts = ["Tous", "Non payé", "En cours", "Payé"];
                    const theorieOpts = [{ v: "Tous", l: "Tous" }, { v: "en_attente", l: "En attente" }, { v: "reussi", l: "Réussi" }, { v: "echoue", l: "Échoué" }];
                    const selCls = "px-2.5 py-1.5 rounded-lg text-xs border outline-none bg-background text-foreground cursor-pointer";
                    const hasActiveFilters = filterFormation !== "Tous" || filterFormule !== "Tous" || filterCMA !== "Tous" || filterPaiement !== "Tous" || filterTheorie !== "Tous" || filterCategorie !== "Tous";
                    return (
                      <div className="space-y-2 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                            <input
                              value={tableSearch}
                              onChange={e => setTableSearch(e.target.value)}
                              placeholder="Rechercher un stagiaire…"
                              className="w-full pl-9 pr-3 py-1.5 rounded-lg text-sm border outline-none bg-background text-foreground"
                              style={{ borderColor: "var(--border)" }}
                            />
                          </div>
                          {hasActiveFilters && (
                            <button
                              onClick={() => { setFilterFormation("Tous"); setFilterFormule("Tous"); setFilterCMA("Tous"); setFilterPaiement("Tous"); setFilterTheorie("Tous"); setFilterCategorie("Tous"); }}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
                              style={{ borderColor: "var(--color-danger)", color: "var(--color-danger)", backgroundColor: "oklch(0.97 0.03 25)" }}
                            >
                              Réinit.
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {isInit && (
                            <select value={filterFormation} onChange={e => setFilterFormation(e.target.value)} className={selCls} style={{ borderColor: filterFormation !== "Tous" ? "var(--brand-navy)" : "var(--border)", fontWeight: filterFormation !== "Tous" ? 600 : 400 }}>
                              {formations.map(f => <option key={f} value={f}>{f === "Tous" ? "Formation" : f}</option>)}
                            </select>
                          )}
                          {!isInit && (
                            <select value={filterCategorie} onChange={e => setFilterCategorie(e.target.value)} className={selCls} style={{ borderColor: filterCategorie !== "Tous" ? "var(--brand-navy)" : "var(--border)", fontWeight: filterCategorie !== "Tous" ? 600 : 400 }}>
                              <option value="Tous">Catégorie</option>
                              <option value="taxi">Taxi</option>
                              <option value="vtc">VTC</option>
                            </select>
                          )}
                          {isInit && (
                            <select value={filterFormule} onChange={e => setFilterFormule(e.target.value)} className={selCls} style={{ borderColor: filterFormule !== "Tous" ? "var(--brand-navy)" : "var(--border)", fontWeight: filterFormule !== "Tous" ? 600 : 400 }}>
                              {formules.map(f => <option key={f.v} value={f.v}>{f.v === "Tous" ? "Formule" : f.l}</option>)}
                            </select>
                          )}
                          {isInit && (
                            <select value={filterCMA} onChange={e => setFilterCMA(e.target.value)} className={selCls} style={{ borderColor: filterCMA !== "Tous" ? "var(--brand-navy)" : "var(--border)", fontWeight: filterCMA !== "Tous" ? 600 : 400 }}>
                              {cmaOpts.map(c => <option key={c} value={c}>{c === "Tous" ? "CMA" : c}</option>)}
                            </select>
                          )}
                          <select value={filterPaiement} onChange={e => setFilterPaiement(e.target.value)} className={selCls} style={{ borderColor: filterPaiement !== "Tous" ? "var(--brand-navy)" : "var(--border)", fontWeight: filterPaiement !== "Tous" ? 600 : 400 }}>
                            {paiOpts.map(p => <option key={p} value={p}>{p === "Tous" ? "Paiement" : p}</option>)}
                          </select>
                          {isInit && (
                            <select value={filterTheorie} onChange={e => setFilterTheorie(e.target.value)} className={selCls} style={{ borderColor: filterTheorie !== "Tous" ? "var(--brand-navy)" : "var(--border)", fontWeight: filterTheorie !== "Tous" ? 600 : 400 }}>
                              {theorieOpts.map(t => <option key={t.v} value={t.v}>{t.v === "Tous" ? "Théorie" : t.l}</option>)}
                            </select>
                          )}
                        </div>
                      </div>
                    );
                  })()}                 {/* Table */}
                  {(() => {
                    const rows = sortAndFilter(getTabInscrits());
                    if (rows.length === 0) {
                      return (
                        <div className="py-8 text-center rounded-xl" style={{ backgroundColor: "var(--muted)" }}>
                          <Users className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-40" />
                          <p className="text-sm text-muted-foreground">Aucun stagiaire</p>
                        </div>
                      );
                    }

                    const isInitiale = session.typeSession === "preparation";

                    function Th({ col, label }: { col: string; label: string }) {
                      return (
                        <th
                          onClick={() => toggleSort(col)}
                          className="px-3 py-2 text-left text-[10px] font-bold uppercase tracking-wider cursor-pointer select-none whitespace-nowrap"
                          style={{ color: "var(--muted-foreground)" }}>
                          <span className="flex items-center gap-1">
                            {label}
                            <ArrowUpDown className="w-3 h-3 opacity-50" />
                          </span>
                        </th>
                      );
                    }

                    return (
                      <div className="bg-card rounded-xl overflow-hidden" style={{ boxShadow: "0 1px 4px oklch(0 0 0 / 0.06)", border: "1px solid var(--border)" }}>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[180px]">Stagiaire</th>
                                {isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[110px]">Formation</th>}
                                {isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[80px]">Formule</th>}
                                {isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[100px]">Financement</th>}
                                {isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[110px]">CMA</th>}
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[130px]">Paiement</th>
                                {!isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[90px]">Zone</th>}
                                {!isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[100px]">Financement</th>}
                                {!isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[100px]">Carte pro</th>}
                                {!isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[120px]">Attestation FCO</th>}
                                {isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[90px]">Théorique</th>}
                                {isInitiale && <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[100px]">Dossier</th>}
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[100px]">Présence</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[90px]">Résultat</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider min-w-[90px]">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map(({ inscription, stagiaire }, idx) => {
                                const montantPaye = Number((stagiaire as any).montantPaye ?? 0);
                                const montantTotal = Number(stagiaire.montantTotal ?? 0);
                                const reste = Math.max(0, montantTotal - montantPaye);
                                const statutPaiement = calcStatutPaiement(montantTotal, montantPaye);
                                const paiCfg = STATUT_PAIEMENT_CFG[statutPaiement];
                                const examen = (stagiaire as any).statutExamenTheorique ?? "en_attente";
                                const exCfg = EXAMEN_CFG[examen] ?? EXAMEN_CFG.en_attente;
                                const isPresent = inscription.present;
                                const statPres = inscription.statutPresence;
                                const isRowPending = pendingRowId === inscription.id || pendingExamenStagId === stagiaire.id || pendingResultatId === inscription.id;
                                const isAnnule = (inscription as any).statut === "annule";

                                // ── Priorité calculée (initiale uniquement) ─────────────────
                                const docsRow = isInitiale ? (stagiaire as any).documentsDossier as Record<string, boolean> | null | undefined : null;
                                const docsManquants = isInitiale ? DOCS_REQUIS_KEYS.filter(k => !docsRow?.[k]) : [];
                                const cmaStatutRow = isInitiale ? (stagiaire.statutCMA ?? "Non initié") : "";
                                const paiementEnRetard = reste > 0 && montantTotal > 0;
                                const dossierIncomplet = isInitiale && docsManquants.length > 0;
                                const cmaEnAttente = isInitiale && (cmaStatutRow === "En attente" || cmaStatutRow === "Non initié");

                                type Priorite = { label: string; color: string; bg: string; level: number };
                                const priorite: Priorite = paiementEnRetard
                                  ? { label: "Urgent", color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)", level: 3 }
                                  : dossierIncomplet
                                  ? { label: "À traiter", color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)", level: 2 }
                                  : cmaEnAttente
                                  ? { label: "Suivi", color: "oklch(0.50 0.16 85)", bg: "oklch(0.97 0.04 85)", level: 1 }
                                  : { label: "OK", color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)", level: 0 };

                                // Alertes (initiale uniquement)
                                const alertes: string[] = [];
                                if (paiementEnRetard) alertes.push(`Paiement en retard (${reste.toFixed(0)} € restant)`);
                                if (dossierIncomplet) alertes.push(`Dossier incomplet (${docsManquants.map(k => DOCS_REQUIS_LABELS[k]).join(", ")})`);
                                if (isInitiale && cmaStatutRow === "En attente") alertes.push("CMA à envoyer");
                                return (
                                  <tr key={inscription.id}
                                    className="border-b transition-colors hover:bg-muted/40"
                                    style={{ borderColor: "var(--border)", opacity: isAnnule ? 0.5 : 1 }}>
                                    {/* Nom avec avatar */}
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-3">
                                        <div
                                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                          style={{ background: "linear-gradient(135deg, oklch(0.30 0.12 250), oklch(0.45 0.16 250))" }}
                                        >
                                          {((stagiaire.prenom?.[0] ?? "") + (stagiaire.nom[0] ?? "")).toUpperCase()}
                                        </div>
                                        <div>
                                      <span
                                        className="text-sm font-semibold text-foreground whitespace-nowrap cursor-pointer hover:underline transition-colors"
                                        onClick={() => setSelectedStagiaire({
                                          id: stagiaire.id,
                                          initials: ((stagiaire.prenom?.[0] ?? "") + (stagiaire.nom[0] ?? "")).toUpperCase(),
                                          name: `${stagiaire.prenom ?? ""} ${stagiaire.nom}`,
                                          nom: stagiaire.nom ?? undefined,
                                          prenom: stagiaire.prenom ?? undefined,
                                          formation: stagiaire.formation ?? undefined,
                                          phone: stagiaire.phone ?? "",
                                          email: stagiaire.email ?? "",
                                          adresse: stagiaire.adresse ?? undefined,
                                          codePostal: stagiaire.codePostal ?? undefined,
                                          ville: stagiaire.ville ?? undefined,
                                          financement: (inscription as any).financement ?? "",
                                          formations: 0,
                                          inscrit: "",
                                          numeroCMA: stagiaire.numeroCMA ?? undefined,
                                          statutCMA: stagiaire.statutCMA ?? undefined,
                                          montantTotal: Number(stagiaire.montantTotal ?? 0),
                                          montantPaye: Number((stagiaire as any).montantPaye ?? 0),
                                          notes: stagiaire.notes ?? undefined,
                                        })}>
                                        {stagiaire.prenom} {stagiaire.nom}
                                      </span>
                                      <div className="text-xs text-muted-foreground">{stagiaire.ville || stagiaire.phone || ""}</div>
                                        </div>
                                      </div>
                                    </td>
                                    {/* Formation suivie */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                      {(inscription as any).formationSuivie ? (
                                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                                          {(inscription as any).formationSuivie}
                                        </span>
                                      ) : stagiaire.formation ? (
                                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.95 0.02 0)", color: "oklch(0.50 0.00 0)" }}>
                                          {stagiaire.formation}
                                        </span>
                                      ) : <span className="text-xs text-muted-foreground">—</span>}
                                    </td>
                                    {/* Dept Taxi (initiale only) */}
                                    {isInitiale && (
                                      <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap">
                                        {inscription.zone ? (
                                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                                            {inscription.zone}
                                          </span>
                                        ) : <span className="text-muted-foreground">—</span>}
                                      </td>
                                    )}
                                    {/* Créneau inline select (initiale only) */}
                                    {isInitiale && (() => {
                                      const crVal = inscription.creneau ?? "jour";
                                      const crCfg: Record<string, { bg: string; color: string; label: string }> = {
                                        jour: { bg: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)", label: "Jour" },
                                        soir: { bg: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)", label: "Soir" },
                                        weekend: { bg: "oklch(0.93 0.06 290)", color: "oklch(0.35 0.15 290)", label: "Week-end" },
                                        repassage: { bg: "oklch(0.97 0.04 70)", color: "oklch(0.45 0.12 70)", label: "Repassage" },
                                      };
                                      const cfg = crCfg[crVal] ?? crCfg.jour;
                                      return (
                                        <td className="px-4 py-3">
                                          <select
                                            value={crVal}
                                            disabled={isRowPending}
                                            onChange={e => {
                                              updateCreneauMutation.mutate({ inscriptionId: inscription.id, creneau: e.target.value as "jour" | "soir" | "weekend" | "repassage" });
                                            }}
                                            className="text-[10px] font-semibold rounded-full px-2 py-0.5 border-0 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                                            style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                                            <option value="jour">Jour</option>
                                            <option value="soir">Soir</option>
                                            <option value="weekend">Week-end</option>
                                            <option value="repassage">Repassage</option>
                                          </select>
                                        </td>
                                      );
                                    })()}
                                    {/* CMA inline dropdown (initiale only) */}
                                    {isInitiale && (() => {
                                      const cmaVal = stagiaire.statutCMA ?? "Non initié";
                                      const cmaCfg: Record<string, { bg: string; color: string }> = {
                                        "Non initié": { bg: "oklch(0.97 0.03 25)", color: "oklch(0.45 0.20 25)" },
                                        "En cours": { bg: "oklch(0.97 0.04 70)", color: "oklch(0.45 0.12 70)" },
                                        "Validé CMA": { bg: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)" },
                                        "Payé traitement": { bg: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" },
                                        "En attente": { bg: "oklch(0.97 0.01 0)", color: "oklch(0.50 0.00 0)" },
                                      };
                                      const cfg = cmaCfg[cmaVal] ?? cmaCfg["Non initié"];
                                      return (
                                        <td className="px-4 py-3">
                                          <select
                                            value={cmaVal}
                                            disabled={isRowPending}
                                            onChange={e => {
                                              updateExamenMutation.mutate({ id: stagiaire.id, data: { statutCMA: e.target.value } });
                                            }}
                                            className="text-[10px] font-semibold rounded-full px-2 py-0.5 border-0 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                                            style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                                            <option value="En attente">En attente</option>
                                            <option value="En cours">En cours</option>
                                            <option value="Validé CMA">Validé CMA</option>
                                            <option value="Payé traitement">Payé traitement</option>
                                          </select>
                                        </td>
                                      );
                                    })()}
                                    {/* Financement (initiale only) */}
                                    {isInitiale && (
                                      <td className="px-4 py-3 whitespace-nowrap">
                                        {(inscription as any).financement ? (
                                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.94 0.05 270)", color: "oklch(0.35 0.15 270)" }}>
                                            {(inscription as any).financement}
                                          </span>
                                        ) : <span className="text-xs text-muted-foreground">—</span>}
                                      </td>
                                    )}
                                    {/* Paiement fusionné : Total / Payé / Reste */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                      <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[10px] text-muted-foreground w-10">Total</span>
                                          <span className="text-xs font-semibold text-foreground">{montantTotal > 0 ? `${montantTotal.toFixed(0)} €` : "—"}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[10px] text-muted-foreground w-10">Payé</span>
                                          <span className="text-xs font-semibold text-foreground">{montantPaye.toFixed(0)} €</span>
                                        </div>
                                        {(montantTotal > 0 || reste > 0) && (
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-[10px] text-muted-foreground w-10">Reste</span>
                                            <span className="text-xs font-bold" style={{ color: reste > 0 ? "oklch(0.45 0.20 25)" : "oklch(0.40 0.15 145)" }}>{reste.toFixed(0)} €</span>
                                          </div>
                                        )}
                                        {montantTotal > 0 && (
                                          <span className="inline-block px-1.5 py-0.5 rounded-full text-[9px] font-bold mt-0.5" style={{ backgroundColor: paiCfg.bg, color: paiCfg.color }}>{statutPaiement}</span>
                                        )}
                                      </div>
                                    </td>
                                    {/* Parcours/Catégorie (non-initiale) — remplacé par formationSuivie */}
                                    {/* Zone (non-initiale) */}
                                    {!isInitiale && (
                                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                                        {inscription.zone ?? "—"}
                                      </td>
                                    )}
                                    {/* Financement (non-initiale) */}
                                    {!isInitiale && (
                                      <td className="px-4 py-3 whitespace-nowrap">
                                        {(inscription as any).financement ? (
                                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.94 0.05 270)", color: "oklch(0.35 0.15 270)" }}>
                                            {(inscription as any).financement}
                                          </span>
                                        ) : <span className="text-xs text-muted-foreground">—</span>}
                                      </td>
                                    )}
                                    {/* Carte pro (non-initiale) */}
                                    {!isInitiale && (
                                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                                        {(stagiaire as any).numCarteProf ?? stagiaire.numeroCMA ?? "—"}
                                      </td>
                                    )}
                                    {/* Attestation FCO (non-initiale) */}
                                    {!isInitiale && (
                                      <td className="px-4 py-3 whitespace-nowrap">
                                        {(stagiaire as any).dateAttestationFCO ? (
                                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)" }}>
                                            {(stagiaire as any).dateAttestationFCO}
                                          </span>
                                        ) : (
                                          <span className="text-xs text-muted-foreground">—</span>
                                        )}
                                      </td>
                                    )}
                                    {/* Examen théorique (initiale only) */}
                                    {isInitiale && (
                                      <td className="px-4 py-3">
                                          <select
                                          value={examen}
                                          disabled={isRowPending}
                                          onChange={e => {
                                            const val = e.target.value as "en_attente" | "reussi" | "echoue";
                                            updateExamenMutation.mutate({ id: stagiaire.id, data: { statutExamenTheorique: val } });
                                          }}
                                          className="text-[10px] font-semibold rounded-full px-2 py-0.5 border-0 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                                          style={{ backgroundColor: exCfg.bg, color: exCfg.color }}>
                                          <option value="en_attente">En attente</option>
                                          <option value="reussi">Réussi</option>
                                          <option value="echoue">Échoué</option>
                                        </select>
                                      </td>
                                    )}
                                    {/* Observation (initiale only) — masquée, info dans Priorité */}
                                    {false && isInitiale && (
                                      <td className="px-4 py-3 max-w-[140px]">
                                        {stagiaire.notes ? (
                                          <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5 truncate max-w-full" title={stagiaire.notes ?? undefined}>
                                            <span>📄</span>
                                            <span className="truncate">{stagiaire.notes}</span>
                                          </span>
                                        ) : (
                                          <span className="text-xs text-muted-foreground">—</span>
                                        )}
                                      </td>
                                    )}
                                    {/* Dossier documents (initiale uniquement) */}
                                    {isInitiale && <td className="px-4 py-3">
                                      {(() => {
                                        const docs = (stagiaire as any).documentsDossier as Record<string, boolean> | null | undefined;
                                        const manquants = DOCS_REQUIS_KEYS.filter(k => !docs?.[k]);
                                        const total = DOCS_REQUIS_KEYS.length;
                                        const fournis = total - manquants.length;
                                        const pct = Math.round((fournis / total) * 100);
                                        const isComplet = manquants.length === 0;
                                        const barColor = isComplet ? "oklch(0.55 0.15 145)" : manquants.length <= 2 ? "oklch(0.65 0.18 70)" : "oklch(0.55 0.20 25)";
                                        const tooltipText = isComplet ? "Dossier complet" : `Manquants : ${manquants.map(k => DOCS_REQUIS_LABELS[k]).join(", ")}`;
                                        return (
                                          <Tooltip delayDuration={100}>
                                            <TooltipTrigger asChild>
                                              <div className="flex flex-col gap-1 cursor-help min-w-[72px]">
                                                <div className="flex items-center justify-between">
                                                  <span className="text-[10px] font-semibold" style={{ color: barColor }}>{fournis}/{total}</span>
                                                  {isComplet && <span className="text-[9px] font-bold" style={{ color: "oklch(0.45 0.15 145)" }}>✔</span>}
                                                </div>
                                                <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: "oklch(0.92 0 0)" }}>
                                                  <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: barColor }} />
                                                </div>
                                              </div>
                                            </TooltipTrigger>
                                            <TooltipContent side="top" className="max-w-xs text-xs">{tooltipText}</TooltipContent>
                                          </Tooltip>
                                        );
                                      })()}
                                    </td>}
                                    {/* Priorité supprimée du tableau principal - visible dans le panneau Financement */}
                                    {/* Présence */}
                                    <td className="px-4 py-3">
                                      {(() => {
                                        const presVal = inscription.statutPresence ?? "Inscrit";
                                        const presCfg: Record<string, { bg: string; color: string }> = {
                                          "Inscrit": { bg: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" },
                                          "Présent": { bg: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)" },
                                          "Absent": { bg: "oklch(0.97 0.03 25)", color: "oklch(0.45 0.20 25)" },
                                          "Annulé": { bg: "oklch(0.97 0.01 0)", color: "oklch(0.50 0.00 0)" },
                                        };
                                        const cfg = presCfg[presVal] ?? presCfg["Inscrit"];
                                        return (
                                          <select
                                            value={presVal}
                                            disabled={isRowPending || presVal === "Annulé"}
                                            onChange={e => {
                                              const val = e.target.value;
                                              presenceMutation.mutate({ inscriptionId: inscription.id, present: val === "Présent", statutPresence: val });
                                            }}
                                            className="text-[10px] font-semibold rounded-full px-2 py-0.5 border-0 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                            style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                                            <option value="Inscrit">Inscrit</option>
                                            <option value="Présent">Présent</option>
                                            <option value="Absent">Absent</option>
                                          </select>
                                        );
                                      })()}
                                    </td>
                                    {/* Résultat examen */}
                                    <td className="px-4 py-3">
                                      {(() => {
                                        const resVal = inscription.resultatExamen ?? "en_attente";
                                        const resCfg: Record<string, { bg: string; color: string; label: string }> = {
                                          "en_attente": { bg: "oklch(0.97 0.01 0)", color: "oklch(0.55 0.00 0)", label: "—" },
                                          "reussi": { bg: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)", label: "Réussi" },
                                          "echoue": { bg: "oklch(0.97 0.03 25)", color: "oklch(0.45 0.20 25)", label: "Échoué" },
                                          "absent": { bg: "oklch(0.97 0.04 70)", color: "oklch(0.45 0.12 70)", label: "Absent" },
                                        };
                                        const cfg = resCfg[resVal] ?? resCfg["en_attente"];
                                        return (
                                          <select
                                            value={resVal}
                                            disabled={isRowPending}
                                            onChange={e => {
                                              updateResultatMutation.mutate({ inscriptionId: inscription.id, resultatExamen: e.target.value as "reussi" | "echoue" | "en_attente" | "absent" });
                                            }}
                                            className="text-[10px] font-semibold rounded-full px-2 py-0.5 border-0 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                                            style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                                            <option value="en_attente">—</option>
                                            <option value="reussi">Réussi</option>
                                            <option value="echoue">Échoué</option>
                                            <option value="absent">Absent</option>
                                          </select>
                                        );
                                      })()}
                                    </td>
                                    {/* Actions */}
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-1">
                                        {isRowPending && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
                                        <button
                                          onClick={() => presenceMutation.mutate({ inscriptionId: inscription.id, present: true, statutPresence: "Présent" })}
                                          title="Présent" aria-label="Marquer présent"
                                          className="w-6 h-6 rounded flex items-center justify-center transition-colors"
                                          style={{ backgroundColor: isPresent ? "oklch(0.94 0.05 145)" : "var(--muted)", color: isPresent ? "oklch(0.40 0.15 145)" : "var(--muted-foreground)" }}>
                                          <CheckCircle2 className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={() => presenceMutation.mutate({ inscriptionId: inscription.id, present: false, statutPresence: "Absent" })}
                                          title="Absent" aria-label="Marquer absent"
                                          className="w-6 h-6 rounded flex items-center justify-center transition-colors"
                                          style={{ backgroundColor: !isPresent && statPres === "Absent" ? "oklch(0.97 0.03 25)" : "var(--muted)", color: !isPresent && statPres === "Absent" ? "var(--color-danger)" : "var(--muted-foreground)" }}>
                                          <XCircle className="w-3 h-3" />
                                        </button>
                                        {/* Quick actions */}
                                        {paiementEnRetard && (
                                          <button
                                            title="Ajouter un paiement" aria-label="Ajouter un paiement"
                                            onClick={() => setSelectedStagiaire({
                                              id: stagiaire.id,
                                              initials: ((stagiaire.prenom?.[0] ?? "") + (stagiaire.nom[0] ?? "")).toUpperCase(),
                                              name: `${stagiaire.prenom ?? ""} ${stagiaire.nom}`,
                                              nom: stagiaire.nom ?? undefined,
                                              prenom: stagiaire.prenom ?? undefined,
                                              formation: stagiaire.formation ?? undefined,
                                              phone: stagiaire.phone ?? "",
                                              email: stagiaire.email ?? "",
                                              adresse: stagiaire.adresse ?? undefined,
                                              codePostal: stagiaire.codePostal ?? undefined,
                                              ville: stagiaire.ville ?? undefined,
                                              financement: (inscription as any).financement ?? "",
                                              formations: 0,
                                              inscrit: "",
                                              numeroCMA: stagiaire.numeroCMA ?? undefined,
                                              statutCMA: stagiaire.statutCMA ?? undefined,
                                              montantTotal: montantTotal,
                                              montantPaye: montantPaye,
                                              paiements: (stagiaire as any).paiements ?? [],
                                              notes: stagiaire.notes ?? undefined,
                                            })}
                                            className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:opacity-80"
                                            style={{ backgroundColor: "oklch(0.97 0.04 25)", color: "oklch(0.45 0.20 25)" }}>
                                            <CreditCard className="w-3 h-3" />
                                          </button>
                                        )}
                                        {isInitiale && dossierIncomplet && (
                                          <button
                                            title="Ouvrir le dossier documents"
                                            onClick={() => setSelectedStagiaire({
                                              id: stagiaire.id,
                                              initials: ((stagiaire.prenom?.[0] ?? "") + (stagiaire.nom[0] ?? "")).toUpperCase(),
                                              name: `${stagiaire.prenom ?? ""} ${stagiaire.nom}`,
                                              nom: stagiaire.nom ?? undefined,
                                              prenom: stagiaire.prenom ?? undefined,
                                              formation: stagiaire.formation ?? undefined,
                                              phone: stagiaire.phone ?? "",
                                              email: stagiaire.email ?? "",
                                              adresse: stagiaire.adresse ?? undefined,
                                              codePostal: stagiaire.codePostal ?? undefined,
                                              ville: stagiaire.ville ?? undefined,
                                              financement: (inscription as any).financement ?? "",
                                              formations: 0,
                                              inscrit: "",
                                              numeroCMA: stagiaire.numeroCMA ?? undefined,
                                              statutCMA: stagiaire.statutCMA ?? undefined,
                                              montantTotal: montantTotal,
                                              montantPaye: montantPaye,
                                              paiements: (stagiaire as any).paiements ?? [],
                                              notes: stagiaire.notes ?? undefined,
                                            })}
                                            className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:opacity-80"
                                            style={{ backgroundColor: "oklch(0.97 0.04 70)", color: "oklch(0.50 0.17 70)" }}>
                                            <FolderOpen className="w-3 h-3" />
                                          </button>
                                        )}
                                        {isInitiale && cmaStatutRow === "En attente" && (
                                          <button
                                            title="Passer CMA en cours"
                                            onClick={() => updateExamenMutation.mutate({ id: stagiaire.id, data: { statutCMA: "En cours" } })}
                                            className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:opacity-80"
                                            style={{ backgroundColor: "oklch(0.97 0.04 85)", color: "oklch(0.50 0.16 85)" }}>
                                            <Send className="w-3 h-3" />
                                          </button>
                                        )}
                                        {/* Bouton Financement */}
                                        <button
                                          title="Panneau Financement" aria-label="Ouvrir le panneau financement"
                                          onClick={() => setFinancementPanelInscription({
                                            inscriptionId: inscription.id,
                                            stagiaireNom: `${stagiaire.prenom ?? ""} ${stagiaire.nom}`,
                                            inscription: {
                                              financement: (inscription as any).financement,
                                              statutFinancement: (inscription as any).statutFinancement,
                                              numeroDossierCPF: (inscription as any).numeroDossierCPF,
                                              dateEntreeFormation: (inscription as any).dateEntreeFormation,
                                              dateSortieFormation: (inscription as any).dateSortieFormation,
                                              notifEntreeCPF: (inscription as any).notifEntreeCPF,
                                              notifSortieCPF: (inscription as any).notifSortieCPF,
                                              commentaireFinancement: (inscription as any).commentaireFinancement,
                                              montantTotal: montantTotal,
                                              montantPaye: montantPaye,
                                            },
                                          })}
                                          className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:opacity-80"
                                          style={{ backgroundColor: "oklch(0.94 0.05 270)", color: "oklch(0.35 0.15 270)" }}>
                                          <CreditCard className="w-3 h-3" />
                                        </button>
                                        {/* Bouton CMA (initiale only) */}
                                        {isInitiale && (
                                          <button
                                            title="Panneau CMA" aria-label="Ouvrir le panneau CMA"
                                            onClick={() => setCmaPanelInscription({
                                              inscriptionId: inscription.id,
                                              stagiaireNom: `${stagiaire.prenom ?? ""} ${stagiaire.nom}`,
                                              inscription: {
                                                statutCMA: (inscription as any).statutCMA ?? stagiaire.statutCMA,
                                                numeroCMA: (inscription as any).numeroCMA ?? stagiaire.numeroCMA,
                                                datePaiementCMA: (inscription as any).datePaiementCMA,
                                                dateEnvoiCMA: (inscription as any).dateEnvoiCMA,
                                                dateValidationCMA: (inscription as any).dateValidationCMA,
                                                commentaireCMA: (inscription as any).commentaireCMA,
                                              },
                                            })}
                                            className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:opacity-80"
                                            style={{ backgroundColor: "oklch(0.94 0.05 145)", color: "oklch(0.35 0.15 145)" }}>
                                            <Award className="w-3 h-3" />
                                          </button>
                                        )}
                                        {/* Bouton Documents */}
                                        <button
                                          title="Documents du stagiaire" aria-label="Ouvrir les documents du stagiaire"
                                          onClick={() => setDocumentsStagiairePanel({
                                            stagiaireId: stagiaire.id,
                                            stagiaireNom: stagiaire.nom,
                                            stagiairePrenom: stagiaire.prenom,
                                          })}
                                          className="w-6 h-6 rounded flex items-center justify-center transition-colors hover:opacity-80"
                                          style={{ backgroundColor: "oklch(0.94 0.05 200)", color: "oklch(0.35 0.15 200)" }}>
                                          <FileText className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={() => setPendingDesinscrireId(inscription.id)}
                                          title="Annuler l'inscription" aria-label="Annuler l'inscription"
                                          className="px-2 py-0.5 rounded text-[10px] font-semibold hover:opacity-80 transition-opacity"
                                          style={{ backgroundColor: "oklch(0.97 0.03 25)", color: "oklch(0.45 0.20 25)" }}>
                                          Annuler
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* ─── MOBILE CARDS (unchanged) ──────────────────────────── */}
                <div className="lg:hidden space-y-2">
                  {(() => {
                    const rows = getTabInscrits();
                    if (rows.length === 0) {
                      return (
                        <div className="py-8 text-center rounded-xl" style={{ backgroundColor: "var(--muted)" }}>
                          <Users className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-40" />
                          <p className="text-sm text-muted-foreground">Aucun stagiaire inscrit</p>
                        </div>
                      );
                    }
                    return rows.map(({ inscription, stagiaire }) => {
                      const montantPaye = Number((stagiaire as any).montantPaye ?? 0);
                      const montantTotalCard = Number(stagiaire.montantTotal ?? 0);
                      const reste = Math.max(0, montantTotalCard - montantPaye);
                      const statutPaiementCard = calcStatutPaiement(montantTotalCard, montantPaye);
                      const paiCfgCard = STATUT_PAIEMENT_CFG[statutPaiementCard];
                      const examen = (stagiaire as any).statutExamenTheorique ?? "en_attente";
                      const exCfg = EXAMEN_CFG[examen] ?? EXAMEN_CFG.en_attente;
                      const isPresent = inscription.present;
                      const statPres = inscription.statutPresence;
                      const isInitiale = session.typeSession === "preparation";
                      const isAnnuleCard = (inscription as any).statut === "annule";
                      return (
                        <div key={inscription.id} className="p-3 rounded-xl border cursor-pointer hover:opacity-90 transition-opacity"
                          style={{ borderColor: "var(--border)", backgroundColor: "var(--card)", opacity: isAnnuleCard ? 0.5 : 1 }}
                          onClick={() => setSelectedStagiaire({
                            id: stagiaire.id,
                            initials: ((stagiaire.prenom?.[0] ?? "") + (stagiaire.nom[0] ?? "")).toUpperCase(),
                            name: `${stagiaire.prenom ?? ""} ${stagiaire.nom}`,
                            nom: stagiaire.nom ?? undefined,
                            prenom: stagiaire.prenom ?? undefined,
                            formation: stagiaire.formation ?? undefined,
                            phone: stagiaire.phone ?? "",
                            email: stagiaire.email ?? "",
                            adresse: stagiaire.adresse ?? undefined,
                            codePostal: stagiaire.codePostal ?? undefined,
                            ville: stagiaire.ville ?? undefined,
                            financement: (inscription as any).financement ?? "",
                            formations: 0,
                            inscrit: "",
                            numeroCMA: stagiaire.numeroCMA ?? undefined,
                            statutCMA: stagiaire.statutCMA ?? undefined,
                            montantTotal: Number(stagiaire.montantTotal ?? 0),
                            montantPaye: Number((stagiaire as any).montantPaye ?? 0),
                            paiements: (stagiaire as any).paiements ?? [],
                            notes: stagiaire.notes ?? undefined,
                          })}>
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                              style={{ backgroundColor: "var(--brand-navy)" }}>
                              {((stagiaire.prenom?.[0] ?? "") + (stagiaire.nom[0] ?? "")).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-semibold text-foreground truncate">{stagiaire.prenom} {stagiaire.nom}</div>
                              <div className="text-xs text-muted-foreground truncate">{stagiaire.formation ?? (inscription as any).financement ?? "—"}</div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={e => { e.stopPropagation(); presenceMutation.mutate({ inscriptionId: inscription.id, present: true, statutPresence: "Présent" }); }}
                                className="w-6 h-6 rounded flex items-center justify-center transition-colors"
                                style={{ backgroundColor: isPresent ? "oklch(0.94 0.05 145)" : "var(--muted)", color: isPresent ? "oklch(0.40 0.15 145)" : "var(--muted-foreground)" }}>
                                <CheckCircle2 className="w-3 h-3" />
                              </button>
                              <button onClick={e => { e.stopPropagation(); presenceMutation.mutate({ inscriptionId: inscription.id, present: false, statutPresence: "Absent" }); }}
                                className="w-6 h-6 rounded flex items-center justify-center transition-colors"
                                style={{ backgroundColor: !isPresent && statPres === "Absent" ? "oklch(0.97 0.03 25)" : "var(--muted)", color: !isPresent && statPres === "Absent" ? "var(--color-danger)" : "var(--muted-foreground)" }}>
                                <XCircle className="w-3 h-3" />
                              </button>
                              <button onClick={e => { e.stopPropagation(); setPendingDesinscrireId(inscription.id); }}
                                className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted">
                                <Trash2 className="w-3 h-3 text-muted-foreground" />
                              </button>
                            </div>
                          </div>
                          {isInitiale && (
                            <>
                              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                                <div className="rounded-lg px-2 py-1" style={{ backgroundColor: "var(--muted)" }}>
                                  <div className="text-muted-foreground mb-0.5">CMA</div>
                                  <div className="font-semibold text-foreground truncate">{stagiaire.statutCMA ?? "Non initié"}</div>
                                </div>
                                <div className="rounded-lg px-2 py-1" style={{ backgroundColor: paiCfgCard.bg }}>
                                  <div className="mb-0.5" style={{ color: paiCfgCard.color, opacity: 0.75, fontSize: "0.625rem" }}>Paiement</div>
                                  <div className="font-bold text-[10px]" style={{ color: paiCfgCard.color }}>{statutPaiementCard}</div>
                                </div>
                                <div className="rounded-lg px-2 py-1" style={{ backgroundColor: "var(--muted)" }}>
                                  <div className="text-muted-foreground mb-0.5">Reste</div>
                                  <div className="font-semibold" style={{ color: reste > 0 ? "var(--color-danger)" : "oklch(0.40 0.15 145)" }}>{reste.toFixed(0)} €</div>
                                </div>
                              </div>
                              <div className="mt-1.5">
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                  style={{ backgroundColor: exCfg.bg, color: exCfg.color }}>
                                  Théorique : {exCfg.label}
                                </span>
                              </div>
                            </>
                          )}
                          {!isInitiale && (
                            <div className="text-xs text-muted-foreground mt-1">
                              {montantPaye.toFixed(0)} € payé{(stagiaire as any).numCarteProf ? ` • ${(stagiaire as any).numCarteProf}` : ""}{(stagiaire as any).dateAttestationFCO ? ` • Att. ${(stagiaire as any).dateAttestationFCO}` : ""}
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* ─── ONGLETS INSCRITS / STATISTIQUES ──────────────────── */}
              <div className="flex items-center gap-1 p-1 rounded-xl" style={{ backgroundColor: "var(--muted)" }}>
                <button
                  onClick={() => setActiveMainSection("inscrits")}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: activeMainSection === "inscrits" ? "var(--background)" : "transparent",
                    color: activeMainSection === "inscrits" ? "var(--foreground)" : "var(--muted-foreground)",
                    boxShadow: activeMainSection === "inscrits" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                  }}>
                  <Users className="w-3.5 h-3.5" /> Inscrits
                </button>
                <button
                  onClick={() => setActiveMainSection("stats")}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: activeMainSection === "stats" ? "var(--background)" : "transparent",
                    color: activeMainSection === "stats" ? "oklch(0.40 0.15 255)" : "var(--muted-foreground)",
                    boxShadow: activeMainSection === "stats" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                  }}>
                  <BarChart2 className="w-3.5 h-3.5" /> Statistiques
                </button>
              </div>

              {/* Documents Qualiopi déplacés dans la fiche stagiaire */}

              {/* ─── SECTION STATISTIQUES ────────────────────────────────── */}
              {activeMainSection === "stats" && sessionId && (
                <SessionStats sessionId={sessionId} sessionTitre={session.titre} />
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">Session introuvable</div>
          )}
        </div>
      </div>

      {/* Modal édition */}
      {showEdit && session && (
        <SessionFormModal
          open={showEdit}
          onClose={() => setShowEdit(false)}
          onSuccess={() => utils.sessions.getById.invalidate({ id: sessionId })}
          session={session}
        />
      )}

      {/* Stagiaire slide-over — rendered above SessionSlideOver */}
      {selectedStagiaire && (
        <>
          <div className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-sm" onClick={() => setSelectedStagiaire(null)} />
          <div className="fixed right-0 top-0 bottom-0 z-[61] bg-background shadow-2xl flex flex-col w-full lg:w-[820px] overflow-y-auto">
            <StagiaireSlideOver
              stagiaire={selectedStagiaire}
              onClose={() => setSelectedStagiaire(null)}
              openedFromSessionId={sessionId ?? undefined}
            />
          </div>
        </>
      )}
      {/* Modal Inscrire un prospect */}
      {showProspectInscription && session && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md z-10 border" style={{ borderColor: "var(--border)" }}>
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" style={{ color: "oklch(0.40 0.15 240)" }} />
                <h3 className="text-base font-bold text-foreground">Inscrire un prospect</h3>
              </div>
              <button onClick={() => { setShowProspectInscription(false); setSearchProspect(""); }} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <div className="p-4">
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={searchProspect}
                  onChange={e => setSearchProspect(e.target.value)}
                  placeholder="Rechercher un prospect actif..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }}
                  autoFocus
                />
              </div>
              <div className="max-h-72 overflow-y-auto space-y-1">
                {allProspects
                  .filter(p => !p.archivedAt && p.statut !== "Inscrit" && p.statut !== "Archivé")
                  .filter(p => {
                    if (!searchProspect.trim()) return true;
                    const q = searchProspect.toLowerCase();
                    return `${p.prenom ?? ""} ${p.nom}`.toLowerCase().includes(q) ||
                      (p.phone ?? "").includes(q) ||
                      (p.email ?? "").toLowerCase().includes(q);
                  })
                  .map(p => (
                    <button
                      key={p.id}
                      onClick={() => inscrireEnSessionMutation.mutate({ prospectId: p.id, sessionId: session.id })}
                      disabled={inscrireEnSessionMutation.isPending}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors hover:bg-muted"
                    >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ backgroundColor: "oklch(0.40 0.15 240)" }}>
                        {((p.prenom?.[0] ?? p.nom[0]) || "?").toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-foreground truncate">{p.prenom} {p.nom}</div>
                        <div className="text-xs text-muted-foreground">{p.formation || "Formation non définie"}{p.zone ? ` · ${p.zone}` : ""}</div>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0"
                        style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                        {p.statut}
                      </span>
                    </button>
                  ))}
                {allProspects.filter(p => !p.archivedAt && p.statut !== "Inscrit" && p.statut !== "Archivé").length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-6">Aucun prospect actif dans le pipeline</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Nouvelle inscription — composant réutilisable avec session pré-remplie */}
      <NouvelleInscriptionSlideOver
        open={showInscriptionRapide}
        onClose={() => setShowInscriptionRapide(false)}
        onSuccess={() => {
          utils.sessions.getById.invalidate({ id: sessionId! });
          utils.stagiaires.list.invalidate();
          utils.inscriptions.list.invalidate();
          setShowInscriptionRapide(false);
        }}
        prefilledSessionId={session?.id}
        prefilledSessionTitre={session?.titre ?? session?.typeFormation ?? undefined}
      />
      {/* Modale confirmation suppression session */}
      {showDeleteSessionConfirm && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-background rounded-2xl shadow-2xl p-6 w-80 border" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "var(--color-danger-bg)" }}>
                <AlertTriangle className="w-5 h-5" style={{ color: "var(--color-danger)" }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Supprimer la session ?</p>
                <p className="text-xs text-muted-foreground mt-0.5">Cette action est irréversible.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowDeleteSessionConfirm(false)} className="flex-1 py-2 text-sm font-semibold rounded-xl border transition-colors hover:bg-muted" style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>Annuler</button>
              <button onClick={() => { setShowDeleteSessionConfirm(false); deleteMutation.mutate({ id: sessionId }); }} className="flex-1 py-2 text-sm font-semibold rounded-xl text-white transition-opacity hover:opacity-90" style={{ backgroundColor: "var(--color-danger)" }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
      {/* Modale confirmation annulation inscription */}
      {pendingDesinscrireId !== null && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-background rounded-2xl shadow-2xl p-6 w-80 border" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "var(--color-danger-bg)" }}>
                <AlertTriangle className="w-5 h-5" style={{ color: "var(--color-danger)" }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Annuler cette inscription ?</p>
                <p className="text-xs text-muted-foreground mt-0.5">Le statut passera à "Annulé" et restera visible dans l'historique.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setPendingDesinscrireId(null)} className="flex-1 py-2 text-sm font-semibold rounded-xl border transition-colors hover:bg-muted" style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>Fermer</button>
              <button onClick={() => { const id = pendingDesinscrireId; setPendingDesinscrireId(null); annulerInscriptionMutation.mutate({ inscriptionId: id }); }} className="flex-1 py-2 text-sm font-semibold rounded-xl text-white transition-opacity hover:opacity-90" style={{ backgroundColor: "var(--color-danger)" }}>Confirmer</button>
            </div>
          </div>
        </div>
      )}
      {/* Panneau Émargement */}
      {showEmargementPanel && session && (
        <EmargementPanel
          sessionId={sessionId}
          sessionTitre={session.titre}
          typeSession={session.typeSession}
          dateDebut={session.dateDebut}
          dateFin={session.dateFin}
          onClose={() => setShowEmargementPanel(false)}
        />
      )}
      {/* Panneau Financement */}
      {financementPanelInscription && (
        <FinancementPanel
          inscriptionId={financementPanelInscription.inscriptionId}
          sessionId={sessionId}
          stagiaireNom={financementPanelInscription.stagiaireNom}
          inscription={financementPanelInscription.inscription}
          onClose={() => setFinancementPanelInscription(null)}
        />
      )}
      {/* Panneau CMA */}
      {cmaPanelInscription && (
        <CMAPanel
          inscriptionId={cmaPanelInscription.inscriptionId}
          sessionId={sessionId}
          stagiaireNom={cmaPanelInscription.stagiaireNom}
          inscription={cmaPanelInscription.inscription}
          onClose={() => setCmaPanelInscription(null)}
        />
      )}
      {/* Panneau Documents par stagiaire */}
      {documentsStagiairePanel && session && (
        <DocumentsStagiairePanel
          open={true}
          onClose={() => setDocumentsStagiairePanel(null)}
          stagiaire={{
            id: documentsStagiairePanel.stagiaireId,
            nom: documentsStagiairePanel.stagiaireNom,
            prenom: documentsStagiairePanel.stagiairePrenom,
          }}
          session={{
            id: session.id,
            titre: session.titre,
            typeFormation: session.typeSession,
            dateDebut: session.dateDebut,
            dateFin: session.dateFin,
          }}
        />
      )}
    </>
  );
}
export function FlyerSectionn({ sessionId, flyerUrl, onUpdate }: { sessionId: number; flyerUrl?: string | null; onUpdate: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const uploadMutation = trpc.sessions.uploadFlyer.useMutation({
    onSuccess: () => { toast.success("Flyer uploadé !"); onUpdate(); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.sessions.deleteFlyer.useMutation({
    onSuccess: () => { toast.success("Flyer supprimé"); onUpdate(); },
    onError: (e) => toast.error(e.message),
  });
  // Compact line render
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-muted/50">
        <FileImage className="w-4 h-4 flex-shrink-0" style={{ color: "var(--brand-navy)" }} />
        <span className="text-xs font-bold text-foreground flex-1">Flyer commercial</span>
        {flyerUrl ? (
          <div className="flex items-center gap-1">
            <a href={flyerUrl} target="_blank" rel="noopener noreferrer"
              className="px-2 py-1 rounded text-[10px] font-semibold border border-border hover:bg-muted transition-colors text-foreground">
              Voir
            </a>
            <a href={flyerUrl} download
              className="px-2 py-1 rounded text-[10px] font-semibold border border-border hover:bg-muted transition-colors text-foreground">
              Télécharger
            </a>
            <button onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="px-2 py-1 rounded text-[10px] font-semibold border border-border hover:bg-muted transition-colors text-foreground disabled:opacity-50">
              {uploading ? "..." : "Remplacer"}
            </button>
          </div>
        ) : (
          <button onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="px-2 py-1 rounded text-[10px] font-semibold border border-border hover:bg-muted transition-colors text-foreground disabled:opacity-50">
            {uploading ? "Upload en cours..." : "+ Ajouter"}
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(",")[1];
          uploadMutation.mutate({ sessionId, flyerBase64: base64, fileName: file.name, mimeType: file.type });
          setUploading(false);
        };
        reader.readAsDataURL(file);
      }} />
    </div>
  );
}

export function DocumentsSection({ sessionId }: { sessionId: number }) {
  const [expanded, setExpanded] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string>("");
  const [previewingType, setPreviewingType] = useState<string | null>(null);

  const { data: docs = [], refetch } = trpc.qualiopiDocs.list.useQuery({ sessionId });
  const { data: docTypes = [] } = trpc.qualiopiDocs.docTypes.useQuery({ sessionId });

  const generateBulk = trpc.qualiopiDocs.generateBulk.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.count} document(s) généré(s)`);
      refetch();
      setGenerating(null);
    },
    onError: (e) => { toast.error(e.message); setGenerating(null); },
  });

  const previewBulk = trpc.qualiopiDocs.preview.useMutation({
    onSuccess: (data) => {
      setPreviewUrl(data.url);
      setPreviewingType(null);
    },
    onError: (e) => { toast.error(e.message); setPreviewingType(null); },
  });

  const deleteDoc = trpc.qualiopiDocs.delete.useMutation({
    onSuccess: () => { refetch(); toast.success("Document supprimé"); },
  });

  const BLOC_LABELS: Record<string, { label: string; color: string; bg: string }> = {
    inscription: { label: "Inscription", color: "#2563eb", bg: "#eff6ff" },
    intermediaire: { label: "Intermédiaire", color: "#7c3aed", bg: "#f5f3ff" },
    final: { label: "Final", color: "#059669", bg: "#ecfdf5" },
  };

  return (
    <>
      <PdfPreviewModal url={previewUrl} title={previewTitle} onClose={() => setPreviewUrl(null)} />
      <div className="rounded-xl border border-border overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-4 py-3 text-left bg-muted/50 hover:bg-muted transition-colors">
        <FileText className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
        <span className="text-xs font-bold text-foreground flex-1">Documents Qualiopi</span>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white" style={{ color: "var(--brand-navy)" }}>
          {(docs as any[]).length} doc{(docs as any[]).length > 1 ? "s" : ""}
        </span>
        {expanded ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>

      {expanded && (
        <div className="p-4 space-y-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Générer en masse</p>
            <div className="grid grid-cols-1 gap-1.5">
              {(docTypes as any[]).map((dt: any) => (
                <div key={dt.type} className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setPreviewingType(dt.type);
                      setPreviewTitle(dt.label);
                      previewBulk.mutate({ type: dt.type, sessionId });
                    }}
                    disabled={previewBulk.isPending}
                    className="flex-shrink-0 w-7 h-7 rounded-lg border border-border flex items-center justify-center hover:border-violet-300 hover:bg-violet-50 transition-colors disabled:opacity-40"
                    title="Prévisualiser"
                  >
                    {previewingType === dt.type ? <Loader2 className="w-3 h-3 animate-spin text-violet-500" /> : <ScanEye className="w-3 h-3 text-violet-500" />}
                  </button>
                  <button
                    onClick={() => { setGenerating(dt.type); generateBulk.mutate({ type: dt.type, sessionId }); }}
                    disabled={generateBulk.isPending}
                    className="flex-1 text-left px-2.5 py-1.5 rounded-lg text-[10px] border border-border hover:bg-muted transition-colors flex items-center gap-1.5">
                    {generating === dt.type ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}
                    <span className="truncate">{dt.label}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {(docs as any[]).length > 0 && (
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Documents générés</p>
              {(docs as any[]).map((doc: any) => {
                const blocConf = BLOC_LABELS[doc.bloc] || BLOC_LABELS.inscription;
                return (
                  <div key={doc.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-muted/50 transition-colors">
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ backgroundColor: blocConf.bg, color: blocConf.color }}>
                      {blocConf.label}
                    </span>
                    <span className="text-xs text-foreground truncate flex-1">{doc.titre}</span>
                    <div className="flex gap-0.5">
                      {doc.pdfUrl && (
                        <>
                          <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className="p-1 rounded hover:bg-muted">
                            <Eye className="w-3 h-3 text-muted-foreground" />
                          </a>
                          <a href={doc.pdfUrl} download className="p-1 rounded hover:bg-muted">
                            <Download className="w-3 h-3 text-muted-foreground" />
                          </a>
                        </>
                      )}
                      <button onClick={() => deleteDoc.mutate({ id: doc.id })} className="p-1 rounded hover:bg-muted">
                        <Trash2 className="w-3 h-3 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
    </>
  );
}

function InfoRow({ icon: Icon, label, children }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-muted-foreground" />
      <div>
        <span className="text-xs text-muted-foreground">{label} : </span>
        <span className="text-xs font-semibold text-foreground">{children}</span>
      </div>
    </div>
  );
}

const EMAIL_DOMAINS_IR = ["gmail.com", "hotmail.com", "outlook.com", "live.fr", "yahoo.fr"];
const FORMULES_IR = ["Jour", "Soir", "Week-end", "Repassage"] as const;

function InscriptionRapideSessionModal({
  session,
  onClose,
  onCreated,
}: {
  session: { id: number; typeSession?: string | null; titre?: string | null };
  onClose: () => void;
  onCreated: () => void;
}) {
  const utils = trpc.useUtils();
  const sessionType = session.typeSession ?? null;
  const [form, setForm] = useState({
    nom: "", prenom: "", phone: "", email: "",
    formation: FORMATIONS_ALL[0] ?? "",
    formule: "Jour" as typeof FORMULES_IR[number],
    financement: "CPF",
    parcours: "initiale" as "initiale" | "passerelle" | "repassage",
    categorie: "taxi" as "taxi" | "vtc",
    zone: "",
  });
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const createMutation = trpc.stagiaires.create.useMutation();
  const inscrireMutation = trpc.sessions.inscrire.useMutation();
  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));
  const handleEmailChange = (val: string) => {
    set("email", val);
    if (val.includes("@")) {
      const [local, partial] = val.split("@");
      if (partial !== undefined) {
        setEmailSuggestions(EMAIL_DOMAINS_IR.filter(d => d.startsWith(partial)).map(d => `${local}@${d}`));
      }
    } else {
      setEmailSuggestions([]);
    }
  };
  const handleSubmit = async () => {
    if (!form.nom.trim() || !form.phone.trim()) {
      toast.error("Nom et téléphone obligatoires");
      return;
    }
    setSubmitting(true);
    try {
      const { id } = await createMutation.mutateAsync({
        nom: form.nom.trim(),
        prenom: form.prenom.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        formation: form.formation,
        financement: form.financement,
        statutCMA: "Non initié",
      } as any);
      await inscrireMutation.mutateAsync({
        stagiaireId: id,
        sessionId: session.id,
        creneau: form.formule.toLowerCase().replace("-", "").replace("week-end", "weekend") as any,
        financement: form.financement || undefined,
        ...(sessionType !== "preparation" ? {
          parcours: form.parcours,
          categorie: form.categorie,
          zone: form.categorie === "taxi" && form.zone ? form.zone : undefined,
        } : {}),
      } as any);
      toast.success("Stagiaire inscrit à la session !");
      utils.stagiaires.list.invalidate();
      utils.dashboard.stats.invalidate();
      onCreated();
      onClose();
    } catch {
      toast.error("Erreur lors de la création");
    } finally {
      setSubmitting(false);
    }
  };
  const financements = getFinancementsByTypeSession(sessionType ?? undefined);
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md z-10 border" style={{ borderColor: "var(--border)" }}>
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5" style={{ color: "oklch(0.45 0.18 145)" }} />
            <h3 className="text-base font-bold text-foreground">Inscription rapide</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Nom *</label>
              <input value={form.nom} onChange={e => set("nom", e.target.value)} placeholder="Dupont"
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Prénom</label>
              <input value={form.prenom} onChange={e => set("prenom", e.target.value)} placeholder="Jean"
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Téléphone *</label>
            <input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="06 12 34 56 78"
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input type="email" value={form.email} onChange={e => handleEmailChange(e.target.value)}
                placeholder="jean.dupont@gmail.com"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }} list="ir-session-email-suggestions" autoComplete="off" />
              <datalist id="ir-session-email-suggestions">
                {emailSuggestions.map(s => <option key={s} value={s} />)}
              </datalist>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Formation</label>
              <select value={form.formation} onChange={e => set("formation", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                {FORMATIONS_ALL.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Formule</label>
              <select value={form.formule} onChange={e => set("formule", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                {FORMULES_IR.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Financement</label>
            <select value={form.financement} onChange={e => set("financement", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
              {financements.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          {sessionType && sessionType !== "preparation" && (
            <div className="space-y-3 p-3 rounded-xl" style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Détails inscription</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Parcours</label>
                  <select value={form.parcours} onChange={e => set("parcours", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                    <option value="initiale">Initiale</option>
                    <option value="passerelle">Passerelle</option>
                    <option value="repassage">Repassage</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Catégorie</label>
                  <select value={form.categorie} onChange={e => set("categorie", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                    <option value="taxi">Taxi</option>
                    <option value="vtc">VTC</option>
                  </select>
                </div>
              </div>
              {form.categorie === "taxi" && (
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Zone / Département</label>
                  <input type="text" value={form.zone} onChange={e => set("zone", e.target.value)}
                    placeholder="Ex: 75, 93, 94..." className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }} />
                </div>
              )}
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-border flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold rounded-xl border hover:bg-muted transition-colors" style={{ borderColor: "var(--border)" }}>
            Annuler
          </button>
          <button onClick={handleSubmit} disabled={submitting}
            className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-colors"
            style={{ backgroundColor: "oklch(0.45 0.18 145)" }}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            Inscrire
          </button>
        </div>
      </div>
    </div>
  );
}
