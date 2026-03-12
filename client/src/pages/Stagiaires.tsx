import {
  Search, Plus, GraduationCap, Users, CreditCard, FileCheck, ChevronRight, Loader2, Trash2,
  Phone, Mail, MapPin
} from "lucide-react";
import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import SlideOver from "@/components/SlideOver";
import StagiaireSlideOver, { type Stagiaire as UIStagiaire } from "@/components/StagiaireSlideOver";
import StagiaireFormModal from "@/components/StagiaireFormModal";
import { trpc } from "@/lib/trpc";

const financementColors: Record<string, { color: string; bg: string }> = {
  CPF:              { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Pôle Emploi":   { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  Autofinancement:  { color: "oklch(0.55 0.18 85)",  bg: "oklch(0.97 0.04 85)" },
  OPCO:             { color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  "—":              { color: "oklch(0.44 0 0)",      bg: "oklch(0.93 0 0)" },
};

const cmaColors: Record<string, { color: string; bg: string }> = {
  "Validé CMA":      { color: "white", bg: "oklch(0.40 0.15 145)" },
  "Payé traitement": { color: "white", bg: "oklch(0.40 0.12 270)" },
  "En attente":      { color: "oklch(0.44 0 0)", bg: "oklch(0.50 0.17 70)" },
  "Dossier complexe":{ color: "white", bg: "oklch(0.45 0.20 25)" },
  "Non initié":      { color: "oklch(0.44 0 0)", bg: "oklch(0.87 0 0)" },
};

function getInitials(name: string) {
  return name.trim().split(/\s+/).map(w => w[0]?.toUpperCase() || "").slice(0, 2).join("");
}

function toUIStagiaire(s: any): UIStagiaire {
  return {
    id: s.id,
    initials: getInitials(`${s.prenom ?? ""} ${s.nom}`.trim()),
    name: `${s.prenom ?? ""} ${s.nom}`.trim(),
    nom: s.nom ?? "",
    prenom: s.prenom ?? "",
    // Formation : priorité sessionTitre > sessionTypeFormation > stagiaire.formation
    formation: (s as any).sessionTitre ?? (s as any).sessionTypeFormation ?? s.formation ?? "",
    phone: s.phone,
    email: s.email ?? "",
    adresse: s.adresse ?? "",
    codePostal: s.codePostal ?? "",
    ville: s.ville ?? "",
    // Financement : priorité inscription.financement > stagiaire.financement
    financement: (s as any).inscriptionFinancement ?? s.financement ?? "—",
    formations: ((s as any).sessionTitre ?? (s as any).sessionTypeFormation ?? s.formation) ? 1 : 0,
    // Date inscription : priorité inscription.createdAt > stagiaire.createdAt
    inscrit: (s as any).dateInscription
      ? new Date((s as any).dateInscription).toLocaleDateString("fr-FR")
      : s.createdAt ? new Date(s.createdAt).toLocaleDateString("fr-FR") : "",
    statutCMA: s.statutCMA ?? "Non initié",
    numeroCMA: s.numeroCMA ?? undefined,
    datePaiementCMA: s.datePaiementCMA ?? undefined,
    dateEnvoiCMA: s.dateEnvoiCMA ?? undefined,
    dateValidationCMA: s.dateValidationCMA ?? undefined,
    montantTotal: Number(s.montantTotal ?? 0),
    montantPaye: s.montantPaye ?? 0,
    paiements: s.paiements ?? [],
    notes: s.notes ?? "",
    customFields: (s.customFields as any) ?? [],
    // Formule : priorité inscription.creneau > stagiaire.formule
    formule: (s as any).inscriptionCreneau ?? s.formule ?? null,
    dureePersonnalisee: s.dureePersonnalisee ?? null,
    prospectId: s.prospectId ?? null,
    prospectNom: s.prospectNom ?? null,
    prospectCommercial: (s as any).prospectCommercial ?? null,
    prospectSource: (s as any).prospectSource ?? null,
    typeFormationFCO: s.typeFormationFCO ?? null,
    dateAttestationFCO: s.dateAttestationFCO ?? null,
  };
}

export default function Stagiaires() {
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState("Tous");
  const [filterFormation, setFilterFormation] = useState("Tous");
  const [filterSession, setFilterSession] = useState("Tous");
  const [filterFinancement, setFilterFinancement] = useState("Tous");
  const [selectedStagiaireId, setSelectedStagiaireId] = useState<number | null>(null);
   const [showFormModal, setShowFormModal] = useState(false);
  const [defaultFormation, setDefaultFormation] = useState<string | undefined>(undefined);
  const searchStr = useSearch();
  const utils = trpc.useUtils();

  // Pré-remplir la formation depuis l'URL (?formation=Initial+Taxi)
  useEffect(() => {
    if (!searchStr) return;
    const params = new URLSearchParams(searchStr);
    const f = params.get("formation");
    if (f) { setDefaultFormation(decodeURIComponent(f)); setShowFormModal(true); }
  }, [searchStr]);

  const { data: rawStagiaires = [], isLoading } = trpc.stagiaires.list.useQuery({ search: search || undefined });
  const { data: sessionsData = [] } = trpc.sessions.list.useQuery();
  const sessionOptions = (sessionsData as any[]).map((s: any) => ({ id: s.id, titre: s.titre }));
  const financementsDisponibles = Array.from(new Set(
    (rawStagiaires as any[]).map((s: any) => s.inscriptionFinancement).filter(Boolean)
  )) as string[];

  const createMutation = trpc.stagiaires.create.useMutation({
    onSuccess: () => { utils.stagiaires.list.invalidate(); },
    onError: (e) => toast.error(`Erreur : ${e.message}`),
  });

  const deleteMutation = trpc.stagiaires.delete.useMutation({
    onSuccess: () => { utils.stagiaires.list.invalidate(); toast.success("Stagiaire supprimé"); },
    onError: (e) => toast.error(`Erreur : ${e.message}`),
  });

  const stagiaires = (rawStagiaires as any[]).map(toUIStagiaire);
  const selectedStagiaire = stagiaires.find(s => s.id === selectedStagiaireId) ?? null;

  // Calcul des ensembles de sessions en cours / terminées
  const todayStr = new Date().toISOString().slice(0, 10);
  const sessionsEnCours = new Set(
    (sessionsData as any[]).filter((s: any) => s.dateDebut <= todayStr && s.dateFin >= todayStr).map((s: any) => s.id)
  );
  const sessionsTerminees = new Set(
    (sessionsData as any[]).filter((s: any) => s.dateFin < todayStr).map((s: any) => s.id)
  );

  const filtered = (rawStagiaires as any[]).filter((s: any) => {
    if (filterStatut !== "Tous") {
      if (filterStatut === "En formation" && !sessionsEnCours.has(s.sessionId)) return false;
      if (filterStatut === "Formation terminée" && !sessionsTerminees.has(s.sessionId)) return false;
      if (filterStatut === "Examen réussi" && s.statutExamenTheorique !== "reussi") return false;
      if (filterStatut === "Examen échoué" && s.statutExamenTheorique !== "echoue") return false;
    }
    if (filterFormation !== "Tous") {
      const sess = (sessionsData as any[]).find((ss: any) => ss.id === s.sessionId);
      const tf = (sess?.typeFormation ?? s.formation ?? "").toLowerCase();
      if (!tf.includes(filterFormation.toLowerCase())) return false;
    }
    if (filterSession !== "Tous" && String(s.sessionId) !== filterSession) return false;
    if (filterFinancement !== "Tous" && s.inscriptionFinancement !== filterFinancement) return false;
    return true;
  }).map(toUIStagiaire);

  const handleAddStagiaire = async (data: Omit<UIStagiaire, "id">) => {
    const nameParts = data.name.trim().split(/\s+/);
    const prenom = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : undefined;
    const nom = nameParts[nameParts.length - 1];
    const today = new Date().toLocaleDateString("fr-FR");
    const firstPaiement = data.paiements?.[0];
    await createMutation.mutateAsync({
      nom,
      prenom,
      phone: data.phone,
      email: data.email || undefined,
      ville: data.ville || undefined,
      formation: data.formations > 0 ? "Formation" : undefined,
      financement: data.financement,
      montantTotal: data.montantTotal ?? 0,
      statutCMA: data.statutCMA ?? "Non initié",
      numeroCMA: data.numeroCMA || undefined,
      notes: data.notes || undefined,
      customFields: data.customFields ?? [],
      acompte: firstPaiement && firstPaiement.montant > 0 ? {
        montant: firstPaiement.montant,
        mode: firstPaiement.mode,
        date: today,
      } : undefined,
    });
    toast.success(`✓ Stagiaire ${data.name} ajouté !`);
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--color-success-bg)" }}>
            <GraduationCap className="w-4.5 h-4.5" style={{ color: "var(--color-success)" }} />
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-foreground">Stagiaires</h1>
            <p className="text-xs text-muted-foreground">{filtered.length} stagiaire{filtered.length > 1 ? "s" : ""}</p>
          </div>
        </div>

      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {[
          { label: "Total stagiaires", value: stagiaires.length, icon: Users, color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
          { label: "Actifs (en formation)", value: stagiaires.filter(s => !(s as any).archivedAt).length, icon: GraduationCap, color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
          { label: "Examens réussis", value: stagiaires.filter(s => (s as any).statutExamenTheorique === "reussi").length, icon: FileCheck, color: "oklch(0.45 0.18 145)", bg: "oklch(0.96 0.04 145)" },
          { label: "Anciens stagiaires", value: stagiaires.filter(s => !!(s as any).archivedAt).length, icon: FileCheck, color: "oklch(0.50 0.10 60)", bg: "oklch(0.97 0.04 60)" },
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

      {/* Toolbar */}
      <div className="flex flex-col gap-2">
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un stagiaire..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        {/* Desktop selects (≥ 768px) */}
        <div className="hidden md:flex items-center gap-3">
          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
            <option value="Tous">Statut</option>
            {["En formation", "Formation terminée", "Examen réussi", "Examen échoué"].map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={filterFormation} onChange={e => setFilterFormation(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
            <option value="Tous">Formation</option>
            {["Taxi", "VTC", "Mobilité", "FCO Taxi"].map(f => <option key={f}>{f}</option>)}
          </select>
          <select value={filterSession} onChange={e => setFilterSession(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
            <option value="Tous">Session</option>
            {sessionOptions.map((s: any) => <option key={s.id} value={String(s.id)}>{s.titre}</option>)}
          </select>
          <select value={filterFinancement} onChange={e => setFilterFinancement(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
            <option value="Tous">Financement</option>
            {financementsDisponibles.map((f: string) => <option key={f}>{f}</option>)}
          </select>
        </div>
        {/* Mobile chips (< 768px) */}
        <div className="md:hidden flex flex-col gap-1.5">
          {/* Statut chips */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {["Tous", "En formation", "Formation terminée", "Examen réussi", "Examen échoué"].map(s => (
              <button key={s} onClick={() => setFilterStatut(s)}
                className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors"
                style={{ borderRadius: "20px", backgroundColor: filterStatut === s ? "var(--brand-navy)" : "oklch(0.93 0 0)", color: filterStatut === s ? "white" : "oklch(0.44 0 0)" }}>
                {s === "Tous" ? "Statut" : s}
              </button>
            ))}
          </div>
          {/* Formation chips */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {["Tous", "Taxi", "VTC", "Mobilité", "FCO Taxi"].map(f => (
              <button key={f} onClick={() => setFilterFormation(f)}
                className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors"
                style={{ borderRadius: "20px", backgroundColor: filterFormation === f ? "var(--brand-navy)" : "oklch(0.93 0 0)", color: filterFormation === f ? "white" : "oklch(0.44 0 0)" }}>
                {f === "Tous" ? "Formation" : f}
              </button>
            ))}
          </div>
          {/* Session chips */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {[{ id: "Tous", titre: "Session" }, ...sessionOptions.map((s: any) => ({ id: String(s.id), titre: s.titre }))].map(s => (
              <button key={s.id} onClick={() => setFilterSession(s.id)}
                className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors"
                style={{ borderRadius: "20px", backgroundColor: filterSession === s.id ? "oklch(0.35 0.12 250)" : "oklch(0.93 0 0)", color: filterSession === s.id ? "white" : "oklch(0.44 0 0)" }}>
                {s.titre}
              </button>
            ))}
          </div>
          {/* Financement chips */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {["Tous", ...financementsDisponibles].map((f: string) => (
              <button key={f} onClick={() => setFilterFinancement(f)}
                className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors"
                style={{ borderRadius: "20px", backgroundColor: filterFinancement === f ? "oklch(0.40 0.15 25)" : "oklch(0.93 0 0)", color: filterFinancement === f ? "white" : "oklch(0.44 0 0)" }}>
                {f === "Tous" ? "Financement" : f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
        </div>
      )}

      {/* Mobile cards (< 768px) */}
      {!isLoading && (
        <div className="md:hidden space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <GraduationCap className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
              <p className="text-sm text-muted-foreground">Aucun stagiaire trouvé</p>
            </div>
          ) : (
            filtered.map((s) => {
              const finCfg = financementColors[s.financement] || financementColors["—"];
              const cmaCfg = cmaColors[s.statutCMA ?? "Non initié"] || cmaColors["Non initié"];
              const montantPaye = s.montantPaye ?? 0;
              const montantTotal = s.montantTotal ?? 0;
              const pct = montantTotal > 0 ? Math.min(100, Math.round((montantPaye / montantTotal) * 100)) : 0;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedStagiaireId(s.id)}
                  className="flex items-center gap-3 cursor-pointer active:scale-[0.99] transition-transform"
                  style={{
                    backgroundColor: "var(--card)",
                    borderRadius: "18px",
                    padding: "14px 16px",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.07)",
                    border: "1px solid var(--border)",
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, oklch(0.35 0.10 145), oklch(0.50 0.14 145))" }}
                  >
                    {s.initials}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate">{s.name}</div>
                    {(s.ville || s.codePostal) && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 flex-shrink-0 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground truncate">
                          {[s.codePostal, s.ville].filter(Boolean).join(" ")}
                        </span>
                      </div>
                    )}
                    {s.phone && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 flex-shrink-0 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{s.phone}</span>
                      </div>
                    )}
                    {s.email && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 flex-shrink-0 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground truncate">{s.email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ backgroundColor: finCfg.bg, color: finCfg.color }}>
                        {s.financement}
                      </span>
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ backgroundColor: cmaCfg.bg, color: cmaCfg.color }}>
                        {s.statutCMA}
                      </span>
                      {montantTotal > 0 && (
                        <span className="text-[10px] text-muted-foreground">{pct}% payé</span>
                      )}
                      {s.formule && (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold"
                          style={{ backgroundColor: "oklch(0.95 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                          {s.formule}
                        </span>
                      )}
                      {s.statutCMA === "Validé CMA" && montantTotal > 0 && pct >= 100 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                          style={{ backgroundColor: "oklch(0.94 0.06 145)", color: "oklch(0.38 0.15 145)" }}
                          title="CMA validé et paiement complet">
                          ✓ Dossier complet
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Chevron */}
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Desktop table (>= 768px) */}
      {!isLoading && (
        <div className="hidden md:block bg-card rounded-xl overflow-hidden" style={{ boxShadow: "0 1px 4px oklch(0 0 0 / 0.06)" }}>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <GraduationCap className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
              <p className="text-sm text-muted-foreground">Aucun stagiaire trouvé</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  {["Stagiaire", "Contact", "Formation", "Formule", "Financement", "CMA", "Paiement", "Inscrit le", ""].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const finCfg = financementColors[s.financement] || financementColors["—"];
                  const cmaCfg = cmaColors[s.statutCMA ?? "Non initié"] || cmaColors["Non initié"];
                  const montantPaye = s.montantPaye ?? 0;
                  const montantTotal = s.montantTotal ?? 0;
                  const pct = montantTotal > 0 ? Math.min(100, Math.round((montantPaye / montantTotal) * 100)) : 0;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedStagiaireId(s.id)}
                      className="border-b transition-colors cursor-pointer hover:bg-muted/40"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ background: "linear-gradient(135deg, oklch(0.35 0.10 145), oklch(0.50 0.14 145))" }}>
                            {s.initials}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-foreground">{s.name}</div>
                            <div className="text-xs text-muted-foreground">{s.ville || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm text-foreground">{s.phone}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-32">{s.email || "—"}</div>
                      </td>
                      <td className="px-4 py-3">
                        {s.formation ? (
                          <span className="text-xs font-medium text-foreground">{s.formation}</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {(s as any).formule ? (
                          <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "oklch(0.93 0.03 250)", color: "oklch(0.35 0.12 250)" }}>
                            {(s as any).formule}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ backgroundColor: finCfg.bg, color: finCfg.color }}>
                          {s.financement}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
                            style={{ backgroundColor: cmaCfg.bg, color: cmaCfg.color }}>
                            {s.statutCMA}
                          </span>
                          {s.statutCMA === "Validé CMA" && montantTotal > 0 && pct >= 100 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                              style={{ backgroundColor: "oklch(0.94 0.06 145)", color: "oklch(0.38 0.15 145)" }}>
                              ✓ Dossier complet
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {montantTotal > 0 ? (
                          <div className="w-24">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-muted-foreground">{montantPaye}€</span>
                              <span className="font-semibold text-foreground">{pct}%</span>
                            </div>
                            <div className="h-1.5 rounded-full" style={{ backgroundColor: "var(--border)" }}>
                              <div className="h-full rounded-full transition-all"
                                style={{ width: `${pct}%`, backgroundColor: pct === 100 ? "oklch(0.50 0.15 145)" : "oklch(0.55 0.18 85)" }} />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{s.inscrit}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={e => { e.stopPropagation(); setSelectedStagiaireId(s.id); }}
                            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
                          >
                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                          <button
                            onClick={e => { e.stopPropagation(); if (confirm("Supprimer ce stagiaire ?")) deleteMutation.mutate({ id: s.id }); }}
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

      {/* Modal Nouveau Stagiaire */}
      <StagiaireFormModal
        open={showFormModal}
        onClose={() => { setShowFormModal(false); setDefaultFormation(undefined); }}
        onCreated={() => utils.stagiaires.list.invalidate()}
        defaultFormation={defaultFormation}
      />

      {/* SlideOver Stagiaire */}
      <SlideOver open={!!selectedStagiaireId} onClose={() => setSelectedStagiaireId(null)}>
        <StagiaireSlideOver
          stagiaire={selectedStagiaire}
          onClose={() => setSelectedStagiaireId(null)}
        />
      </SlideOver>
    </div>
  );
}
