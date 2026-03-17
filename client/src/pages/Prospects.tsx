import {
  Search, Plus, Filter, LayoutGrid, List, UserCheck,
  TrendingUp, Users, Clock, AlertCircle, ChevronRight, Loader2, Trash2
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useSearch } from "wouter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import SlideOver from "@/components/SlideOver";
import ProspectSlideOver, { type Prospect as UIProspect } from "@/components/ProspectSlideOver";
import ProspectFormModal from "@/components/ProspectFormModal";
import { trpc } from "@/lib/trpc";
import { FORMATIONS_ALL } from "@shared/formations";
import { ConfirmDialog, type ConfirmState } from "@/components/ConfirmDialog";

const statusConfig: Record<string, { color: string; bg: string; dot: string }> = {
  "Nouveau":      { color: "oklch(0.44 0 0)",       bg: "oklch(0.93 0 0)",       dot: "oklch(0.60 0 0)" },
  "Contacté":     { color: "oklch(0.40 0.15 240)",   bg: "oklch(0.96 0.04 240)",  dot: "oklch(0.55 0.15 240)" },
  "Rendez-vous":  { color: "oklch(0.40 0.12 270)",   bg: "oklch(0.96 0.04 270)",  dot: "oklch(0.55 0.12 270)" },
  "Intéressé":    { color: "oklch(0.40 0.12 200)",   bg: "oklch(0.96 0.04 200)",  dot: "oklch(0.50 0.15 200)" },
  "A inscrire":   { color: "oklch(0.45 0.15 145)",   bg: "oklch(0.96 0.04 145)",  dot: "oklch(0.55 0.15 145)" },
  "Perdu":        { color: "oklch(0.45 0.20 25)",    bg: "oklch(0.97 0.04 25)",   dot: "oklch(0.55 0.20 25)" },
  // Statuts post-conversion (archivés, non affichés dans le pipeline actif)
  "Inscrit":      { color: "oklch(0.40 0.15 145)",   bg: "oklch(0.94 0.05 145)",  dot: "oklch(0.50 0.15 145)" },
  "Archivé":      { color: "oklch(0.44 0 0)",        bg: "oklch(0.87 0 0)",       dot: "oklch(0.55 0 0)" },
};

const prioriteConfig: Record<string, string> = {
  haute:   "oklch(0.55 0.20 25)",
  moyenne: "oklch(0.60 0.17 70)",
  basse:   "oklch(0.55 0.15 145)",
};

const kanbanColumns = ["Nouveau", "Contacté", "Rendez-vous", "Intéressé", "A inscrire", "Perdu"];

function getInitials(name: string) {
  return name.trim().split(/\s+/).map(w => w[0]?.toUpperCase() || "").slice(0, 2).join("");
}

// Convert DB row to UI Prospect type
function toUIProspect(p: any): UIProspect {
  return {
    id: p.id,
    initials: getInitials(`${p.prenom ?? ""} ${p.nom}`.trim()),
    name: `${p.prenom ?? ""} ${p.nom}`.trim(),
    phone: p.phone,
    email: p.email ?? "",
    adresse: p.adresse ?? "",
    codePostal: p.codePostal ?? "",
    ville: p.ville ?? "",
    source: p.source,
    commercial: p.commercial ?? "",
    formation: p.formation ?? "",
    zone: p.zone ?? "",
    status: p.statut,
    priorite: p.priorite,
    relance: p.relance ?? "J+1",
    nbRelances: p.nbRelances ?? 0,
    nbRepositionnements: p.nbRepositionnements ?? 0,
    notes: p.notes ?? "",
    customFields: (p.customFields as any) ?? [],
    dateCreation: p.createdAt ? new Date(p.createdAt).toLocaleDateString("fr-FR") : "",
    archivedAt: p.archivedAt ?? null,
  };
}

