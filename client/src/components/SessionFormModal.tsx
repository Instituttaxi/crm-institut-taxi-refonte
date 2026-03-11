import { useState } from "react";
import { X, Calendar, MapPin, User, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const SESSION_TYPES = [
  { value: "initiale", label: "Formation initiale" },
  { value: "continue", label: "Formation continue" },
  { value: "mobilite", label: "Mobilité" },
] as const;

type SessionType = "initiale" | "continue" | "mobilite";

const STATUTS_SESSION = ["Planifiée", "En cours", "Terminée", "Annulée", "Complète"];

// Types FCO avec durée réglementaire automatique
const FCO_TYPES_SESSION = [
  { value: "FCO TAXI", label: "FCO TAXI", duree: 14 },
  { value: "FCO VTC", label: "FCO VTC", duree: 14 },
  { value: "Mobilité 75", label: "Mobilité 75", duree: 35 },
  { value: "Mobilité 92", label: "Mobilité 92", duree: 14 },
] as const;

interface SessionFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  session?: {
    id: number;
    titre: string;
    typeFormation: string;
    typeSession?: string | null;
    dateDebut: string;
    dateFin: string;
    heureDebut?: string | null;
    heureFin?: string | null;
    lieu?: string | null;
    formateur?: string | null;
    capaciteMax: number;
    dureeHeures?: number | null;
    statut: string;
    notes?: string | null;
  };
}



