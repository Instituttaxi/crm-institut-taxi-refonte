import { useState } from "react";
import { X, FileText, Download, Loader2, Calendar, Users } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface EmargementPanelProps {
  sessionId: number;
  sessionTitre: string;
  typeSession?: string | null;
  dateDebut?: string | null;
  dateFin?: string | null;
  onClose: () => void;
}

const FORMULES = [
  { value: "all", label: "Tous les stagiaires", icon: "👥" },
  { value: "jour", label: "Groupe Jour", icon: "☀️" },
  { value: "soir", label: "Groupe Soir", icon: "🌙" },
  { value: "weekend", label: "Groupe Week-end", icon: "📅" },
  { value: "repassage", label: "Repassage", icon: "🔄" },
] as const;

type FormuleValue = typeof FORMULES[number]["value"];

/** Calcule le numéro de semaine ISO d'une date */
function getISOWeek(date: Date): { week: number; year: number } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return { week, year: d.getUTCFullYear() };
}

/** Génère la liste des semaines entre deux dates */
function getWeeksBetween(dateDebut: string, dateFin: string): { week: number; year: number; label: string; lundi: string; vendredi: string }[] {
  const start = new Date(dateDebut);
  const end = new Date(dateFin);
  const weeks: { week: number; year: number; label: string; lundi: string; vendredi: string }[] = [];
  const seen = new Set<string>();

  const current = new Date(start);
  // Aller au lundi de la semaine de début
  const day = current.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  current.setDate(current.getDate() + diff);

  while (current <= end) {
    const { week, year } = getISOWeek(current);
    const key = `${year}-${week}`;
    if (!seen.has(key)) {
      seen.add(key);
      const lundi = new Date(current);
      const vendredi = new Date(current);
      vendredi.setDate(lundi.getDate() + 4);
      const fmt = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
      weeks.push({
        week,
        year,
        label: `S${week} — ${fmt(lundi)} au ${fmt(vendredi)}`,
        lundi: lundi.toISOString().split("T")[0],
        vendredi: vendredi.toISOString().split("T")[0],
      });
    }
    current.setDate(current.getDate() + 7);
  }
  return weeks;
}

