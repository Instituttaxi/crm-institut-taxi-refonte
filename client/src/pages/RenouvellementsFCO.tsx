import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, RefreshCw, AlertTriangle, CheckCircle2, Clock, Phone, Mail } from "lucide-react";
import { toast } from "sonner";

// ─── Helpers ────────────────────────────────────────────────────────────────
function addYears(dateStr: string, years: number): Date {
  const d = new Date(dateStr);
  d.setFullYear(d.getFullYear() + years);
  return d;
}
function formatDate(d: Date): string {
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}
function daysUntil(d: Date): number {
  return Math.ceil((d.getTime() - Date.now()) / 86400000);
}

type FCOStatut = "expire" | "urgent" | "proche" | "ok";

function getStatut(dateAttestation: string, typeFormation: string): { expiration: Date; statut: FCOStatut; jours: number } {
  // Durée de validité : 5 ans taxi, 3 ans VTC/mobilité
  const duree = typeFormation?.toLowerCase().includes("vtc") ? 3 : 5;
  const expiration = addYears(dateAttestation, duree);
  const jours = daysUntil(expiration);
  let statut: FCOStatut;
  if (jours < 0) statut = "expire";
  else if (jours <= 30) statut = "urgent";
  else if (jours <= 90) statut = "proche";
  else statut = "ok";
  return { expiration, statut, jours };
}

const STATUT_CFG: Record<FCOStatut, { label: string; color: string; bg: string; icon: typeof AlertTriangle }> = {
  expire:  { label: "Expiré",       color: "oklch(0.40 0.20 25)",  bg: "oklch(0.97 0.04 25)",  icon: AlertTriangle },
  urgent:  { label: "Urgent",       color: "oklch(0.50 0.20 55)",  bg: "oklch(0.97 0.04 55)",  icon: AlertTriangle },
  proche:  { label: "À renouveler", color: "oklch(0.50 0.17 70)",  bg: "oklch(0.97 0.04 70)",  icon: Clock },
  ok:      { label: "À jour",       color: "oklch(0.40 0.15 145)", bg: "oklch(0.97 0.04 145)", icon: CheckCircle2 },
};

