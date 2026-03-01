import { useState } from "react";
import { X, Calendar, MapPin, User, Users, Clock, CheckSquare } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const TYPES_FORMATION = [
  "Initiale Taxi",
  "Initiale VTC",
  "FCO Taxi",
  "FCO VTC",
  "Passerelle BTC",
  "Passerelle VTC→Taxi",
  "Passerelle Taxi→VTC",
  "Recyclage",
  "VMDTR",
  "Capacité de transport",
  "Autre",
];

const STATUTS_SESSION = ["Planifiée", "En cours", "Terminée", "Annulée", "Complète"];

interface SessionFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  session?: {
    id: number;
    titre: string;
    typeFormation: string;
    dateDebut: string;
    dateFin: string;
    heureDebut?: string | null;
    heureFin?: string | null;
    lieu?: string | null;
    formateur?: string | null;
    capaciteMax: number;
    statut: string;
    notes?: string | null;
  };
}

function parseFormations(typeFormation: string): string[] {
  if (!typeFormation) return [];
  return typeFormation.split(",").map(s => s.trim()).filter(Boolean);
}

function formatFormations(selected: string[]): string {
  return selected.join(", ");
}

export default function SessionFormModal({ open, onClose, onSuccess, session }: SessionFormModalProps) {
  const isEdit = !!session;

  const [selectedFormations, setSelectedFormations] = useState<string[]>(
    session?.typeFormation ? parseFormations(session.typeFormation) : ["Initiale Taxi"]
  );

  const [form, setForm] = useState({
    titre: session?.titre ?? "",
    dateDebut: session?.dateDebut ?? "",
    dateFin: session?.dateFin ?? "",
    heureDebut: session?.heureDebut ?? "08:00",
    heureFin: session?.heureFin ?? "17:00",
    lieu: session?.lieu ?? "",
    formateur: session?.formateur ?? "",
    capaciteMax: session?.capaciteMax ?? 12,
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

  const generateAutoTitle = (formations: string[], dateDebut: string) => {
    if (formations.length === 0) return "";
    const formationsStr = formations.length <= 3
      ? formations.join(" / ")
      : formations.slice(0, 2).join(" / ") + ` +${formations.length - 2}`;
    if (dateDebut) {
      const d = new Date(dateDebut);
      const mois = d.toLocaleDateString("fr-FR", { month: "long" });
      const annee = d.getFullYear();
      return `${formationsStr} — ${mois.charAt(0).toUpperCase() + mois.slice(1)} ${annee}`;
    }
    return formationsStr;
  };

  const toggleFormation = (type: string) => {
    setSelectedFormations(prev => {
      let next: string[];
      if (prev.includes(type)) {
        if (prev.length === 1) return prev;
        next = prev.filter(t => t !== type);
      } else {
        next = [...prev, type];
      }
      // Auto-generate title if user hasn't manually edited it or it matches a previous auto-title
      const currentAutoTitle = generateAutoTitle(prev, form.dateDebut);
      if (!form.titre.trim() || form.titre === currentAutoTitle) {
        setForm(f => ({ ...f, titre: generateAutoTitle(next, f.dateDebut) }));
      }
      return next;
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.titre.trim()) e.titre = "Le titre est requis";
    if (!form.dateDebut) e.dateDebut = "La date de début est requise";
    if (!form.dateFin) e.dateFin = "La date de fin est requise";
    if (form.dateFin && form.dateDebut && form.dateFin < form.dateDebut)
      e.dateFin = "La date de fin doit être après la date de début";
    if (form.capaciteMax < 1) e.capaciteMax = "Capacité minimum : 1";
    if (selectedFormations.length === 0) e.formations = "Sélectionnez au moins une formation";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      titre: form.titre.trim(),
      typeFormation: formatFormations(selectedFormations),
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      heureDebut: form.heureDebut || undefined,
      heureFin: form.heureFin || undefined,
      lieu: form.lieu.trim() || undefined,
      formateur: form.formateur.trim() || undefined,
      capaciteMax: form.capaciteMax,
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
      // Auto-generate title when date changes
      if (field === "dateDebut" && typeof value === "string") {
        const currentAutoTitle = generateAutoTitle(selectedFormations, f.dateDebut);
        if (!f.titre.trim() || f.titre === currentAutoTitle) {
          next.titre = generateAutoTitle(selectedFormations, value);
        }
      }
      return next;
    });
  };

  if (!open) return null;

  const isLoading = createMutation.isPending || updateMutation.isPending;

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

          {/* Formations multi-select */}
          <div>
            <label className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5" /> Formations * <span className="text-muted-foreground font-normal">(sélectionnez une ou plusieurs)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TYPES_FORMATION.map(type => {
                const isSelected = selectedFormations.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleFormation(type)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all text-left"
                    style={{
                      borderColor: isSelected ? "var(--brand-navy)" : "var(--border)",
                      backgroundColor: isSelected ? "oklch(0.95 0.03 240)" : "transparent",
                      color: isSelected ? "var(--brand-navy)" : "var(--foreground)",
                    }}
                  >
                    <div
                      className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-colors"
                      style={{
                        backgroundColor: isSelected ? "var(--brand-navy)" : "transparent",
                        border: isSelected ? "none" : "2px solid var(--border)",
                      }}
                    >
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    {type}
                  </button>
                );
              })}
            </div>
            {errors.formations && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.formations}</p>}
            {selectedFormations.length > 1 && (
              <p className="text-xs text-muted-foreground mt-2">
                {selectedFormations.length} formations sélectionnées : {formatFormations(selectedFormations)}
              </p>
            )}
          </div>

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

          {/* Capacité + Statut */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Capacité max *
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={form.capaciteMax}
                onChange={e => set("capaciteMax", parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground"
                style={{ borderColor: errors.capaciteMax ? "var(--color-danger)" : "var(--border)" }}
              />
              {errors.capaciteMax && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.capaciteMax}</p>}
            </div>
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
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set("notes", e.target.value)}
              placeholder="Informations complémentaires..."
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none bg-background text-foreground resize-none"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
              Annuler
            </button>
            <button type="submit" disabled={isLoading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: "var(--brand-navy)" }}>
              {isLoading ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Créer la session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
