import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Archive, RotateCcw, Trash2, Search, Filter, ChevronDown,
  Users, GraduationCap, Calendar, FileText, Handshake, BookOpen,
  BookMarked, File, AlertTriangle, Loader2, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

// ── Types d'entités ──────────────────────────────────────────────────────────

type EntityType = "prospect" | "stagiaire" | "session" | "facture" | "partenaire" | "formation" | "programme" | "document";

const ENTITY_CONFIG: Record<EntityType, { label: string; labelPlural: string; icon: typeof Archive; color: string; bg: string }> = {
  prospect: { label: "Prospect", labelPlural: "Prospects", icon: Users, color: "#6366f1", bg: "#eef2ff" },
  stagiaire: { label: "Stagiaire", labelPlural: "Stagiaires", icon: GraduationCap, color: "#0ea5e9", bg: "#f0f9ff" },
  session: { label: "Session", labelPlural: "Sessions", icon: Calendar, color: "#8b5cf6", bg: "#f5f3ff" },
  facture: { label: "Facture", labelPlural: "Factures", icon: FileText, color: "#10b981", bg: "#ecfdf5" },
  partenaire: { label: "Partenaire", labelPlural: "Partenaires", icon: Handshake, color: "#f59e0b", bg: "#fffbeb" },
  formation: { label: "Formation", labelPlural: "Formations", icon: BookOpen, color: "#ef4444", bg: "#fef2f2" },
  programme: { label: "Programme", labelPlural: "Programmes", icon: BookMarked, color: "#14b8a6", bg: "#f0fdfa" },
  document: { label: "Document", labelPlural: "Documents", icon: File, color: "#64748b", bg: "#f8fafc" },
};

const ALL_ENTITIES: EntityType[] = ["prospect", "stagiaire", "session", "facture", "partenaire", "formation", "programme", "document"];

// ── Composant de confirmation de suppression ─────────────────────────────────

