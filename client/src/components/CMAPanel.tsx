import { useState } from "react";
import { X, Award, Save, Send, Plus, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface CMAPanelProps {
  inscriptionId: number;
  sessionId: number;
  stagiaireNom: string;
  /** Données initiales de l'inscription */
  inscription: {
    statutCMA?: string | null;
    numeroCMA?: string | null;
    datePaiementCMA?: string | null;
    dateEnvoiCMA?: string | null;
    dateValidationCMA?: string | null;
    commentaireCMA?: string | null;
  };
  onClose: () => void;
}

const STATUTS_CMA = [
  { value: "Non initié",       color: "oklch(0.45 0.20 25)",  bg: "oklch(0.97 0.03 25)" },
  { value: "En attente",       color: "oklch(0.50 0.00 0)",   bg: "oklch(0.97 0.01 0)" },
  { value: "En cours",         color: "oklch(0.45 0.12 70)",  bg: "oklch(0.97 0.04 70)" },
  { value: "Validé CMA",       color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
  { value: "Payé traitement",  color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  { value: "Dossier complexe", color: "oklch(0.35 0.15 290)", bg: "oklch(0.93 0.06 290)" },
] as const;

export default function CMAPanel({ inscriptionId, sessionId, stagiaireNom, inscription, onClose }: CMAPanelProps) {
  const utils = trpc.useUtils();

  const [statutCMA, setStatutCMA] = useState(inscription.statutCMA ?? "Non initié");
  const [numeroCMA, setNumeroCMA] = useState(inscription.numeroCMA ?? "");
  const [datePaiementCMA, setDatePaiementCMA] = useState(inscription.datePaiementCMA ?? "");
  const [dateEnvoiCMA, setDateEnvoiCMA] = useState(inscription.dateEnvoiCMA ?? "");
  const [dateValidationCMA, setDateValidationCMA] = useState(inscription.dateValidationCMA ?? "");
  const [commentaireCMA, setCommentaireCMA] = useState(inscription.commentaireCMA ?? "");
  const [saving, setSaving] = useState(false);

  // Notes CMA
  const [newNote, setNewNote] = useState("");
  const { data: notes = [], refetch: refetchNotes } = trpc.sessions.listNotesCMA.useQuery({ inscriptionId });

  const updateMutation = trpc.sessions.updateInscriptionCMA.useMutation({
    onSuccess: () => {
      toast.success("CMA mis à jour");
      utils.sessions.getById.invalidate({ id: sessionId });
      setSaving(false);
    },
    onError: (e) => { toast.error(e.message); setSaving(false); },
  });

  const addNoteMutation = trpc.sessions.addNoteCMA.useMutation({
    onSuccess: () => {
      toast.success("Note ajoutée");
      refetchNotes();
      setNewNote("");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteNoteMutation = trpc.sessions.deleteNoteCMA.useMutation({
    onSuccess: () => { refetchNotes(); },
    onError: (e) => toast.error(e.message),
  });

  function handleSave() {
    setSaving(true);
    updateMutation.mutate({
      inscriptionId,
      statutCMA: statutCMA || undefined,
      numeroCMA: numeroCMA || undefined,
      datePaiementCMA: datePaiementCMA || undefined,
      dateEnvoiCMA: dateEnvoiCMA || undefined,
      dateValidationCMA: dateValidationCMA || undefined,
      commentaireCMA: commentaireCMA || undefined,
    });
  }

  function handleAddNote() {
    if (!newNote.trim()) return;
    addNoteMutation.mutate({ inscriptionId, contenu: newNote.trim() });
  }

  const currentStatutCfg = STATUTS_CMA.find(s => s.value === statutCMA) ?? STATUTS_CMA[0];

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md h-full bg-background shadow-2xl flex flex-col overflow-hidden"
        style={{ borderLeft: "1px solid var(--border)" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "oklch(0.94 0.05 145)" }}>
              <Award className="w-4.5 h-4.5" style={{ color: "oklch(0.35 0.15 145)" }} />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-foreground">Dossier CMA</h3>
              <p className="text-xs text-muted-foreground">{stagiaireNom}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Statut CMA */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Statut CMA</label>
            <div className="grid grid-cols-2 gap-2">
              {STATUTS_CMA.map(s => (
                <button key={s.value} onClick={() => setStatutCMA(s.value)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left"
                  style={{
                    backgroundColor: statutCMA === s.value ? s.bg : "transparent",
                    color: statutCMA === s.value ? s.color : "var(--muted-foreground)",
                    borderColor: statutCMA === s.value ? s.color : "var(--border)",
                    fontWeight: statutCMA === s.value ? 700 : 500,
                  }}>
                  {s.value}
                </button>
              ))}
            </div>
          </div>

          {/* Numéro CMA */}
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Numéro de carte professionnelle</label>
            <input value={numeroCMA} onChange={e => setNumeroCMA(e.target.value)}
              placeholder="Ex: 2026-TAXI-XXXXX"
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
              style={{ borderColor: "var(--border)" }} />
          </div>

          {/* Dates CMA */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Dates clés</label>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Date paiement traitement CMA</label>
                <input type="date" value={datePaiementCMA} onChange={e => setDatePaiementCMA(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Date envoi dossier CMA</label>
                <input type="date" value={dateEnvoiCMA} onChange={e => setDateEnvoiCMA(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Date validation CMA</label>
                <input type="date" value={dateValidationCMA} onChange={e => setDateValidationCMA(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }} />
              </div>
            </div>
          </div>

          {/* Commentaire */}
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Commentaire</label>
            <textarea value={commentaireCMA} onChange={e => setCommentaireCMA(e.target.value)}
              rows={3} placeholder="Notes sur le dossier CMA..."
              className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none resize-none"
              style={{ borderColor: "var(--border)" }} />
          </div>

          {/* Notes horodatées */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Journal de suivi ({notes.length})</label>

            {/* Ajouter une note */}
            <div className="flex gap-2">
              <input value={newNote} onChange={e => setNewNote(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAddNote(); } }}
                placeholder="Ajouter une note de suivi..."
                className="flex-1 px-3 py-2 text-xs rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }} />
              <button onClick={handleAddNote} disabled={!newNote.trim() || addNoteMutation.isPending}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                style={{ backgroundColor: "oklch(0.45 0.18 145)" }}>
                <Send className="w-4 h-4" />
              </button>
            </div>

            {/* Liste des notes */}
            {notes.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-3">Aucune note de suivi</p>
            ) : (
              <div className="space-y-2">
                {notes.map(note => (
                  <div key={note.id} className="flex gap-2 p-3 rounded-xl"
                    style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground">{note.contenu}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(note.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                          {" à "}
                          {new Date(note.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {note.auteur && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                            style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                            {note.auteur}
                          </span>
                        )}
                      </div>
                    </div>
                    <button onClick={() => deleteNoteMutation.mutate({ id: note.id })}
                      disabled={deleteNoteMutation.isPending}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-red-50 transition-colors flex-shrink-0">
                      <Trash2 className="w-3 h-3" style={{ color: "var(--color-danger)" }} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 px-5 py-4 border-t" style={{ borderColor: "var(--border)" }}>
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
