import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus, Calendar, Sun, Moon, CalendarDays, Trash2, Edit, Eye, ChevronLeft,
  Clock, MapPin, User, Phone, FileDown, Archive, Car, BookOpen
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

type Formule = "jour" | "soir" | "weekend";
type FormationType = "taxi_vtc" | "taxi" | "vtc" | "passerelle";
type Colonne = "principale" | "secondaire";

interface CreneauTheorique {
  date: string;
  jour: string;
  module: string;
  formateur: string;
  formationType: FormationType;
  colonne: Colonne;
}

interface CreneauPratique {
  heureDebut: string;
  heureFin: string;
  stagiaireId?: number | null;
  stagiaireNom?: string;
  stagiairePrenom?: string;
  intitule: "vtc" | "taxi" | "taxi_vtc";
}

// ─── Constantes ─────────────────────────────────────────────────────────────

const JOURS_SEMAINE = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const MODULES = [
  "MODULE A (T3P)", "MODULE B (Gestion)", "MODULE C (Sécurité Routière)",
  "MODULE D (Français)", "MODULE E (Anglais)", "MODULE F (Dév Commercial)",
  "MODULE F (Règl.locale)", "MODULE F (Locale)", "MODULE G (Nationale)",
  "MODULE G (Nationale) accélérés",
];

const FORMULE_CONFIG: Record<Formule, { label: string; icon: typeof Sun; color: string; bg: string; heureDebut: string; heureFin: string }> = {
  jour: { label: "Jour", icon: Sun, color: "text-amber-600", bg: "bg-amber-50", heureDebut: "09:30", heureFin: "16:30" },
  soir: { label: "Soir", icon: Moon, color: "text-indigo-600", bg: "bg-indigo-50", heureDebut: "18:00", heureFin: "22:00" },
  weekend: { label: "Weekend", icon: CalendarDays, color: "text-emerald-600", bg: "bg-emerald-50", heureDebut: "09:00", heureFin: "17:00" },
};

const FORMATION_TYPE_COLORS: Record<FormationType, string> = {
  taxi_vtc: "bg-sky-100 text-sky-800 border-sky-200",
  taxi: "bg-yellow-100 text-yellow-800 border-yellow-200",
  vtc: "bg-cyan-100 text-cyan-800 border-cyan-200",
  passerelle: "bg-purple-100 text-purple-800 border-purple-200",
};

