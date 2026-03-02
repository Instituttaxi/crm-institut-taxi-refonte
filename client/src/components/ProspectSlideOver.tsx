import {
  Phone, Mail, MapPin, User, Calendar, Clock, Tag, MessageSquare,
  TrendingUp, UserCheck, Sparkles, ChevronRight, Plus, Edit2, Check, X,
  CalendarPlus, Send, FileText, Paperclip, CheckCircle, Save, BookOpen
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

const statusOptions = [
  { value: "Nouveau", color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" },
  { value: "Contacté", color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  { value: "Intéressé", color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  { value: "Accord verbal", color: "oklch(0.40 0.12 270)", bg: "oklch(0.96 0.04 270)" },
  { value: "Docs en attente", color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
  { value: "Docs reçus", color: "oklch(0.45 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  { value: "Inscrit", color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
  { value: "Silencieux", color: "oklch(0.44 0 0)", bg: "oklch(0.87 0 0)" },
  { value: "Perdu", color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)" },
  { value: "Archivé", color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" },
];

const SOURCES = ["MaFormation", "Google Ads", "Facebook", "Bouche à oreille", "Site web", "Recommandation", "Pôle Emploi", "Appel téléphonique", "Passage spontané", "Recommandation client", "Partenaire", "Autre"];
const FORMATIONS = ["Initiale Taxi", "Initiale VTC", "Passerelle VTC", "FCO Taxi", "FCO VTC", "Mobilité Taxi", "Mobilité VTC"];
const COMMERCIAUX = ["Institut Admin", "Zaineb GHADGHADI", "Lynda ABDAT"];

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
  ville?: string;
  formation?: string;
  priorite?: string;
  nbRelances?: number;
  nbRepositionnements?: number;
  notes?: string;
  dateCreation?: string;
  customFields?: { key: string; label: string; value: string }[];
}

interface ProspectSlideOverProps {
  prospect: Prospect | null;
  onClose: () => void;
  onInscrire?: (prospect: Prospect) => void;
  onUpdate?: (prospect: Prospect) => void;
  onSendDossier?: (prospect: Prospect) => void;
}

const relanceTypes = [
  { value: "telephone", label: "Téléphone", icon: Phone },
  { value: "email", label: "Email", icon: Mail },
  { value: "sms", label: "SMS", icon: MessageSquare },
];
const relanceMotifs = [
  { value: "relance_standard", label: "Relance standard" },
  { value: "documents_manquants", label: "Documents manquants" },
  { value: "financement", label: "Financement" },
  { value: "mise_a_jour_dossier", label: "Mise à jour dossier" },
  { value: "inscription", label: "Inscription" },
];
const relanceResultats = [
  { value: "repondu", label: "Répondu" },
  { value: "pas_repondu", label: "Pas répondu" },
  { value: "messagerie", label: "Messagerie" },
  { value: "rappeler", label: "Rappeler" },
];

const DOCUMENTS_RELANCE = [
  "Pièce d'identité (recto/verso)",
  "Justificatif de domicile (-3 mois)",
  "Permis de conduire",
  "Photo d'identité",
  "RIB",
  "Attestation de droits CPAM",
  "Avis d'imposition",
];

export default function ProspectSlideOver({ prospect, onClose, onInscrire, onUpdate, onSendDossier }: ProspectSlideOverProps) {
  const [activeTab, setActiveTab] = useState<"infos" | "historique" | "rdv" | "ia">("infos");
  const [showSessionPicker, setShowSessionPicker] = useState(false);
  const [showDossierSend, setShowDossierSend] = useState(false);
  const [inscriptionEnCours, setInscriptionEnCours] = useState<number | null>(null);
  const sessionsQuery = trpc.sessions.list.useQuery(undefined, { enabled: showSessionPicker });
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

  // ─── Editable fields state ──────────────────────────────────────────────
  const [editMode, setEditMode] = useState(false);
  const [editPhone, setEditPhone] = useState(prospect?.phone || "");
  const [editEmail, setEditEmail] = useState(prospect?.email || "");
  const [editVille, setEditVille] = useState(prospect?.ville || "");
  const [editSource, setEditSource] = useState(prospect?.source || "");
  const [editCommercial, setEditCommercial] = useState(prospect?.commercial || "");
  const [editFormation, setEditFormation] = useState(prospect?.formation || "");
  const [editPriorite, setEditPriorite] = useState(prospect?.priorite || "moyenne");
  const [editNotes, setEditNotes] = useState(prospect?.notes || "");
  const [showCustomFieldForm, setShowCustomFieldForm] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [customFields, setCustomFields] = useState<{ key: string; label: string; value: string }[]>(
    prospect?.customFields || []
  );

  // Reset edit fields when prospect changes
  useEffect(() => {
    if (prospect) {
      setEditPhone(prospect.phone || "");
      setEditEmail(prospect.email || "");
      setEditVille(prospect.ville || "");
      setEditSource(prospect.source || "");
      setEditCommercial(prospect.commercial || "");
      setEditFormation(prospect.formation || "");
      setEditPriorite(prospect.priorite || "moyenne");
      setEditNotes(prospect.notes || "");
      setCustomFields(prospect.customFields || []);
      setEditMode(false);
    }
  }, [prospect?.id]);

  // Mutation for full prospect update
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

  // Mutation for status change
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
    // Parse name into nom/prenom for the update
    const nameParts = prospect.name.trim().split(/\s+/);
    const prenom = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : undefined;
    const nom = nameParts[nameParts.length - 1];

    updateMutation.mutate({
      id: prospect.id,
      data: {
        nom,
        prenom,
        phone: editPhone,
        email: editEmail || undefined,
        ville: editVille || undefined,
        source: editSource,
        commercial: editCommercial || undefined,
        formation: editFormation || undefined,
        priorite: editPriorite as "haute" | "moyenne" | "basse",
        notes: editNotes || undefined,
        customFields,
      },
    });
  };

  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;
    const newField = {
      key: `custom_${Date.now()}`,
      label: newFieldLabel,
      value: newFieldValue,
    };
    setCustomFields([...customFields, newField]);
    setNewFieldLabel("");
    setNewFieldValue("");
    setShowCustomFieldForm(false);
    toast.success("Champ ajouté");
  };

  const handleRemoveCustomField = (key: string) => {
    setCustomFields(customFields.filter(f => f.key !== key));
  };

  const inputCls = "w-full px-3 py-1.5 text-sm rounded-lg border bg-background focus:outline-none transition-colors";
  const inputStyle = { borderColor: "var(--border)" };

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

        {/* Status badge + actions */}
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
                    onUpdate?.({ ...prospect!, status: s.value });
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
            <>
              <Button
                onClick={() => setShowSessionPicker(!showSessionPicker)}
                className="text-xs font-semibold gap-1.5 px-3 py-1.5 h-auto"
                style={{ backgroundColor: "var(--color-success)", color: "white" }}
              >
                <CalendarPlus className="w-3.5 h-3.5" /> Inscrire en session
              </Button>
              <Button
                onClick={() => setShowDossierSend(!showDossierSend)}
                className="text-xs font-semibold gap-1.5 px-3 py-1.5 h-auto"
                style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
              >
                <Send className="w-3.5 h-3.5" /> Envoyer dossier
              </Button>
            </>
          )}
        </div>

        {/* Session picker dropdown */}
        {showSessionPicker && (
          <div className="mt-3">
            <div className="bg-muted/60 rounded-xl p-3 space-y-2">
              <p className="text-xs font-semibold text-foreground">Choisir une session pour inscrire ce prospect :</p>
              <p className="text-[10px] text-muted-foreground">Le prospect sera automatiquement converti en stagiaire et inscrit dans la session choisie.</p>
              {sessionsQuery.isLoading ? (
                <p className="text-xs text-muted-foreground">Chargement des sessions...</p>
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
                            if (confirm(`Inscrire ${prospect!.name} dans la session "${s.titre}" ?\n\nLe prospect sera converti en stagiaire.`)) {
                              setInscriptionEnCours(s.id);
                              inscrireEnSessionMutation.mutate({
                                prospectId: prospect!.id,
                                sessionId: s.id,
                              });
                            }
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-lg text-xs transition-all flex items-center justify-between gap-2 border"
                          style={{
                            borderColor: "var(--border)",
                            backgroundColor: isLoading ? "oklch(0.95 0.03 240)" : "var(--card)",
                            opacity: isComplet ? 0.5 : 1,
                            cursor: isComplet ? "not-allowed" : "pointer",
                          }}
                        >
                          <div className="flex-1 min-w-0">
                            <span className="font-semibold text-foreground block truncate">{s.titre}</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {s.typeFormation.split(",").map((f: string) => f.trim()).filter(Boolean).map((f: string, i: number) => (
                                <span key={i} className="inline-block px-1.5 py-0.5 rounded text-[9px] font-medium"
                                  style={{ backgroundColor: "oklch(0.95 0.03 240)", color: "oklch(0.40 0.12 240)" }}>
                                  {f}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <span className="text-muted-foreground block">
                              {nbInscrits}/{s.capaciteMax}
                            </span>
                            {isComplet && <span className="text-[9px] font-semibold" style={{ color: "var(--color-danger)" }}>Complet</span>}
                            {isLoading && <span className="text-[9px] font-semibold" style={{ color: "oklch(0.40 0.15 240)" }}>Inscription...</span>}
                          </div>
                        </button>
                      );
                    })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Aucune session disponible. Créez d'abord une session dans l'onglet Sessions.</p>
              )}
            </div>
          </div>
        )}

        {/* Dossier send panel */}
        {showDossierSend && (
          <DossierSendPanel prospect={prospect} onClose={() => setShowDossierSend(false)} />
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border px-5 flex-shrink-0">
        {(["infos", "historique", "rdv", "ia"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-3 py-2.5 text-xs font-semibold capitalize border-b-2 -mb-px transition-all"
            style={{
              borderColor: activeTab === tab ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab === "ia" ? "Analyse IA" : tab === "historique" ? "Relances" : tab === "rdv" ? "Rendez-vous" : "Informations"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {activeTab === "infos" && (
          <>
            {/* Edit mode toggle */}
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fiche prospect</h4>
              <button
                onClick={() => {
                  if (editMode) {
                    handleSaveAll();
                  } else {
                    setEditMode(true);
                  }
                }}
                disabled={updateMutation.isPending}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
                style={{
                  backgroundColor: editMode ? "var(--color-success)" : "var(--brand-navy)",
                  color: "white",
                  opacity: updateMutation.isPending ? 0.7 : 1,
                }}
              >
                {updateMutation.isPending ? (
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : editMode ? (
                  <><Save className="w-3 h-3" /> Sauvegarder</>
                ) : (
                  <><Edit2 className="w-3 h-3" /> Modifier</>
                )}
              </button>
            </div>

            {/* Coordonnées */}
            <div className="bg-muted/40 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Coordonnées</h4>

              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                  <Phone className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">Téléphone</div>
                  {editMode ? (
                    <input type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} className={inputCls} style={inputStyle} />
                  ) : (
                    <div className="text-sm font-medium text-foreground">{prospect.phone}</div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                  <Mail className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">Email</div>
                  {editMode ? (
                    <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className={inputCls} style={inputStyle} />
                  ) : (
                    <div className="text-sm font-medium text-foreground">{prospect.email || "—"}</div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                  <MapPin className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">Ville</div>
                  {editMode ? (
                    <input type="text" value={editVille} onChange={e => setEditVille(e.target.value)} className={inputCls} style={inputStyle} />
                  ) : (
                    <div className="text-sm font-medium text-foreground">{prospect.ville || "—"}</div>
                  )}
                </div>
              </div>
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
                  {editMode ? (
                    <select value={editSource} onChange={e => setEditSource(e.target.value)} className={inputCls} style={inputStyle}>
                      {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <div className="text-sm font-medium text-foreground">{prospect.source}</div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                  <User className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">Commercial</div>
                  {editMode ? (
                    <select value={editCommercial} onChange={e => setEditCommercial(e.target.value)} className={inputCls} style={inputStyle}>
                      <option value="">Non assigné</option>
                      {COMMERCIAUX.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  ) : (
                    <div className="text-sm font-medium text-foreground">{prospect.commercial || "—"}</div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                  <BookOpen className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">Formation visée</div>
                  {editMode ? (
                    <select value={editFormation} onChange={e => setEditFormation(e.target.value)} className={inputCls} style={inputStyle}>
                      <option value="">Non définie</option>
                      {FORMATIONS.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  ) : (
                    <div className="text-sm font-medium text-foreground">{prospect.formation || "—"}</div>
                  )}
                </div>
              </div>

              {editMode && (
                <div>
                  <div className="text-xs text-muted-foreground mb-1.5">Priorité</div>
                  <div className="flex gap-2">
                    {[
                      { value: "haute", label: "Haute", color: "oklch(0.55 0.20 25)", bg: "oklch(0.97 0.04 25)" },
                      { value: "moyenne", label: "Moyenne", color: "oklch(0.60 0.17 70)", bg: "oklch(0.97 0.04 70)" },
                      { value: "basse", label: "Basse", color: "oklch(0.55 0.15 145)", bg: "oklch(0.96 0.04 145)" },
                    ].map(p => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setEditPriorite(p.value)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all"
                        style={{
                          backgroundColor: editPriorite === p.value ? p.bg : "transparent",
                          color: editPriorite === p.value ? p.color : "var(--muted-foreground)",
                          borderColor: editPriorite === p.value ? p.color : "var(--border)",
                        }}
                      >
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
                  { label: "Prochaine relance", value: prospect.relance, color: "var(--foreground)" },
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
              {editMode ? (
                <textarea
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 text-sm rounded-lg border bg-background resize-none focus:outline-none"
                  style={{ borderColor: "var(--border)" }}
                  placeholder="Ajouter une note..."
                />
              ) : (
                <p className="text-sm text-foreground">{prospect.notes || <span className="text-muted-foreground italic">Aucune note</span>}</p>
              )}
            </div>

            {/* Champs personnalisés */}
            <div className="bg-muted/40 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Champs personnalisés</h4>
                <button
                  onClick={() => setShowCustomFieldForm(!showCustomFieldForm)}
                  className="text-xs font-medium flex items-center gap-1"
                  style={{ color: "var(--brand-navy)" }}
                >
                  <Plus className="w-3 h-3" /> Ajouter un champ
                </button>
              </div>

              {customFields.map((field, idx) => (
                <div key={field.key} className="flex items-center gap-2 mb-2 group">
                  <div className="flex-1 bg-card rounded-lg px-3 py-2">
                    <div className="text-xs text-muted-foreground">{field.label}</div>
                    {editMode ? (
                      <input
                        type="text"
                        value={field.value}
                        onChange={e => {
                          const updated = [...customFields];
                          updated[idx] = { ...field, value: e.target.value };
                          setCustomFields(updated);
                        }}
                        className="w-full text-sm font-medium text-foreground bg-transparent border-b border-border focus:outline-none"
                      />
                    ) : (
                      <div className="text-sm font-medium text-foreground">{field.value || "—"}</div>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveCustomField(field.key)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: "var(--color-danger)" }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {showCustomFieldForm && (
                <div className="mt-3 space-y-2 p-3 bg-card rounded-lg border border-border">
                  <input
                    type="text"
                    placeholder="Nom du champ (ex: Numéro de dossier)"
                    value={newFieldLabel}
                    onChange={e => setNewFieldLabel(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <input
                    type="text"
                    placeholder="Valeur"
                    value={newFieldValue}
                    onChange={e => setNewFieldValue(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddCustomField}
                      className="flex-1 py-1.5 text-xs font-semibold rounded-lg"
                      style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
                    >
                      Ajouter
                    </button>
                    <button
                      onClick={() => setShowCustomFieldForm(false)}
                      className="flex-1 py-1.5 text-xs font-semibold rounded-lg border"
                      style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {customFields.length === 0 && !showCustomFieldForm && (
                <p className="text-xs text-muted-foreground italic">Aucun champ personnalisé. Cliquez sur "Ajouter un champ" pour en créer.</p>
              )}
            </div>
          </>
        )}

        {activeTab === "historique" && (
          <RelanceHistoryTab prospect={prospect} />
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
              <p className="text-xs font-medium text-gray-600">Documents du Bloc Inscription :</p>
              {["bulletin_inscription", "convention_formation", "convocation", "reglement_interieur", "programme_formation"].map(docType => (
                <button
                  key={docType}
                  onClick={() => {
                    generateDoc.mutate({
                      type: docType,
                      stagiaireId: showDocGenAfterInscription.stagiaireId,
                      sessionId: showDocGenAfterInscription.sessionId,
                    });
                  }}
                  disabled={generateDoc.isPending}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {docType.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                </button>
              ))}
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowDocGenAfterInscription(null)}
                className="px-3 py-1.5 text-xs rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                Plus tard
              </button>
              <button
                onClick={() => {
                  ["bulletin_inscription", "convention_formation", "convocation", "reglement_interieur", "programme_formation"].forEach(docType => {
                    generateDoc.mutate({
                      type: docType,
                      stagiaireId: showDocGenAfterInscription.stagiaireId,
                      sessionId: showDocGenAfterInscription.sessionId,
                    });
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

// ─── Dossier Send Panel ────────────────────────────────────────────────────────
const DOCUMENTS_REQUIS = [
  "Pièce d'identité (recto/verso)",
  "Justificatif de domicile (-3 mois)",
  "Permis de conduire",
  "Photo d'identité",
  "RIB",
  "Attestation de droits CPAM",
  "Avis d'imposition",
];

// ─── Relance History Tab ──────────────────────────────────────────────────────
function RelanceHistoryTab({ prospect }: { prospect: Prospect }) {
  const utils = trpc.useUtils();
  const { data: relances = [], isLoading } = trpc.prospects.listRelances.useQuery(
    { prospectId: prospect.id },
    { enabled: !!prospect.id }
  );
  const addRelanceMutation = trpc.prospects.addRelance.useMutation({
    onSuccess: () => {
      utils.prospects.listRelances.invalidate({ prospectId: prospect.id });
      utils.prospects.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Relance enregistrée");
      setShowForm(false);
      setFormType("telephone");
      setFormMotif("relance_standard");
      setFormNotes("");
      setFormResultat("");
      setSelectedDocs([]);
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState("telephone");
  const [formMotif, setFormMotif] = useState("relance_standard");
  const [formNotes, setFormNotes] = useState("");
  const [formResultat, setFormResultat] = useState("");
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);

  // When motif changes to documents_manquants, pre-select all docs
  const handleMotifChange = (motif: string) => {
    setFormMotif(motif);
    if (motif === "documents_manquants") {
      setSelectedDocs(DOCUMENTS_RELANCE.slice());
    } else {
      setSelectedDocs([]);
    }
  };

  const toggleDoc = (doc: string) => {
    setSelectedDocs(prev =>
      prev.includes(doc) ? prev.filter(d => d !== doc) : [...prev, doc]
    );
  };

  const handleSubmit = () => {
    // Build notes with selected documents if motif is documents_manquants
    let finalNotes = formNotes;
    if (formMotif === "documents_manquants" && selectedDocs.length > 0) {
      const docsList = selectedDocs.map(d => `- ${d}`).join("\n");
      finalNotes = `Documents demandés :\n${docsList}${formNotes ? "\n\n" + formNotes : ""}`;
    }

    addRelanceMutation.mutate({
      prospectId: prospect.id,
      type: formType,
      motif: formMotif,
      notes: finalNotes || undefined,
      resultat: formResultat || undefined,
    });
  };

  const typeIcons: Record<string, string> = {
    telephone: "📞", email: "📧", sms: "📱", courrier: "📨",
  };
  const resultatColors: Record<string, { color: string; bg: string }> = {
    repondu: { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
    pas_repondu: { color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)" },
    messagerie: { color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
    rappeler: { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  };

  // Generate dynamic mail preview when type is email and motif is documents_manquants
  const mailPreview = formType === "email" && formMotif === "documents_manquants" && selectedDocs.length > 0
    ? `Bonjour ${prospect.name?.split(' ')[0] || ''},\n\nNous revenons vers vous concernant votre inscription à la formation ${prospect.formation || 'Taxi/VTC'}.\n\nAfin de finaliser votre dossier, nous avons besoin des documents suivants :\n${selectedDocs.map(d => `• ${d}`).join('\n')}\n\nMerci de nous les transmettre dans les meilleurs délais.\n\nCordialement,\nInstitut Taxi`
    : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Historique des relances</h4>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
          style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
        >
          <Plus className="w-3 h-3" /> Nouvelle relance
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {showForm && (
        <div className="bg-muted/40 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Type</label>
              <select
                value={formType}
                onChange={e => setFormType(e.target.value)}
                className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background"
                style={{ borderColor: "var(--border)" }}
              >
                {relanceTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Motif</label>
              <select
                value={formMotif}
                onChange={e => handleMotifChange(e.target.value)}
                className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background"
                style={{ borderColor: "var(--border)" }}
              >
                {relanceMotifs.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
          </div>

          {/* Document checkboxes when motif is documents_manquants */}
          {formMotif === "documents_manquants" && (
            <div className="bg-card rounded-lg p-3 border border-border">
              <p className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Documents manquants à demander :
              </p>
              <div className="space-y-1.5">
                {DOCUMENTS_RELANCE.map(doc => (
                  <label key={doc} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedDocs.includes(doc)}
                      onChange={() => toggleDoc(doc)}
                      className="rounded"
                    />
                    <span className="text-xs text-foreground">{doc}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Mail preview when type is email and docs are selected */}
          {mailPreview && (
            <div className="bg-card rounded-lg p-3 border border-border">
              <p className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Aperçu du mail :
              </p>
              <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-sans leading-relaxed bg-muted/40 rounded p-2">
                {mailPreview}
              </pre>
            </div>
          )}

          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Résultat</label>
            <select
              value={formResultat}
              onChange={e => setFormResultat(e.target.value)}
              className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background"
              style={{ borderColor: "var(--border)" }}
            >
              <option value="">-- Sélectionner --</option>
              {relanceResultats.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
            <textarea
              value={formNotes}
              onChange={e => setFormNotes(e.target.value)}
              rows={2}
              className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background resize-none"
              style={{ borderColor: "var(--border)" }}
              placeholder="Détails de la relance..."
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              disabled={addRelanceMutation.isPending}
              className="flex-1 py-1.5 text-xs font-semibold rounded-lg"
              style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
            >
              {addRelanceMutation.isPending ? "Enregistrement..." : "Enregistrer la relance"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 text-xs rounded-lg border"
              style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Liste des relances */}
      {isLoading ? (
        <div className="text-center py-4">
          <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin mx-auto" />
        </div>
      ) : relances.length === 0 ? (
        <div className="text-center py-8">
          <Clock className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Aucune relance enregistrée</p>
          <p className="text-xs text-muted-foreground mt-1">Cliquez sur "Nouvelle relance" pour en ajouter une.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {relances.map((r: any, i: number) => {
            const rCfg = resultatColors[r.resultat] || { color: "var(--muted-foreground)", bg: "var(--muted)" };
            return (
              <div key={r.id || i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                    {typeIcons[r.type] || "📞"}
                  </div>
                  {i < relances.length - 1 && <div className="w-px flex-1 mt-1" style={{ backgroundColor: "var(--border)" }} />}
                </div>
                <div className="pb-3 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-foreground capitalize">{r.type}</span>
                    {r.motif && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                        {relanceMotifs.find(m => m.value === r.motif)?.label || r.motif}
                      </span>
                    )}
                    {r.resultat && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold" style={{ backgroundColor: rCfg.bg, color: rCfg.color }}>
                        {relanceResultats.find(x => x.value === r.resultat)?.label || r.resultat}
                      </span>
                    )}
                  </div>
                  {r.notes && <p className="text-xs text-muted-foreground mt-0.5 whitespace-pre-line">{r.notes}</p>}
                  <div className="text-[10px] text-muted-foreground mt-1">
                    {new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    {r.auteur && ` · ${r.auteur}`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Rendez-vous Tab ──────────────────────────────────────────────────────────
function RendezVousTab({ prospect }: { prospect: Prospect }) {
  const utils = trpc.useUtils();
  const [showForm, setShowForm] = useState(false);
  const [rdvDate, setRdvDate] = useState("");
  const [rdvHeure, setRdvHeure] = useState("");
  const [rdvNotes, setRdvNotes] = useState("");
  const [rdvType, setRdvType] = useState("presentiel");

  // Use relances with motif "rdv" as rendez-vous storage
  const { data: relances = [], isLoading } = trpc.prospects.listRelances.useQuery(
    { prospectId: prospect.id },
    { enabled: !!prospect.id }
  );

  const rdvList = relances.filter((r: any) => r.motif === "rdv_prevu");

  const addRelanceMutation = trpc.prospects.addRelance.useMutation({
    onSuccess: () => {
      utils.prospects.listRelances.invalidate({ prospectId: prospect.id });
      utils.prospects.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Rendez-vous enregistré");
      setShowForm(false);
      setRdvDate("");
      setRdvHeure("");
      setRdvNotes("");
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const handleSubmit = () => {
    if (!rdvDate || !rdvHeure) {
      toast.error("Veuillez renseigner la date et l'heure");
      return;
    }
    const rdvInfo = `📅 ${new Date(rdvDate).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} à ${rdvHeure}\nType : ${rdvType === "presentiel" ? "Présentiel" : rdvType === "telephone" ? "Téléphonique" : "Visio"}\nProspect : ${prospect.name}${rdvNotes ? "\nNotes : " + rdvNotes : ""}`;

    addRelanceMutation.mutate({
      prospectId: prospect.id,
      type: rdvType === "telephone" ? "telephone" : "email",
      motif: "rdv_prevu",
      notes: rdvInfo,
      resultat: undefined,
    });
  };

  const handleSendEmail = (rdv: any) => {
    if (!prospect.email) {
      toast.error("Ce prospect n'a pas d'adresse email");
      return;
    }
    // Extract date info from notes
    const mailBody = `Bonjour ${prospect.name?.split(' ')[0] || ''},\n\nNous vous confirmons votre rendez-vous :\n\n${rdv.notes}\n\nÀ bientôt,\nInstitut Taxi`;
    const mailtoLink = `mailto:${prospect.email}?subject=Confirmation de rendez-vous - Institut Taxi&body=${encodeURIComponent(mailBody)}`;
    window.open(mailtoLink, "_blank");
    toast.success("Ouverture de votre client mail...");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rendez-vous prévus</h4>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
          style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
        >
          <Plus className="w-3 h-3" /> Nouveau RDV
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {showForm && (
        <div className="bg-muted/40 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Date</label>
              <input
                type="date"
                value={rdvDate}
                onChange={e => setRdvDate(e.target.value)}
                className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Heure</label>
              <input
                type="time"
                value={rdvHeure}
                onChange={e => setRdvHeure(e.target.value)}
                className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Type de rendez-vous</label>
            <div className="flex gap-2">
              {[
                { value: "presentiel", label: "Présentiel" },
                { value: "telephone", label: "Téléphonique" },
                { value: "visio", label: "Visioconférence" },
              ].map(t => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setRdvType(t.value)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all"
                  style={{
                    backgroundColor: rdvType === t.value ? "oklch(0.96 0.04 240)" : "transparent",
                    color: rdvType === t.value ? "oklch(0.40 0.15 240)" : "var(--muted-foreground)",
                    borderColor: rdvType === t.value ? "oklch(0.55 0.15 240)" : "var(--border)",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
            <textarea
              value={rdvNotes}
              onChange={e => setRdvNotes(e.target.value)}
              rows={2}
              className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background resize-none"
              style={{ borderColor: "var(--border)" }}
              placeholder="Objet du rendez-vous..."
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              disabled={addRelanceMutation.isPending}
              className="flex-1 py-1.5 text-xs font-semibold rounded-lg"
              style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
            >
              {addRelanceMutation.isPending ? "Enregistrement..." : "Enregistrer le RDV"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 text-xs rounded-lg border"
              style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Liste des rendez-vous */}
      {isLoading ? (
        <div className="text-center py-4">
          <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin mx-auto" />
        </div>
      ) : rdvList.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Aucun rendez-vous prévu</p>
          <p className="text-xs text-muted-foreground mt-1">Cliquez sur "Nouveau RDV" pour planifier un rendez-vous.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {rdvList.map((r: any, i: number) => (
            <div key={r.id || i} className="bg-card rounded-xl p-3 border border-border">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                    <span className="text-sm font-semibold text-foreground">Rendez-vous</span>
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-pre-line">{r.notes}</p>
                  <div className="text-[10px] text-muted-foreground mt-1.5">
                    Créé le {new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                    {r.auteur && ` · ${r.auteur}`}
                  </div>
                </div>
                <button
                  onClick={() => handleSendEmail(r)}
                  className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg transition-colors"
                  style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}
                  title="Envoyer par email"
                >
                  <Send className="w-3 h-3" /> Email
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info */}
      <div className="rounded-lg p-3" style={{ backgroundColor: "oklch(0.97 0.04 70)", borderLeft: "3px solid oklch(0.60 0.17 70)" }}>
        <p className="text-xs" style={{ color: "oklch(0.40 0.12 70)" }}>
          Les rendez-vous sont synchronisés avec le Dashboard. Vous pouvez envoyer une confirmation par email directement depuis cette fiche.
        </p>
      </div>
    </div>
  );
}

// ─── IA Analysis Tab ──────────────────────────────────────────────────────────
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
    "Nouveau": "Contacter rapidement ce prospect dans les 24h. Un appel téléphonique est recommandé pour qualifier le besoin.",
    "Contacté": `Relancer dans 48h si pas de réponse. ${nbRelances > 2 ? "Attention : déjà " + nbRelances + " relances, envisager un repositionnement." : "Proposer un RDV pour présenter la formation."} `,
    "Intéressé": "Le prospect est intéressé ! Envoyer le programme de formation et la liste des documents requis.",
    "Accord verbal": "Accord verbal obtenu. Envoyer le dossier d'inscription complet et fixer une date limite de retour.",
    "Docs en attente": "Documents en attente. Relancer pour obtenir les pièces manquantes. Vérifier la complétude du dossier.",
    "Docs reçus": "Dossier complet ! Procéder à l'inscription en session et générer les documents Qualiopi.",
    "Inscrit": "Prospect converti en stagiaire. Suivi pédagogique en cours.",
    "Perdu": `Prospect perdu après ${nbRelances} relance(s). Archiver ou tenter une dernière approche différente.`,
    "Silencieux": "Aucune réponse depuis plusieurs relances. Tenter un contact par un autre canal (SMS, email).",
  };
  const recommendation = recommendations[status] ?? "Analyser le profil du prospect et définir une stratégie de contact.";

  const insights = [
    `Probabilité de conversion : ${conversionProb}%`,
    `Formation souhaitée : ${formation}`,
    `Source d'acquisition : ${source}`,
    nbRelances > 0 ? `${nbRelances} relance(s) effectuée(s)` : "Aucune relance effectuée",
  ];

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
          <div
            className="h-2 rounded-full transition-all"
            style={{
              width: `${conversionProb}%`,
              backgroundColor: conversionProb >= 70 ? "oklch(0.50 0.15 145)" : conversionProb >= 40 ? "oklch(0.60 0.17 70)" : "oklch(0.55 0.20 25)",
            }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {insights.map((item, i) => (
          <div key={i} className="flex items-center gap-2 p-3 bg-muted/40 rounded-lg">
            <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--brand-gold)" }} />
            <span className="text-sm text-foreground">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dossier Send Panel ──────────────────────────────────────────────────────
function DossierSendPanel({ prospect, onClose }: { prospect: Prospect; onClose: () => void }) {
  const [selectedDocs, setSelectedDocs] = useState<string[]>(DOCUMENTS_REQUIS.slice());
  const [includeFlyer, setIncludeFlyer] = useState(true);
  const [message, setMessage] = useState(
    `Bonjour ${prospect.name?.split(' ')[0] || ''},\n\nSuite à notre échange, veuillez trouver ci-joint le programme de formation ${prospect.formation || 'Taxi/VTC'} ainsi que la liste des documents à fournir pour finaliser votre inscription.\n\nDocuments requis :\n${DOCUMENTS_REQUIS.map(d => `• ${d}`).join('\n')}\n\nMerci de nous retourner ces documents complétés dans les meilleurs délais.\n\nCordialement,\nInstitut Taxi`
  );
  const [sending, setSending] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const createDossier = trpc.dossier.create.useMutation();

  const toggleDoc = (doc: string) => {
    setSelectedDocs(prev =>
      prev.includes(doc) ? prev.filter(d => d !== doc) : [...prev, doc]
    );
  };

  // Update message when selected docs change
  useEffect(() => {
    const docsList = selectedDocs.map(d => `• ${d}`).join('\n');
    setMessage(
      `Bonjour ${prospect.name?.split(' ')[0] || ''},\n\nSuite à notre échange, veuillez trouver ci-joint le programme de formation ${prospect.formation || 'Taxi/VTC'} ainsi que la liste des documents à fournir pour finaliser votre inscription.\n\nDocuments requis :\n${docsList}\n\nMerci de nous retourner ces documents complétés dans les meilleurs délais.\n\nCordialement,\nInstitut Taxi`
    );
  }, [selectedDocs]);

  const handleSend = async () => {
    if (!prospect.email) {
      toast.error("Ce prospect n'a pas d'adresse email");
      return;
    }
    setSending(true);
    try {
      const result = await createDossier.mutateAsync({
        prospectId: prospect.id,
        formation: prospect.formation || undefined,
        documentsRequis: selectedDocs,
        message,
        flyerUrl: includeFlyer ? undefined : undefined,
      });
      const link = `${window.location.origin}/dossier/${result.token}`;
      setGeneratedLink(link);
      await navigator.clipboard.writeText(link).catch(() => {});
      toast.success("Lien du formulaire généré et copié !");
    } catch {
      toast.error("Erreur lors de la création du dossier");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="px-5 pb-3">
      <div className="bg-muted/60 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5" /> Envoyer le dossier d'inscription
          </p>
          <button onClick={onClose} className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted">
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeFlyer}
            onChange={() => setIncludeFlyer(!includeFlyer)}
            className="rounded"
          />
          <Paperclip className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-foreground">Joindre le flyer de la session</span>
        </label>

        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> Documents à fournir :
          </p>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {DOCUMENTS_REQUIS.map(doc => (
              <label key={doc} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedDocs.includes(doc)}
                  onChange={() => toggleDoc(doc)}
                  className="rounded"
                />
                <span className="text-xs text-foreground">{doc}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Message :</p>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 text-xs rounded-lg border bg-background resize-none focus:outline-none"
            style={{ borderColor: "var(--border)" }}
          />
        </div>

        <Button
          onClick={handleSend}
          disabled={sending || !prospect.email}
          className="w-full text-xs font-semibold gap-1.5"
          style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
        >
          {sending ? (
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <><Send className="w-3.5 h-3.5" /> Envoyer à {prospect.email || 'aucun email'}</>
          )}
        </Button>
        {!prospect.email && (
          <p className="text-xs text-center" style={{ color: "var(--color-danger)" }}>Ce prospect n'a pas d'email renseigné</p>
        )}

        {generatedLink && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 space-y-2">
            <p className="text-xs font-semibold text-green-800 flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> Lien du formulaire généré
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={generatedLink}
                className="flex-1 text-xs px-2 py-1.5 rounded border bg-white truncate"
                onClick={e => (e.target as HTMLInputElement).select()}
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedLink);
                  toast.success("Lien copié !");
                }}
                className="text-xs font-medium px-2 py-1.5 rounded bg-green-600 text-white hover:bg-green-700"
              >
                Copier
              </button>
            </div>
            <p className="text-xs text-green-700">
              Envoyez ce lien au prospect par email ou SMS. Il pourra y déposer ses documents directement.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
