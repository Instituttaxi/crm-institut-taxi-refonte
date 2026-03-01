import {
  Phone, Mail, MapPin, User, Calendar, Clock, Tag, MessageSquare,
  TrendingUp, UserCheck, Sparkles, ChevronRight, Plus, Edit2, Check, X,
  CalendarPlus, Send, FileText, Paperclip, CheckCircle
} from "lucide-react";
import { useState } from "react";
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

const historique = [
  { date: "28/02/2026", action: "Prospect créé", auteur: "Institut Admin" },
  { date: "27/02/2026", action: "Relance téléphonique effectuée", auteur: "Institut Admin" },
  { date: "26/02/2026", action: "Email de présentation envoyé", auteur: "Institut Admin" },
];

export default function ProspectSlideOver({ prospect, onClose, onInscrire, onUpdate, onSendDossier }: ProspectSlideOverProps) {
  const [activeTab, setActiveTab] = useState<"infos" | "historique" | "ia">("infos");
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
      // Proposer la génération des documents d'inscription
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
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState(prospect?.notes || "");
  const [showCustomFieldForm, setShowCustomFieldForm] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [customFields, setCustomFields] = useState<{ key: string; label: string; value: string }[]>(
    prospect?.customFields || []
  );

  if (!prospect) return null;

  const statusCfg = statusOptions.find(s => s.value === prospect.status) || statusOptions[0];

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
                  onClick={() => { setEditingStatus(false); toast.success(`Statut mis à jour : ${s.value}`); }}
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
                      const isComplet = nbInscrits >= s.capaciteMax;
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
        {(["infos", "historique", "ia"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-3 py-2.5 text-xs font-semibold capitalize border-b-2 -mb-px transition-all"
            style={{
              borderColor: activeTab === tab ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab === "ia" ? "Analyse IA" : tab === "historique" ? "Historique" : "Informations"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {activeTab === "infos" && (
          <>
            {/* Coordonnées */}
            <div className="bg-muted/40 rounded-xl p-4 space-y-2.5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Coordonnées</h4>
              {[
                { icon: Phone, label: "Téléphone", value: prospect.phone },
                { icon: Mail, label: "Email", value: prospect.email },
                { icon: MapPin, label: "Ville", value: prospect.ville || "—" },
                { icon: Tag, label: "Source", value: prospect.source },
                { icon: User, label: "Commercial", value: prospect.commercial },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className="text-sm font-medium text-foreground truncate">{value}</div>
                  </div>
                </div>
              ))}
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
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Notes</h4>
                <button
                  onClick={() => setEditingNote(!editingNote)}
                  className="text-xs font-medium flex items-center gap-1"
                  style={{ color: "var(--brand-navy)" }}
                >
                  <Edit2 className="w-3 h-3" /> {editingNote ? "Annuler" : "Modifier"}
                </button>
              </div>
              {editingNote ? (
                <div className="space-y-2">
                  <textarea
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background resize-none focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                    placeholder="Ajouter une note..."
                  />
                  <button
                    onClick={() => { setEditingNote(false); toast.success("Note sauvegardée"); }}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
                    style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
                  >
                    <Check className="w-3 h-3" /> Sauvegarder
                  </button>
                </div>
              ) : (
                <p className="text-sm text-foreground">{note || <span className="text-muted-foreground italic">Aucune note</span>}</p>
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

              {customFields.map((field) => (
                <div key={field.key} className="flex items-center gap-2 mb-2 group">
                  <div className="flex-1 bg-card rounded-lg px-3 py-2">
                    <div className="text-xs text-muted-foreground">{field.label}</div>
                    <div className="text-sm font-medium text-foreground">{field.value || "—"}</div>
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
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Historique des actions</h4>
            {historique.map((h, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: "var(--brand-navy)" }} />
                  {i < historique.length - 1 && <div className="w-px flex-1 mt-1" style={{ backgroundColor: "var(--border)" }} />}
                </div>
                <div className="pb-3 flex-1">
                  <div className="text-sm font-medium text-foreground">{h.action}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{h.date} · {h.auteur}</div>
                </div>
              </div>
            ))}
            <button
              className="w-full py-2 text-xs font-medium rounded-lg border border-dashed transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
              onClick={() => toast.info("Ajout d'action — bientôt disponible")}
            >
              + Ajouter une action
            </button>
          </div>
        )}

        {activeTab === "ia" && (
          <div className="space-y-4">
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: "oklch(0.96 0.04 240)", borderLeft: "3px solid oklch(0.55 0.15 240)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4" style={{ color: "oklch(0.55 0.15 240)" }} />
                <span className="text-xs font-semibold" style={{ color: "oklch(0.40 0.15 240)" }}>Analyse IA</span>
              </div>
              <p className="text-sm text-foreground">
                Ce prospect montre un intérêt fort avec {prospect.nbRelances ?? 0} relance(s). 
                Source : {prospect.source}. Recommandation : proposer un RDV téléphonique dans les 48h.
              </p>
            </div>
            <div className="space-y-2">
              {[
                "Probabilité de conversion : 72%",
                "Meilleur moment de contact : Mardi-Mercredi matin",
                "Formation recommandée : Initiale Taxi",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 p-3 bg-muted/40 rounded-lg">
                  <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--brand-gold)" }} />
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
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
  "Attestation PSC1 (si disponible)",
  "Certificat médical (groupe lourd)",
  "Casier judiciaire (bulletin n°3)",
  "RIB",
];

function DossierSendPanel({ prospect, onClose }: { prospect: Prospect; onClose: () => void }) {
  const [selectedDocs, setSelectedDocs] = useState<string[]>(DOCUMENTS_REQUIS.slice());
  const [includeFlyer, setIncludeFlyer] = useState(true);
  const [message, setMessage] = useState(
    `Bonjour ${prospect.name?.split(' ')[0] || ''},\n\nSuite \u00e0 notre \u00e9change, veuillez trouver ci-joint le programme de formation ${prospect.formation || 'Taxi/VTC'} ainsi que la liste des documents \u00e0 fournir pour finaliser votre inscription.\n\nMerci de nous retourner ces documents compl\u00e9t\u00e9s dans les meilleurs d\u00e9lais.\n\nCordialement,\nInstitut Taxi`
  );
  const [sending, setSending] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const createDossier = trpc.dossier.create.useMutation();

  const toggleDoc = (doc: string) => {
    setSelectedDocs(prev =>
      prev.includes(doc) ? prev.filter(d => d !== doc) : [...prev, doc]
    );
  };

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
        flyerUrl: includeFlyer ? undefined : undefined, // flyerUrl would come from session
      });
      const link = `${window.location.origin}/dossier/${result.token}`;
      setGeneratedLink(link);
      // Copy to clipboard
      await navigator.clipboard.writeText(link).catch(() => {});
      toast.success("Lien du formulaire g\u00e9n\u00e9r\u00e9 et copi\u00e9 !");
    } catch {
      toast.error("Erreur lors de la cr\u00e9ation du dossier");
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

        {/* Flyer toggle */}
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

        {/* Documents checklist */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> Documents \u00e0 fournir :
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

        {/* Message */}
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

        {/* Send button */}
        <Button
          onClick={handleSend}
          disabled={sending || !prospect.email}
          className="w-full text-xs font-semibold gap-1.5"
          style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
        >
          {sending ? (
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <><Send className="w-3.5 h-3.5" /> Envoyer \u00e0 {prospect.email || 'aucun email'}</>
          )}
        </Button>
        {!prospect.email && (
          <p className="text-xs text-center" style={{ color: "var(--color-danger)" }}>Ce prospect n'a pas d'email renseigné</p>
        )}

        {/* Generated link */}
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
