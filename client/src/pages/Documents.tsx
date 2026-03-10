import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  FileText, Download, Eye, Search, ChevronDown, ChevronRight,
  ClipboardList, BookOpen, GraduationCap, Users, Loader2,
  Plus, Trash2, FileCheck, FilePen, Clock, CheckCircle2, Archive, X
} from "lucide-react";

// ─── Configuration ───────────────────────────────────────────────────────────

const BLOC_CONFIG = {
  inscription: {
    label: "Bloc Inscription",
    description: "Documents à fournir avant le début de la formation",
    icon: ClipboardList,
    color: "#2563eb",
    bg: "#eff6ff",
    borderColor: "#bfdbfe",
  },
  intermediaire: {
    label: "Bloc Intermédiaire",
    description: "Documents pendant la formation",
    icon: BookOpen,
    color: "#7c3aed",
    bg: "#f5f3ff",
    borderColor: "#ddd6fe",
  },
  final: {
    label: "Bloc Final",
    description: "Documents de fin de formation",
    icon: GraduationCap,
    color: "#059669",
    bg: "#ecfdf5",
    borderColor: "#a7f3d0",
  },
};

const STATUT_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  brouillon: { label: "Brouillon", color: "#6b7280", bg: "#f3f4f6", icon: Clock },
  genere: { label: "Généré", color: "#2563eb", bg: "#eff6ff", icon: FileText },
  signe: { label: "Signé", color: "#059669", bg: "#ecfdf5", icon: CheckCircle2 },
  archive: { label: "Archivé", color: "#9ca3af", bg: "#f9fafb", icon: Archive },
};

// ─── Modal de génération ─────────────────────────────────────────────────────

