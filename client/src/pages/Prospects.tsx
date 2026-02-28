import { useState } from "react";
import {
  UserSearch,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Eye,
  Phone,
  Mail,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const statusConfig: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  Nouveau: { label: "Nouveau", color: "oklch(0.55 0.15 240)", bg: "oklch(0.96 0.04 240)", dot: "oklch(0.55 0.15 240)" },
  Contacté: { label: "Contacté", color: "oklch(0.65 0.17 70)", bg: "oklch(0.97 0.04 70)", dot: "oklch(0.65 0.17 70)" },
  Intéressé: { label: "Intéressé", color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)", dot: "oklch(0.55 0.15 300)" },
  "RDV fixé": { label: "RDV fixé", color: "oklch(0.55 0.15 200)", bg: "oklch(0.96 0.04 200)", dot: "oklch(0.55 0.15 200)" },
  Signé: { label: "Signé", color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)", dot: "oklch(0.55 0.15 145)" },
  Perdu: { label: "Perdu", color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)", dot: "oklch(0.55 0.20 25)" },
  Archivé: { label: "Archivé", color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)", dot: "oklch(0.57 0 0)" },
};

const pipelineStages = ["Nouveau", "Contacté", "Intéressé", "RDV fixé", "Signé", "Perdu", "Archivé"];

const mockProspects = [
  { id: 1, initials: "LA", name: "Lynda ABDAT", phone: "07····6755", email: "ly····@gmail.com", source: "MaFormation", commercial: "Institut Admin", status: "Archivé", relance: "27/02/2026" },
  { id: 2, initials: "HT", name: "Hanene TOUATI", phone: "06····8136", email: "ha····@gmail.com", source: "MaFormation", commercial: "Lynda ABDAT", status: "Signé", relance: "28/02/2026" },
  { id: 3, initials: "HG", name: "Huseyin GULERYUZ", phone: "06····6261", email: "hu····@hotmail.com", source: "Bouche à oreille", commercial: "ZAINEB GHADGHADI", status: "Archivé", relance: "26/02/2026" },
  { id: 4, initials: "AC", name: "Ablasou CINDY", phone: "06····1856", email: "sa····@hotmail.com", source: "Site web", commercial: "Institut Admin", status: "Signé", relance: "27/02/2026" },
  { id: 5, initials: "JC", name: "Jamel CHATIR", phone: "06····4580", email: "DJ····@GMAIL.COM", source: "Bouche à oreille", commercial: "Institut Admin", status: "Archivé", relance: "—" },
  { id: 6, initials: "YL", name: "Youssef LAGTAR", phone: "07····5918", email: "an····@gmail.com", source: "Google", commercial: "Institut Admin", status: "Signé", relance: "25/02/2026" },
];

const pipelineCounts: Record<string, number> = {
  Nouveau: 0, Contacté: 0, Intéressé: 0, "RDV fixé": 0, Signé: 3, Perdu: 0, Archivé: 3,
};

export default function Prospects() {
  const [activeStage, setActiveStage] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filtered = mockProspects.filter((p) => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase());
    const matchStage = !activeStage || p.status === activeStage;
    return matchSearch && matchStage;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--color-info-bg)" }}>
            <UserSearch className="w-4.5 h-4.5" style={{ color: "var(--color-info)" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Prospects</h1>
            <p className="text-xs text-muted-foreground">{mockProspects.length} prospects</p>
          </div>
        </div>
        <Button className="text-sm font-semibold gap-2" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
          <Plus className="w-4 h-4" /> Nouveau prospect
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Actifs", value: "3", icon: UserSearch, color: "var(--color-info)", bg: "var(--color-info-bg)" },
          { label: "Signés", value: "3", icon: CheckCircle2, color: "var(--color-success)", bg: "var(--color-success-bg)" },
          { label: "Perdus", value: "0", icon: XCircle, color: "var(--color-danger)", bg: "var(--color-danger-bg)" },
          { label: "Conversion", value: "100%", icon: TrendingUp, color: "var(--brand-gold)", bg: "oklch(0.97 0.04 85)" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: k.bg }}>
                  <Icon className="w-4 h-4" style={{ color: k.color }} />
                </div>
                <div>
                  <div className="text-xl font-bold text-foreground">{k.value}</div>
                  <div className="text-xs text-muted-foreground">{k.label}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pipeline */}
      <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        <h3 className="text-sm font-semibold text-foreground mb-3">Pipeline</h3>
        <div className="flex flex-wrap gap-2">
          {pipelineStages.map((stage) => {
            const cfg = statusConfig[stage];
            const isActive = activeStage === stage;
            return (
              <button
                key={stage}
                onClick={() => setActiveStage(isActive ? null : stage)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 border"
                style={{
                  backgroundColor: isActive ? cfg.bg : "transparent",
                  color: isActive ? cfg.color : "var(--muted-foreground)",
                  borderColor: isActive ? cfg.dot : "var(--border)",
                }}
              >
                <span>{stage}</span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-xs font-bold"
                  style={{ backgroundColor: isActive ? cfg.dot : "var(--muted)", color: isActive ? "white" : "var(--muted-foreground)" }}
                >
                  {pipelineCounts[stage]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search + Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        <div className="p-4 border-b border-border">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, téléphone, email..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border bg-background focus:outline-none transition-colors"
              style={{ borderColor: "var(--border)" }}
              onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
              onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
            />
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Prospect</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Source</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Commercial</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Statut</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Relance</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => {
              const cfg = statusConfig[p.status];
              return (
                <tr
                  key={p.id}
                  className="border-b border-border last:border-0 transition-colors"
                  style={{ backgroundColor: i % 2 === 0 ? "transparent" : "oklch(0.985 0 0 / 0.5)" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "oklch(0.985 0 0)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = i % 2 === 0 ? "transparent" : "oklch(0.985 0 0 / 0.5)")}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ background: "linear-gradient(135deg, oklch(0.27 0.08 255), oklch(0.40 0.12 255))" }}
                      >
                        {p.initials}
                      </div>
                      <span className="font-medium text-foreground">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Phone className="w-3 h-3" /> {p.phone}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Mail className="w-3 h-3" /> {p.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{p.source}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden lg:table-cell">{p.commercial}</td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: cfg.bg, color: cfg.color }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.dot }} />
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{p.relance}</td>
                  <td className="px-4 py-3">
                    <button
                      className="flex items-center gap-1 text-xs font-medium transition-colors px-2.5 py-1.5 rounded-lg"
                      style={{ color: "var(--brand-navy)" }}
                      onMouseEnter={e => { e.currentTarget.style.backgroundColor = "oklch(0.27 0.08 255 / 0.08)"; }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; }}
                    >
                      Voir <ChevronRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            <UserSearch className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Aucun prospect trouvé</p>
          </div>
        )}
      </div>
    </div>
  );
}
