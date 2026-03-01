import {
  Phone, Mail, MapPin, User, Calendar, Clock, Tag, MessageSquare,
  TrendingUp, UserCheck, Sparkles, ChevronRight, Plus, Edit2, Check, X,
  CalendarPlus, CalendarClock, AlertCircle, CheckCircle2, XCircle, RotateCcw
} from "lucide-react";
import { useState, useMemo } from "react";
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

const rdvStatutConfig: Record<string, { label: string; color: string; bg: string; icon: typeof CheckCircle2 }> = {
  planifie: { label: "Planifié", color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)", icon: CalendarClock },
  confirme: { label: "Confirmé", color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)", icon: CheckCircle2 },
  effectue: { label: "Effectué", color: "oklch(0.40 0.12 145)", bg: "oklch(0.94 0.05 145)", icon: Check },
  annule: { label: "Annulé", color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)", icon: XCircle },
  reporte: { label: "Reporté", color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)", icon: RotateCcw },
};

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
}

const historique = [
  { date: "28/02/2026", action: "Prospect créé", auteur: "Institut Admin" },
  { date: "27/02/2026", action: "Relance téléphonique effectuée", auteur: "Institut Admin" },
  { date: "26/02/2026", action: "Email de présentation envoyé", auteur: "Institut Admin" },
];

