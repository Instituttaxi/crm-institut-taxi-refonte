import { useState, useRef } from "react";
import {
  X, Calendar, MapPin, User, Users, Clock, CheckCircle2,
  XCircle, UserPlus, Trash2, Edit2, AlertCircle, Upload, FileImage, Trash, ExternalLink,
  FileText, Download, Eye, Loader2, ChevronDown, ChevronRight,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import SessionFormModal from "./SessionFormModal";

const STATUT_SESSION_COLORS: Record<string, { color: string; bg: string }> = {
  "Planifiée": { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "En cours": { color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
  "Terminée": { color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
  "Annulée": { color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.03 25)" },
  "Complète": { color: "oklch(0.40 0.12 270)", bg: "oklch(0.96 0.04 270)" },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

interface SessionSlideOverProps {
  sessionId: number | null;
  onClose: () => void;
  onDeleted: () => void;
}

export default function SessionSlideOver({ sessionId, onClose, onDeleted }: SessionSlideOverProps) {
  const [showEdit, setShowEdit] = useState(false);
  const [showInscription, setShowInscription] = useState(false);
  const [searchStagiaire, setSearchStagiaire] = useState("");

  const utils = trpc.useUtils();

  const { data: session, isLoading } = trpc.sessions.getById.useQuery(
    { id: sessionId! },
    { enabled: !!sessionId }
  );

  const { data: allStagiaires } = trpc.stagiaires.list.useQuery(undefined, { enabled: showInscription });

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

  const presenceMutation = trpc.sessions.marquerPresence.useMutation({
    onSuccess: () => {
      utils.sessions.getById.invalidate({ id: sessionId! });
    },
    onError: (e) => toast.error("Erreur : " + e.message),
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
  const nbInscrits = session?.inscrits?.length ?? 0;
  const tauxRemplissage = session ? Math.round((nbInscrits / session.capaciteMax) * 100) : 0;

  // Stagiaires déjà inscrits (pour filtrer la liste)
  const inscritIds = new Set(session?.inscrits?.map(i => i.stagiaire.id) ?? []);

  const stagiairesDisponibles = (allStagiaires ?? []).filter(s => {
    if (inscritIds.has(s.id)) return false;
    if (!searchStagiaire.trim()) return true;
    const q = searchStagiaire.toLowerCase();
    return `${s.prenom ?? ""} ${s.nom}`.toLowerCase().includes(q) ||
      (s.phone ?? "").includes(q);
  });

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg bg-background shadow-2xl flex flex-col"
        style={{ borderLeft: "1px solid var(--border)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0"
          style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
              <Calendar className="w-4.5 h-4.5" style={{ color: "oklch(0.40 0.15 240)" }} />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-foreground line-clamp-1">
                {isLoading ? "Chargement..." : session?.titre ?? "Session"}
              </h2>
              <div className="flex flex-wrap gap-1 mt-0.5">
                {session?.typeFormation?.split(",").map((f: string) => f.trim()).filter(Boolean).map((f: string, i: number) => (
                  <span key={i} className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium"
                    style={{ backgroundColor: "oklch(0.95 0.03 240)", color: "oklch(0.40 0.12 240)" }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowEdit(true)}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
              <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button
              onClick={() => { if (confirm("Supprimer cette session ?")) deleteMutation.mutate({ id: sessionId }); }}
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
              {/* Statut + Remplissage */}
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: statutStyle.bg, color: statutStyle.color }}>
                  {session.statut}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Remplissage</span>
                    <span className="font-semibold text-foreground">{nbInscrits} / {session.capaciteMax}</span>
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
                {session.lieu && (
                  <InfoRow icon={MapPin} label="Lieu">{session.lieu}</InfoRow>
                )}
                {session.formateur && (
                  <InfoRow icon={User} label="Formateur">{session.formateur}</InfoRow>
                )}
                <InfoRow icon={Users} label="Capacité">{session.capaciteMax} stagiaires max</InfoRow>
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

              {/* Flyer commercial */}
              <FlyerSection sessionId={sessionId} flyerUrl={(session as any).flyerUrl} onUpdate={() => utils.sessions.getById.invalidate({ id: sessionId })} />

              {/* Liste inscrits */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    Stagiaires inscrits ({nbInscrits})
                  </h3>
                  {nbInscrits < session.capaciteMax && (
                    <button
                      onClick={() => setShowInscription(v => !v)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: "var(--brand-navy)" }}>
                      <UserPlus className="w-3.5 h-3.5" />
                      Inscrire
                    </button>
                  )}
                  {nbInscrits >= session.capaciteMax && (
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg"
                      style={{ backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)" }}>
                      <AlertCircle className="w-3 h-3" /> Session complète
                    </span>
                  )}
                </div>

                {/* Recherche + sélection stagiaire */}
                {showInscription && (
                  <div className="mb-3 rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                    <div className="p-3 border-b" style={{ borderColor: "var(--border)" }}>
                      <input
                        value={searchStagiaire}
                        onChange={e => setSearchStagiaire(e.target.value)}
                        placeholder="Rechercher un stagiaire..."
                        className="w-full px-3 py-2 rounded-lg text-sm border outline-none bg-background text-foreground"
                        style={{ borderColor: "var(--border)" }}
                        autoFocus
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {stagiairesDisponibles.length === 0 ? (
                        <p className="text-xs text-muted-foreground text-center py-4">
                          {searchStagiaire ? "Aucun résultat" : "Tous les stagiaires sont déjà inscrits"}
                        </p>
                      ) : (
                        stagiairesDisponibles.map(s => (
                          <button
                            key={s.id}
                            onClick={() => inscrireMutation.mutate({ sessionId: session.id, stagiaireId: s.id })}
                            disabled={inscrireMutation.isPending}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                          >
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                              style={{ backgroundColor: "var(--brand-navy)" }}>
                              {(s.prenom?.[0] ?? s.nom[0]).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-semibold text-foreground truncate">
                                {s.prenom} {s.nom}
                              </div>
                              <div className="text-xs text-muted-foreground">{s.financement}</div>
                            </div>
                            <UserPlus className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Liste inscrits */}
                {session.inscrits && session.inscrits.length > 0 ? (
                  <div className="space-y-2">
                    {session.inscrits.map(({ inscription, stagiaire }) => {
                      const isPresent = inscription.present;
                      const statPres = inscription.statutPresence;
                      return (
                        <div key={inscription.id}
                          className="flex items-center gap-3 p-3 rounded-xl border"
                          style={{ borderColor: "var(--border)", backgroundColor: "var(--card)" }}>
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ backgroundColor: "var(--brand-navy)" }}>
                            {((stagiaire.prenom?.[0] ?? "") + (stagiaire.nom[0] ?? "")).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-foreground truncate">
                              {stagiaire.prenom} {stagiaire.nom}
                            </div>
                            <div className="text-xs text-muted-foreground">{stagiaire.financement}</div>
                          </div>
                          {/* Présence */}
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => presenceMutation.mutate({
                                inscriptionId: inscription.id, present: true, statutPresence: "Présent"
                              })}
                              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                              style={{
                                backgroundColor: isPresent ? "oklch(0.94 0.05 145)" : "var(--muted)",
                                color: isPresent ? "oklch(0.40 0.15 145)" : "var(--muted-foreground)",
                              }}
                              title="Présent">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => presenceMutation.mutate({
                                inscriptionId: inscription.id, present: false, statutPresence: "Absent"
                              })}
                              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                              style={{
                                backgroundColor: !isPresent && statPres === "Absent" ? "oklch(0.97 0.03 25)" : "var(--muted)",
                                color: !isPresent && statPres === "Absent" ? "var(--color-danger)" : "var(--muted-foreground)",
                              }}
                              title="Absent">
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => { if (confirm("Désinscrire ce stagiaire ?")) desinscrireMutation.mutate({ inscriptionId: inscription.id }); }}
                              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                              title="Désinscrire">
                              <Trash2 className="w-3 h-3 text-muted-foreground" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center rounded-xl" style={{ backgroundColor: "var(--muted)" }}>
                    <Users className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-40" />
                    <p className="text-sm text-muted-foreground">Aucun stagiaire inscrit</p>
                    <p className="text-xs text-muted-foreground mt-1">Cliquez sur "Inscrire" pour ajouter des stagiaires</p>
                  </div>
                )}
              </div>

              {/* Section Documents Qualiopi */}
              <DocumentsSection sessionId={sessionId!} />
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
    </>
  );
}

function FlyerSection({ sessionId, flyerUrl, onUpdate }: { sessionId: number; flyerUrl?: string | null; onUpdate: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const uploadMutation = trpc.sessions.uploadFlyer.useMutation({
    onSuccess: () => { toast.success("Flyer uploadé !"); onUpdate(); },
    onError: (e) => toast.error("Erreur : " + e.message),
  });
  const deleteMutation = trpc.sessions.deleteFlyer.useMutation({
    onSuccess: () => { toast.success("Flyer supprimé"); onUpdate(); },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Fichier trop volumineux (max 5 Mo)"); return; }
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(",")[1];
        uploadMutation.mutate({ sessionId, flyerBase64: base64, fileName: file.name, mimeType: file.type });
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch { setUploading(false); }
  };

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: "var(--muted)" }}>
      <p className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
        <FileImage className="w-3.5 h-3.5" /> Flyer commercial
      </p>
      {flyerUrl ? (
        <div className="space-y-2">
          {flyerUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
            <img src={flyerUrl} alt="Flyer" className="w-full rounded-lg max-h-48 object-cover" />
          ) : (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileImage className="w-4 h-4" />
              <span className="truncate flex-1">Flyer attaché</span>
            </div>
          )}
          <div className="flex gap-2">
            <a href={flyerUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-background"
              style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
              <ExternalLink className="w-3 h-3" /> Voir
            </a>
            <button onClick={() => deleteMutation.mutate({ sessionId })}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-background"
              style={{ borderColor: "var(--border)", color: "var(--color-danger)" }}>
              <Trash className="w-3 h-3" /> Supprimer
            </button>
            <button onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-background"
              style={{ borderColor: "var(--border)" }}>
              <Upload className="w-3 h-3" /> Remplacer
            </button>
          </div>
        </div>
      ) : (
        <button onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="w-full flex flex-col items-center gap-2 py-4 rounded-lg border-2 border-dashed transition-colors hover:bg-background"
          style={{ borderColor: "var(--border)" }}>
          <Upload className="w-5 h-5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {uploading ? "Upload en cours..." : "Cliquez pour ajouter un flyer (PDF, image)"}
          </span>
        </button>
      )}
      <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleUpload} />
    </div>
  );
}

// ─── Documents Section (génération en masse par session) ─────────────────────
function DocumentsSection({ sessionId }: { sessionId: number }) {
  const [expanded, setExpanded] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);

  const { data: docs = [], refetch } = trpc.qualiopiDocs.list.useQuery({ sessionId });
  const { data: docTypes = [] } = trpc.qualiopiDocs.docTypes.useQuery();

  const generateBulk = trpc.qualiopiDocs.generateBulk.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.count} document(s) généré(s)`);
      refetch();
      setGenerating(null);
    },
    onError: (e) => { toast.error(e.message); setGenerating(null); },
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
    <div className="rounded-xl border border-border overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-4 py-3 text-left bg-muted/50 hover:bg-muted transition-colors"
      >
        <FileText className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
        <span className="text-xs font-bold text-foreground flex-1">Documents Qualiopi</span>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white" style={{ color: "var(--brand-navy)" }}>
          {(docs as any[]).length} doc{(docs as any[]).length > 1 ? "s" : ""}
        </span>
        {expanded ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>

      {expanded && (
        <div className="p-4 space-y-3">
          {/* Boutons de génération en masse */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Générer en masse</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(docTypes as any[]).map((dt: any) => (
                <button
                  key={dt.type}
                  onClick={() => {
                    setGenerating(dt.type);
                    generateBulk.mutate({ type: dt.type, sessionId });
                  }}
                  disabled={generateBulk.isPending}
                  className="text-left px-2.5 py-1.5 rounded-lg text-[10px] border border-border hover:bg-muted transition-colors flex items-center gap-1.5"
                >
                  {generating === dt.type ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}
                  <span className="truncate">{dt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Documents générés */}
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