const FORMATION_TYPE_LABELS: Record<FormationType, string> = {
  taxi_vtc: "TAXI/VTC",
  taxi: "TAXI",
  vtc: "VTC",
  passerelle: "PASSERELLE",
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function getDatesBetween(start: string, end: string): { date: string; jour: string }[] {
  const dates: { date: string; jour: string }[] = [];
  const d = new Date(start);
  const endD = new Date(end);
  while (d <= endD) {
    const dayIndex = d.getDay(); // 0=dimanche
    const jourName = JOURS_SEMAINE[dayIndex === 0 ? 6 : dayIndex - 1];
    dates.push({ date: d.toISOString().split("T")[0], jour: jourName });
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

function formatDateFr(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function generateTimeSlots(startHour: number, endHour: number): { heureDebut: string; heureFin: string }[] {
  const slots: { heureDebut: string; heureFin: string }[] = [];
  for (let h = startHour; h < endHour; h++) {
    slots.push({
      heureDebut: `${String(h).padStart(2, "0")}:00`,
      heureFin: `${String(h + 1).padStart(2, "0")}:00`,
    });
  }
  return slots;
}

// ─── Composant principal ────────────────────────────────────────────────────

export default function Plannings() {
  const [activeTab, setActiveTab] = useState<"globale" | "theorique" | "pratique">("globale");

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Plannings</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les plannings théoriques et pratiques de vos formations</p>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 border-b border-gray-200 pb-0">
        <button
          onClick={() => setActiveTab("globale")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            activeTab === "globale"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          Vue globale
        </button>
        <button
          onClick={() => setActiveTab("theorique")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            activeTab === "theorique"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Théorique
        </button>
        <button
          onClick={() => setActiveTab("pratique")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            activeTab === "pratique"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Car className="h-4 w-4" />
          Pratique (Conduite)
        </button>
      </div>

      {activeTab === "globale" && <PlanningGlobaleTab />}
      {activeTab === "theorique" && <PlanningTheoriqueTab />}
      {activeTab === "pratique" && <PlanningPratiqueTab />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PLANNING GLOBAL (VUE LECTURE SEULE)
// ═══════════════════════════════════════════════════════════════════════════════

function PlanningGlobaleTab() {
  const { data: sessions } = trpc.sessions.list.useQuery();
  const { data: planningsTheoriques } = trpc.planningsTheoriques.list.useQuery();
  const { data: planningsPratiques } = trpc.planningsPratiques.list.useQuery();

  type GlobalRow = {
    date: string;
    typeActivite: string;
    nom: string;
    formateur: string;
    lieu: string;
    nbStagiaires: string | number;
    statut?: string;
  };

  const rows: GlobalRow[] = [];

  // Sessions de formation
  if (sessions) {
    for (const s of sessions) {
      if (!s.dateDebut) continue;
      rows.push({
        date: s.dateDebut,
        typeActivite: "Session",
        nom: s.titre,
        formateur: s.formateur ?? "—",
        lieu: s.lieu ?? "—",
        nbStagiaires: (s as any).nbInscrits ?? "—",
        statut: s.statut,
      });
    }
  }

  // Plannings théoriques
  if (planningsTheoriques) {
    for (const p of planningsTheoriques) {
      rows.push({
        date: p.dateDebut,
        typeActivite: "Théorie",
        nom: p.titre,
        formateur: "—",
        lieu: "—",
        nbStagiaires: "—",
      });
    }
  }

  // Plannings pratiques
  if (planningsPratiques) {
    for (const p of planningsPratiques) {
      const dates: string[] = Array.isArray(p.dates) ? p.dates : [];
      for (const d of dates) {
        rows.push({
          date: d,
          typeActivite: "Conduite",
          nom: p.titre,
          formateur: p.formateurNom ?? "—",
          lieu: p.lieu ?? "—",
          nbStagiaires: "—",
        });
      }
    }
  }

  // Trier par date croissante
  rows.sort((a, b) => a.date.localeCompare(b.date));

  const TYPE_CFG: Record<string, { bg: string; color: string }> = {
    "Session": { bg: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" },
    "Théorie": { bg: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)" },
    "Conduite": { bg: "oklch(0.97 0.04 70)", color: "oklch(0.45 0.18 70)" },
  };

  const STATUT_CFG: Record<string, { bg: string; color: string }> = {
    "Planifiée": { bg: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" },
    "En cours": { bg: "oklch(0.97 0.04 70)", color: "oklch(0.50 0.17 70)" },
    "Terminée": { bg: "oklch(0.94 0.05 145)", color: "oklch(0.40 0.15 145)" },
    "Annulée": { bg: "oklch(0.97 0.03 25)", color: "oklch(0.45 0.20 25)" },
  };

  function fmtDate(d: string) {
    try {
      return new Date(d).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    } catch { return d; }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{rows.length} événement(s) — vue lecture seule</p>
      </div>
      <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: "var(--muted)" }}>
              <tr>
                {["Date", "Type activité", "Session / Planning", "Formateur", "Lieu", "Nb stagiaires", "Statut"].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-400">Aucun événement planifié</td></tr>
              )}
              {rows.map((row, i) => {
                const typeCfg = TYPE_CFG[row.typeActivite] ?? TYPE_CFG["Session"];
                const statutCfg = row.statut ? (STATUT_CFG[row.statut] ?? STATUT_CFG["Planifiée"]) : null;
                return (
                  <tr key={i} className={i % 2 === 0 ? "" : ""} style={{ borderTop: "1px solid var(--border)" }}>
                    <td className="px-4 py-2.5 text-xs font-medium text-foreground whitespace-nowrap">{fmtDate(row.date)}</td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: typeCfg.bg, color: typeCfg.color }}>
                        {row.typeActivite}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-semibold text-foreground max-w-[200px] truncate" title={row.nom}>{row.nom}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap">{row.formateur}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground max-w-[160px] truncate" title={row.lieu}>{row.lieu}</td>
                    <td className="px-4 py-2.5 text-xs text-center font-semibold text-foreground">{row.nbStagiaires}</td>
                    <td className="px-4 py-2.5">
                      {statutCfg ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: statutCfg.bg, color: statutCfg.color }}>
                          {row.statut}
                        </span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PLANNING THÉORIQUE
// ═══════════════════════════════════════════════════════════════════════════════

export function PlanningTheoriqueTab() {
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const planningsQuery = trpc.planningsTheoriques.list.useQuery();
  const plannings = planningsQuery.data ?? [];
  const detailQuery = trpc.planningsTheoriques.getById.useQuery(
    { id: selectedId! },
    { enabled: !!selectedId }
  );
  const createMut = trpc.planningsTheoriques.create.useMutation({
    onSuccess: () => { planningsQuery.refetch(); setShowForm(false); toast.success("Planning créé"); },
  });
  const generatePdfTheo = trpc.planningsTheoriques.generatePdf.useMutation({
    onSuccess: (data) => { window.open(data.url, "_blank"); toast.success("PDF généré"); },
    onError: () => { toast.error("Erreur lors de la génération du PDF"); },
  });
  const deleteMut = trpc.planningsTheoriques.delete.useMutation({
    onSuccess: () => { planningsQuery.refetch(); setSelectedId(null); toast.success("Planning archivé"); },
  });
  const updateMut = trpc.planningsTheoriques.update.useMutation({
    onSuccess: () => { planningsQuery.refetch(); detailQuery.refetch(); setEditId(null); toast.success("Planning mis à jour"); },
  });

  // Vue détail
  if (selectedId && detailQuery.data) {
    const p = detailQuery.data;
    const creneaux = p.creneaux ?? [];
    const formuleConf = FORMULE_CONFIG[p.formule as Formule] ?? FORMULE_CONFIG.jour;

    // Grouper par semaine
    const dateSet = Array.from(new Set(creneaux.map(c => c.date))).sort();
    const weeks: string[][] = [];
    let currentWeek: string[] = [];
    dateSet.forEach((d, i) => {
      currentWeek.push(d);
      const dayOfWeek = new Date(d).getDay();
      const nextDate = dateSet[i + 1];
      const nextDay = nextDate ? new Date(nextDate).getDay() : -1;
      if (dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6 || !nextDate || (nextDay <= dayOfWeek && nextDay !== 0)) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });
    if (currentWeek.length > 0) weeks.push(currentWeek);

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <div className="flex-1">
            <h2 className="text-base sm:text-xl font-bold text-gray-900">{p.titre}</h2>
            <p className="text-sm text-gray-500">
              Du {formatDateFr(p.dateDebut)} au {formatDateFr(p.dateFin)} — {p.heureDebut} à {p.heureFin}
            </p>
          </div>
          <Badge className={`${formuleConf.bg} ${formuleConf.color} border-0`}>
            {formuleConf.label}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => {
            generatePdfTheo.mutate({ id: selectedId });
          }} disabled={generatePdfTheo.isPending}>
            <FileDown className="h-4 w-4 mr-1" /> {generatePdfTheo.isPending ? "Génération..." : "PDF"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setEditId(selectedId)}>
            <Edit className="h-4 w-4 mr-1" /> Modifier
          </Button>
          <Button variant="outline" size="sm" className="text-amber-600 hover:text-amber-700" onClick={() => {
            if (confirm("Archiver ce planning ?")) deleteMut.mutate({ id: selectedId });
          }}>
            <Archive className="h-4 w-4 mr-1" /> Archiver
          </Button>
        </div>

        {/* Grille planning par semaine */}
        {weeks.map((week, wi) => {
          const weekCreneaux = creneaux.filter(c => week.includes(c.date));
          const hasSecondaire = weekCreneaux.some(c => c.colonne === "secondaire");
          // Déterminer le type de formation de la semaine
          const mainType = weekCreneaux.find(c => c.colonne === "principale")?.formationType ?? "taxi_vtc";
          const secType = weekCreneaux.find(c => c.colonne === "secondaire")?.formationType;

          return (
            <Card key={wi} className="overflow-hidden">
              <CardHeader className="py-3 px-4 bg-gray-50 border-b">
                <div className="flex items-center gap-3">
                  <Badge className={`${FORMATION_TYPE_COLORS[mainType]} border text-xs`}>
                    {FORMATION_TYPE_LABELS[mainType]}
                  </Badge>
                  {secType && (
                    <Badge className={`${FORMATION_TYPE_COLORS[secType]} border text-xs`}>
                      {FORMATION_TYPE_LABELS[secType]}
                    </Badge>
                  )}
                  <span className="text-xs text-gray-500">
                    Semaine {wi + 1} — {formatDateFr(week[0])} au {formatDateFr(week[week.length - 1])}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="text-left px-4 py-2 font-semibold text-gray-600 w-24">Jour</th>
                      <th className="text-left px-4 py-2 font-semibold text-gray-600 w-28">Date</th>
                      <th className="text-left px-4 py-2 font-semibold text-gray-600">Module</th>
                      <th className="text-left px-4 py-2 font-semibold text-gray-600 w-32">Formateur</th>
                      {hasSecondaire && (
                        <>
                          <th className="text-left px-4 py-2 font-semibold text-gray-600">Module</th>
                          <th className="text-left px-4 py-2 font-semibold text-gray-600 w-32">Formateur</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {week.map((date) => {
                      const principal = weekCreneaux.find(c => c.date === date && c.colonne === "principale");
                      const secondaire = weekCreneaux.find(c => c.date === date && c.colonne === "secondaire");
                      const d = new Date(date);
                      const jourName = JOURS_SEMAINE[d.getDay() === 0 ? 6 : d.getDay() - 1];

                      return (
                        <tr key={date} className="border-b last:border-0 hover:bg-gray-50/50">
                          <td className="px-4 py-2.5 font-medium text-gray-700 italic">{jourName}</td>
                          <td className="px-4 py-2.5 text-gray-600">{formatDateFr(date)}</td>
                          <td className="px-4 py-2.5">
                            {principal ? (
                              <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${FORMATION_TYPE_COLORS[principal.formationType as FormationType]}`}>
                                {principal.module}
                              </span>
                            ) : <span className="text-gray-300">—</span>}
                          </td>
                          <td className="px-4 py-2.5 font-medium text-gray-700">
                            {principal?.formateur ?? "—"}
                          </td>
                          {hasSecondaire && (
                            <>
                              <td className="px-4 py-2.5">
                                {secondaire ? (
                                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${FORMATION_TYPE_COLORS[secondaire.formationType as FormationType]}`}>
                                    {secondaire.module}
                                  </span>
                                ) : <span className="text-gray-300">—</span>}
                              </td>
                              <td className="px-4 py-2.5 font-medium text-gray-700">
                                {secondaire?.formateur ?? "—"}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          );
        })}

        {/* Modal édition */}
        {editId && (
          <PlanningTheoriqueFormModal
            open={!!editId}
            onClose={() => setEditId(null)}
            onSubmit={(data) => updateMut.mutate({ id: editId, ...data })}
            loading={updateMut.isPending}
            initialData={detailQuery.data}
          />
        )}
      </div>
    );
  }

  // Vue liste
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" /> Nouveau planning théorique
        </Button>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(["jour", "soir", "weekend"] as Formule[]).map((f) => {
          const conf = FORMULE_CONFIG[f];
          const Icon = conf.icon;
          const count = plannings.filter(p => p.formule === f).length;
          return (
            <Card key={f} className={`${conf.bg} border-0`}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-white/60`}>
                  <Icon className={`h-5 w-5 ${conf.color}`} />
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-xs text-gray-600">Planning{count > 1 ? "s" : ""} {conf.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Liste des plannings */}
      {plannings.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600">Aucun planning théorique</h3>
            <p className="text-sm text-gray-400 mt-1">Créez votre premier planning pour organiser vos formations</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plannings.map((p) => {
            const conf = FORMULE_CONFIG[p.formule as Formule] ?? FORMULE_CONFIG.jour;
            const Icon = conf.icon;
            return (
              <Card key={p.id} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => setSelectedId(p.id)}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-lg ${conf.bg}`}>
                      <Icon className={`h-5 w-5 ${conf.color}`} />
                    </div>
                    <Badge className={`${conf.bg} ${conf.color} border-0 text-xs`}>
                      {conf.label}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{p.titre}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                    <Calendar className="h-3 w-3" />
                    {formatDateFr(p.dateDebut)} → {formatDateFr(p.dateFin)}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    {p.heureDebut} - {p.heureFin}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {showForm && (
        <PlanningTheoriqueFormModal
          open={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={(data) => createMut.mutate(data)}
          loading={createMut.isPending}
        />
      )}
    </div>
  );
}

// ─── Modal formulaire planning théorique ────────────────────────────────────

function PlanningTheoriqueFormModal({
  open, onClose, onSubmit, loading, initialData,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
  initialData?: any;
}) {
  const formateursQuery = trpc.formateurs.list.useQuery();
  const formateursList = formateursQuery.data ?? [];

  const [titre, setTitre] = useState(initialData?.titre ?? "");
  const [formule, setFormule] = useState<Formule>(initialData?.formule ?? "jour");
  const [dateDebut, setDateDebut] = useState(initialData?.dateDebut ?? "");
  const [dateFin, setDateFin] = useState(initialData?.dateFin ?? "");
  const conf = FORMULE_CONFIG[formule];
  const [heureDebut, setHeureDebut] = useState(initialData?.heureDebut ?? conf.heureDebut);
  const [heureFin, setHeureFin] = useState(initialData?.heureFin ?? conf.heureFin);

  // Créneaux
  const dates = useMemo(() => {
    if (!dateDebut || !dateFin) return [];
    return getDatesBetween(dateDebut, dateFin).filter(d => {
      const day = new Date(d.date).getDay();
      if (formule === "weekend") return day === 0 || day === 6;
      return day >= 1 && day <= 5;
    });
  }, [dateDebut, dateFin, formule]);

  const [creneaux, setCreneaux] = useState<CreneauTheorique[]>(
    initialData?.creneaux?.map((c: any) => ({
      date: c.date,
      jour: c.jour,
      module: c.module,
      formateur: c.formateur,
      formationType: c.formationType ?? "taxi_vtc",
      colonne: c.colonne ?? "principale",
    })) ?? []
  );

  // Sync creneaux quand dates changent
  const syncCreneaux = () => {
    const existing = new Map(creneaux.map(c => [`${c.date}-${c.colonne}`, c]));
    const newCreneaux: CreneauTheorique[] = [];
    dates.forEach(({ date, jour }) => {
      const key = `${date}-principale`;
      newCreneaux.push(existing.get(key) ?? { date, jour, module: "", formateur: "", formationType: "taxi_vtc" as FormationType, colonne: "principale" as Colonne });
    });
    setCreneaux(newCreneaux);
  };

  const addSecondaireColumn = (date: string, jour: string) => {
    setCreneaux(prev => [...prev, { date, jour, module: "", formateur: "", formationType: "vtc" as FormationType, colonne: "secondaire" as Colonne }]);
  };

  const updateCreneau = (index: number, field: keyof CreneauTheorique, value: string) => {
    setCreneaux(prev => prev.map((c, i) => i === index ? { ...c, [field]: value } : c));
  };

  const removeCreneau = (index: number) => {
    setCreneaux(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const validCreneaux = creneaux.filter(c => c.module && c.formateur);
    onSubmit({
      titre, formule, dateDebut, dateFin, heureDebut, heureFin,
      creneaux: validCreneaux,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? "Modifier le planning" : "Nouveau planning théorique"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Infos générales */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Titre</Label>
              <Input value={titre} onChange={e => setTitre(e.target.value)} placeholder="Ex: Planning Jour Février 2026" />
            </div>
            <div>
              <Label>Formule</Label>
              <Select value={formule} onValueChange={(v) => { setFormule(v as Formule); const c = FORMULE_CONFIG[v as Formule]; setHeureDebut(c.heureDebut); setHeureFin(c.heureFin); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="jour">☀️ Jour (09h30-16h30)</SelectItem>
                  <SelectItem value="soir">🌙 Soir (18h00-22h00)</SelectItem>
                  <SelectItem value="weekend">📅 Weekend</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Heure début</Label>
                <Input value={heureDebut} onChange={e => setHeureDebut(e.target.value)} />
              </div>
              <div>
                <Label>Heure fin</Label>
                <Input value={heureFin} onChange={e => setHeureFin(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Date début</Label>
              <Input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} />
            </div>
            <div>
              <Label>Date fin</Label>
              <Input type="date" value={dateFin} onChange={e => setDateFin(e.target.value)} />
            </div>
          </div>

          {dateDebut && dateFin && (
            <Button variant="outline" size="sm" onClick={syncCreneaux}>
              <Calendar className="h-4 w-4 mr-1" /> Générer les créneaux ({dates.length} jours)
            </Button>
          )}

          {/* Créneaux */}
          {creneaux.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="text-left px-3 py-2 font-medium text-gray-600 w-20">Jour</th>
                    <th className="text-left px-3 py-2 font-medium text-gray-600 w-28">Date</th>
                    <th className="text-left px-3 py-2 font-medium text-gray-600">Module</th>
                    <th className="text-left px-3 py-2 font-medium text-gray-600 w-32">Formateur</th>
                    <th className="text-left px-3 py-2 font-medium text-gray-600 w-28">Type</th>
                    <th className="text-left px-3 py-2 font-medium text-gray-600 w-20">Col.</th>
                    <th className="w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {creneaux.map((c, i) => (
                    <tr key={i} className={`border-b last:border-0 ${c.colonne === "secondaire" ? "bg-blue-50/30" : ""}`}>
                      <td className="px-3 py-1.5 text-xs font-medium">{c.jour}</td>
                      <td className="px-3 py-1.5 text-xs">{formatDateFr(c.date)}</td>
                      <td className="px-3 py-1.5">
                        <Select value={c.module} onValueChange={v => updateCreneau(i, "module", v)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Module..." /></SelectTrigger>
                          <SelectContent>
                            {MODULES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-3 py-1.5">
                        {formateursList.length > 0 ? (
                          <Select value={c.formateur} onValueChange={v => updateCreneau(i, "formateur", v)}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Formateur..." /></SelectTrigger>
                            <SelectContent>
                              {formateursList.map(f => <SelectItem key={f.id} value={f.nom}>{f.nom}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input className="h-8 text-xs" value={c.formateur} onChange={e => updateCreneau(i, "formateur", e.target.value)} placeholder="Nom..." />
                        )}
                      </td>
                      <td className="px-3 py-1.5">
                        <Select value={c.formationType} onValueChange={v => updateCreneau(i, "formationType", v)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="taxi_vtc">TAXI/VTC</SelectItem>
                            <SelectItem value="taxi">TAXI</SelectItem>
                            <SelectItem value="vtc">VTC</SelectItem>
                            <SelectItem value="passerelle">PASSERELLE</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-3 py-1.5 text-xs text-gray-500">
                        {c.colonne === "principale" ? "1" : "2"}
                      </td>
                      <td className="px-3 py-1.5">
                        {c.colonne === "secondaire" && (
                          <button onClick={() => removeCreneau(i)} className="text-red-400 hover:text-red-600">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {c.colonne === "principale" && !creneaux.find(x => x.date === c.date && x.colonne === "secondaire") && (
                          <button onClick={() => addSecondaireColumn(c.date, c.jour)} className="text-blue-400 hover:text-blue-600 text-xs" title="Ajouter colonne VTC">
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={loading || !titre || !dateDebut || !dateFin} className="bg-blue-600 hover:bg-blue-700">
            {loading ? "Enregistrement..." : initialData ? "Mettre à jour" : "Créer le planning"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PLANNING PRATIQUE (CONDUITE)
// ═══════════════════════════════════════════════════════════════════════════════

export function PlanningPratiqueTab() {
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const planningsQuery = trpc.planningsPratiques.list.useQuery();
  const plannings = planningsQuery.data ?? [];
  const detailQuery = trpc.planningsPratiques.getById.useQuery(
    { id: selectedId! },
    { enabled: !!selectedId }
  );
  const createMut = trpc.planningsPratiques.create.useMutation({
    onSuccess: () => { planningsQuery.refetch(); setShowForm(false); toast.success("Planning pratique créé"); },
  });
  const generatePdfPrat = trpc.planningsPratiques.generatePdf.useMutation({
    onSuccess: (data) => { window.open(data.url, "_blank"); toast.success("PDF généré"); },
    onError: () => { toast.error("Erreur lors de la génération du PDF"); },
  });
  const deleteMut = trpc.planningsPratiques.delete.useMutation({
    onSuccess: () => { planningsQuery.refetch(); setSelectedId(null); toast.success("Planning archivé"); },
  });
  const updateMut = trpc.planningsPratiques.update.useMutation({
    onSuccess: () => { planningsQuery.refetch(); detailQuery.refetch(); setEditId(null); toast.success("Planning mis à jour"); },
  });

  // Vue détail
  if (selectedId && detailQuery.data) {
    const p = detailQuery.data;
    const creneaux = p.creneaux ?? [];
    const dates = (p.dates as string[]) ?? [];

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <div className="flex-1">
            <h2 className="text-base sm:text-xl font-bold text-gray-900">{p.titre}</h2>
            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
              {p.lieu && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {p.lieu}</span>}
              {p.adresse && <span>{p.adresse}</span>}
              {p.formateurNom && <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {p.formateurNom}</span>}
              {p.formateurTelephone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {p.formateurTelephone}</span>}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => {
            generatePdfPrat.mutate({ id: selectedId });
          }} disabled={generatePdfPrat.isPending}>
            <FileDown className="h-4 w-4 mr-1" /> {generatePdfPrat.isPending ? "Génération..." : "PDF"}
          </Button>
          {p.formateurTelephone && (
            <a
              href={`https://wa.me/${p.formateurTelephone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-green-400 text-green-700 hover:bg-green-50 transition-colors"
              title="Envoyer le planning au formateur via WhatsApp"
            >
              <Phone className="h-4 w-4" /> WhatsApp formateur
            </a>
          )}
          <Button variant="outline" size="sm" onClick={() => setEditId(selectedId)}>
            <Edit className="h-4 w-4 mr-1" /> Modifier
          </Button>
          <Button variant="outline" size="sm" className="text-amber-600 hover:text-amber-700" onClick={() => {
            if (confirm("Archiver ce planning ?")) deleteMut.mutate({ id: selectedId });
          }}>
            <Archive className="h-4 w-4 mr-1" /> Archiver
          </Button>
        </div>

        {/* Dates des samedis */}
        <div className="flex gap-2 flex-wrap">
          {dates.map(d => (
            <Badge key={d} variant="outline" className="bg-green-50 text-green-700 border-green-200">
              {new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </Badge>
          ))}
        </div>

        {/* Tableau des créneaux */}
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-yellow-50 border-b">
                  <th className="text-left px-4 py-2.5 font-semibold text-gray-700 w-20">Intitulé</th>
                  <th className="text-left px-4 py-2.5 font-semibold text-gray-700">Nom</th>
                  <th className="text-left px-4 py-2.5 font-semibold text-gray-700">Prénom</th>
                  <th className="text-left px-4 py-2.5 font-semibold text-gray-700 w-28">Horaires</th>
                  {dates.map(d => (
                    <th key={d} className="text-center px-2 py-2.5 font-semibold text-gray-700 w-24">
                      Signature<br /><span className="text-xs font-normal text-gray-500">{formatDateFr(d)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {creneaux.map((c, i) => (
                  <tr key={c.id ?? i} className="border-b last:border-0 hover:bg-yellow-50/30">
                    <td className="px-4 py-2.5">
                      <Badge className={`text-xs border ${c.intitule === "vtc" ? "bg-cyan-50 text-cyan-700 border-cyan-200" : c.intitule === "taxi" ? "bg-yellow-50 text-yellow-700 border-yellow-200" : "bg-gray-50 text-gray-700 border-gray-200"}`}>
                        {c.intitule?.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 font-medium text-gray-900">{c.stagiaireNom ?? "—"}</td>
                    <td className="px-4 py-2.5 text-gray-700">{c.stagiairePrenom ?? "—"}</td>
                    <td className="px-4 py-2.5 text-gray-600 font-mono text-xs">{c.heureDebut} à {c.heureFin}</td>
                    {dates.map(d => (
                      <td key={d} className="text-center px-2 py-2.5">
                        <div className="w-16 h-8 border border-gray-300 rounded mx-auto bg-white"></div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {editId && (
          <PlanningPratiqueFormModal
            open={!!editId}
            onClose={() => setEditId(null)}
            onSubmit={(data) => updateMut.mutate({ id: editId, ...data })}
            loading={updateMut.isPending}
            initialData={detailQuery.data}
          />
        )}
      </div>
    );
  }

  // Vue liste
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(true)} className="bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4 mr-2" /> Nouveau planning conduite
        </Button>
      </div>

      {plannings.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center">
            <Car className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600">Aucun planning pratique</h3>
            <p className="text-sm text-gray-400 mt-1">Créez un planning de conduites pour organiser les samedis pratiques</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plannings.map((p) => {
            const dates = (p.dates as string[]) ?? [];
            return (
              <Card key={p.id} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => setSelectedId(p.id)}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 rounded-lg bg-green-50">
                      <Car className="h-5 w-5 text-green-600" />
                    </div>
                    <Badge className="bg-green-50 text-green-700 border-0 text-xs">
                      {dates.length} samedi{dates.length > 1 ? "s" : ""}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-green-600 transition-colors">{p.titre}</h3>
                  {p.lieu && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                      <MapPin className="h-3 w-3" /> {p.lieu}
                    </div>
                  )}
                  {p.formateurNom && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                      <User className="h-3 w-3" /> {p.formateurNom}
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    Créneaux de {p.dureeCreneauMinutes} min
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {showForm && (
        <PlanningPratiqueFormModal
          open={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={(data) => createMut.mutate(data)}
          loading={createMut.isPending}
        />
      )}
    </div>
  );
}

// ─── Modal formulaire planning pratique ─────────────────────────────────────

function PlanningPratiqueFormModal({
  open, onClose, onSubmit, loading, initialData,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
  initialData?: any;
}) {
  const stagiairesQuery = trpc.stagiaires.list.useQuery();
  const stagiairesList = stagiairesQuery.data ?? [];

  const [titre, setTitre] = useState(initialData?.titre ?? "Planning de conduites des samedis");
  const [lieu, setLieu] = useState(initialData?.lieu ?? "");
  const [adresse, setAdresse] = useState(initialData?.adresse ?? "");
  const [formateurNom, setFormateurNom] = useState(initialData?.formateurNom ?? "");
  const [formateurTelephone, setFormateurTelephone] = useState(initialData?.formateurTelephone ?? "");
  const [dureeCreneauMinutes, setDureeCreneauMinutes] = useState(initialData?.dureeCreneauMinutes ?? 60);
  const [datesStr, setDatesStr] = useState<string[]>(initialData?.dates ?? []);
  const [newDate, setNewDate] = useState("");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  function handleDragStart(i: number) { setDragIdx(i); }
  function handleDragOver(e: React.DragEvent, i: number) { e.preventDefault(); setDragOverIdx(i); }
  function handleDrop(i: number) {
    if (dragIdx === null || dragIdx === i) { setDragIdx(null); setDragOverIdx(null); return; }
    setCreneaux(prev => {
      const arr = [...prev];
      const [moved] = arr.splice(dragIdx, 1);
      arr.splice(i, 0, moved);
      return arr;
    });
    setDragIdx(null); setDragOverIdx(null);
  }

  const [creneaux, setCreneaux] = useState<CreneauPratique[]>(
    initialData?.creneaux?.map((c: any) => ({
      heureDebut: c.heureDebut,
      heureFin: c.heureFin,
      stagiaireId: c.stagiaireId,
      stagiaireNom: c.stagiaireNom,
      stagiairePrenom: c.stagiairePrenom,
      intitule: c.intitule ?? "vtc",
    })) ?? []
  );

  const addDate = () => {
    if (newDate && !datesStr.includes(newDate)) {
      setDatesStr(prev => [...prev, newDate].sort());
      setNewDate("");
    }
  };

  const removeDate = (d: string) => {
    setDatesStr(prev => prev.filter(x => x !== d));
  };

  const generateCreneaux = () => {
    const slots = generateTimeSlots(9, 19); // 09h-19h par défaut
    const newCreneaux: CreneauPratique[] = slots.map(s => ({
      heureDebut: s.heureDebut,
      heureFin: s.heureFin,
      stagiaireId: null,
      stagiaireNom: "",
      stagiairePrenom: "",
      intitule: "vtc" as const,
    }));
    setCreneaux(newCreneaux);
  };

  const updateCreneauField = (index: number, field: string, value: any) => {
    setCreneaux(prev => prev.map((c, i) => {
      if (i !== index) return c;
      if (field === "stagiaireId" && value) {
        const stag = stagiairesList.find(s => s.id === Number(value));
        return { ...c, stagiaireId: Number(value), stagiaireNom: stag?.nom ?? "", stagiairePrenom: stag?.prenom ?? "" };
      }
      return { ...c, [field]: value };
    }));
  };

  const addEmptyCreneau = () => {
    const lastEnd = creneaux.length > 0 ? creneaux[creneaux.length - 1].heureFin : "09:00";
    const nextHour = parseInt(lastEnd.split(":")[0]) + 1;
    setCreneaux(prev => [...prev, {
      heureDebut: lastEnd,
      heureFin: `${String(nextHour).padStart(2, "0")}:00`,
      stagiaireId: null,
      stagiaireNom: "",
      stagiairePrenom: "",
      intitule: "vtc" as const,
    }]);
  };

  const removeCreneau = (index: number) => {
    setCreneaux(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    onSubmit({
      titre, lieu, adresse, formateurNom, formateurTelephone, dureeCreneauMinutes,
      dates: datesStr,
      creneaux,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? "Modifier le planning pratique" : "Nouveau planning de conduite"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Infos générales */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Titre</Label>
              <Input value={titre} onChange={e => setTitre(e.target.value)} placeholder="Ex: Planning de conduites des samedis" />
            </div>
            <div>
              <Label>Lieu</Label>
              <Input value={lieu} onChange={e => setLieu(e.target.value)} placeholder="Ex: Bobigny" />
            </div>
            <div>
              <Label>Adresse</Label>
              <Input value={adresse} onChange={e => setAdresse(e.target.value)} placeholder="Ex: 6 rue Toussaint Louverture, 93000 Bobigny" />
            </div>
            <div>
              <Label>Formateur</Label>
              <Input value={formateurNom} onChange={e => setFormateurNom(e.target.value)} placeholder="Nom du formateur" />
            </div>
            <div>
              <Label>Téléphone formateur</Label>
              <Input value={formateurTelephone} onChange={e => setFormateurTelephone(e.target.value)} placeholder="06.XX.XX.XX.XX" />
            </div>
          </div>

          {/* Dates des samedis */}
          <div>
            <Label className="mb-2 block">Dates des samedis</Label>
            <div className="flex gap-2 mb-2">
              <Input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="w-48" />
              <Button variant="outline" size="sm" onClick={addDate} disabled={!newDate}>
                <Plus className="h-4 w-4 mr-1" /> Ajouter
              </Button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {datesStr.map(d => (
                <Badge key={d} variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1">
                  {new Date(d).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}
                  <button onClick={() => removeDate(d)} className="ml-1 text-red-400 hover:text-red-600">×</button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Créneaux horaires */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Créneaux horaires (stagiaires)</Label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={generateCreneaux}>
                  <Clock className="h-4 w-4 mr-1" /> Générer 09h-19h
                </Button>
                <Button variant="outline" size="sm" onClick={addEmptyCreneau}>
                  <Plus className="h-4 w-4 mr-1" /> Ajouter créneau
                </Button>
              </div>
            </div>

            {creneaux.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-yellow-50 border-b">
                      <th className="w-6"></th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 w-20">Intitulé</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 w-28">Horaires</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600">Stagiaire</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {creneaux.map((c, i) => (
                      <tr
                        key={i}
                        draggable
                        onDragStart={() => handleDragStart(i)}
                        onDragOver={e => handleDragOver(e, i)}
                        onDrop={() => handleDrop(i)}
                        className={`border-b last:border-0 transition-colors ${dragOverIdx === i ? "bg-yellow-100" : ""}`}
                      >
                        <td className="px-1 py-1.5 cursor-grab text-gray-400 select-none text-center">☰</td>
                        <td className="px-3 py-1.5">
                          <Select value={c.intitule} onValueChange={v => updateCreneauField(i, "intitule", v)}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="vtc">VTC</SelectItem>
                              <SelectItem value="taxi">TAXI</SelectItem>
                              <SelectItem value="taxi_vtc">TAXI/VTC</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-3 py-1.5 font-mono text-xs text-gray-600">
                          {c.heureDebut} à {c.heureFin}
                        </td>
                        <td className="px-3 py-1.5">
                          <Select
                            value={c.stagiaireId ? String(c.stagiaireId) : "none"}
                            onValueChange={v => updateCreneauField(i, "stagiaireId", v === "none" ? null : v)}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue placeholder="Sélectionner un stagiaire..." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">— Aucun —</SelectItem>
                              {stagiairesList.map(s => (
                                <SelectItem key={s.id} value={String(s.id)}>
                                  {s.nom} {s.prenom}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-3 py-1.5">
                          <button onClick={() => removeCreneau(i)} className="text-red-400 hover:text-red-600">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={loading || !titre || datesStr.length === 0} className="bg-green-600 hover:bg-green-700">
            {loading ? "Enregistrement..." : initialData ? "Mettre à jour" : "Créer le planning"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