// ─── Composant ──────────────────────────────────────────────────────────────
export default function RenouvellementsFCO() {
  const [search, setSearch] = useState("");
  const [filtre, setFiltre] = useState<"tous" | FCOStatut>("tous");

  const { data: stagiairesRaw, isLoading, refetch } = trpc.stagiaires.list.useQuery(
    { search: "" },
    { staleTime: 60_000 }
  );

  const stagiaires = useMemo(() => {
    if (!stagiairesRaw) return [];
    return stagiairesRaw
      .filter((s: any) => s.dateAttestationFCO && s.dateAttestationFCO.trim() !== "")
      .map((s: any) => {
        const { expiration, statut, jours } = getStatut(s.dateAttestationFCO, s.typeFormationFCO || "taxi");
        return { ...s, expiration, statut, jours };
      })
      .filter((s: any) => {
        const q = search.toLowerCase();
        const matchSearch = !q || `${s.nom} ${s.prenom} ${s.phone} ${s.email ?? ""}`.toLowerCase().includes(q);
        const matchFiltre = filtre === "tous" || s.statut === filtre;
        return matchSearch && matchFiltre;
      })
      .sort((a: any, b: any) => a.jours - b.jours);
  }, [stagiairesRaw, search, filtre]);

  const stats = useMemo(() => {
    if (!stagiairesRaw) return { expire: 0, urgent: 0, proche: 0, ok: 0, total: 0 };
    const all = stagiairesRaw
      .filter((s: any) => s.dateAttestationFCO && s.dateAttestationFCO.trim() !== "")
      .map((s: any) => getStatut(s.dateAttestationFCO, s.typeFormationFCO || "taxi").statut);
    return {
      expire: all.filter(s => s === "expire").length,
      urgent: all.filter(s => s === "urgent").length,
      proche: all.filter(s => s === "proche").length,
      ok: all.filter(s => s === "ok").length,
      total: all.length,
    };
  }, [stagiairesRaw]);

  const sendReminderMutation = trpc.stagiaires.sendRdvReminder.useMutation({
    onSuccess: () => toast.success("Rappel envoyé"),
    onError: () => toast.error("Erreur lors de l'envoi"),
  });

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--brand-navy)" }}>
            Renouvellements FCO / Mobilité
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Suivi des attestations FCO et dates d'expiration
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {(["expire", "urgent", "proche", "ok"] as FCOStatut[]).map(s => {
          const cfg = STATUT_CFG[s];
          const Icon = cfg.icon;
          const count = stats[s];
          return (
            <button
              key={s}
              onClick={() => setFiltre(filtre === s ? "tous" : s)}
              className="rounded-xl border p-4 text-left transition-all hover:shadow-md"
              style={{
                borderColor: filtre === s ? cfg.color : "var(--border)",
                backgroundColor: filtre === s ? cfg.bg : "var(--card)",
                outline: filtre === s ? `2px solid ${cfg.color}` : "none",
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4" style={{ color: cfg.color }} />
                <span className="text-xs font-medium" style={{ color: cfg.color }}>{cfg.label}</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: "var(--brand-navy)" }}>{count}</div>
            </button>
          );
        })}
      </div>

      {/* Filtres */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un stagiaire…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        {filtre !== "tous" && (
          <Button variant="ghost" size="sm" onClick={() => setFiltre("tous")}>
            Effacer le filtre
          </Button>
        )}
        <span className="text-sm text-muted-foreground ml-auto">
          {stagiaires.length} stagiaire{stagiaires.length !== 1 ? "s" : ""}
          {stats.total > 0 && ` sur ${stats.total} avec attestation FCO`}
        </span>
      </div>

      {/* Tableau */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "var(--brand-gold)" }} />
        </div>
      ) : stagiaires.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <RefreshCw className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Aucun stagiaire FCO trouvé</p>
          <p className="text-sm mt-1">
            {stats.total === 0
              ? "Renseignez la date d'attestation FCO dans les fiches stagiaires pour les voir apparaître ici."
              : "Aucun résultat pour ce filtre."}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
                <th className="text-left px-4 py-3 font-semibold">Stagiaire</th>
                <th className="text-left px-4 py-3 font-semibold">Contact</th>
                <th className="text-left px-4 py-3 font-semibold">Type FCO</th>
                <th className="text-left px-4 py-3 font-semibold">Attestation</th>
                <th className="text-left px-4 py-3 font-semibold">Expiration</th>
                <th className="text-left px-4 py-3 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody>
              {stagiaires.map((s: any, i: number) => {
                const cfg = STATUT_CFG[s.statut as FCOStatut];
                const Icon = cfg.icon;
                return (
                  <tr
                    key={s.id}
                    className="border-t hover:bg-muted/30 transition-colors"
                    style={{ backgroundColor: i % 2 === 0 ? "var(--card)" : "var(--muted)" }}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium" style={{ color: "var(--brand-navy)" }}>
                        {s.nom} {s.prenom || ""}
                      </div>
                      {s.numCarteProf && (
                        <div className="text-xs text-muted-foreground">Carte pro : {s.numCarteProf}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {s.phone && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          {s.phone}
                        </div>
                      )}
                      {s.email && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="w-3 h-3" />
                          {s.email}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium capitalize">
                        {s.typeFormationFCO || "Taxi"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {s.dateAttestationFCO}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium" style={{ color: "var(--brand-navy)" }}>
                      {formatDate(s.expiration)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold"
                        style={{ color: cfg.color, backgroundColor: cfg.bg }}
                      >
                        <Icon className="w-3 h-3" />
                        {cfg.label}
                        {s.jours >= 0 && ` (${s.jours}j)`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
