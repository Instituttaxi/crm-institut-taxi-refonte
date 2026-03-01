import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  FileText, Plus, Download, Eye, Archive, CheckCircle2,
  Clock, FileCheck, FilePen, Search, Filter
} from "lucide-react";

const TYPE_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  convention: { label: "Convention", icon: FileText, color: "#2563eb", bg: "#eff6ff" },
  emargement: { label: "Émargement", icon: FilePen, color: "#7c3aed", bg: "#f5f3ff" },
  attestation: { label: "Attestation", icon: FileCheck, color: "#059669", bg: "#ecfdf5" },
  contrat: { label: "Contrat", icon: FileText, color: "#d97706", bg: "#fffbeb" },
  autre: { label: "Autre", icon: FileText, color: "#6b7280", bg: "#f9fafb" },
};

const STATUT_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  brouillon: { label: "Brouillon", color: "#6b7280", bg: "#f3f4f6", icon: Clock },
  genere: { label: "Généré", color: "#2563eb", bg: "#eff6ff", icon: FileText },
  signe: { label: "Signé", color: "#059669", bg: "#ecfdf5", icon: CheckCircle2 },
  archive: { label: "Archivé", color: "#9ca3af", bg: "#f9fafb", icon: Archive },
};

function NewDocModal({ onClose, onSave }: { onClose: () => void; onSave: (data: any) => void }) {
  const [form, setForm] = useState({
    type: "convention" as "convention" | "emargement" | "attestation" | "contrat" | "autre",
    titre: "",
    stagiaireId: "",
    sessionId: "",
    statut: "brouillon" as "brouillon" | "genere" | "signe" | "archive",
  });

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <h3 className="font-bold text-base text-gray-900">Nouveau document</h3>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Type de document</label>
          <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as any }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Titre *</label>
          <Input value={form.titre} onChange={e => setForm(p => ({ ...p, titre: e.target.value }))} placeholder="Convention de formation - Jean Dupont" className="text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">ID Stagiaire</label>
            <Input type="number" value={form.stagiaireId} onChange={e => setForm(p => ({ ...p, stagiaireId: e.target.value }))} placeholder="Optionnel" className="text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">ID Session</label>
            <Input type="number" value={form.sessionId} onChange={e => setForm(p => ({ ...p, sessionId: e.target.value }))} placeholder="Optionnel" className="text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Statut initial</label>
          <select value={form.statut} onChange={e => setForm(p => ({ ...p, statut: e.target.value as any }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none">
            {Object.entries(STATUT_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="outline" onClick={onClose} className="text-sm">Annuler</Button>
          <Button onClick={() => {
            if (!form.titre) { toast.error("Le titre est obligatoire"); return; }
            onSave({
              ...form,
              stagiaireId: form.stagiaireId ? parseInt(form.stagiaireId) : undefined,
              sessionId: form.sessionId ? parseInt(form.sessionId) : undefined,
            });
          }} className="text-sm text-white" style={{ backgroundColor: "var(--brand-navy)" }}>
            Créer
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("tous");
  const [filterStatut, setFilterStatut] = useState("tous");
  const [showModal, setShowModal] = useState(false);

  const { data: docs = [], isLoading, refetch } = trpc.documents.list.useQuery({});
  const createDoc = trpc.documents.create.useMutation({
    onSuccess: () => { refetch(); setShowModal(false); toast.success("Document créé"); },
    onError: () => toast.error("Erreur lors de la création"),
  });
  const updateStatut = trpc.documents.updateStatut.useMutation({
    onSuccess: () => { refetch(); toast.success("Statut mis à jour"); },
  });

  const filtered = (docs as any[]).filter(d => {
    const matchSearch = !search || d.titre.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "tous" || d.type === filterType;
    const matchStatut = filterStatut === "tous" || d.statut === filterStatut;
    return matchSearch && matchType && matchStatut;
  });

  const stats = {
    total: (docs as any[]).length,
    signes: (docs as any[]).filter(d => d.statut === "signe").length,
    enAttente: (docs as any[]).filter(d => d.statut === "genere").length,
    archives: (docs as any[]).filter(d => d.statut === "archive").length,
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
            <h1 className="text-base sm:text-xl font-bold text-foreground">Documents</h1>
            <p className="text-xs text-muted-foreground">Conventions, émargements, attestations et contrats</p>
          </div>
        </div>
        <Button onClick={() => setShowModal(true)} className="gap-2 text-sm text-white" style={{ backgroundColor: "var(--brand-navy)" }}>
          <Plus className="w-4 h-4" /> Nouveau document
        </Button>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)" },
          { label: "Signés", value: stats.signes, color: "#059669", bg: "#ecfdf5" },
          { label: "En attente", value: stats.enAttente, color: "#2563eb", bg: "#eff6ff" },
          { label: "Archivés", value: stats.archives, color: "#9ca3af", bg: "#f9fafb" },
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
        <div className="flex gap-2">
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-border bg-card text-foreground focus:outline-none">
            <option value="tous">Tous les types</option>
            {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-border bg-card text-foreground focus:outline-none">
            <option value="tous">Tous les statuts</option>
            {Object.entries(STATUT_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>

      {/* Liste */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: "var(--brand-navy)" }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <p className="text-sm font-medium text-foreground">Aucun document</p>
          <p className="text-xs text-muted-foreground mt-1">Créez votre premier document</p>
          <Button onClick={() => setShowModal(true)} className="mt-4 text-sm text-white" style={{ backgroundColor: "var(--brand-navy)" }}>
            <Plus className="w-4 h-4 mr-1" /> Créer un document
          </Button>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-gray-50/50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Document</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Type</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Statut</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((doc: any) => {
                const typeConf = TYPE_CONFIG[doc.type] ?? TYPE_CONFIG.autre;
                const statutConf = STATUT_CONFIG[doc.statut] ?? STATUT_CONFIG.brouillon;
                const StatutIcon = statutConf.icon;
                const TypeIcon = typeConf.icon;
                return (
                  <tr key={doc.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: typeConf.bg }}>
                          <TypeIcon className="w-4 h-4" style={{ color: typeConf.color }} />
                        </div>
                        <span className="text-sm font-medium text-foreground">{doc.titre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: typeConf.bg, color: typeConf.color }}>
                        {typeConf.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={doc.statut}
                        onChange={e => updateStatut.mutate({ id: doc.id, statut: e.target.value })}
                        className="px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer focus:outline-none"
                        style={{ backgroundColor: statutConf.bg, color: statutConf.color }}
                      >
                        {Object.entries(STATUT_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(doc.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {doc.pdfUrl ? (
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
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Pas de PDF</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <NewDocModal onClose={() => setShowModal(false)} onSave={data => createDoc.mutate(data)} />
      )}
    </div>
  );
}