export default function SessionFormModal({ open, onClose, onSuccess, session }: SessionFormModalProps) {
  const isEdit = !!session;

  const [typeSession, setTypeSession] = useState<SessionType>(
    (session?.typeSession as SessionType) ?? "initiale"
  );

  // Type FCO sélectionné (pour sessions continue/mobilite)
  const initFCOType = session?.typeFormation && FCO_TYPES_SESSION.some(t => t.value === session.typeFormation)
    ? session.typeFormation as typeof FCO_TYPES_SESSION[number]["value"]
    : "FCO TAXI";
  const [typeFormationFCO, setTypeFormationFCO] = useState<string>(initFCOType);

  // Durée auto selon type FCO
  const getAutoduree = (ts: SessionType, fcoType: string): string => {
    if (ts === "initiale") return session?.dureeHeures ? String(session.dureeHeures) : "";
    const found = FCO_TYPES_SESSION.find(t => t.value === fcoType);
    return found ? String(found.duree) : "14";
  };

  const [form, setForm] = useState({
    titre: session?.titre ?? "",
    dateDebut: session?.dateDebut ?? "",
    dateFin: session?.dateFin ?? "",
    heureDebut: session?.heureDebut ?? "08:00",
    heureFin: session?.heureFin ?? "17:00",
    lieu: session?.lieu ?? "10 rue de la Sablière 92230 Gennevilliers",
    formateur: session?.formateur ?? "",
    dureeHeures: session?.dureeHeures ? String(session.dureeHeures) : getAutoduree(typeSession, initFCOType),
    statut: session?.statut ?? "Planifiée",
    notes: session?.notes ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const utils = trpc.useUtils();

  const createMutation = trpc.sessions.create.useMutation({
    onSuccess: () => {
      utils.sessions.list.invalidate();
      toast.success("Session créée avec succès !");
      onSuccess();
      onClose();
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const updateMutation = trpc.sessions.update.useMutation({
    onSuccess: () => {
      utils.sessions.list.invalidate();
      toast.success("Session mise à jour !");
      onSuccess();
      onClose();
    },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const generateAutoTitle = (type: SessionType, dateDebut: string) => {
    const label = SESSION_TYPES.find(t => t.value === type)?.label ?? "";
    if (dateDebut) {
      const d = new Date(dateDebut);
      const mois = d.toLocaleDateString("fr-FR", { month: "long" });
      const annee = d.getFullYear();
      return `${label} — ${mois.charAt(0).toUpperCase() + mois.slice(1)} ${annee}`;
    }
    return label;
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.titre.trim()) e.titre = "Le titre est requis";
    if (!form.dateDebut) e.dateDebut = "La date de début est requise";
    if (!form.dateFin) e.dateFin = "La date de fin est requise";
    if (form.dateFin && form.dateDebut && form.dateFin < form.dateDebut)
      e.dateFin = "La date de fin doit être après la date de début";
    if (!typeSession) e.typeSession = "Sélectionnez un type de session";
    if (!form.dureeHeures || parseInt(form.dureeHeures, 10) <= 0) e.dureeHeures = "La durée de la formation est obligatoire.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      titre: form.titre.trim(),
      typeSession,
      typeFormation: typeSession !== "initiale" ? typeFormationFCO : (SESSION_TYPES.find(t => t.value === typeSession)?.label ?? typeSession),
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      heureDebut: form.heureDebut || undefined,
      heureFin: form.heureFin || undefined,
      lieu: form.lieu.trim() || undefined,
      formateur: form.formateur.trim() || undefined,
      dureeHeures: form.dureeHeures ? parseInt(form.dureeHeures, 10) : undefined,
      capaciteMax: 30,
      statut: form.statut,
      notes: form.notes.trim() || undefined,
    };
    if (isEdit && session) {
      updateMutation.mutate({ id: session.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const set = (field: string, value: string | number) => {
    setForm(f => {
      const next = { ...f, [field]: value };
      if (field === "dateDebut" && typeof value === "string") {
        const currentAutoTitle = generateAutoTitle(typeSession, f.dateDebut);
        if (!f.titre.trim() || f.titre === currentAutoTitle) {
          next.titre = generateAutoTitle(typeSession, value);
        }
      }
      return next;
    });
  };

  if (!open) return null;

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const isFCO = typeSession !== "initiale";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-background rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
              <Calendar className="w-4.5 h-4.5" style={{ color: "oklch(0.40 0.15 240)" }} />
            </div>
            <div>
              <h2 className="font-semibold text-foreground text-sm">
                {isEdit ? "Modifier la session" : "Nouvelle session"}
              </h2>
              <p className="text-xs text-muted-foreground">Renseignez les informations de la session</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Titre */}
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Titre de la session *</label>
            <input
              value={form.titre}
              onChange={e => set("titre", e.target.value)}
              placeholder="Ex: Promo Mars 2026"
              className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none transition-colors bg-background text-foreground"
              style={{ borderColor: errors.titre ? "var(--color-danger)" : "var(--border)" }}
            />
            {errors.titre && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.titre}</p>}
          </div>

          {/* Type de session */}
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Type de session *</label>
            <select
              value={typeSession}
              onChange={e => {
                const val = e.target.value as SessionType;
                setTypeSession(val);
                const autoTitle = generateAutoTitle(val, form.dateDebut);
                if (!form.titre.trim() || SESSION_TYPES.some(t => form.titre === generateAutoTitle(t.value as SessionType, form.dateDebut))) {
                  setForm(f => ({ ...f, titre: autoTitle }));
                }
                // Durée auto selon type
                if (val !== "initiale") {
                  const autoduree = getAutoduree(val, typeFormationFCO);
                  setForm(f => ({ ...f, dureeHeures: autoduree }));
                } else {
                  setForm(f => ({ ...f, dureeHeures: "" }));
                }
              }}
              required
              className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
              style={{ borderColor: errors.typeSession ? "var(--color-danger)" : "var(--border)" }}
            >
              {SESSION_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            {errors.typeSession && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.typeSession}</p>}
          </div>

          {/* Type FCO (visible uniquement pour continue/mobilite) */}
          {isFCO && (
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">Type de formation FCO *</label>
              <select
                value={typeFormationFCO}
                onChange={e => {
                  const val = e.target.value;
                  setTypeFormationFCO(val);
                  const found = FCO_TYPES_SESSION.find(t => t.value === val);
                  if (found) setForm(f => ({ ...f, dureeHeures: String(found.duree) }));
                }}
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: "var(--border)" }}
              >
                {FCO_TYPES_SESSION.map(t => (
                  <option key={t.value} value={t.value}>{t.label} — {t.duree}h réglementaires</option>
                ))}
              </select>
            </div>
          )}

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Date début *
              </label>
              <input
                type="date"
                value={form.dateDebut}
                onChange={e => set("dateDebut", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: errors.dateDebut ? "var(--color-danger)" : "var(--border)" }}
              />
              {errors.dateDebut && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.dateDebut}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Date fin *
              </label>
              <input
                type="date"
                value={form.dateFin}
                onChange={e => set("dateFin", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: errors.dateFin ? "var(--color-danger)" : "var(--border)" }}
              />
              {errors.dateFin && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.dateFin}</p>}
            </div>
          </div>

          {/* Heures */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Heure début
              </label>
              <input
                type="time"
                value={form.heureDebut}
                onChange={e => set("heureDebut", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Heure fin
              </label>
              <input
                type="time"
                value={form.heureFin}
                onChange={e => set("heureFin", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>

          {/* Durée — lecture seule pour FCO */}
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Durée (heures){isFCO && <span className="text-muted-foreground font-normal"> — réglementaire</span>}
            </label>
            <input
              type="number"
              min="0"
              value={form.dureeHeures}
              onChange={e => !isFCO && set("dureeHeures", e.target.value)}
              readOnly={isFCO}
              placeholder="Ex: 35"
              className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
              style={{
                borderColor: errors.dureeHeures ? "var(--color-danger)" : "var(--border)",
                backgroundColor: isFCO ? "var(--muted)" : undefined,
                cursor: isFCO ? "not-allowed" : undefined,
              }}
            />
            {errors.dureeHeures && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.dureeHeures}</p>}
          </div>

          {/* Lieu + Formateur */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Lieu
              </label>
              <input
                value={form.lieu}
                onChange={e => set("lieu", e.target.value)}
                placeholder="Ex: Salle A — Paris 11e"
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Formateur
              </label>
              <input
                value={form.formateur}
                onChange={e => set("formateur", e.target.value)}
                placeholder="Nom du formateur"
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>

          {/* Statut */}
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Statut</label>
            <select
              value={form.statut}
              onChange={e => set("statut", e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
              style={{ borderColor: "var(--border)" }}
            >
              {STATUTS_SESSION.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set("notes", e.target.value)}
              rows={3}
              placeholder="Informations complémentaires..."
              className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground resize-none"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl border transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white transition-opacity"
              style={{ backgroundColor: "oklch(0.40 0.15 240)", opacity: isLoading ? 0.7 : 1 }}
            >
              {isLoading ? "Enregistrement..." : (isEdit ? "Enregistrer" : "Créer la session")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