function DeleteConfirmModal({ item, onConfirm, onCancel }: {
  item: { entity: EntityType; id: number; label: string };
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const [confirmText, setConfirmText] = useState("");
  const canDelete = confirmText === "SUPPRIMER";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="bg-red-50 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="font-bold text-red-900">Suppression définitive</h3>
            <p className="text-sm text-red-700 mt-0.5">Cette action est irréversible</p>
          </div>
        </div>
        <div className="p-3 sm:p-4 lg:p-6 space-y-3 sm:space-y-4">
          <p className="text-sm text-gray-600">
            Vous êtes sur le point de supprimer définitivement <strong>{item.label}</strong> ({ENTITY_CONFIG[item.entity].label}).
            Cette action ne peut pas être annulée.
          </p>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              Tapez <span className="font-mono bg-red-50 text-red-600 px-1.5 py-0.5 rounded">SUPPRIMER</span> pour confirmer
            </label>
            <Input
              value={confirmText}
              onChange={e => setConfirmText(e.target.value)}
              placeholder="SUPPRIMER"
              className="font-mono"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={onCancel}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              disabled={!canDelete}
              onClick={onConfirm}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Supprimer définitivement
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Page principale Archives ─────────────────────────────────────────────────

export default function Archives() {
  const [search, setSearch] = useState("");
  const [filterEntity, setFilterEntity] = useState<EntityType | "toutes">("toutes");
  const [showEntityFilter, setShowEntityFilter] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteItem, setDeleteItem] = useState<{ entity: EntityType; id: number; label: string } | null>(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);
  const [bulkDeleteText, setBulkDeleteText] = useState("");

  const utils = trpc.useUtils();
  const { data: archives = [], isLoading, refetch } = trpc.archives.list.useQuery();

  const restoreMut = trpc.archives.restore.useMutation({
    onSuccess: () => {
      toast.success("Élément restauré avec succès");
      utils.archives.list.invalidate();
      // Invalider toutes les listes
      utils.prospects.list.invalidate();
      utils.stagiaires.list.invalidate();
      utils.sessions.list.invalidate();
      utils.factures.list.invalidate();
      utils.partenaires.list.invalidate();
      utils.formations.list.invalidate();
    },
    onError: () => toast.error("Erreur lors de la restauration"),
  });

  const deletePermanentlyMut = trpc.archives.deletePermanently.useMutation({
    onSuccess: () => {
      toast.success("Élément supprimé définitivement");
      setDeleteItem(null);
      utils.archives.list.invalidate();
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  // Filtres
  const filtered = useMemo(() => {
    return archives.filter(item => {
      const matchSearch = !search ||
        item.label.toLowerCase().includes(search.toLowerCase()) ||
        item.detail.toLowerCase().includes(search.toLowerCase());
      const matchEntity = filterEntity === "toutes" || item.entity === filterEntity;
      return matchSearch && matchEntity;
    });
  }, [archives, search, filterEntity]);

  // Stats par type
  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of archives) {
      counts[item.entity] = (counts[item.entity] ?? 0) + 1;
    }
    return counts;
  }, [archives]);

  // Sélection
  const toggleSelect = (key: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(i => `${i.entity}-${i.id}`)));
    }
  };

  const handleBulkRestore = async () => {
    const items = filtered.filter(i => selectedIds.has(`${i.entity}-${i.id}`));
    for (const item of items) {
      await restoreMut.mutateAsync({ entity: item.entity as EntityType, id: item.id });
    }
    setSelectedIds(new Set());
    toast.success(`${items.length} élément(s) restauré(s)`);
  };

  const handleBulkDelete = async () => {
    const items = filtered.filter(i => selectedIds.has(`${i.entity}-${i.id}`));
    for (const item of items) {
      await deletePermanentlyMut.mutateAsync({ entity: item.entity as EntityType, id: item.id });
    }
    setSelectedIds(new Set());
    setBulkDeleteConfirm(false);
    setBulkDeleteText("");
    toast.success(`${items.length} élément(s) supprimé(s) définitivement`);
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--muted)" }}>
              <Archive className="w-5 h-5 text-muted-foreground" />
            </div>
            Archives
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {archives.length} élément{archives.length > 1 ? "s" : ""} archivé{archives.length > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* KPI par type */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {ALL_ENTITIES.map(entity => {
          const config = ENTITY_CONFIG[entity];
          const count = stats[entity] ?? 0;
          const Icon = config.icon;
          return (
            <button
              key={entity}
              onClick={() => setFilterEntity(filterEntity === entity ? "toutes" : entity)}
              className={`rounded-xl p-3 text-left transition-all border ${
                filterEntity === entity
                  ? "ring-2 ring-offset-1 shadow-sm"
                  : "hover:shadow-sm"
              }`}
              style={{
                backgroundColor: config.bg,
                borderColor: filterEntity === entity ? config.color : "transparent",
              }}
            >
              <Icon className="w-4 h-4 mb-1.5" style={{ color: config.color }} />
              <p className="text-lg font-bold" style={{ color: config.color }}>{count}</p>
              <p className="text-[10px] text-muted-foreground leading-tight">{config.labelPlural}</p>
            </button>
          );
        })}
      </div>

      {/* Barre de recherche + filtres */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher dans les archives..."
            className="pl-9"
          />
        </div>

        {/* Filtre par type */}
        <div className="relative">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowEntityFilter(!showEntityFilter)}
            className="gap-2"
          >
            <Filter className="w-3.5 h-3.5" />
            {filterEntity === "toutes" ? "Tous les types" : ENTITY_CONFIG[filterEntity].label}
            <ChevronDown className="w-3 h-3" />
          </Button>
          {showEntityFilter && (
            <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border p-1 z-20 min-w-[180px]">
              <button
                onClick={() => { setFilterEntity("toutes"); setShowEntityFilter(false); }}
                className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${filterEntity === "toutes" ? "bg-muted font-medium" : "hover:bg-muted/50"}`}
              >
                Tous les types
              </button>
              {ALL_ENTITIES.map(entity => {
                const config = ENTITY_CONFIG[entity];
                const Icon = config.icon;
                const count = stats[entity] ?? 0;
                return (
                  <button
                    key={entity}
                    onClick={() => { setFilterEntity(entity); setShowEntityFilter(false); }}
                    className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors flex items-center gap-2 ${filterEntity === entity ? "bg-muted font-medium" : "hover:bg-muted/50"}`}
                  >
                    <Icon className="w-3.5 h-3.5" style={{ color: config.color }} />
                    {config.labelPlural}
                    <span className="ml-auto text-xs text-muted-foreground">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions en lot */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-1.5">
            <span className="text-xs font-medium text-muted-foreground">{selectedIds.size} sélectionné{selectedIds.size > 1 ? "s" : ""}</span>
            <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5" onClick={handleBulkRestore}>
              <RotateCcw className="w-3 h-3" />
              Restaurer
            </Button>
            <Button size="sm" variant="destructive" className="h-7 text-xs gap-1.5" onClick={() => setBulkDeleteConfirm(true)}>
              <Trash2 className="w-3 h-3" />
              Supprimer
            </Button>
            <button onClick={() => setSelectedIds(new Set())} className="p-1 hover:bg-muted rounded">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Liste des archives */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Archive className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h3 className="font-semibold text-muted-foreground">Aucun élément archivé</h3>
          <p className="text-sm text-muted-foreground/70 mt-1 max-w-sm">
            Les éléments que vous archivez depuis les différentes pages (prospects, stagiaires, sessions, etc.) apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          {/* Header du tableau */}
          <div className="grid grid-cols-[40px_1fr_140px_180px_120px] gap-4 px-4 py-3 bg-muted/30 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={selectedIds.size === filtered.length && filtered.length > 0}
                onChange={selectAll}
                className="w-4 h-4 rounded border-gray-300 accent-amber-600"
              />
            </div>
            <div>Élément</div>
            <div>Type</div>
            <div>Archivé le</div>
            <div className="text-right">Actions</div>
          </div>

          {/* Lignes */}
          {filtered.map(item => {
            const config = ENTITY_CONFIG[item.entity as EntityType];
            const Icon = config.icon;
            const key = `${item.entity}-${item.id}`;
            const isSelected = selectedIds.has(key);

            return (
              <div
                key={key}
                className={`grid grid-cols-[40px_1fr_140px_180px_120px] gap-4 px-4 py-3 border-b last:border-b-0 items-center transition-colors ${
                  isSelected ? "bg-amber-50/50" : "hover:bg-muted/20"
                }`}
              >
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(key)}
                    className="w-4 h-4 rounded border-gray-300 accent-amber-600"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{item.label}</p>
                  <p className="text-xs text-muted-foreground truncate">{item.detail}</p>
                </div>
                <div>
                  <Badge
                    variant="secondary"
                    className="gap-1 text-xs"
                    style={{ color: config.color, backgroundColor: config.bg }}
                  >
                    <Icon className="w-3 h-3" />
                    {config.label}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatDate(item.archivedAt)}
                </div>
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => restoreMut.mutate({ entity: item.entity as EntityType, id: item.id })}
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-green-50 transition-colors group"
                    title="Restaurer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-muted-foreground group-hover:text-green-600" />
                  </button>
                  <button
                    onClick={() => setDeleteItem({ entity: item.entity as EntityType, id: item.id, label: item.label })}
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors group"
                    title="Supprimer définitivement"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground group-hover:text-red-600" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de confirmation de suppression individuelle */}
      {deleteItem && (
        <DeleteConfirmModal
          item={deleteItem}
          onConfirm={() => deletePermanentlyMut.mutate({ entity: deleteItem.entity, id: deleteItem.id })}
          onCancel={() => setDeleteItem(null)}
        />
      )}

      {/* Modal de confirmation de suppression en lot */}
      {bulkDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            <div className="bg-red-50 p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-red-900">Suppression en lot</h3>
                <p className="text-sm text-red-700 mt-0.5">{selectedIds.size} élément{selectedIds.size > 1 ? "s" : ""} seront supprimés définitivement</p>
              </div>
            </div>
            <div className="p-3 sm:p-4 lg:p-6 space-y-3 sm:space-y-4">
              <p className="text-sm text-gray-600">
                Cette action est irréversible. Tous les éléments sélectionnés seront supprimés de la base de données.
              </p>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  Tapez <span className="font-mono bg-red-50 text-red-600 px-1.5 py-0.5 rounded">SUPPRIMER</span> pour confirmer
                </label>
                <Input
                  value={bulkDeleteText}
                  onChange={e => setBulkDeleteText(e.target.value)}
                  placeholder="SUPPRIMER"
                  className="font-mono"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => { setBulkDeleteConfirm(false); setBulkDeleteText(""); }}>
                  Annuler
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  disabled={bulkDeleteText !== "SUPPRIMER"}
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer ({selectedIds.size})
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
