import {
  Phone, Mail, MapPin, User, Calendar, Clock, Tag, MessageSquare,
  TrendingUp, UserCheck, Sparkles, ChevronRight, Plus, Edit2, Check, X,
  CalendarPlus, Send, FileText, Paperclip, CheckCircle, Save, BookOpen,
  Upload, History, Archive, Pencil
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { FORMATIONS_ALL as FORMATIONS } from "@shared/formations";

const statusOptions = [
  { value: "Nouveau",     color: "oklch(0.44 0 0)",       bg: "oklch(0.93 0 0)" },
  { value: "Contacté",    color: "oklch(0.40 0.15 240)",   bg: "oklch(0.96 0.04 240)" },
  { value: "Rendez-vous", color: "oklch(0.40 0.12 270)",   bg: "oklch(0.96 0.04 270)" },
  { value: "Intéressé",   color: "oklch(0.40 0.12 200)",   bg: "oklch(0.96 0.04 200)" },
  { value: "A inscrire",  color: "oklch(0.45 0.15 145)",   bg: "oklch(0.96 0.04 145)" },
  { value: "Perdu",       color: "oklch(0.45 0.20 25)",    bg: "oklch(0.97 0.04 25)" },
  // Statuts post-conversion (lecture seule)
  { value: "Inscrit",     color: "oklch(0.40 0.15 145)",   bg: "oklch(0.94 0.05 145)" },
  { value: "Archivé",     color: "oklch(0.44 0 0)",        bg: "oklch(0.87 0 0)" },
];

const SOURCES = ["MaFormation", "Google Ads", "Facebook", "Bouche à oreille", "Site web", "Recommandation", "Pôle Emploi", "Appel téléphonique", "Passage spontané", "Recommandation client", "Partenaire", "Autre"];
const COMMERCIAUX = ["Institut Admin", "Zaineb GHADGHADI", "Lynda ABDAT"];

// Documents pour relance ET inscription
const DOCUMENTS_PROSPECT = [
  "Pièce d'identité (recto/verso)",
  "Justificatif de domicile (moins de 3 mois)",
  "Permis de conduire (recto/verso)",
  "Photo et signature sur fond blanc",
];

export interface Prospect {
  id: number;
  initials: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  commercial: string;
  status: string;
  relance: string;
  adresse?: string;
  codePostal?: string;
  ville?: string;
  formation?: string;
  zone?: string;
  priorite?: string;
  nbRelances?: number;
  nbRepositionnements?: number;
  notes?: string;
  dateCreation?: string;
  customFields?: { key: string; label: string; value: string }[];
  archivedAt?: string | null;
}

interface ProspectSlideOverProps {
  initialTab?: string;
  prospect: Prospect | null;
  onClose: () => void;
  onInscrire?: (prospect: Prospect) => void;
  onUpdate?: (prospect: Prospect) => void;
  onSendDossier?: (prospect: Prospect) => void;
}

export default function ProspectSlideOver({ prospect, onClose, onInscrire, onUpdate, initialTab }: ProspectSlideOverProps) {
  const validTabs = ["infos", "relance", "documents", "rdv", "ia"] as const;
  type Tab = typeof validTabs[number];
  const [activeTab, setActiveTab] = useState<Tab>(
    initialTab && validTabs.includes(initialTab as Tab) ? (initialTab as Tab) : "infos"
  );
  const [showSessionPicker, setShowSessionPicker] = useState(false);
  const [inscriptionEnCours, setInscriptionEnCours] = useState<number | null>(null);
  const sessionsQuery = trpc.sessions.list.useQuery(undefined, { enabled: showSessionPicker });
  // Détecter si ce prospect a déjà été converti en stagiaire
  const stagiairesQuery = trpc.stagiaires.list.useQuery(undefined, { enabled: !!prospect?.id });
  const dejaConverti = !!(stagiairesQuery.data?.find((s: any) => s.prospectId === prospect?.id));
  const utils = trpc.useUtils();
  const [showDocGenAfterInscription, setShowDocGenAfterInscription] = useState<{ stagiaireId: number; sessionId: number } | null>(null);
  const generateDoc = trpc.qualiopiDocs.generate.useMutation({
    onSuccess: (data) => toast.success(`Document généré : ${data.titre}`),
    onError: (e) => toast.error("Erreur génération : " + e.message),
  });
  const inscrireEnSessionMutation = trpc.prospects.inscrireEnSession.useMutation({
    onSuccess: (data) => {
      toast.success("Prospect converti en stagiaire et inscrit dans la session !");
      utils.prospects.list.invalidate();
      utils.sessions.list.invalidate();
      utils.stagiaires.list.invalidate();
      if (data.stagiaireId && inscriptionEnCours) {
        setShowDocGenAfterInscription({ stagiaireId: data.stagiaireId, sessionId: inscriptionEnCours });
      }
      setShowSessionPicker(false);
      setInscriptionEnCours(null);
      onInscrire?.(prospect!);
    },
    onError: (e) => {
      toast.error("Erreur : " + e.message);
      setInscriptionEnCours(null);
    },
  });
  const [editingStatus, setEditingStatus] = useState(false);

  // ─── Editable fields state ────────────────────────────────────────────────────────
  const [editMode, setEditMode] = useState(false);
  const [editNom, setEditNom] = useState(() => { const parts = (prospect?.name || "").trim().split(/\s+/); return parts[parts.length - 1] || ""; });
  const [editPrenom, setEditPrenom] = useState(() => { const parts = (prospect?.name || "").trim().split(/\s+/); return parts.length > 1 ? parts.slice(0, -1).join(" ") : ""; });
  const [editPhone, setEditPhone] = useState(prospect?.phone || "");
  const [editEmail, setEditEmail] = useState(prospect?.email || "");
  const [editAdresse, setEditAdresse] = useState(prospect?.adresse || "");
  const [editCodePostal, setEditCodePostal] = useState(prospect?.codePostal || "");
  const [editVille, setEditVille] = useState(prospect?.ville || "");
  const [editSource, setEditSource] = useState(prospect?.source || "");
  const [editCommercial, setEditCommercial] = useState(prospect?.commercial || "");
  const [editFormation, setEditFormation] = useState(prospect?.formation || "");
  const [editZone, setEditZone] = useState(prospect?.zone || "");
  const [editPriorite, setEditPriorite] = useState(prospect?.priorite || "moyenne");
  const [editNotes, setEditNotes] = useState(prospect?.notes || "");
  const [showCustomFieldForm, setShowCustomFieldForm] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [customFields, setCustomFields] = useState<{ key: string; label: string; value: string }[]>(
    prospect?.customFields || []
  );

  useEffect(() => {
    if (prospect) {
      const parts = (prospect.name || "").trim().split(/\s+/);
      setEditNom(parts[parts.length - 1] || "");
      setEditPrenom(parts.length > 1 ? parts.slice(0, -1).join(" ") : "");
      setEditPhone(prospect.phone || "");
      setEditEmail(prospect.email || "");
      setEditAdresse(prospect.adresse || "");
      setEditCodePostal(prospect.codePostal || "");
      setEditVille(prospect.ville || "");
      setEditSource(prospect.source || "");
      setEditCommercial(prospect.commercial || "");
      setEditFormation(prospect.formation || "");
      setEditZone(prospect.zone || "");
      setEditPriorite(prospect.priorite || "moyenne");
      setEditNotes(prospect.notes || "");
      setCustomFields(prospect.customFields || []);
      setEditMode(false);
    }
  }, [prospect?.id]);

  const updateMutation = trpc.prospects.update.useMutation({
    onSuccess: () => {
      utils.prospects.list.invalidate();
      utils.dashboard.stats.invalidate();
      utils.dashboard.prospectsParStatut.invalidate();
      utils.dashboard.alertesRelances.invalidate();
      toast.success("Prospect mis à jour avec succès");
      setEditMode(false);
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const updateStatusMutation = trpc.prospects.updateStatus.useMutation({
    onSuccess: () => {
      utils.prospects.list.invalidate();
      utils.dashboard.stats.invalidate();
      utils.dashboard.prospectsParStatut.invalidate();
      utils.dashboard.alertesRelances.invalidate();
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  if (!prospect) return null;

  const statusCfg = statusOptions.find(s => s.value === prospect.status) || statusOptions[0];

  const handleSaveAll = () => {
    if (!editNom.trim()) { toast.error("Le nom est obligatoire"); return; }
    updateMutation.mutate({
      id: prospect.id,
      data: {
        nom: editNom.trim(),
        prenom: editPrenom.trim() || undefined,
        phone: editPhone, email: editEmail || undefined,
        adresse: editAdresse || undefined, codePostal: editCodePostal || undefined,
        ville: editVille || undefined, source: editSource,
        commercial: editCommercial || undefined, formation: editFormation || undefined,
        zone: editZone || undefined,
        priorite: editPriorite as "haute" | "moyenne" | "basse",
        notes: editNotes || undefined, customFields,
      },
    });
  };

  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;
    setCustomFields([...customFields, { key: `custom_${Date.now()}`, label: newFieldLabel, value: newFieldValue }]);
    setNewFieldLabel(""); setNewFieldValue(""); setShowCustomFieldForm(false);
    toast.success("Champ ajouté");
  };

  const handleRemoveCustomField = (key: string) => {
    setCustomFields(customFields.filter(f => f.key !== key));
  };

  const inputCls = "w-full px-3 py-1.5 text-sm rounded-lg border bg-background focus:outline-none transition-colors";
  const inputStyle = { borderColor: "var(--border)" };

  const TABS = [
    { key: "infos" as const, label: "Informations" },
    { key: "relance" as const, label: "Relance" },
    { key: "documents" as const, label: "Documents" },
    { key: "rdv" as const, label: "Rendez-vous" },
    { key: "ia" as const, label: "Analyse IA" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-border flex-shrink-0">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, oklch(0.27 0.08 255), oklch(0.40 0.12 255))" }}
            >
              {prospect.initials}
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">{prospect.name}</h2>
              <p className="text-xs text-muted-foreground">{prospect.formation || "Formation non définie"}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Status + Inscrire en session */}
        <div className="flex items-center gap-2 flex-wrap">
          {editingStatus ? (
            <div className="flex flex-wrap gap-1.5">
              {statusOptions.map(s => (
                <button
                  key={s.value}
                  onClick={() => {
                    setEditingStatus(false);
                    updateStatusMutation.mutate({ id: prospect!.id, statut: s.value });
                    toast.success(`Statut mis à jour : ${s.value}`);
                  }}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold transition-all"
                  style={{ backgroundColor: s.bg, color: s.color }}
                >
                  {s.value}
                </button>
              ))}
            </div>
          ) : (
            <button
              onClick={() => setEditingStatus(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{ backgroundColor: statusCfg.bg, color: statusCfg.color }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusCfg.color }} />
              {prospect.status}
              <Edit2 className="w-3 h-3 ml-0.5" />
            </button>
          )}

          {prospect.status !== "Inscrit" && prospect.status !== "Archivé" && (
            <Button
              onClick={() => !dejaConverti && setShowSessionPicker(!showSessionPicker)}
              disabled={dejaConverti}
              title={dejaConverti ? "Ce prospect a déjà été converti en stagiaire." : undefined}
              className="text-xs font-semibold gap-1.5 px-3 py-1.5 h-auto"
              style={dejaConverti
                ? { backgroundColor: "oklch(0.87 0 0)", color: "oklch(0.55 0 0)", cursor: "not-allowed" }
                : { backgroundColor: "var(--color-success)", color: "white" }}
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              {dejaConverti ? "Déjà converti en stagiaire" : "Inscrire en session"}
            </Button>
          )}
        </div>

        {/* Session picker */}
        {showSessionPicker && (
          <div className="mt-3">
            <div className="bg-muted/60 rounded-xl p-3 space-y-2">
              <p className="text-xs font-semibold text-foreground">Choisir une session :</p>
              {sessionsQuery.isLoading ? (
                <p className="text-xs text-muted-foreground">Chargement...</p>
              ) : sessionsQuery.data && sessionsQuery.data.length > 0 ? (
                <div className="max-h-48 overflow-y-auto space-y-1.5">
                  {sessionsQuery.data
                    .filter((s: any) => s.statut !== "Annulée" && s.statut !== "Terminée")
                    .map((s: any) => {
                      const nbInscrits = s.nbInscrits ?? 0;
                      const isComplet = nbInscrits >= (s.capaciteMax || 999);
                      const isLoading = inscriptionEnCours === s.id;
                      return (
                        <button
                          key={s.id}
                          disabled={isComplet || inscrireEnSessionMutation.isPending}
                          onClick={() => {
                            if (confirm(`Inscrire ${prospect!.name} dans "${s.titre}" ?`)) {
                              setInscriptionEnCours(s.id);
                              inscrireEnSessionMutation.mutate({ prospectId: prospect!.id, sessionId: s.id });
                            }
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-lg text-xs transition-all flex items-center justify-between gap-2 border"
                          style={{
                            borderColor: "var(--border)", backgroundColor: isLoading ? "oklch(0.95 0.03 240)" : "var(--card)",
                            opacity: isComplet ? 0.5 : 1, cursor: isComplet ? "not-allowed" : "pointer",
                          }}
                        >
                          <div className="flex-1 min-w-0">
                            <span className="font-semibold text-foreground block truncate">{s.titre}</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {s.typeFormation.split(",").map((f: string) => f.trim()).filter(Boolean).map((f: string, i: number) => (
                                <span key={i} className="inline-block px-1.5 py-0.5 rounded text-[9px] font-medium"
                                  style={{ backgroundColor: "oklch(0.95 0.03 240)", color: "oklch(0.40 0.12 240)" }}>{f}</span>
                              ))}
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <span className="text-muted-foreground block">{nbInscrits}/{s.capaciteMax}</span>
                            {isComplet && <span className="text-[9px] font-semibold" style={{ color: "var(--color-danger)" }}>Complet</span>}
                            {isLoading && <span className="text-[9px] font-semibold" style={{ color: "oklch(0.40 0.15 240)" }}>Inscription...</span>}
                          </div>
                        </button>
                      );
                    })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Aucune session disponible.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border px-5 flex-shrink-0 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="px-3 py-2.5 text-xs font-semibold border-b-2 -mb-px transition-all whitespace-nowrap"
            style={{
              borderColor: activeTab === tab.key ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab.key ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {activeTab === "infos" && (
          <InfosTab
            prospect={prospect}
            editMode={editMode}
            setEditMode={setEditMode}
            editNom={editNom} setEditNom={setEditNom}
            editPrenom={editPrenom} setEditPrenom={setEditPrenom}
            editPhone={editPhone} setEditPhone={setEditPhone}
            editEmail={editEmail} setEditEmail={setEditEmail}
            editAdresse={editAdresse} setEditAdresse={setEditAdresse}
            editCodePostal={editCodePostal} setEditCodePostal={setEditCodePostal}
            editVille={editVille} setEditVille={setEditVille}
            editSource={editSource} setEditSource={setEditSource}
            editCommercial={editCommercial} setEditCommercial={setEditCommercial}
            editFormation={editFormation} setEditFormation={setEditFormation}
            editZone={editZone} setEditZone={setEditZone}
            editPriorite={editPriorite} setEditPriorite={setEditPriorite}
            editNotes={editNotes} setEditNotes={setEditNotes}
            customFields={customFields} setCustomFields={setCustomFields}
            showCustomFieldForm={showCustomFieldForm} setShowCustomFieldForm={setShowCustomFieldForm}
            newFieldLabel={newFieldLabel} setNewFieldLabel={setNewFieldLabel}
            newFieldValue={newFieldValue} setNewFieldValue={setNewFieldValue}
            handleSaveAll={handleSaveAll}
            handleAddCustomField={handleAddCustomField}
            handleRemoveCustomField={handleRemoveCustomField}
            updateMutation={updateMutation}
            inputCls={inputCls} inputStyle={inputStyle}
          />
        )}

        {activeTab === "relance" && (
          <RelanceTab prospect={prospect} />
        )}

        {activeTab === "documents" && (
          <DocumentsInscriptionTab prospect={prospect} />
        )}

        {activeTab === "rdv" && (
          <RendezVousTab prospect={prospect} />
        )}

        {activeTab === "ia" && (
          <IaAnalysisTab prospect={prospect} />
        )}
      </div>

      {/* Modal de génération de documents après inscription */}
      {showDocGenAfterInscription && (
        <div className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-4" onClick={() => setShowDocGenAfterInscription(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-5 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900">Inscription réussie !</h3>
                <p className="text-xs text-gray-500">Voulez-vous générer les documents d'inscription ?</p>
              </div>
            </div>
            <div className="space-y-2">
              {["bulletin_inscription", "convention_formation", "convocation", "reglement_interieur", "programme_formation"].map(docType => (
                <button
                  key={docType}
                  onClick={() => generateDoc.mutate({ type: docType, stagiaireId: showDocGenAfterInscription.stagiaireId, sessionId: showDocGenAfterInscription.sessionId })}
                  disabled={generateDoc.isPending}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {docType.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                </button>
              ))}
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowDocGenAfterInscription(null)} className="px-3 py-1.5 text-xs rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200">Plus tard</button>
              <button
                onClick={() => {
                  ["bulletin_inscription", "convention_formation", "convocation", "reglement_interieur", "programme_formation"].forEach(docType => {
                    generateDoc.mutate({ type: docType, stagiaireId: showDocGenAfterInscription.stagiaireId, sessionId: showDocGenAfterInscription.sessionId });
                  });
                  setShowDocGenAfterInscription(null);
                }}
                disabled={generateDoc.isPending}
                className="px-3 py-1.5 text-xs rounded-lg text-white font-medium"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                Générer tous
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ONGLET INFORMATIONS
// ═══════════════════════════════════════════════════════════════════════════════
function InfosTab({ prospect, editMode, setEditMode, editNom, setEditNom, editPrenom, setEditPrenom, editPhone, setEditPhone, editEmail, setEditEmail, editAdresse, setEditAdresse, editCodePostal, setEditCodePostal, editVille, setEditVille, editSource, setEditSource, editCommercial, setEditCommercial, editFormation, setEditFormation, editZone, setEditZone, editPriorite, setEditPriorite, editNotes, setEditNotes, customFields, setCustomFields, showCustomFieldForm, setShowCustomFieldForm, newFieldLabel, setNewFieldLabel, newFieldValue, setNewFieldValue, handleSaveAll, handleAddCustomField, handleRemoveCustomField, updateMutation, inputCls, inputStyle }: any) {
  // Chercher le stagiaire converti depuis ce prospect
  const stagiaireQuery = trpc.stagiaires.list.useQuery(undefined, { enabled: !!prospect?.id });
  const stagiaireConverti = stagiaireQuery.data?.find((s: any) => s.prospectId === prospect?.id);

  return (
    <>
      {/* Traçabilité inverse : stagiaire converti */}
      {stagiaireConverti && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border" style={{ borderColor: "oklch(0.88 0.06 145)", backgroundColor: "oklch(0.97 0.02 145)" }}>
          <UserCheck className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "oklch(0.40 0.15 145)" }} />
          <span className="text-xs text-muted-foreground">Converti en stagiaire :</span>
          <Link href={`/stagiaires/${stagiaireConverti.id}`} className="text-xs font-semibold hover:underline" style={{ color: "oklch(0.40 0.15 145)" }}>
            {`${stagiaireConverti.prenom ?? ""} ${stagiaireConverti.nom}`.trim()}
          </Link>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fiche prospect</h4>
        <button
          onClick={() => { if (editMode) handleSaveAll(); else setEditMode(true); }}
          disabled={updateMutation.isPending}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
          style={{ backgroundColor: editMode ? "var(--color-success)" : "var(--brand-navy)", color: "white", opacity: updateMutation.isPending ? 0.7 : 1 }}
        >
          {updateMutation.isPending ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : editMode ? <><Save className="w-3 h-3" /> Sauvegarder</> : <><Edit2 className="w-3 h-3" /> Modifier</>}
        </button>
      </div>

      {/* Identité */}
      {editMode && (
        <div className="bg-muted/40 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Identité</h4>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Prénom</div>
              <input type="text" value={editPrenom} onChange={e => setEditPrenom(e.target.value)} placeholder="Jean" className={inputCls} style={inputStyle} />
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Nom <span className="text-red-500">*</span></div>
              <input type="text" value={editNom} onChange={e => setEditNom(e.target.value)} placeholder="DUPONT" className={inputCls} style={inputStyle} />
            </div>
          </div>
        </div>
      )}

      {/* Coordonnées */}
      <div className="bg-muted/40 rounded-xl p-4 space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Coordonnées</h4>
        {[
          { icon: Phone, label: "Téléphone", value: prospect.phone, editValue: editPhone, setter: setEditPhone, type: "tel" },
          { icon: Mail, label: "Email", value: prospect.email || "—", editValue: editEmail, setter: setEditEmail, type: "email" },
          { icon: MapPin, label: "Adresse", value: prospect.adresse || "—", editValue: editAdresse, setter: setEditAdresse, type: "text" },
          { icon: MapPin, label: "Code postal", value: prospect.codePostal || "—", editValue: editCodePostal, setter: setEditCodePostal, type: "text" },
          { icon: MapPin, label: "Ville", value: prospect.ville || "—", editValue: editVille, setter: setEditVille, type: "text" },
        ].map(({ icon: Icon, label, value, editValue, setter, type }) => (
          <div key={label} className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
              <Icon className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground">{label}</div>
              {editMode ? <input type={type} value={editValue} onChange={e => setter(e.target.value)} className={inputCls} style={inputStyle} />
                : <div className="text-sm font-medium text-foreground">{value}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* Qualification */}
      <div className="bg-muted/40 rounded-xl p-4 space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Qualification</h4>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <Tag className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground">Source</div>
            {editMode ? <select value={editSource} onChange={e => setEditSource(e.target.value)} className={inputCls} style={inputStyle}>{SOURCES.map(s => <option key={s} value={s}>{s}</option>)}</select>
              : <div className="text-sm font-medium text-foreground">{prospect.source}</div>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <User className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground">Commercial</div>
            {editMode ? <select value={editCommercial} onChange={e => setEditCommercial(e.target.value)} className={inputCls} style={inputStyle}><option value="">Non assigné</option>{COMMERCIAUX.map(c => <option key={c} value={c}>{c}</option>)}</select>
              : <div className="text-sm font-medium text-foreground">{prospect.commercial || "—"}</div>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <BookOpen className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground">Formation visée</div>
            {editMode ? <select value={editFormation} onChange={e => { setEditFormation(e.target.value); if (!e.target.value.toLowerCase().includes('taxi')) setEditZone(''); }} className={inputCls} style={inputStyle}><option value="">Sélectionner une formation</option>{FORMATIONS.map(f => <option key={f} value={f}>{f}</option>)}</select>
              : <div className="text-sm font-medium text-foreground">{prospect.formation || "—"}</div>}
          </div>
        </div>
        {/* Zone conditionnel pour formations Taxi */}
        {(editMode ? editFormation.toLowerCase().includes('taxi') : (prospect.formation || '').toLowerCase().includes('taxi')) && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
              <MapPin className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground">Département souhaité</div>
              {editMode ? (
                <select value={editZone} onChange={e => setEditZone(e.target.value)} className={inputCls} style={inputStyle}>
                  <option value="">Non précisé</option>
                  <option value="75">75 – Paris</option>
                  <option value="93">93 – Seine-Saint-Denis</option>
                  <option value="autre">Autre</option>
                </select>
              ) : (
                <div className="text-sm font-medium text-foreground">{prospect.zone || "—"}</div>
              )}
            </div>
          </div>
        )}
        {editMode && (
          <div>
            <div className="text-xs text-muted-foreground mb-1.5">Priorité</div>
            <div className="flex gap-2">
              {[
                { value: "haute", label: "Haute", color: "oklch(0.55 0.20 25)", bg: "oklch(0.97 0.04 25)" },
                { value: "moyenne", label: "Moyenne", color: "oklch(0.60 0.17 70)", bg: "oklch(0.97 0.04 70)" },
                { value: "basse", label: "Basse", color: "oklch(0.55 0.15 145)", bg: "oklch(0.96 0.04 145)" },
              ].map(p => (
                <button key={p.value} type="button" onClick={() => setEditPriorite(p.value)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all"
                  style={{ backgroundColor: editPriorite === p.value ? p.bg : "transparent", color: editPriorite === p.value ? p.color : "var(--muted-foreground)", borderColor: editPriorite === p.value ? p.color : "var(--border)" }}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Suivi */}
      <div className="bg-muted/40 rounded-xl p-4">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Suivi</h4>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Relances", value: prospect.nbRelances ?? 0, color: "var(--color-warning)" },
            { label: "Reposit.", value: prospect.nbRepositionnements ?? 0, color: "var(--color-info)" },
            { label: "Prochaine", value: prospect.relance, color: "var(--foreground)" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-card rounded-lg p-2.5 text-center">
              <div className="text-lg font-bold" style={{ color }}>{value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="bg-muted/40 rounded-xl p-4">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Notes</h4>
        {editMode ? <textarea value={editNotes} onChange={e => setEditNotes(e.target.value)} rows={3} className="w-full px-3 py-2 text-sm rounded-lg border bg-background resize-none focus:outline-none" style={{ borderColor: "var(--border)" }} placeholder="Ajouter une note..." />
          : <p className="text-sm text-foreground">{prospect.notes || <span className="text-muted-foreground italic">Aucune note</span>}</p>}
      </div>

      {/* Champs personnalisés */}
      <div className="bg-muted/40 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Champs personnalisés</h4>
          <button onClick={() => setShowCustomFieldForm(!showCustomFieldForm)} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-navy)" }}>
            <Plus className="w-3 h-3" /> Ajouter
          </button>
        </div>
        {customFields.map((field: any, idx: number) => (
          <div key={field.key} className="flex items-center gap-2 mb-2 group">
            <div className="flex-1 bg-card rounded-lg px-3 py-2">
              <div className="text-xs text-muted-foreground">{field.label}</div>
              {editMode ? <input type="text" value={field.value} onChange={e => { const u = [...customFields]; u[idx] = { ...field, value: e.target.value }; setCustomFields(u); }} className="w-full text-sm font-medium text-foreground bg-transparent border-b border-border focus:outline-none" />
                : <div className="text-sm font-medium text-foreground">{field.value || "—"}</div>}
            </div>
            <button onClick={() => handleRemoveCustomField(field.key)} className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--color-danger)" }}>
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
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ONGLET RELANCE (Case 1)
// Relance manuelle avec cases à cocher documents + financement
// Mail dynamique adapté aux cases cochées
// Historique des relances sur le côté
// ═══════════════════════════════════════════════════════════════════════════════
function RelanceTab({ prospect }: { prospect: Prospect }) {
  const utils = trpc.useUtils();
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [includeFinancement, setIncludeFinancement] = useState(false);

  const { data: relances = [], isLoading: relancesLoading } = trpc.prospects.listRelances.useQuery(
    { prospectId: prospect.id },
    { enabled: !!prospect.id }
  );
  // Filter out rdv_prevu entries
  const relanceHistory = relances.filter((r: any) => r.motif !== "rdv_prevu");

  const addRelanceMutation = trpc.prospects.addRelance.useMutation({
    onSuccess: () => {
      utils.prospects.listRelances.invalidate({ prospectId: prospect.id });
      utils.prospects.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Relance envoyée et enregistrée !");
      setSelectedDocs([]);
      setIncludeFinancement(false);
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const toggleDoc = (doc: string) => {
    setSelectedDocs(prev => prev.includes(doc) ? prev.filter(d => d !== doc) : [...prev, doc]);
  };

  // Build dynamic mail content based on selections
  const buildMailContent = () => {
    const prenom = prospect.name?.split(' ')[0] || '';
    let body = `Bonjour ${prenom},\n\nNous revenons vers vous concernant votre inscription à la formation ${prospect.formation || 'Taxi/VTC'} au sein de notre institut.\n\n`;

    if (selectedDocs.length > 0) {
      body += `Afin de finaliser votre dossier, nous avons besoin des documents suivants :\n`;
      selectedDocs.forEach(doc => { body += `• ${doc}\n`; });
      body += `\n`;
    }

    if (includeFinancement) {
      body += `Concernant le financement de votre formation, nous vous invitons à nous contacter afin de définir ensemble les modalités de prise en charge (CPF, Pôle Emploi, financement personnel, etc.).\n\n`;
    }

    if (selectedDocs.length === 0 && !includeFinancement) {
      body += `Nous souhaitions prendre de vos nouvelles et savoir si vous êtes toujours intéressé(e) par notre formation.\n\n`;
    }

    body += `N'hésitez pas à nous contacter pour toute question.\n\nCordialement,\nInstitut Taxi`;
    return body;
  };

  const envoyerRelanceMutation = trpc.prospects.envoyerRelance.useMutation({
    onSuccess: () => {
      toast.success("Email de relance envoyé et historique enregistré");
      utils.prospects.listRelances.invalidate({ prospectId: prospect.id });
    },
    onError: (err) => {
      toast.error(err.message ?? "Erreur lors de l'envoi de la relance");
    },
  });

  const handleSendRelance = () => {
    if (!prospect.email) {
      toast.error("Ce prospect n'a pas d'adresse email renseignée");
      return;
    }

    const mailContent = buildMailContent();
    const motif = selectedDocs.length > 0 ? "documents_manquants" : includeFinancement ? "financement" : "relance_standard";
    const docsInfo = selectedDocs.length > 0 ? `Documents demandés : ${selectedDocs.join(", ")}` : "";
    const finInfo = includeFinancement ? "Relance financement" : "";
    const notes = [docsInfo, finInfo].filter(Boolean).join(" | ") || "Relance standard";
    const sujet = `Votre inscription - Institut Taxi - ${prospect.formation || 'Formation Taxi/VTC'}`;

    envoyerRelanceMutation.mutate({
      prospectId: prospect.id,
      prospectEmail: prospect.email,
      prospectPrenom: prospect.name?.split(' ')[0] || prospect.name || '',
      formation: prospect.formation ?? undefined,
      sujet,
      contenu: mailContent,
      motif,
      notes,
    });
  };

  return (
    <div className="space-y-4">
      {/* Section Relance */}
      <div className="bg-muted/40 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
            <Send className="w-4 h-4" style={{ color: "oklch(0.40 0.15 240)" }} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Relance manuelle</h4>
            <p className="text-xs text-muted-foreground">Cochez les éléments à relancer, le mail s'adapte automatiquement</p>
          </div>
        </div>

        {/* Cases à cocher documents */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Documents à demander</p>
          <div className="bg-card rounded-lg p-3 border border-border space-y-2">
            {DOCUMENTS_PROSPECT.map(doc => (
              <label key={doc} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedDocs.includes(doc)}
                  onChange={() => toggleDoc(doc)}
                  className="w-4 h-4 rounded border-2 accent-[oklch(0.40_0.15_240)]"
                />
                <span className="text-sm text-foreground group-hover:text-foreground/80 transition-colors">{doc}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Case Financement */}
        <div className="bg-card rounded-lg p-3 border border-border">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeFinancement}
              onChange={() => setIncludeFinancement(!includeFinancement)}
              className="w-4 h-4 rounded border-2 accent-[oklch(0.40_0.15_240)]"
            />
            <div>
              <span className="text-sm font-semibold text-foreground">Financement</span>
              <p className="text-xs text-muted-foreground">Relancer sur les modalités de financement (CPF, Pôle Emploi, etc.)</p>
            </div>
          </label>
        </div>

        {/* Aperçu du mail dynamique */}
        {(selectedDocs.length > 0 || includeFinancement) && (
          <div className="bg-card rounded-lg p-3 border border-border">
            <p className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" style={{ color: "oklch(0.40 0.15 240)" }} /> Aperçu du mail
            </p>
            <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-sans leading-relaxed bg-muted/40 rounded-lg p-3 max-h-48 overflow-y-auto">
              {buildMailContent()}
            </pre>
          </div>
        )}

        {/* Bouton envoyer */}
        <button
          onClick={handleSendRelance}
          disabled={addRelanceMutation.isPending}
          className="w-full py-2.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
          style={{ backgroundColor: "var(--brand-navy)", color: "white", opacity: addRelanceMutation.isPending ? 0.7 : 1 }}
        >
          {addRelanceMutation.isPending ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <><Send className="w-4 h-4" /> Envoyer la relance par email</>
          )}
        </button>
        {!prospect.email && (
          <p className="text-xs text-center" style={{ color: "var(--color-danger)" }}>Ce prospect n'a pas d'email renseigné</p>
        )}
      </div>

      {/* Historique des relances */}
      <div className="bg-muted/40 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <History className="w-4 h-4 text-muted-foreground" />
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Historique des relances</h4>
        </div>
        {relancesLoading ? (
          <div className="text-center py-4">
            <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin mx-auto" />
          </div>
        ) : relanceHistory.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4 italic">Aucune relance effectuée</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {relanceHistory.map((r: any, i: number) => (
              <div
                key={r.id || i}
                className="rounded-lg p-3 border"
                style={r.type === "conversion"
                  ? { backgroundColor: "oklch(0.96 0.04 145)", borderColor: "oklch(0.85 0.08 145)" }
                  : { backgroundColor: "var(--card)", borderColor: "var(--border)" }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold flex items-center gap-1.5"
                    style={{ color: r.type === "conversion" ? "oklch(0.35 0.12 145)" : "var(--foreground)" }}
                  >
                    {r.type === "conversion" ? (
                      <>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: "oklch(0.40 0.15 145)", color: "white" }}>
                          ✓ Converti en stagiaire
                        </span>
                      </>
                    ) : r.type === "email" ? "📧 Email" : r.type === "sms" ? "📱 SMS" : r.type === "rdv" ? "📅 RDV" : "📞 Téléphone"}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                {r.notes && <p className="text-xs" style={{ color: r.type === "conversion" ? "oklch(0.40 0.12 145)" : "var(--muted-foreground)" }}>{r.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ONGLET DOCUMENTS D'INSCRIPTION (Case 2)
// ═══════════════════════════════════════════════════════════════════════════════
function DocumentsInscriptionTab({ prospect }: { prospect: Prospect }) {
  const [selectedDocs, setSelectedDocs] = useState<string[]>(DOCUMENTS_PROSPECT.slice());
  const [includeFlyer, setIncludeFlyer] = useState(true);
  const [sending, setSending] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const envoyerMutation = trpc.prospects.envoyerDocumentsInscription.useMutation();
  const addRelanceMutation = trpc.prospects.addRelance.useMutation();
  const utils = trpc.useUtils();

  const toggleDoc = (doc: string) => {
    setSelectedDocs(prev => prev.includes(doc) ? prev.filter(d => d !== doc) : [...prev, doc]);
  };

  const buildPreviewMail = () => {
    const prenom = prospect.name?.split(' ')[0] || '';
    let body = `Bonjour ${prenom},\n\nSuite à notre échange, nous vous invitons à nous transmettre les documents nécessaires à votre inscription à la formation ${prospect.formation || 'Taxi/VTC'}.\n\n`;
    body += `Documents à fournir :\n`;
    selectedDocs.forEach(doc => { body += `• ${doc}\n`; });
    body += `\nMerci de nous les transmettre en répondant directement à cet email.\n\n`;
    body += `Cordialement,\nInstitut Taxi`;
    return body;
  };

  const handleConfirmSend = async () => {
    if (!prospect.email) return;
    setSending(true);
    try {
      await envoyerMutation.mutateAsync({
        prospectEmail: prospect.email,
        prospectPrenom: prospect.name?.split(' ')[0] || prospect.name || '',
        formation: prospect.formation || undefined,
        documentsRequis: selectedDocs,
      });
      // Enregistrer dans l'historique du prospect
      await addRelanceMutation.mutateAsync({
        prospectId: prospect.id,
        type: "email",
        motif: "documents_manquants",
        notes: `Documents d'inscription envoyés (${selectedDocs.join(", ")})`,
        resultat: "envoye",
      });
      utils.prospects.listRelances.invalidate({ prospectId: prospect.id });
      setShowPreview(false);
      toast.success("Email envoyé et historique enregistré !");
    } catch {
      toast.error("Erreur lors de l'envoi de l'email");
    } finally {
      setSending(false);
    }
  };

  const subject = `Documents d'inscription - ${prospect.formation || 'Formation Taxi/VTC'} - Institut Taxi`;

  return (
    <>
    <div className="space-y-4">
      <div className="bg-muted/40 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.04 145)" }}>
            <Upload className="w-4 h-4" style={{ color: "oklch(0.40 0.15 145)" }} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Envoyer les documents d'inscription</h4>
            <p className="text-xs text-muted-foreground">Le prospect répond par email avec ses documents en pièce jointe</p>
          </div>
        </div>

        {/* Cases à cocher documents */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Documents demandés</p>
          <div className="bg-card rounded-lg p-3 border border-border space-y-2">
            {DOCUMENTS_PROSPECT.map(doc => (
              <label key={doc} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedDocs.includes(doc)}
                  onChange={() => toggleDoc(doc)}
                  className="w-4 h-4 rounded border-2 accent-[oklch(0.40_0.15_145)]"
                />
                <span className="text-sm text-foreground group-hover:text-foreground/80 transition-colors">{doc}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Flyer de la session */}
        <div className="bg-card rounded-lg p-3 border border-border">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeFlyer}
              onChange={() => setIncludeFlyer(!includeFlyer)}
              className="w-4 h-4 rounded border-2 accent-[oklch(0.40_0.15_145)]"
            />
            <div className="flex items-center gap-2">
              <Paperclip className="w-3.5 h-3.5 text-muted-foreground" />
              <div>
                <span className="text-sm font-semibold text-foreground">Joindre le flyer de la session</span>
                <p className="text-xs text-muted-foreground">Inclure le programme et les informations de la session</p>
              </div>
            </div>
          </label>
        </div>

        {/* Bouton prévisualiser */}
        <button
          onClick={() => {
            if (!prospect.email) { toast.error("Ce prospect n'a pas d'adresse email"); return; }
            if (selectedDocs.length === 0) { toast.error("Sélectionnez au moins un document"); return; }
            setShowPreview(true);
          }}
          disabled={selectedDocs.length === 0}
          className="w-full py-2.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
          style={{ backgroundColor: "oklch(0.40 0.15 145)", color: "white", opacity: selectedDocs.length === 0 ? 0.7 : 1 }}
        >
          <Mail className="w-4 h-4" /> Prévisualiser et envoyer
        </button>
        {!prospect.email && (
          <p className="text-xs text-center" style={{ color: "var(--color-danger)" }}>Ce prospect n'a pas d'email renseigné</p>
        )}

        {/* Info : réponse directe par email */}
        <div className="rounded-xl p-3" style={{ backgroundColor: "oklch(0.96 0.04 240)", border: "1px solid oklch(0.85 0.06 240)" }}>
          <p className="text-xs" style={{ color: "oklch(0.35 0.12 240)" }}>
            Le prospect répond directement à votre email avec ses documents en pièce jointe.
          </p>
        </div>
      </div>
    </div>

    {/* Modale de prévisualisation */}
    {showPreview && (
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        onClick={(e) => { if (e.target === e.currentTarget) setShowPreview(false); }}
      >
        <div className="bg-card rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" style={{ color: "oklch(0.40 0.15 145)" }} />
              <h3 className="text-sm font-bold text-foreground">Prévisualisation de l'email</h3>
            </div>
            <button onClick={() => setShowPreview(false)} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Corps */}
          <div className="px-5 py-4 space-y-4">
            {/* Destinataire */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Destinataire</p>
              <p className="text-sm text-foreground font-medium">{prospect.name} &lt;{prospect.email}&gt;</p>
            </div>

            {/* Objet */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Objet</p>
              <p className="text-sm text-foreground bg-muted/40 rounded-lg px-3 py-2">{subject}</p>
            </div>

            {/* Documents inclus */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Documents demandés ({selectedDocs.length})</p>
              <ul className="bg-muted/40 rounded-lg px-3 py-2 space-y-1">
                {selectedDocs.map(doc => (
                  <li key={doc} className="text-sm text-foreground flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: "oklch(0.40 0.15 145)" }} />
                    {doc}
                  </li>
                ))}
              </ul>
            </div>

            {/* Flyer */}
            {includeFlyer && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
                <Paperclip className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Flyer de la session joint</span>
              </div>
            )}

            {/* Contenu du message */}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contenu du message</p>
              <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-sans leading-relaxed bg-muted/40 rounded-lg p-3 max-h-48 overflow-y-auto">
                {buildPreviewMail()}
              </pre>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-3 px-5 py-4 border-t border-border">
            <button
              onClick={() => setShowPreview(false)}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl border border-border hover:bg-muted/60 transition-colors text-foreground"
            >
              Modifier
            </button>
            <button
              onClick={handleConfirmSend}
              disabled={sending}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
              style={{ backgroundColor: "oklch(0.40 0.15 145)", color: "white", opacity: sending ? 0.7 : 1 }}
            >
              {sending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><Send className="w-4 h-4" /> Envoyer</>
              )}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ONGLET RENDEZ-VOUS
// ═══════════════════════════════════════════════════════════════════════════════
function RendezVousTab({ prospect }: { prospect: Prospect }) {
  const utils = trpc.useUtils();
  const [showForm, setShowForm] = useState(false);
  const [rdvDate, setRdvDate] = useState("");
  const [rdvHeure, setRdvHeure] = useState("");
  const [rdvNotes, setRdvNotes] = useState("");
  const [rdvType, setRdvType] = useState("presentiel");
  const [selectedRdvId, setSelectedRdvId] = useState<number | null>(null);
  const [editingRdv, setEditingRdv] = useState<any | null>(null);

  const { data: relances = [], isLoading } = trpc.prospects.listRelances.useQuery(
    { prospectId: prospect.id },
    { enabled: !!prospect.id }
  );
  const rdvList = relances.filter((r: any) => r.motif === "rdv_prevu" && r.rdvStatut !== "archive");

  const updateRdvStatutMutation = trpc.prospects.updateRdvStatut.useMutation({
    onSuccess: () => {
      utils.prospects.listRelances.invalidate({ prospectId: prospect.id });
      utils.dashboard.rendezVousSemaine.invalidate();
      toast.success("Rendez-vous archivé");
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const addRelanceMutation = trpc.prospects.addRelance.useMutation({
    onSuccess: () => {
      utils.prospects.listRelances.invalidate({ prospectId: prospect.id });
      utils.prospects.list.invalidate();
      utils.dashboard.stats.invalidate();
      utils.dashboard.rendezVousSemaine.invalidate();
      utils.dashboard.recentActivity.invalidate();
      toast.success(editingRdv ? "Rendez-vous mis à jour" : "Rendez-vous enregistré");
      setShowForm(false);
      setEditingRdv(null);
      setRdvDate(""); setRdvHeure(""); setRdvNotes("");
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const handleEditRdv = (r: any) => {
    // Parse existing notes to pre-fill the form
    const isoM = r.notes?.match(/DATE_ISO:\s*(\d{4}-\d{2}-\d{2})/);
    const heureM = r.notes?.match(/à (\d{2}:\d{2})/);
    const typeM = r.notes?.match(/Type : (Présentiel|Téléphonique|Visio)/);
    const notesM = r.notes?.match(/Notes : ([\s\S]+)$/);
    setRdvDate(isoM ? isoM[1] : "");
    setRdvHeure(heureM ? heureM[1] : "");
    setRdvType(typeM ? (typeM[1] === "Présentiel" ? "presentiel" : typeM[1] === "Téléphonique" ? "telephone" : "visio") : "presentiel");
    setRdvNotes(notesM ? notesM[1].trim() : "");
    setEditingRdv(r);
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!rdvDate || !rdvHeure) { toast.error("Veuillez renseigner la date et l'heure"); return; }
    const rdvInfo = `DATE_ISO: ${rdvDate}\n📅 ${new Date(rdvDate).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} à ${rdvHeure}\nType : ${rdvType === "presentiel" ? "Présentiel" : rdvType === "telephone" ? "Téléphonique" : "Visio"}\nProspect : ${prospect.name}${rdvNotes ? "\nNotes : " + rdvNotes : ""}`;
    addRelanceMutation.mutate({
      prospectId: prospect.id,
      type: rdvType === "telephone" ? "telephone" : "email",
      motif: "rdv_prevu",
      notes: rdvInfo,
      resultat: undefined,
    });
  };

  const envoyerConfirmationRdvMutation = trpc.prospects.envoyerConfirmationRdv.useMutation({
    onSuccess: () => toast.success("Confirmation de rendez-vous envoyée par email"),
    onError: (e) => toast.error(e.message ?? "Erreur lors de l'envoi"),
  });

  const handleSendEmail = (rdv: any) => {
    if (!prospect.email) { toast.error("Ce prospect n'a pas d'adresse email"); return; }
    envoyerConfirmationRdvMutation.mutate({
      prospectId: prospect.id,
      prospectEmail: prospect.email,
      prospectPrenom: prospect.name?.split(' ')[0] || prospect.name || '',
      rdvNotes: rdv.notes ?? '',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rendez-vous prévus</h4>
        <button onClick={() => setShowForm(!showForm)} className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
          <Plus className="w-3 h-3" /> Nouveau RDV
        </button>
      </div>

      {showForm && (
        <div className="bg-muted/40 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Date</label>
              <input type="date" value={rdvDate} onChange={e => setRdvDate(e.target.value)} className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background" style={{ borderColor: "var(--border)" }} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Heure</label>
              <input type="time" value={rdvHeure} onChange={e => setRdvHeure(e.target.value)} className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background" style={{ borderColor: "var(--border)" }} />
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Type</label>
            <div className="flex gap-2">
              {[{ value: "presentiel", label: "Présentiel" }, { value: "telephone", label: "Téléphonique" }, { value: "visio", label: "Visioconférence" }].map(t => (
                <button key={t.value} type="button" onClick={() => setRdvType(t.value)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all"
                  style={{
                    backgroundColor: rdvType === t.value ? "oklch(0.96 0.04 240)" : "transparent",
                    color: rdvType === t.value ? "oklch(0.40 0.15 240)" : "var(--muted-foreground)",
                    borderColor: rdvType === t.value ? "oklch(0.55 0.15 240)" : "var(--border)",
                  }}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
            <textarea value={rdvNotes} onChange={e => setRdvNotes(e.target.value)} rows={2} className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background resize-none" style={{ borderColor: "var(--border)" }} placeholder="Objet du rendez-vous..." />
          </div>
          <div className="flex gap-2">
            <button onClick={handleSubmit} disabled={addRelanceMutation.isPending} className="flex-1 py-1.5 text-xs font-semibold rounded-lg" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
              {addRelanceMutation.isPending ? "Enregistrement..." : editingRdv ? "Mettre à jour" : "Enregistrer le RDV"}
            </button>
            <button onClick={() => { setShowForm(false); setEditingRdv(null); setRdvDate(""); setRdvHeure(""); setRdvNotes(""); }} className="px-3 py-1.5 text-xs rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>Annuler</button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-4"><div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin mx-auto" /></div>
      ) : rdvList.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Aucun rendez-vous prévu</p>
        </div>
      ) : (
        <div className="space-y-2">
          {rdvList.map((r: any, i: number) => (
            <div
              key={r.id || i}
              className="bg-card rounded-xl border border-border overflow-hidden cursor-pointer"
              onClick={() => setSelectedRdvId(selectedRdvId === r.id ? null : r.id)}
            >
              {/* Card header */}
              <div className="flex items-start justify-between p-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                    <span className="text-sm font-semibold text-foreground">Rendez-vous</span>
                    {r.rdvStatut && r.rdvStatut !== "prevu" && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: r.rdvStatut === "effectue" ? "oklch(0.93 0.06 145)" : r.rdvStatut === "annule" ? "oklch(0.93 0.06 25)" : "oklch(0.93 0.01 0)",
                          color: r.rdvStatut === "effectue" ? "oklch(0.40 0.12 145)" : r.rdvStatut === "annule" ? "oklch(0.40 0.12 25)" : "oklch(0.45 0.05 0)",
                        }}>
                        {r.rdvStatut === "effectue" ? "✓ Effectué" : r.rdvStatut === "annule" ? "× Annulé" : "Archivé"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-pre-line">{r.notes?.replace(/^DATE_ISO:.*\n/, "")}</p>
                  <div className="text-[10px] text-muted-foreground mt-1.5">
                    Créé le {new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 text-muted-foreground/50 flex-shrink-0 mt-0.5 transition-transform ${selectedRdvId === r.id ? "rotate-90" : ""}`} />
              </div>

              {/* Inline action panel */}
              {selectedRdvId === r.id && (
                <div className="border-t border-border px-3 py-2 flex flex-wrap gap-1.5" onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => updateRdvStatutMutation.mutate({ id: r.id, rdvStatut: "prevu" })}
                    className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg transition-colors"
                    style={{ backgroundColor: r.rdvStatut === "prevu" || !r.rdvStatut ? "oklch(0.90 0.06 240)" : "oklch(0.95 0.02 240)", color: "oklch(0.35 0.15 240)" }}
                  >
                    <Calendar className="w-3 h-3" /> Planifié
                  </button>
                  <button
                    onClick={() => updateRdvStatutMutation.mutate({ id: r.id, rdvStatut: "effectue" })}
                    className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg transition-colors"
                    style={{ backgroundColor: r.rdvStatut === "effectue" ? "oklch(0.88 0.08 145)" : "oklch(0.95 0.03 145)", color: "oklch(0.35 0.14 145)" }}
                  >
                    <CheckCircle className="w-3 h-3" /> Effectué
                  </button>
                  <button
                    onClick={() => updateRdvStatutMutation.mutate({ id: r.id, rdvStatut: "annule" })}
                    className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg transition-colors"
                    style={{ backgroundColor: r.rdvStatut === "annule" ? "oklch(0.88 0.08 25)" : "oklch(0.95 0.03 25)", color: "oklch(0.40 0.14 25)" }}
                  >
                    <X className="w-3 h-3" /> Annulé
                  </button>
                  <button onClick={() => handleSendEmail(r)} className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg transition-colors"
                    style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                    <Send className="w-3 h-3" /> Email
                  </button>
                  <button
                    onClick={() => { handleEditRdv(r); setSelectedRdvId(null); }}
                    className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg transition-colors"
                    style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.35 0.15 240)" }}
                  >
                    <Pencil className="w-3 h-3" /> Modifier
                  </button>
                  <button
                    onClick={() => updateRdvStatutMutation.mutate({ id: r.id, rdvStatut: "archive" })}
                    className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg transition-colors opacity-60 hover:opacity-100"
                    style={{ backgroundColor: "oklch(0.95 0.01 0)", color: "oklch(0.45 0.05 0)" }}
                  >
                    <Archive className="w-3 h-3" /> Archiver
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="rounded-lg p-3" style={{ backgroundColor: "oklch(0.97 0.04 70)", borderLeft: "3px solid oklch(0.60 0.17 70)" }}>
        <p className="text-xs" style={{ color: "oklch(0.40 0.12 70)" }}>
          Les rendez-vous sont synchronisés avec le Dashboard. Vous pouvez envoyer une confirmation par email.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ONGLET ANALYSE IA
// ═══════════════════════════════════════════════════════════════════════════════
function IaAnalysisTab({ prospect }: { prospect: Prospect }) {
  const nbRelances = prospect.nbRelances ?? 0;
  const status = prospect.status;
  const source = prospect.source;
  const formation = prospect.formation || "Non définie";

  const conversionMap: Record<string, number> = {
    "Nouveau": 25, "Contacté": 40, "Intéressé": 60, "Accord verbal": 75,
    "Docs en attente": 80, "Docs reçus": 90, "Inscrit": 100, "Perdu": 5, "Silencieux": 15,
  };
  const conversionProb = conversionMap[status] ?? 30;

  const recommendations: Record<string, string> = {
    "Nouveau": "Contacter rapidement ce prospect dans les 24h. Un appel téléphonique est recommandé.",
    "Contacté": `Relancer dans 48h si pas de réponse. ${nbRelances > 2 ? "Attention : déjà " + nbRelances + " relances." : "Proposer un RDV."}`,
    "Intéressé": "Envoyer le programme de formation et la liste des documents requis.",
    "Accord verbal": "Envoyer le dossier d'inscription complet et fixer une date limite.",
    "Docs en attente": "Relancer pour obtenir les pièces manquantes.",
    "Docs reçus": "Dossier complet ! Procéder à l'inscription en session.",
    "Inscrit": "Prospect converti en stagiaire. Suivi pédagogique en cours.",
    "Perdu": `Prospect perdu après ${nbRelances} relance(s). Archiver ou tenter une dernière approche.`,
    "Silencieux": "Aucune réponse. Tenter un contact par un autre canal (SMS, email).",
  };
  const recommendation = recommendations[status] ?? "Analyser le profil et définir une stratégie de contact.";

  return (
    <div className="space-y-4">
      <div className="rounded-xl p-4" style={{ backgroundColor: "oklch(0.96 0.04 240)", borderLeft: "3px solid oklch(0.55 0.15 240)" }}>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4" style={{ color: "oklch(0.55 0.15 240)" }} />
          <span className="text-xs font-semibold" style={{ color: "oklch(0.40 0.15 240)" }}>Analyse IA</span>
        </div>
        <p className="text-sm text-foreground">{recommendation}</p>
      </div>

      <div className="bg-muted/40 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-muted-foreground">Score de conversion</span>
          <span className="text-sm font-bold" style={{ color: conversionProb >= 70 ? "oklch(0.40 0.15 145)" : conversionProb >= 40 ? "oklch(0.50 0.17 70)" : "oklch(0.45 0.20 25)" }}>
            {conversionProb}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full" style={{ backgroundColor: "var(--border)" }}>
          <div className="h-2 rounded-full transition-all" style={{
            width: `${conversionProb}%`,
            backgroundColor: conversionProb >= 70 ? "oklch(0.50 0.15 145)" : conversionProb >= 40 ? "oklch(0.60 0.17 70)" : "oklch(0.55 0.20 25)",
          }} />
        </div>
      </div>

      <div className="space-y-2">
        {[
          `Probabilité de conversion : ${conversionProb}%`,
          `Formation souhaitée : ${formation}`,
          `Source d'acquisition : ${source}`,
          nbRelances > 0 ? `${nbRelances} relance(s) effectuée(s)` : "Aucune relance effectuée",
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-2 p-3 bg-muted/40 rounded-lg">
            <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--brand-gold)" }} />
            <span className="text-sm text-foreground">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