export default function EmargementPanel({ sessionId, sessionTitre, typeSession, dateDebut, dateFin, onClose }: EmargementPanelProps) {
  const [selectedFormule, setSelectedFormule] = useState<FormuleValue>("all");
  const [selectedSemaine, setSelectedSemaine] = useState<{ week: number; year: number } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [lastUrl, setLastUrl] = useState<string | null>(null);

  const isInitiale = typeSession === "preparation";
  const weeks = dateDebut && dateFin ? getWeeksBetween(dateDebut, dateFin) : [];

  const generateMutation = trpc.sessions.generateEmargementParFormule.useMutation({
    onSuccess: (data) => {
      setGenerating(false);
      setLastUrl(data.url);
      window.open(data.url, "_blank");
      toast.success("Feuille d'émargement générée !");
    },
    onError: (e) => {
      setGenerating(false);
      toast.error(e.message);
    },
  });

  // Émargement global (toute la session)
  const generateGlobalMutation = trpc.sessions.generateEmargement.useMutation({
    onSuccess: (data) => {
      setGenerating(false);
      setLastUrl(data.url);
      window.open(data.url, "_blank");
      toast.success("Feuille d'émargement générée !");
    },
    onError: (e) => {
      setGenerating(false);
      toast.error(e.message);
    },
  });

  function handleGenerate() {
    setGenerating(true);
    setLastUrl(null);

    if (selectedFormule === "all" && !selectedSemaine) {
      // Émargement global
      generateGlobalMutation.mutate({ sessionId });
      return;
    }

    generateMutation.mutate({
      sessionId,
      formule: selectedFormule === "all" ? undefined : selectedFormule,
      semaine: selectedSemaine?.week,
      annee: selectedSemaine?.year,
    });
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md h-full bg-background shadow-2xl flex flex-col overflow-hidden"
        style={{ borderLeft: "1px solid var(--border)" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "oklch(0.94 0.05 85)" }}>
              <FileText className="w-4.5 h-4.5" style={{ color: "oklch(0.45 0.18 85)" }} />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-foreground">Feuilles d'émargement</h3>
              <p className="text-xs text-muted-foreground truncate max-w-[200px]">{sessionTitre}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">

          {/* Sélection du groupe / formule */}
          {isInitiale && (
            <div className="space-y-3">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Users className="w-3.5 h-3.5" />
                Groupe
              </label>
              <div className="space-y-1.5">
                {FORMULES.map(f => (
                  <button key={f.value} onClick={() => setSelectedFormule(f.value)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all"
                    style={{
                      backgroundColor: selectedFormule === f.value ? "var(--brand-navy)" : "transparent",
                      color: selectedFormule === f.value ? "#fff" : "var(--foreground)",
                      borderColor: selectedFormule === f.value ? "var(--brand-navy)" : "var(--border)",
                    }}>
                    <span className="text-base">{f.icon}</span>
                    <span className="text-sm font-semibold">{f.label}</span>
                    {selectedFormule === f.value && (
                      <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20">Sélectionné</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sélection de la semaine */}
          {weeks.length > 0 && (
            <div className="space-y-3">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                Semaine (optionnel)
              </label>
              <p className="text-xs text-muted-foreground">Si vous sélectionnez une semaine, la feuille d'émargement sera limitée à cette période.</p>
              <div className="space-y-1.5">
                <button
                  onClick={() => setSelectedSemaine(null)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all"
                  style={{
                    backgroundColor: !selectedSemaine ? "oklch(0.94 0.05 85)" : "transparent",
                    color: !selectedSemaine ? "oklch(0.45 0.18 85)" : "var(--muted-foreground)",
                    borderColor: !selectedSemaine ? "oklch(0.45 0.18 85)" : "var(--border)",
                  }}>
                  <span className="text-sm font-semibold">Toute la session</span>
                  {!selectedSemaine && <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "oklch(0.88 0.08 85)", color: "oklch(0.45 0.18 85)" }}>Sélectionné</span>}
                </button>
                {weeks.map(w => (
                  <button key={`${w.year}-${w.week}`}
                    onClick={() => setSelectedSemaine({ week: w.week, year: w.year })}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all"
                    style={{
                      backgroundColor: selectedSemaine?.week === w.week && selectedSemaine?.year === w.year ? "oklch(0.94 0.05 85)" : "transparent",
                      color: selectedSemaine?.week === w.week && selectedSemaine?.year === w.year ? "oklch(0.45 0.18 85)" : "var(--foreground)",
                      borderColor: selectedSemaine?.week === w.week && selectedSemaine?.year === w.year ? "oklch(0.45 0.18 85)" : "var(--border)",
                    }}>
                    <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs font-semibold">{w.label}</span>
                    {selectedSemaine?.week === w.week && selectedSemaine?.year === w.year && (
                      <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "oklch(0.88 0.08 85)", color: "oklch(0.45 0.18 85)" }}>Sélectionné</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Résumé de la sélection */}
          <div className="p-4 rounded-xl" style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Récapitulatif</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Groupe :</span>
                <span className="text-xs font-semibold text-foreground">
                  {FORMULES.find(f => f.value === selectedFormule)?.label ?? "Tous"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Période :</span>
                <span className="text-xs font-semibold text-foreground">
                  {selectedSemaine
                    ? weeks.find(w => w.week === selectedSemaine.week && w.year === selectedSemaine.year)?.label ?? `S${selectedSemaine.week}`
                    : "Toute la session"}
                </span>
              </div>
            </div>
          </div>

          {/* Dernier PDF généré */}
          {lastUrl && (
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "oklch(0.94 0.05 145)", border: "1px solid oklch(0.88 0.08 145)" }}>
              <FileText className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.40 0.15 145)" }} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold" style={{ color: "oklch(0.40 0.15 145)" }}>PDF généré avec succès</p>
                <p className="text-[10px] text-muted-foreground truncate">{lastUrl}</p>
              </div>
              <a href={lastUrl} target="_blank" rel="noopener noreferrer"
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:opacity-80"
                style={{ backgroundColor: "oklch(0.40 0.15 145)" }}>
                <Download className="w-3.5 h-3.5 text-white" />
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 px-5 py-4 border-t" style={{ borderColor: "var(--border)" }}>
          <button onClick={handleGenerate} disabled={generating}
            className="w-full py-2.5 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: "oklch(0.45 0.18 85)" }}>
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            {generating ? "Génération en cours..." : "Générer la feuille d'émargement"}
          </button>
        </div>
      </div>
    </div>
  );
}