function GenerateModal({
  onClose,
  docTypes,
  sessions,
  stagiaires,
}: {
  onClose: () => void;
  docTypes: { type: string; label: string; bloc: string; needsStagiaire: boolean }[];
  sessions: any[];
  stagiaires: any[];
}) {
  const [selectedType, setSelectedType] = useState("");
  const [selectedSession, setSelectedSession] = useState("");
  const [selectedStagiaire, setSelectedStagiaire] = useState("");
  const [mode, setMode] = useState<"individual" | "bulk">("individual");
  const [searchStagiaire, setSearchStagiaire] = useState("");

  const utils = trpc.useUtils();
  const generateDoc = trpc.qualiopiDocs.generate.useMutation({
    onSuccess: (data) => {
      toast.success(`Document généré : ${data.titre}`);
      utils.qualiopiDocs.list.invalidate();
      onClose();
    },
    onError: (err) => toast.error(err.message || "Erreur lors de la génération"),
  });
  const generateBulk = trpc.qualiopiDocs.generateBulk.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.count} document(s) généré(s) avec succès`);
      utils.qualiopiDocs.list.invalidate();
      onClose();
    },
    onError: (err) => toast.error(err.message || "Erreur lors de la génération en masse"),
  });

  const selectedDocInfo = docTypes.find(d => d.type === selectedType);
  const blocConfig = selectedDocInfo ? BLOC_CONFIG[selectedDocInfo.bloc as keyof typeof BLOC_CONFIG] : null;

  // Filtrer les stagiaires inscrits dans la session sélectionnée
  const { data: sessionDetail } = trpc.sessions.getById.useQuery(
    { id: parseInt(selectedSession) },
    { enabled: !!selectedSession }
  );
  const inscrits = (sessionDetail as any)?.inscrits || [];
  const inscritIds = new Set(inscrits.map((i: any) => i.inscription?.stagiaireId || i.stagiaireId));
  const filteredStagiaires = stagiaires.filter((s: any) =>
    inscritIds.has(s.id) &&
    (!searchStagiaire || `${s.prenom || ""} ${s.nom}`.toLowerCase().includes(searchStagiaire.toLowerCase()))
  );

  const isLoading = generateDoc.isPending || generateBulk.isPending;

  const handleGenerate = () => {
    if (!selectedType || !selectedSession) {
      toast.error("Sélectionnez un type de document et une session");
      return;
    }
    const sessionId = parseInt(selectedSession);

    // Tenter de retrouver l'inscription correspondante pour le stagiaire sélectionné
    const selectedInscription = inscrits.find((i: any) =>
      (i.inscription?.stagiaireId ?? i.stagiaireId) === (selectedStagiaire ? parseInt(selectedStagiaire) : undefined)
    );
    const inscriptionSessionId = selectedInscription?.inscription?.id;

    if (mode === "bulk") {
      generateBulk.mutate({
        type: selectedType,
        sessionId,
        // génération en masse par session : le backend utilisera les inscriptions de la session
      });
    } else {
      if (selectedDocInfo?.needsStagiaire && !selectedStagiaire) {
        toast.error("Sélectionnez un stagiaire");
        return;
      }
      generateDoc.mutate({
        type: selectedType,
        sessionId,
        stagiaireId: selectedStagiaire ? parseInt(selectedStagiaire) : undefined,
        inscriptionSessionId: inscriptionSessionId ?? undefined,
      });
    }
  };

  // Grouper les types par bloc
  const typesByBloc = useMemo(() => {
    const grouped: Record<string, typeof docTypes> = { inscription: [], intermediaire: [], final: [] };
    docTypes.forEach(dt => {
      if (grouped[dt.bloc]) grouped[dt.bloc].push(dt);
    });
    return grouped;
  }, [docTypes]);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <FileText className="w-5 h-5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h3 className="font-bold text-base text-gray-900">Générer un document Qualiopi</h3>
            <p className="text-xs text-gray-500">Conforme aux exigences réglementaires</p>
          </div>
        </div>

        {/* Mode */}
        <div className="flex gap-2">
          <button
            onClick={() => setMode("individual")}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${mode === "individual" ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200" : "bg-gray-50 text-gray-600 hover:bg-gray-100"}`}
          >
            Individuel
          </button>
          <button
            onClick={() => setMode("bulk")}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${mode === "bulk" ? "bg-purple-50 text-purple-700 ring-1 ring-purple-200" : "bg-gray-50 text-gray-600 hover:bg-gray-100"}`}
          >
            <Users className="w-3.5 h-3.5 inline mr-1" />
            En masse (toute la session)
          </button>
        </div>

        {/* Type de document par bloc */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2">Type de document</label>
          <div className="space-y-2">
            {(["inscription", "intermediaire", "final"] as const).map(bloc => {
              const config = BLOC_CONFIG[bloc];
              const types = typesByBloc[bloc] || [];
              return (
                <div key={bloc}>
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: config.color }}>
                    {config.label}
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {types.map(dt => (
                      <button
                        key={dt.type}
                        onClick={() => setSelectedType(dt.type)}
                        className={`text-left px-3 py-2 rounded-lg text-xs transition-all ${selectedType === dt.type
                          ? "ring-2 font-medium"
                          : "hover:bg-gray-50 text-gray-700"
                        }`}
                        style={selectedType === dt.type ? { backgroundColor: config.bg, color: config.color } : {}}
                      >
                        {dt.label}
                        {dt.needsStagiaire && <span className="text-gray-400 ml-1">(par stagiaire)</span>}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Session */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Session</label>
          <select
            value={selectedSession}
            onChange={e => { setSelectedSession(e.target.value); setSelectedStagiaire(""); }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Choisir une session...</option>
            {sessions.map((s: any) => (
              <option key={s.id} value={s.id}>{s.titre} — {s.typeFormation}</option>
            ))}
          </select>
        </div>

        {/* Stagiaire (si mode individuel et document nécessitant un stagiaire) */}
        {mode === "individual" && selectedDocInfo?.needsStagiaire && selectedSession && (
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Stagiaire</label>
            <Input
              value={searchStagiaire}
              onChange={e => setSearchStagiaire(e.target.value)}
              placeholder="Rechercher par nom..."
              className="text-sm mb-2"
            />
            <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg">
              {filteredStagiaires.length === 0 ? (
                <div className="px-3 py-2 text-xs text-gray-400">
                  {inscritIds.size === 0 ? "Aucun stagiaire inscrit dans cette session" : "Aucun résultat"}
                </div>
              ) : (
                filteredStagiaires.map((s: any) => (
                  <button
                    key={s.id}
                    onClick={() => { setSelectedStagiaire(String(s.id)); setSearchStagiaire(`${s.prenom || ""} ${s.nom}`.trim()); }}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-blue-50 transition-colors ${String(s.id) === selectedStagiaire ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700"}`}
                  >
                    {(s.prenom || "")} {s.nom} — {s.formation || "—"}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Info bloc */}
        {blocConfig && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs" style={{ backgroundColor: blocConfig.bg, color: blocConfig.color }}>
            <blocConfig.icon className="w-4 h-4" />
            <span className="font-medium">{blocConfig.label}</span>
            <span className="text-gray-500">— {blocConfig.description}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="outline" onClick={onClose} className="text-sm" disabled={isLoading}>Annuler</Button>
          <Button
            onClick={handleGenerate}
            disabled={isLoading || !selectedType || !selectedSession}
            className="text-sm text-white gap-2"
            style={{ backgroundColor: "var(--brand-navy)" }}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            {mode === "bulk" ? "Générer pour tous" : "Générer le PDF"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Composant Bloc ──────────────────────────────────────────────────────────

function DocumentBloc({
  bloc,
  documents,
  onDelete,
}: {
  bloc: "inscription" | "intermediaire" | "final";
  documents: any[];
  onDelete: (id: number) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const config = BLOC_CONFIG[bloc];
  const BlocIcon = config.icon;

  return (
    <div className="rounded-xl border overflow-hidden" style={{ borderColor: config.borderColor }}>
      {/* Header du bloc */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:opacity-90"
        style={{ backgroundColor: config.bg }}
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/80">
          <BlocIcon className="w-4 h-4" style={{ color: config.color }} />
        </div>
        <div className="flex-1">
          <div className="text-sm font-bold" style={{ color: config.color }}>{config.label}</div>
          <div className="text-[11px] text-gray-500">{config.description}</div>
        </div>
        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/80" style={{ color: config.color }}>
          {documents.length} doc{documents.length > 1 ? "s" : ""}
        </span>
        {expanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
      </button>

      {/* Contenu */}
      {expanded && (
        <div className="bg-white">
          {documents.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-xs text-gray-400">Aucun document dans ce bloc</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase">Document</th>
                  <th className="text-left px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase">Type</th>
                  <th className="text-left px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase">Statut</th>
                  <th className="text-left px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase">Date</th>
                  <th className="text-right px-4 py-2 text-[10px] font-semibold text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {documents.map((doc: any) => {
                  const statutConf = STATUT_CONFIG[doc.statut] ?? STATUT_CONFIG.brouillon;
                  return (
                    <tr key={doc.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-2.5">
                        <span className="text-sm font-medium text-gray-900">{doc.titre}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs text-gray-500 capitalize">{(doc.type || "").replace(/_/g, " ")}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: statutConf.bg, color: statutConf.color }}>
                          {statutConf.label}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-400">
                        {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString("fr-FR") : "—"}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          {doc.pdfUrl && (
                            <>
                              <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer">
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-400 hover:text-blue-600">
                                  <Eye className="w-3.5 h-3.5" />
                                </Button>
                              </a>
                              <a href={doc.pdfUrl} download>
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-400 hover:text-green-600">
                                  <Download className="w-3.5 h-3.5" />
                                </Button>
                              </a>
                            </>
                          )}
                          <Button
                            size="sm" variant="ghost"
                            className="h-7 w-7 p-0 text-gray-400 hover:text-red-600"
                            onClick={() => { if (confirm("Supprimer ce document ?")) onDelete(doc.id); }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Modal création de template ─────────────────────────────────────────────

function TemplateCreateModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [nom, setNom] = useState("");
  const [bloc, setBloc] = useState<"inscription" | "intermediaire" | "final">("inscription");
  const [description, setDescription] = useState("");
  const [contenu, setContenu] = useState("");

  const VARIABLES_DISPONIBLES = [
    { var: "{{nom_stagiaire}}", desc: "Nom complet du stagiaire" },
    { var: "{{nom_organisme}}", desc: "Nom de l'organisme" },
    { var: "{{siret}}", desc: "SIRET de l'organisme" },
    { var: "{{nda}}", desc: "N° déclaration d'activité" },
    { var: "{{titre_session}}", desc: "Titre de la session" },
    { var: "{{formation}}", desc: "Type de formation" },
    { var: "{{date_debut}}", desc: "Date de début" },
    { var: "{{date_fin}}", desc: "Date de fin" },
    { var: "{{duree}}", desc: "Durée en heures" },
    { var: "{{lieu}}", desc: "Lieu de formation" },
    { var: "{{date_jour}}", desc: "Date du jour" },
  ];

  const createTemplate = trpc.qualiopiDocs.templates.create.useMutation({
    onSuccess: () => { onCreated(); onClose(); },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = () => {
    if (!nom.trim()) { toast.error("Le nom est requis"); return; }
    if (!contenu.trim()) { toast.error("Le contenu est requis"); return; }
    const slug = nom.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    createTemplate.mutate({
      nom: nom.trim(),
      slug,
      bloc,
      description: description.trim() || undefined,
      contenuHtml: contenu,
      champsVariables: JSON.stringify(VARIABLES_DISPONIBLES.map(v => v.var)),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "oklch(0 0 0 / 0.45)" }} onClick={onClose}>
      <div className="bg-card rounded-2xl w-full max-w-2xl mx-4 max-h-[85vh] overflow-y-auto" style={{ boxShadow: "0 20px 60px oklch(0 0 0 / 0.2)", border: "1px solid var(--border)" }} onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: "var(--border)" }}>
          <div>
            <h2 className="text-base font-bold text-foreground">Nouveau template de document</h2>
            <p className="text-xs text-muted-foreground">Créez un modèle personnalisé avec des variables dynamiques</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Nom */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Nom du template *</label>
            <Input value={nom} onChange={e => setNom(e.target.value)} placeholder="Ex: Attestation personnalisée" className="text-sm" />
          </div>

          {/* Bloc */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Bloc *</label>
            <select value={bloc} onChange={e => setBloc(e.target.value as any)} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none">
              <option value="inscription">Bloc Inscription</option>
              <option value="intermediaire">Bloc Intermédiaire</option>
              <option value="final">Bloc Final</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
            <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description du document..." className="text-sm" />
          </div>

          {/* Variables disponibles */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Variables disponibles</label>
            <div className="flex flex-wrap gap-1.5">
              {VARIABLES_DISPONIBLES.map(v => (
                <button
                  key={v.var}
                  type="button"
                  onClick={() => setContenu(prev => prev + " " + v.var)}
                  className="px-2 py-1 rounded-md text-[10px] font-mono border border-border hover:bg-muted transition-colors"
                  title={v.desc}
                >
                  {v.var}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">Cliquez sur une variable pour l'insérer dans le contenu</p>
          </div>

          {/* Contenu HTML */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Contenu du document *</label>
            <textarea
              value={contenu}
              onChange={e => setContenu(e.target.value)}
              placeholder="Rédigez le contenu de votre document ici...\n\nUtilisez les variables {{nom_stagiaire}}, {{formation}}, etc. pour les champs dynamiques."
              rows={10}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={onClose} className="text-sm">Annuler</Button>
            <Button
              onClick={handleSubmit}
              disabled={createTemplate.isPending}
              className="text-sm text-white gap-2"
              style={{ backgroundColor: "var(--brand-navy)" }}
            >
              {createTemplate.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Créer le template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page principale ─────────────────────────────────────────────────────────

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [filterBloc, setFilterBloc] = useState<"tous" | "inscription" | "intermediaire" | "final">("tous");
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // Données
  const { data: docTypes = [] } = trpc.qualiopiDocs.docTypes.useQuery();
  const { data: allDocs = [], isLoading, refetch } = trpc.qualiopiDocs.list.useQuery({});
  const { data: sessions = [] } = trpc.sessions.list.useQuery();
  const { data: stagiaires = [] } = trpc.stagiaires.list.useQuery();

  const deleteDoc = trpc.qualiopiDocs.delete.useMutation({
    onSuccess: () => { refetch(); toast.success("Document supprimé"); },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  // Filtrage
  const filteredDocs = useMemo(() => {
    return (allDocs as any[]).filter(d => {
      const matchSearch = !search || (d.titre || "").toLowerCase().includes(search.toLowerCase());
      const matchBloc = filterBloc === "tous" || d.bloc === filterBloc;
      return matchSearch && matchBloc;
    });
  }, [allDocs, search, filterBloc]);

  // Grouper par bloc
  const docsByBloc = useMemo(() => ({
    inscription: filteredDocs.filter(d => d.bloc === "inscription"),
    intermediaire: filteredDocs.filter(d => d.bloc === "intermediaire"),
    final: filteredDocs.filter(d => d.bloc === "final"),
  }), [filteredDocs]);

  // Stats
  const stats = {
    total: (allDocs as any[]).length,
    inscription: (allDocs as any[]).filter(d => d.bloc === "inscription").length,
    intermediaire: (allDocs as any[]).filter(d => d.bloc === "intermediaire").length,
    final: (allDocs as any[]).filter(d => d.bloc === "final").length,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <FileText className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-foreground">Documents Qualiopi</h1>
            <p className="text-xs text-muted-foreground">Génération conforme aux exigences réglementaires</p>
          </div>
        </div>
        <Button
          onClick={() => setShowGenerateModal(true)}
          className="gap-2 text-sm text-white"
          style={{ backgroundColor: "var(--brand-navy)" }}
        >
          <Plus className="w-4 h-4" /> Générer un document
        </Button>
      </div>

      {/* KPI par bloc */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)" },
          { label: "Inscription", value: stats.inscription, color: BLOC_CONFIG.inscription.color, bg: BLOC_CONFIG.inscription.bg },
          { label: "Intermédiaire", value: stats.intermediaire, color: BLOC_CONFIG.intermediaire.color, bg: BLOC_CONFIG.intermediaire.bg },
          { label: "Final", value: stats.final, color: BLOC_CONFIG.final.color, bg: BLOC_CONFIG.final.bg },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <div className="text-lg sm:text-2xl font-bold" style={{ color }}>{value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un document..." className="pl-9 text-sm bg-card" />
        </div>
        <div className="flex gap-1">
          {(["tous", "inscription", "intermediaire", "final"] as const).map(b => (
            <button
              key={b}
              onClick={() => setFilterBloc(b)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterBloc === b
                ? "text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
              style={filterBloc === b ? {
                backgroundColor: b === "tous" ? "var(--brand-navy)" : BLOC_CONFIG[b].color,
              } : {}}
            >
              {b === "tous" ? "Tous" : BLOC_CONFIG[b].label.replace("Bloc ", "")}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--brand-navy)" }} />
        </div>
      ) : (allDocs as any[]).length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <p className="text-sm font-medium text-foreground">Aucun document généré</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            Générez vos premiers documents Qualiopi : bulletins d'inscription, conventions, attestations, etc.
          </p>
          <Button
            onClick={() => setShowGenerateModal(true)}
            className="mt-4 text-sm text-white gap-2"
            style={{ backgroundColor: "var(--brand-navy)" }}
          >
            <Plus className="w-4 h-4" /> Générer un document
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {(filterBloc === "tous" || filterBloc === "inscription") && (
            <DocumentBloc bloc="inscription" documents={docsByBloc.inscription} onDelete={id => deleteDoc.mutate({ id })} />
          )}
          {(filterBloc === "tous" || filterBloc === "intermediaire") && (
            <DocumentBloc bloc="intermediaire" documents={docsByBloc.intermediaire} onDelete={id => deleteDoc.mutate({ id })} />
          )}
          {(filterBloc === "tous" || filterBloc === "final") && (
            <DocumentBloc bloc="final" documents={docsByBloc.final} onDelete={id => deleteDoc.mutate({ id })} />
          )}
        </div>
      )}

      {/* Bouton créer un template */}
      <div className="rounded-xl border border-dashed border-border p-4 flex items-center justify-between bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-border">
            <FilePen className="w-4 h-4 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Templates personnalisés</p>
            <p className="text-xs text-muted-foreground">Créez vos propres modèles de documents</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowTemplateModal(true)}
          className="gap-2 text-xs"
        >
          <Plus className="w-3.5 h-3.5" /> Nouveau template
        </Button>
      </div>

      {/* Modal génération */}
      {showGenerateModal && (
        <GenerateModal
          onClose={() => setShowGenerateModal(false)}
          docTypes={docTypes as any[]}
          sessions={sessions as any[]}
          stagiaires={stagiaires as any[]}
        />
      )}

      {/* Modal création template */}
      {showTemplateModal && (
        <TemplateCreateModal
          onClose={() => setShowTemplateModal(false)}
          onCreated={() => { refetch(); toast.success("Template créé !"); }}
        />
      )}
    </div>
  );
}