function formatDateFr(d: Date | string) {
  const date = new Date(d);
  return date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
function formatTimeFr(d: Date | string) {
  const date = new Date(d);
  return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export default function ProspectSlideOver({ prospect, onClose, onInscrire, onUpdate }: ProspectSlideOverProps) {
  const [activeTab, setActiveTab] = useState<"infos" | "rdv" | "historique" | "ia">("infos");
  const [editingStatus, setEditingStatus] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState(prospect?.notes || "");
  const [showCustomFieldForm, setShowCustomFieldForm] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [customFields, setCustomFields] = useState<{ key: string; label: string; value: string }[]>(
    prospect?.customFields || []
  );

  // RDV state
  const [showRdvForm, setShowRdvForm] = useState(false);
  const [rdvDate, setRdvDate] = useState("");
  const [rdvTime, setRdvTime] = useState("10:00");
  const [rdvObjet, setRdvObjet] = useState("Rendez-vous d'information");
  const [rdvNotes, setRdvNotes] = useState("");
  const [rdvRappel, setRdvRappel] = useState<"15min" | "30min" | "1h" | "2h" | "24h" | "48h">("1h");

  // RDV queries
  const { data: rdvList, isLoading: loadingRdv } = trpc.rdv.list.useQuery(
    { prospectId: prospect?.id },
    { enabled: !!prospect?.id }
  );
  const utils = trpc.useUtils();
  const createRdv = trpc.rdv.create.useMutation({
    onSuccess: () => {
      toast.success("Rendez-vous créé");
      utils.rdv.list.invalidate();
      utils.rdv.stats.invalidate();
      utils.rdv.today.invalidate();
      utils.rdv.upcoming.invalidate();
      utils.rdv.overdue.invalidate();
      setShowRdvForm(false);
      setRdvDate("");
      setRdvTime("10:00");
      setRdvObjet("Rendez-vous d'information");
      setRdvNotes("");
    },
    onError: () => toast.error("Erreur lors de la création du RDV"),
  });
  const updateRdvMut = trpc.rdv.update.useMutation({
    onSuccess: () => {
      toast.success("RDV mis à jour");
      utils.rdv.list.invalidate();
      utils.rdv.stats.invalidate();
      utils.rdv.today.invalidate();
      utils.rdv.upcoming.invalidate();
      utils.rdv.overdue.invalidate();
    },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });
  const deleteRdvMut = trpc.rdv.delete.useMutation({
    onSuccess: () => {
      toast.success("RDV supprimé");
      utils.rdv.list.invalidate();
      utils.rdv.stats.invalidate();
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  if (!prospect) return null;

  const statusCfg = statusOptions.find(s => s.value === prospect.status) || statusOptions[0];

  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;
    const newField = { key: `custom_${Date.now()}`, label: newFieldLabel, value: newFieldValue };
    setCustomFields([...customFields, newField]);
    setNewFieldLabel("");
    setNewFieldValue("");
    setShowCustomFieldForm(false);
    toast.success("Champ ajouté");
  };

  const handleRemoveCustomField = (key: string) => {
    setCustomFields(customFields.filter(f => f.key !== key));
  };

  const handleCreateRdv = () => {
    if (!rdvDate || !rdvObjet.trim()) {
      toast.error("Veuillez remplir la date et l'objet du RDV");
      return;
    }
    const dateRdv = new Date(`${rdvDate}T${rdvTime}:00`);
    createRdv.mutate({
      prospectId: prospect.id,
      dateRdv,
      objet: rdvObjet,
      notes: rdvNotes || undefined,
      rappelAvant: rdvRappel,
    });
  };

  const nextRdv = rdvList?.find(r => r.statut === "planifie" && new Date(r.dateRdv) >= new Date());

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
            <Button
              onClick={() => { onInscrire?.(prospect); onClose(); }}
              className="text-xs font-semibold gap-1.5 px-3 py-1.5 h-auto"
              style={{ backgroundColor: "var(--color-success)", color: "white" }}
            >
              <UserCheck className="w-3.5 h-3.5" /> Inscrire
            </Button>
          )}
        </div>

        {/* Prochain RDV badge */}
        {nextRdv && (
          <div className="mt-2.5 flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
            <CalendarClock className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.40 0.15 240)" }} />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-semibold" style={{ color: "oklch(0.40 0.15 240)" }}>
                Prochain RDV : {formatDateFr(nextRdv.dateRdv)} à {formatTimeFr(nextRdv.dateRdv)}
              </span>
              <span className="text-xs text-muted-foreground ml-2">— {nextRdv.objet}</span>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border px-5 flex-shrink-0">
        {(["infos", "rdv", "historique", "ia"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-3 py-2.5 text-xs font-semibold capitalize border-b-2 -mb-px transition-all relative"
            style={{
              borderColor: activeTab === tab ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab === "ia" ? "Analyse IA" : tab === "historique" ? "Historique" : tab === "rdv" ? "Rendez-vous" : "Informations"}
            {tab === "rdv" && rdvList && rdvList.filter(r => r.statut === "planifie").length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                style={{ backgroundColor: "oklch(0.55 0.15 240)" }}>
                {rdvList.filter(r => r.statut === "planifie").length}
              </span>
            )}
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
                <button onClick={() => setEditingNote(!editingNote)} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-navy)" }}>
                  <Edit2 className="w-3 h-3" /> {editingNote ? "Annuler" : "Modifier"}
                </button>
              </div>
              {editingNote ? (
                <div className="space-y-2">
                  <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background resize-none focus:outline-none"
                    style={{ borderColor: "var(--border)" }} placeholder="Ajouter une note..." />
                  <button onClick={() => { setEditingNote(false); toast.success("Note sauvegardée"); }}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
                    style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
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
                <button onClick={() => setShowCustomFieldForm(!showCustomFieldForm)} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-navy)" }}>
                  <Plus className="w-3 h-3" /> Ajouter un champ
                </button>
              </div>
              {customFields.map((field) => (
                <div key={field.key} className="flex items-center gap-2 mb-2 group">
                  <div className="flex-1 bg-card rounded-lg px-3 py-2">
                    <div className="text-xs text-muted-foreground">{field.label}</div>
                    <div className="text-sm font-medium text-foreground">{field.value || "—"}</div>
                  </div>
                  <button onClick={() => handleRemoveCustomField(field.key)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: "var(--color-danger)" }}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {showCustomFieldForm && (
                <div className="mt-3 space-y-2 p-3 bg-card rounded-lg border border-border">
                  <input type="text" placeholder="Nom du champ (ex: Numéro de dossier)" value={newFieldLabel}
                    onChange={e => setNewFieldLabel(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  <input type="text" placeholder="Valeur" value={newFieldValue}
                    onChange={e => setNewFieldValue(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  <div className="flex gap-2">
                    <button onClick={handleAddCustomField} className="flex-1 py-1.5 text-xs font-semibold rounded-lg"
                      style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>Ajouter</button>
                    <button onClick={() => setShowCustomFieldForm(false)} className="flex-1 py-1.5 text-xs font-semibold rounded-lg border"
                      style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>Annuler</button>
                  </div>
                </div>
              )}
              {customFields.length === 0 && !showCustomFieldForm && (
                <p className="text-xs text-muted-foreground italic">Aucun champ personnalisé. Cliquez sur "Ajouter un champ" pour en créer.</p>
              )}
            </div>
          </>
        )}

        {/* ═══ ONGLET RENDEZ-VOUS ═══ */}
        {activeTab === "rdv" && (
          <>
            {/* Bouton nouveau RDV */}
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rendez-vous</h4>
              <button onClick={() => setShowRdvForm(!showRdvForm)}
                className="text-xs font-semibold flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors"
                style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
                <CalendarPlus className="w-3.5 h-3.5" /> Nouveau RDV
              </button>
            </div>

            {/* Formulaire nouveau RDV */}
            {showRdvForm && (
              <div className="bg-muted/40 rounded-xl p-4 space-y-3 border" style={{ borderColor: "oklch(0.85 0.04 240)" }}>
                <h5 className="text-xs font-semibold" style={{ color: "var(--brand-navy)" }}>Planifier un rendez-vous</h5>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Date</label>
                    <input type="date" value={rdvDate} onChange={e => setRdvDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Heure</label>
                    <input type="time" value={rdvTime} onChange={e => setRdvTime(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Objet</label>
                  <select value={rdvObjet} onChange={e => setRdvObjet(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}>
                    <option>Rendez-vous d'information</option>
                    <option>Rendez-vous d'inscription</option>
                    <option>Rendez-vous de suivi</option>
                    <option>Rendez-vous téléphonique</option>
                    <option>Visite des locaux</option>
                    <option>Remise de documents</option>
                    <option>Autre</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Rappel avant</label>
                  <select value={rdvRappel} onChange={e => setRdvRappel(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}>
                    <option value="15min">15 minutes avant</option>
                    <option value="30min">30 minutes avant</option>
                    <option value="1h">1 heure avant</option>
                    <option value="2h">2 heures avant</option>
                    <option value="24h">24 heures avant (la veille)</option>
                    <option value="48h">48 heures avant</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Notes (optionnel)</label>
                  <textarea value={rdvNotes} onChange={e => setRdvNotes(e.target.value)} rows={2}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background resize-none focus:outline-none"
                    style={{ borderColor: "var(--border)" }} placeholder="Notes complémentaires..." />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleCreateRdv} disabled={createRdv.isPending}
                    className="flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: "var(--brand-navy)", color: "white", opacity: createRdv.isPending ? 0.6 : 1 }}>
                    {createRdv.isPending ? "Création..." : <><CalendarPlus className="w-3.5 h-3.5" /> Créer le RDV</>}
                  </button>
                  <button onClick={() => setShowRdvForm(false)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg border"
                    style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
                    Annuler
                  </button>
                </div>
              </div>
            )}

            {/* Liste des RDV */}
            {loadingRdv ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
                ))}
              </div>
            ) : rdvList && rdvList.length > 0 ? (
              <div className="space-y-2">
                {rdvList.map((rdv) => {
                  const cfg = rdvStatutConfig[rdv.statut] || rdvStatutConfig.planifie;
                  const StatusIcon = cfg.icon;
                  const isPast = new Date(rdv.dateRdv) < new Date() && rdv.statut === "planifie";
                  return (
                    <div key={rdv.id} className="rounded-xl p-3 border transition-all"
                      style={{
                        borderColor: isPast ? "oklch(0.85 0.10 25)" : "var(--border)",
                        backgroundColor: isPast ? "oklch(0.98 0.02 25)" : "var(--card)",
                      }}>
                      <div className="flex items-start justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cfg.bg }}>
                            <StatusIcon className="w-3.5 h-3.5" style={{ color: cfg.color }} />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-foreground">{rdv.objet}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <Calendar className="w-3 h-3" />
                              {formatDateFr(rdv.dateRdv)} à {formatTimeFr(rdv.dateRdv)}
                            </div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                          {cfg.label}
                        </span>
                      </div>
                      {isPast && (
                        <div className="flex items-center gap-1 text-xs font-medium mb-1.5" style={{ color: "oklch(0.45 0.20 25)" }}>
                          <AlertCircle className="w-3 h-3" /> RDV en retard — non effectué
                        </div>
                      )}
                      {rdv.notes && <p className="text-xs text-muted-foreground mt-1">{rdv.notes}</p>}
                      {/* Actions */}
                      {(rdv.statut === "planifie" || rdv.statut === "confirme") && (
                        <div className="flex gap-1.5 mt-2">
                          <button onClick={() => updateRdvMut.mutate({ id: rdv.id, statut: "effectue" })}
                            className="px-2 py-1 text-[10px] font-semibold rounded-md flex items-center gap-1"
                            style={{ backgroundColor: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)" }}>
                            <Check className="w-3 h-3" /> Effectué
                          </button>
                          {rdv.statut === "planifie" && (
                            <button onClick={() => updateRdvMut.mutate({ id: rdv.id, statut: "confirme" })}
                              className="px-2 py-1 text-[10px] font-semibold rounded-md flex items-center gap-1"
                              style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                              <CheckCircle2 className="w-3 h-3" /> Confirmer
                            </button>
                          )}
                          <button onClick={() => updateRdvMut.mutate({ id: rdv.id, statut: "reporte" })}
                            className="px-2 py-1 text-[10px] font-semibold rounded-md flex items-center gap-1"
                            style={{ backgroundColor: "oklch(0.97 0.04 70)", color: "oklch(0.50 0.17 70)" }}>
                            <RotateCcw className="w-3 h-3" /> Reporter
                          </button>
                          <button onClick={() => updateRdvMut.mutate({ id: rdv.id, statut: "annule" })}
                            className="px-2 py-1 text-[10px] font-semibold rounded-md flex items-center gap-1"
                            style={{ backgroundColor: "oklch(0.97 0.04 25)", color: "oklch(0.45 0.20 25)" }}>
                            <XCircle className="w-3 h-3" /> Annuler
                          </button>
                          <button onClick={() => { if (confirm("Supprimer ce RDV ?")) deleteRdvMut.mutate({ id: rdv.id }); }}
                            className="px-2 py-1 text-[10px] font-semibold rounded-md ml-auto"
                            style={{ color: "oklch(0.45 0.20 25)" }}>
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center">
                <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
                  <CalendarClock className="w-6 h-6" style={{ color: "oklch(0.55 0.15 240)" }} />
                </div>
                <p className="text-sm font-semibold text-foreground">Aucun rendez-vous</p>
                <p className="text-xs text-muted-foreground mt-1">Planifiez un RDV pour ce prospect</p>
                <button onClick={() => setShowRdvForm(true)}
                  className="mt-3 text-xs font-semibold flex items-center gap-1 mx-auto px-4 py-2 rounded-lg"
                  style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
                  <CalendarPlus className="w-3.5 h-3.5" /> Planifier un RDV
                </button>
              </div>
            )}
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
            <div className="rounded-xl p-4" style={{ backgroundColor: "oklch(0.96 0.04 240)", borderLeft: "3px solid oklch(0.55 0.15 240)" }}>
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
    </div>
  );
}