export default function Prospects() {
  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Tous");
  const [selectedProspect, setSelectedProspect] = useState<UIProspect | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [initialTab, setInitialTab] = useState<string | undefined>(undefined);
  const autoOpenedRef = useRef<string | null>(null);

  const searchStr = useSearch();
  const utils = trpc.useUtils();

  // Fetch prospects from DB
  const { data: rawProspects = [], isLoading } = trpc.prospects.list.useQuery({ search: search || undefined });

  // Synchroniser selectedProspect avec les données fraîches après chaque refetch
  useEffect(() => {
    if (!selectedProspect || !rawProspects.length) return;
    const updated = rawProspects.find((p: any) => p.id === selectedProspect.id);
    if (updated) {
      setSelectedProspect(toUIProspect(updated));
    }
  }, [rawProspects]);

  // Auto-open prospect from URL params (?open=ID&tab=rdv)
  useEffect(() => {
    if (!searchStr) return;
    const params = new URLSearchParams(searchStr);
    const openId = params.get("open");
    const tab = params.get("tab") ?? undefined;
    if (!openId || autoOpenedRef.current === openId) return;
    if (!rawProspects.length) return; // wait for data
    const found = rawProspects.find((p: any) => String(p.id) === openId);
    if (found) {
      autoOpenedRef.current = openId;
      setSelectedProspect(toUIProspect(found));
      setInitialTab(tab);
    }
  }, [rawProspects, searchStr]);

  const createMutation = trpc.prospects.create.useMutation({
    onSuccess: () => { utils.prospects.list.invalidate(); },
    onError: (e) => toast.error(`Erreur : ${e.message}`),
  });

  const updateStatusMutation = trpc.prospects.updateStatus.useMutation({
    onSuccess: () => { utils.prospects.list.invalidate(); },
    onError: (e) => toast.error(`Erreur : ${e.message}`),
  });

  const restoreMutation = trpc.prospects.updateStatus.useMutation({
    onSuccess: () => { utils.prospects.list.invalidate(); toast.success("Prospect restauré dans le pipeline"); },
    onError: (e) => toast.error(`Erreur : ${e.message}`),
  });
  const deleteMutation = trpc.prospects.delete.useMutation({
    onSuccess: () => { utils.prospects.list.invalidate(); toast.success("Prospect supprimé"); },
    onError: (e) => toast.error(`Erreur : ${e.message}`),
  });

  const prospects = rawProspects.map(toUIProspect);

  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  // Filtre relances=today depuis le Dashboard
  const [filterRelances, setFilterRelances] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [filterFormation, setFilterFormation] = useState("Toutes");
  useEffect(() => {
    const params = new URLSearchParams(searchStr);
    setFilterRelances(params.get("relances") === "today");
  }, [searchStr]);

  // Onglet Pipeline (actifs) vs Archivés
  const activeProspects = prospects.filter(p => !p.archivedAt && p.status !== "Inscrit" && p.status !== "Archivé");
  const archivedProspects = prospects.filter(p => p.archivedAt || p.status === "Inscrit" || p.status === "Archivé");
  const filtered = (showArchived ? archivedProspects : activeProspects).filter(p => {
    const matchStatus = filterStatus === "Tous" || p.status === filterStatus;
    const matchRelances = !filterRelances || p.relance === "Aujourd'hui";
    const matchFormation = filterFormation === "Toutes" || p.formation === filterFormation;
    return matchStatus && matchRelances && matchFormation;
  });

  const handleAddProspect = async (data: Omit<UIProspect, "id">) => {
    const nameParts = data.name.trim().split(/\s+/);
    const prenom = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : undefined;
    const nom = nameParts[nameParts.length - 1];
    await createMutation.mutateAsync({
      nom,
      prenom,
      phone: data.phone,
      email: data.email || undefined,
      adresse: data.adresse || undefined,
      codePostal: data.codePostal || undefined,
      ville: data.ville || undefined,
      source: data.source,
      commercial: data.commercial || undefined,
      formation: data.formation || undefined,
      zone: (data as any).zone || undefined,
      statut: data.status,
      priorite: (data.priorite as "haute" | "moyenne" | "basse") ?? "moyenne",
      relance: data.relance,
      notes: data.notes || undefined,
      customFields: data.customFields ?? [],
    });
    toast.success(`✓ Prospect ${data.name} ajouté !`);
  };

  const handleUpdateStatus = async (id: number, statut: string) => {
    await updateStatusMutation.mutateAsync({ id, statut });
    toast.success(`Statut mis à jour : ${statut}`);
    setSelectedProspect(null);
  };

  const handleInscrire = (prospect: UIProspect) => {
    handleUpdateStatus(prospect.id, "Inscrit");
  };

  const statuts = ["Tous", ...Object.keys(statusConfig)];

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
            <Users className="w-4.5 h-4.5" style={{ color: "oklch(0.40 0.15 240)" }} />
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-foreground">Prospects</h1>
            <p className="text-xs text-muted-foreground">{filtered.length} prospect{filtered.length > 1 ? "s" : ""}</p>
          </div>
        </div>
        {!showArchived && (
          <Button onClick={() => setShowFormModal(true)} className="gap-2 text-sm font-semibold" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
            <Plus className="w-4 h-4" /> Nouveau prospect
          </Button>
        )}
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {[
          { label: "Total", value: prospects.length, icon: Users, color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
          { label: "Actifs", value: prospects.filter(p => !["Inscrit", "Perdu", "Archivé"].includes(p.status)).length, icon: TrendingUp, color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
          { label: "Relances aujourd'hui", value: prospects.filter(p => p.relance === "Aujourd'hui").length, icon: Clock, color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" },
          { label: "Inscrits", value: prospects.filter(p => p.status === "Inscrit").length, icon: UserCheck, color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card rounded-xl p-4 flex items-center gap-3" style={{ boxShadow: "0 1px 4px oklch(0 0 0 / 0.06)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <div>
              <div className="text-base sm:text-xl font-bold text-foreground">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Onglets Pipeline / Archivés */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: "var(--muted)" }}>
        {([{ key: false, label: "Pipeline", count: activeProspects.length }, { key: true, label: "Archivés", count: archivedProspects.length }] as const).map(tab => (
          <button
            key={String(tab.key)}
            onClick={() => { setShowArchived(tab.key); setFilterStatus("Tous"); }}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
            style={{
              backgroundColor: showArchived === tab.key ? "var(--background)" : "transparent",
              color: showArchived === tab.key ? "var(--foreground)" : "var(--muted-foreground)",
              boxShadow: showArchived === tab.key ? "0 1px 3px oklch(0 0 0 / 0.08)" : "none",
            }}
          >
            {tab.label}
            <span className="px-1.5 py-0.5 rounded-md text-xs" style={{ backgroundColor: showArchived === tab.key ? "var(--muted)" : "transparent" }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un prospect..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          {statuts.map(s => <option key={s}>{s}</option>)}
        </select>
        <select
          value={filterFormation}
          onChange={e => setFilterFormation(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          <option value="Toutes">Toutes formations</option>
          {FORMATIONS_ALL.map(f => <option key={f}>{f}</option>)}
        </select>
        {filterRelances && (
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: "oklch(0.97 0.04 70)", color: "oklch(0.50 0.17 70)" }}
            onClick={() => setFilterRelances(false)}
            title="Cliquer pour retirer le filtre"
          >
            <Clock className="w-3.5 h-3.5" />
            Relances du jour
            <span className="ml-1 opacity-60">✕</span>
          </div>
        )}
        <div className="flex rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
          {(["list", "kanban"] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className="px-3 py-2 transition-colors"
              style={{
                backgroundColor: view === v ? "var(--brand-navy)" : "transparent",
                color: view === v ? "white" : "var(--muted-foreground)",
              }}
            >
              {v === "list" ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
        </div>
      )}

      {/* Vue Liste */}
      {!isLoading && view === "list" && (
        <div className="bg-card rounded-xl overflow-hidden" style={{ boxShadow: "0 1px 4px oklch(0 0 0 / 0.06)" }}>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
              <p className="text-sm text-muted-foreground">Aucun prospect trouvé</p>
              <button onClick={() => setShowFormModal(true)} className="mt-3 text-xs font-semibold" style={{ color: "var(--brand-navy)" }}>
                + Ajouter le premier prospect
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  {["Prospect", "Contact", "Formation", "Source", "Statut", "Relance", ""].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const cfg = statusConfig[p.status] || statusConfig["Nouveau"];
                  const priColor = prioriteConfig[p.priorite ?? "moyenne"];
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedProspect(p)}
                      className="border-b transition-colors cursor-pointer hover:bg-muted/40"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-1 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: priColor }} />
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ background: "linear-gradient(135deg, oklch(0.27 0.08 255), oklch(0.40 0.12 255))" }}>
                            {p.initials}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-foreground">{p.name}</div>
                            <div className="text-xs text-muted-foreground">{p.ville || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm text-foreground">{p.phone}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-32">{p.email || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{p.formation || "—"}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{p.source}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cfg.dot }} />
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{p.relance}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={e => { e.stopPropagation(); setSelectedProspect(p); }}
                            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                          >
                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                          {showArchived && (
                            <button
                              onClick={e => { e.stopPropagation(); restoreMutation.mutate({ id: p.id, statut: "Nouveau" }); }}
                              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                              title="Restaurer dans le pipeline"
                            >
                              <span className="text-xs font-bold" style={{ color: "oklch(0.40 0.15 145)" }}>↩</span>
                            </button>
                          )}
                          <button
                            onClick={e => { e.stopPropagation(); setConfirmState({ title: "Supprimer ce prospect ?", description: `${p.name} sera supprimé définitivement.`, confirmLabel: "Supprimer", onConfirm: () => deleteMutation.mutate({ id: p.id }) }); }}
                            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-red-500" />
                          </button>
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

      {/* Vue Kanban */}
      {!isLoading && view === "kanban" && (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {kanbanColumns.map(col => {
            const colProspects = filtered.filter(p => p.status === col);
            const cfg = statusConfig[col] || statusConfig["Nouveau"];
            return (
              <div key={col} className="flex-shrink-0 w-56">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-xs font-semibold" style={{ color: cfg.color }}>{col}</span>
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: cfg.bg, color: cfg.color }}>{colProspects.length}</span>
                </div>
                <div className="space-y-2">
                  {colProspects.map(p => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProspect(p)}
                      className="bg-card rounded-xl p-3 cursor-pointer hover:shadow-md transition-all"
                      style={{ boxShadow: "0 1px 4px oklch(0 0 0 / 0.06)", borderLeft: `3px solid ${prioriteConfig[p.priorite ?? "moyenne"]}` }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, oklch(0.27 0.08 255), oklch(0.40 0.12 255))" }}>
                          {p.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-foreground truncate">{p.name}</div>
                          <div className="text-xs text-muted-foreground truncate">{p.formation || "—"}</div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">{p.phone}</div>
                      {p.status !== "Inscrit" && (
                        <button
                          onClick={e => { e.stopPropagation(); handleInscrire(p); }}
                          className="mt-2 w-full py-1 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors"
                          style={{ backgroundColor: "oklch(0.96 0.04 145)", color: "oklch(0.40 0.15 145)" }}
                        >
                          <UserCheck className="w-3 h-3" /> Inscrire
                        </button>
                      )}
                    </div>
                  ))}
                  {colProspects.length === 0 && (
                    <div className="rounded-xl border-2 border-dashed p-3 text-center" style={{ borderColor: "var(--border)" }}>
                      <p className="text-xs text-muted-foreground">Aucun</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog state={confirmState} onClose={() => setConfirmState(null)} />

      {/* Modal Nouveau Prospect */}
      <ProspectFormModal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSubmit={handleAddProspect}
      />

      {/* SlideOver Prospect */}
      <SlideOver open={!!selectedProspect} onClose={() => setSelectedProspect(null)}>
        <ProspectSlideOver
          prospect={selectedProspect}
          initialTab={initialTab}
          onClose={() => { setSelectedProspect(null); setInitialTab(undefined); }}
          onInscrire={handleInscrire}
          onUpdate={(updated) => {
            if (updated.status !== selectedProspect?.status) {
              handleUpdateStatus(updated.id, updated.status);
            }
          }}
        />
      </SlideOver>
    </div>
  );
}
