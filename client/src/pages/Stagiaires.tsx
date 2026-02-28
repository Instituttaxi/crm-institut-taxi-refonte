import { useState } from "react";
import { Users, Plus, Search, Phone, Mail, ChevronRight, CreditCard, Briefcase, Wallet, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const financementConfig: Record<string, { color: string; bg: string }> = {
  CPF: { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Pôle Emploi": { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  Autofinancement: { color: "oklch(0.55 0.18 85)", bg: "oklch(0.97 0.04 85)" },
  OPCO: { color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  Autre: { color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" },
};

const mockStagiaires = [
  { id: 1, initials: "LA", name: "Lynda ABDAT", ville: "", phone: "07····6755", email: "ly····@gmail.com", financement: "—", formations: 1, inscrit: "27/02/2026" },
  { id: 2, initials: "LA", name: "Lynda ABDAT", ville: "", phone: "07····6755", email: "ly····@gmail.com", financement: "—", formations: 1, inscrit: "26/02/2026" },
  { id: 3, initials: "JC", name: "Jamel CHATIR", ville: "", phone: "06····4580", email: "DJ····@GMAIL.COM", financement: "Autofinancement", formations: 0, inscrit: "24/02/2026" },
  { id: 4, initials: "JC", name: "Jamel CHATIR", ville: "", phone: "06····4580", email: "DJ····@GMAIL.COM", financement: "—", formations: 1, inscrit: "27/02/2026" },
  { id: 5, initials: "JC", name: "Jamel CHATIR", ville: "", phone: "06····4580", email: "DJ····@GMAIL.COM", financement: "Autofinancement", formations: 1, inscrit: "24/02/2026" },
  { id: 6, initials: "AC", name: "Ablasou CINDY", ville: "", phone: "06····1856", email: "sa····@hotmail.com", financement: "—", formations: 1, inscrit: "24/02/2026" },
  { id: 7, initials: "HD", name: "Houssein DIFTAR", ville: "95110", phone: "—", email: "ho····@hotmail.com", financement: "Autre", formations: 1, inscrit: "24/02/2026" },
  { id: 8, initials: "HG", name: "Huseyin GULERYUZ", ville: "", phone: "06····6261", email: "hu····@hotmail.com", financement: "—", formations: 1, inscrit: "24/02/2026" },
  { id: 9, initials: "HG", name: "Huseyin GULERYUZ", ville: "", phone: "06····6261", email: "hu····@hotmail.com", financement: "—", formations: 1, inscrit: "27/02/2026" },
  { id: 10, initials: "KK", name: "Karim KATI", ville: "", phone: "06····3579", email: "ka····@gmail.com", financement: "Autofinancement", formations: 1, inscrit: "24/02/2026" },
  { id: 11, initials: "JL", name: "Jamal LAGTA", ville: "", phone: "06····1856", email: "an····@gmail.com", financement: "Autofinancement", formations: 1, inscrit: "25/02/2026" },
  { id: 12, initials: "YL", name: "Youssef LAGTAR", ville: "Gennevilliers", phone: "07····5918", email: "an····@gmail.com", financement: "—", formations: 1, inscrit: "23/02/2026" },
  { id: 13, initials: "YL", name: "Youssef LAGTAR", ville: "Gennevilliers", phone: "—", email: "—", financement: "—", formations: 1, inscrit: "27/02/2026" },
  { id: 14, initials: "DO", name: "Didier OURMAN", ville: "", phone: "02····0505", email: "di····@gmail.com", financement: "Autre", formations: 1, inscrit: "24/02/2026" },
  { id: 15, initials: "HT", name: "Hanene TOUATI", ville: "L'île Saint-Denis", phone: "06····8136", email: "ha····@gmail.com", financement: "CPF", formations: 1, inscrit: "26/02/2026" },
];

const avatarColors = [
  "linear-gradient(135deg, oklch(0.27 0.08 255), oklch(0.40 0.12 255))",
  "linear-gradient(135deg, oklch(0.55 0.15 145), oklch(0.45 0.15 145))",
  "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.45 0.15 300))",
  "linear-gradient(135deg, oklch(0.65 0.17 70), oklch(0.55 0.17 70))",
];

export default function Stagiaires() {
  const [search, setSearch] = useState("");

  const filtered = mockStagiaires.filter(
    (s) => !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
  );

  const kpis = [
    { label: "Total", value: "15", icon: Users, color: "var(--brand-navy)", bg: "oklch(0.96 0.02 255)" },
    { label: "CPF", value: "1", icon: CreditCard, color: "var(--color-info)", bg: "var(--color-info-bg)" },
    { label: "Pôle Emploi", value: "0", icon: Briefcase, color: "var(--color-success)", bg: "var(--color-success-bg)" },
    { label: "Autofinancement", value: "4", icon: Wallet, color: "var(--brand-gold)", bg: "oklch(0.97 0.04 85)" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <Users className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Stagiaires</h1>
            <p className="text-xs text-muted-foreground">{mockStagiaires.length} stagiaires</p>
          </div>
        </div>
        <Button className="text-sm font-semibold gap-2" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
          <Plus className="w-4 h-4" /> Nouveau stagiaire
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((k) => {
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

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        <div className="p-4 border-b border-border">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, téléphone, email, CPF..."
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
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Stagiaire</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Contact</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Financement</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Formations</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Inscrit le</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => {
              const finCfg = s.financement !== "—" ? financementConfig[s.financement] : null;
              const avatarGradient = avatarColors[s.initials.charCodeAt(0) % avatarColors.length];
              return (
                <tr
                  key={s.id}
                  className="border-b border-border last:border-0 transition-colors cursor-pointer"
                  style={{ backgroundColor: i % 2 === 0 ? "transparent" : "oklch(0.985 0 0 / 0.5)" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "oklch(0.985 0 0)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = i % 2 === 0 ? "transparent" : "oklch(0.985 0 0 / 0.5)")}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ background: avatarGradient }}
                      >
                        {s.initials}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{s.name}</div>
                        {s.ville && <div className="text-xs text-muted-foreground">{s.ville}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="space-y-0.5">
                      {s.phone !== "—" && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" /> {s.phone}
                        </div>
                      )}
                      {s.email !== "—" && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Mail className="w-3 h-3" /> {s.email}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {finCfg ? (
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: finCfg.bg, color: finCfg.color }}
                      >
                        {s.financement}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">
                    {s.formations} formation{s.formations !== 1 ? "s" : ""}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden lg:table-cell">{s.inscrit}</td>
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
            <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Aucun stagiaire trouvé</p>
          </div>
        )}
      </div>
    </div>
  );
}
