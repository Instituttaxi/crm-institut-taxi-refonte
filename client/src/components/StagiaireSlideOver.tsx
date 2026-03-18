import {
  Phone, Mail, MapPin, Edit2, Check, X,
  CalendarDays, Loader2, Receipt, Trash2, Plus, MessageSquare,
  FileText, Download, ExternalLink, Bell, Award, CreditCard, AlertCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import AddressAutocomplete from "@/components/AddressAutocomplete";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Stagiaire {
  id: number;
  initials: string;
  name: string;
  nom?: string;
  prenom?: string;
  formation?: string;
  phone: string;
  email: string;
  adresse?: string;
  codePostal?: string;
  ville?: string;
  financement: string;
  formations: number;
  inscrit: string;
  // CMA (conservé pour compatibilité avec les autres pages)
  numeroCMA?: string;
  statutCMA?: string;
  datePaiementCMA?: string;
  dateEnvoiCMA?: string;
  dateValidationCMA?: string;
  // Financement
  montantTotal?: number;
  montantPaye?: number;
  paiements?: { date: string; montant: number; mode: string; ref: string }[];
  customFields?: { key: string; label: string; value: string }[];
  documentsDossier?: Record<string, boolean> | null;
  notes?: string;
  prospectId?: number | null;
  prospectNom?: string | null;
  prospectCommercial?: string | null;
  prospectSource?: string | null;
  formule?: string | null;
  dureePersonnalisee?: number | null;
  typeFormationFCO?: string | null;
  dateAttestationFCO?: string | null;
}

interface StagiaireSlideOverProps {
  stagiaire: Stagiaire | null;
  onClose: () => void;
  openedFromSessionId?: number;
}

// ─── Badges résultat examen ───────────────────────────────────────────────────

const RESULTAT_CFG: Record<string, { label: string; bg: string; color: string }> = {
  reussi:     { label: "Réussi",     bg: "oklch(0.93 0.06 145)", color: "oklch(0.35 0.15 145)" },
  echoue:     { label: "Échoué",     bg: "oklch(0.93 0.06 25)",  color: "oklch(0.40 0.18 25)"  },
  absent:     { label: "Absent",     bg: "oklch(0.93 0.06 70)",  color: "oklch(0.45 0.18 70)"  },
  en_attente: { label: "En attente", bg: "oklch(0.93 0.00 0)",   color: "oklch(0.50 0.00 0)"   },
};

const PRESENCE_CFG: Record<string, { bg: string; color: string }> = {
  Présent:  { bg: "oklch(0.96 0.04 145)", color: "oklch(0.40 0.15 145)" },
  Absent:   { bg: "oklch(0.97 0.04 25)",  color: "oklch(0.45 0.20 25)"  },
  Inscrit:  { bg: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" },
  Annulé:   { bg: "oklch(0.96 0.00 0)",   color: "oklch(0.45 0.00 0)"   },
};

// ─── Composant principal ──────────────────────────────────────────────────────

export default function StagiaireSlideOver({ stagiaire, onClose, openedFromSessionId }: StagiaireSlideOverProps) {
  const [activeTab, setActiveTab] = useState<"stagiaire" | "sessions" | "rdv" | "observations" | "relances">("stagiaire");
  const [generatingDoc, setGeneratingDoc] = useState<string | null>(null);

  // ── RDV
  const [showAddRdv, setShowAddRdv] = useState(false);
  const [rdvDate, setRdvDate] = useState("");
  const [rdvHeure, setRdvHeure] = useState("");
  const [rdvType, setRdvType] = useState("telephone");
  const [rdvNotes, setRdvNotes] = useState("");

  // ── Observations (notes)
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(stagiaire?.notes ?? "");

  // ── Modal Modifier la fiche
  const [showEditFiche, setShowEditFiche] = useState(false);
  const [editNom, setEditNom] = useState(stagiaire?.nom ?? "");
  const [editPrenom, setEditPrenom] = useState(stagiaire?.prenom ?? "");
  const [editPhone, setEditPhone] = useState(stagiaire?.phone ?? "");
  const [editEmail, setEditEmail] = useState(stagiaire?.email ?? "");
  const [editAdresseF, setEditAdresseF] = useState(stagiaire?.adresse ?? "");
  const [editCodePostalF, setEditCodePostalF] = useState(stagiaire?.codePostal ?? "");
  const [editVilleF, setEditVilleF] = useState(stagiaire?.ville ?? "");
  const [editDateNaissance, setEditDateNaissance] = useState((stagiaire as any)?.dateNaissance ?? "");
  const [editLieuNaissance, setEditLieuNaissance] = useState((stagiaire as any)?.lieuNaissance ?? "");
  const [editNumCarteProf, setEditNumCarteProf] = useState((stagiaire as any)?.numCarteProf ?? "");
  const [editPrefectureDelivrance, setEditPrefectureDelivrance] = useState((stagiaire as any)?.prefectureDelivrance ?? "");

  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  // ── Queries
  const { data: sessionsDuStagiaire, isLoading: loadingSessions } =
    trpc.stagiaires.getSessions.useQuery(
      { stagiaireId: stagiaire?.id ?? 0 },
      { enabled: !!stagiaire && activeTab === "sessions" }
    );

  const { data: rdvList, refetch: refetchRdv } = trpc.stagiaires.listRdv.useQuery(
    { stagiaireId: stagiaire?.id ?? 0 },
    { enabled: !!stagiaire?.id && activeTab === "rdv" }
  );

  // ── Mutations
  const updateFicheMutation = trpc.stagiaires.update.useMutation({
    onSuccess: () => {
      toast.success("Fiche mise à jour");
      utils.stagiaires.list.invalidate();
      utils.stagiaires.getById.invalidate({ id: stagiaire?.id ?? 0 });
      if (openedFromSessionId) utils.sessions.getById.invalidate({ id: openedFromSessionId });
      setShowEditFiche(false);
    },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const updateNotesMutation = trpc.stagiaires.update.useMutation({
    onSuccess: () => {
      toast.success("Observations enregistrées");
      utils.stagiaires.getById.invalidate({ id: stagiaire?.id ?? 0 });
      setEditingNotes(false);
    },
    onError: () => toast.error("Erreur lors de la sauvegarde"),
  });

  const updateResultatMutation = trpc.sessions.updateResultatExamen.useMutation({
    onSuccess: () => {
      toast.success("Résultat mis à jour");
      utils.stagiaires.getSessions.invalidate({ stagiaireId: stagiaire?.id ?? 0 });
    },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const addRdvMutation = trpc.stagiaires.addRdv.useMutation({
    onSuccess: () => {
      toast.success("RDV ajouté");
      setShowAddRdv(false);
      setRdvDate(""); setRdvHeure(""); setRdvType("telephone"); setRdvNotes("");
      refetchRdv();
    },
    onError: () => toast.error("Erreur lors de l'ajout du RDV"),
  });

  const updateRdvMutation = trpc.stagiaires.updateRdv.useMutation({ onSuccess: () => refetchRdv() });
  const deleteRdvMutation = trpc.stagiaires.deleteRdv.useMutation({
    onSuccess: () => { toast.success("RDV supprimé"); refetchRdv(); },
  });

  // ── Query relances (doit être avant le early return pour respecter les règles des hooks)
  const { data: relancesData, isLoading: loadingRelances } = trpc.relancesStagiaires.listRelances.useQuery(
    { stagiaireId: stagiaire?.id ?? 0 },
    { enabled: !!stagiaire?.id && activeTab === "relances" }
  );

  // ── Sync quand stagiaire change
  useEffect(() => {
    if (!stagiaire) return;
    setNotesValue(stagiaire.notes ?? "");
    setEditNom(stagiaire.nom ?? "");
    setEditPrenom(stagiaire.prenom ?? "");
    setEditPhone(stagiaire.phone ?? "");
    setEditEmail(stagiaire.email ?? "");
    setEditAdresseF(stagiaire.adresse ?? "");
    setEditCodePostalF(stagiaire.codePostal ?? "");
    setEditVilleF(stagiaire.ville ?? "");
    setEditDateNaissance((stagiaire as any).dateNaissance ?? "");
    setEditLieuNaissance((stagiaire as any).lieuNaissance ?? "");
    setEditNumCarteProf((stagiaire as any).numCarteProf ?? "");
    setEditPrefectureDelivrance((stagiaire as any).prefectureDelivrance ?? "");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stagiaire?.id]);

  if (!stagiaire) return null;

  const handleSaveFiche = () => {
    if (!editNom.trim()) { toast.error("Le nom est obligatoire"); return; }
    updateFicheMutation.mutate({
      id: stagiaire.id,
      data: {
        nom: editNom.trim(),
        prenom: editPrenom.trim() || undefined,
        phone: editPhone.trim(),
        email: editEmail.trim() || undefined,
        adresse: editAdresseF || undefined,
        codePostal: editCodePostalF || undefined,
        ville: editVilleF || undefined,
        dateNaissance: editDateNaissance || undefined,
        lieuNaissance: editLieuNaissance || undefined,
        numCarteProf: editNumCarteProf || undefined,
        prefectureDelivrance: editPrefectureDelivrance || undefined,
      },
    });
  };

  const TABS = [
    { id: "stagiaire" as const, label: "Stagiaire" },
    { id: "sessions" as const, label: "Sessions" },
    { id: "rdv" as const, label: "RDV" },
    { id: "observations" as const, label: "Observations" },
    { id: "relances" as const, label: "Relances" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* ── Header ── */}
      <div className="p-5 border-b border-border flex-shrink-0">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 145), oklch(0.45 0.15 145))" }}
            >
              {stagiaire.initials}
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">{stagiaire.name}</h2>
              <p className="text-xs text-muted-foreground">{stagiaire.phone} · {stagiaire.email || "—"}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="mt-2">
          <span className="text-xs text-muted-foreground">Inscrit le {stagiaire.inscrit}</span>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex border-b border-border px-5 flex-shrink-0 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="px-3 py-2.5 text-xs font-semibold border-b-2 -mb-px transition-all whitespace-nowrap"
            style={{
              borderColor: activeTab === tab.id ? "var(--brand-navy)" : "transparent",
              color: activeTab === tab.id ? "var(--brand-navy)" : "var(--muted-foreground)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">

        {/* ── STAGIAIRE ── */}
        {activeTab === "stagiaire" && (
          <>
            {/* Bouton Modifier */}
            <div className="flex justify-end">
              <button
                onClick={() => setShowEditFiche(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
                style={{ borderColor: "var(--brand-navy)", color: "var(--brand-navy)", backgroundColor: "oklch(0.97 0.02 255)" }}
              >
                <Edit2 className="w-3 h-3" /> Modifier
              </button>
            </div>

            {/* Identité */}
            <div className="bg-muted/40 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Identité</h4>
              {((): { label: string; value: string }[] => {
                const isFCO = /fco|mobilit/i.test(stagiaire.formation ?? "");
                // Fallback : si nom vide, extraire depuis name (ex: "amine HAMIA" → prenom="amine", nom="HAMIA")
                const fullName = stagiaire.name || "";
                const parts = fullName.trim().split(/\s+/);
                const fallbackNom = parts.length > 1 ? parts[parts.length - 1] : parts[0] || "";
                const fallbackPrenom = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";
                const displayNom = stagiaire.nom || fallbackNom || "—";
                const displayPrenom = stagiaire.prenom || fallbackPrenom || "—";
                const rows: { label: string; value: string }[] = [
                  { label: "Nom", value: displayNom },
                  { label: "Prénom", value: displayPrenom },
                ];
                if (isFCO) {
                  rows.push(
                    { label: "Date de naissance", value: (stagiaire as any).dateNaissance || "—" },
                    { label: "Lieu de naissance", value: (stagiaire as any).lieuNaissance || "—" },
                    { label: "N° carte professionnelle", value: (stagiaire as any).numCarteProf || "—" },
                    { label: "Préfecture de délivrance", value: (stagiaire as any).prefectureDelivrance || "—" },
                  );
                }
                return rows;
              })().map(({ label, value }) => (
                <div key={label} className="flex items-start gap-2">
                  <span className="text-xs text-muted-foreground w-40 flex-shrink-0 pt-0.5">{label}</span>
                  <span className="text-xs font-medium text-foreground">{value}</span>
                </div>
              ))}
            </div>

            {/* Coordonnées */}
            <div className="bg-muted/40 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Coordonnées</h4>
              {[
                { icon: Phone, label: "Téléphone", value: stagiaire.phone },
                { icon: Mail, label: "Email", value: stagiaire.email || "—" },
                { icon: MapPin, label: "Adresse", value: [stagiaire.adresse, stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(", ") || "—" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.04 145)" }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: "oklch(0.40 0.15 145)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className="text-sm font-medium text-foreground truncate">{value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Traçabilité prospect */}
            {stagiaire.prospectId && (
              <div className="rounded-xl border p-3 space-y-1" style={{ borderColor: "oklch(0.88 0.06 240)", backgroundColor: "oklch(0.97 0.02 240)" }}>
                <p className="text-xs text-muted-foreground">Converti depuis le prospect :</p>
                <p className="text-xs font-semibold" style={{ color: "oklch(0.40 0.15 240)" }}>
                  {stagiaire.prospectNom || `#${stagiaire.prospectId}`}
                  {stagiaire.prospectCommercial ? ` · ${stagiaire.prospectCommercial}` : ""}
                  {stagiaire.prospectSource ? ` · ${stagiaire.prospectSource}` : ""}
                </p>
              </div>
            )}
          </>
        )}

        {/* ── SESSIONS ── */}
        {activeTab === "sessions" && (
          <>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Historique des sessions</h4>
            {loadingSessions ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-5 h-5 animate-spin" style={{ color: "var(--brand-navy)" }} />
              </div>
            ) : !sessionsDuStagiaire || sessionsDuStagiaire.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <CalendarDays className="w-10 h-10 mb-3" style={{ color: "var(--muted-foreground)" }} />
                <p className="text-sm font-medium text-foreground">Aucune session</p>
                <p className="text-xs text-muted-foreground mt-1">Ce stagiaire n'est inscrit à aucune session.</p>
              </div>
            ) : (
              <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                        {["Session", "Formation", "Date", "Créneau", "Présence", "Résultat", "Financement", "Total", "Payé", "Reste"].map(h => (
                          <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wider text-xs text-muted-foreground">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sessionsDuStagiaire.map(({ inscription, session }, idx) => {
                        const presenceCfg = PRESENCE_CFG[inscription.statutPresence ?? "Inscrit"] ?? PRESENCE_CFG["Inscrit"];
                        const resultat = (inscription as any).resultatExamen ?? "en_attente";
                        const resultatCfg = RESULTAT_CFG[resultat] ?? RESULTAT_CFG["en_attente"];
                        const isAnnule = (inscription as any).statut === "annule";
                        return (
                          <tr key={inscription.id} className="border-b transition-colors hover:bg-muted/40" style={{ borderColor: "var(--border)", opacity: isAnnule ? 0.55 : 1 }}>
                            {/* Session */}
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span
                                className="font-semibold cursor-pointer hover:underline"
                                style={{ color: "var(--brand-navy)" }}
                                onClick={() => navigate(`/sessions/${session.id}`)}
                              >
                                {session.titre}
                              </span>
                            </td>
                            {/* Formation suivie */}
                            <td className="px-3 py-2 whitespace-nowrap">
                              {(inscription as any).formationSuivie ? (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" }}>
                                  {(inscription as any).formationSuivie}
                                </span>
                              ) : <span className="text-xs text-muted-foreground">{session.typeFormation ?? "—"}</span>}
                            </td>
                            {/* Date */}
                            <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                              {(session as any).dateDebut ? new Date((session as any).dateDebut).toLocaleDateString("fr-FR") : "—"}
                            </td>
                            {/* Créneau */}
                            <td className="px-3 py-2 whitespace-nowrap">
                              {inscription.creneau ? (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{
                                  backgroundColor: inscription.creneau === "soir" ? "oklch(0.94 0.05 145)" : inscription.creneau === "weekend" ? "oklch(0.93 0.06 290)" : "oklch(0.96 0.04 240)",
                                  color: inscription.creneau === "soir" ? "oklch(0.40 0.15 145)" : inscription.creneau === "weekend" ? "oklch(0.35 0.15 290)" : "oklch(0.40 0.15 240)",
                                }}>
                                  {inscription.creneau === "jour" ? "Jour" : inscription.creneau === "soir" ? "Soir" : inscription.creneau === "weekend" ? "Week-end" : "Repassage"}
                                </span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </td>
                            {/* Présence */}
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: presenceCfg.bg, color: presenceCfg.color }}>
                                {inscription.statutPresence || "Inscrit"}
                              </span>
                            </td>
                                {/* Résultat — lecture seule dans la fiche stagiaire */}
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: resultatCfg.bg, color: resultatCfg.color }}>
                                {resultatCfg.label}
                              </span>
                            </td>
                            {/* Financement */}
                            <td className="px-3 py-2 whitespace-nowrap">
                              {(inscription as any).financement ? (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ backgroundColor: "oklch(0.94 0.05 270)", color: "oklch(0.35 0.15 270)" }}>
                                  {(inscription as any).financement}
                                </span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </td>
                            {/* Total */}
                            <td className="px-3 py-2 whitespace-nowrap text-xs font-semibold text-foreground">
                              {Number((inscription as any).montantTotal ?? 0) > 0 ? `${Number((inscription as any).montantTotal).toFixed(0)} €` : "—"}
                            </td>
                            {/* Payé */}
                            <td className="px-3 py-2 whitespace-nowrap text-xs font-semibold" style={{ color: "oklch(0.40 0.15 145)" }}>
                              {Number((inscription as any).montantPaye ?? 0).toFixed(0)} €
                            </td>
                            {/* Reste */}
                            {(() => {
                              const total = Number((inscription as any).montantTotal ?? 0);
                              const paye = Number((inscription as any).montantPaye ?? 0);
                              const reste = Math.max(0, total - paye);
                              return (
                                <td className="px-3 py-2 whitespace-nowrap text-xs font-semibold" style={{ color: reste > 0 ? "var(--color-danger)" : "oklch(0.40 0.15 145)" }}>
                                  {total > 0 ? `${reste.toFixed(0)} €` : "—"}
                                </td>
                              );
                            })()}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── RDV ── */}
        {activeTab === "rdv" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">Rendez-vous</h4>
              <button
                onClick={() => setShowAddRdv(!showAddRdv)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                <Plus className="w-3.5 h-3.5" /> Nouveau RDV
              </button>
            </div>

            {showAddRdv && (
              <div className="bg-muted/40 rounded-xl p-4 space-y-3 border" style={{ borderColor: "var(--border)" }}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Date</label>
                    <input type="date" value={rdvDate} onChange={e => setRdvDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Heure</label>
                    <input type="time" value={rdvHeure} onChange={e => setRdvHeure(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Type</label>
                  <select value={rdvType} onChange={e => setRdvType(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}>
                    <option value="telephone">Téléphone</option>
                    <option value="email">Email</option>
                    <option value="presentiel">Présentiel</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
                  <textarea value={rdvNotes} onChange={e => setRdvNotes(e.target.value)} rows={2}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none resize-none"
                    style={{ borderColor: "var(--border)" }} placeholder="Objet du RDV..." />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { if (!rdvDate) return; addRdvMutation.mutate({ stagiaireId: stagiaire.id, date: rdvDate, heure: rdvHeure || undefined, type: rdvType, notes: rdvNotes || undefined }); }}
                    disabled={!rdvDate || addRdvMutation.isPending}
                    className="flex-1 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-50"
                    style={{ backgroundColor: "var(--brand-navy)" }}
                  >{addRdvMutation.isPending ? "Enregistrement..." : "Enregistrer"}</button>
                  <button onClick={() => setShowAddRdv(false)} className="px-4 py-2 rounded-lg text-xs font-semibold border" style={{ borderColor: "var(--border)" }}>Annuler</button>
                </div>
              </div>
            )}

            {!rdvList || rdvList.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">Aucun RDV planifié pour ce stagiaire.</p>
            ) : (
              <div className="space-y-2">
                {rdvList.map(rdv => (
                  <div key={rdv.id} className="flex items-start justify-between px-3 py-2.5 rounded-xl border" style={{ borderColor: "var(--border)" }}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-foreground">{rdv.date}{rdv.heure ? ` à ${rdv.heure}` : ""}</span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{
                          backgroundColor: rdv.statut === "effectue" ? "oklch(0.96 0.04 145)" : rdv.statut === "annule" ? "oklch(0.96 0.04 25)" : "oklch(0.96 0.04 240)",
                          color: rdv.statut === "effectue" ? "oklch(0.40 0.15 145)" : rdv.statut === "annule" ? "oklch(0.45 0.20 25)" : "oklch(0.40 0.15 240)",
                        }}>
                          {rdv.statut === "effectue" ? "Effectué" : rdv.statut === "annule" ? "Annulé" : "Prévu"}
                        </span>
                        <span className="text-xs text-muted-foreground capitalize">{rdv.type}</span>
                      </div>
                      {rdv.notes && <p className="text-xs text-muted-foreground mt-1 truncate">{rdv.notes}</p>}
                    </div>
                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                      {rdv.statut === "prevu" && (
                        <button
                          onClick={() => updateRdvMutation.mutate({ id: rdv.id, data: { statut: "effectue" } })}
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-green-50 transition-colors"
                          title="Marquer effectué"
                        >
                          <Check className="w-3.5 h-3.5 text-green-500" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteRdvMutation.mutate({ id: rdv.id })}
                        className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Onglet Documents supprimé — accessible via le menu ⋯ du tableau de session */}

        {/* ── OBSERVATIONS ── */}
        {activeTab === "observations" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
                <h4 className="text-sm font-semibold text-foreground">Observations internes</h4>
              </div>
              {!editingNotes ? (
                <button
                  onClick={() => setEditingNotes(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
                  style={{ borderColor: "var(--brand-navy)", color: "var(--brand-navy)", backgroundColor: "oklch(0.97 0.02 255)" }}
                >
                  <Edit2 className="w-3 h-3" /> Modifier
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateNotesMutation.mutate({ id: stagiaire.id, data: { notes: notesValue || undefined } })}
                    disabled={updateNotesMutation.isPending}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                    style={{ backgroundColor: "var(--brand-navy)" }}
                  >
                    {updateNotesMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                    Sauvegarder
                  </button>
                  <button
                    onClick={() => { setEditingNotes(false); setNotesValue(stagiaire.notes ?? ""); }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border"
                    style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              Espace de notes internes : mauvais payeur, comportement, alertes, informations utiles...
            </p>

            {editingNotes ? (
              <textarea
                value={notesValue}
                onChange={e => setNotesValue(e.target.value)}
                rows={8}
                placeholder="Ex : Mauvais payeur — relance nécessaire. A tendance à annuler en dernière minute..."
                className="w-full px-3 py-2.5 text-sm rounded-xl border bg-background focus:outline-none resize-none"
                style={{ borderColor: "var(--border)" }}
                autoFocus
              />
            ) : (
              <div
                className="min-h-[120px] rounded-xl border p-4 text-sm"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--muted)" }}
              >
                {notesValue ? (
                  <p className="whitespace-pre-wrap text-foreground">{notesValue}</p>
                ) : (
                  <p className="text-muted-foreground italic">Aucune observation. Cliquez sur "Modifier" pour en ajouter.</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── RELANCES ── */}
        {activeTab === "relances" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" style={{ color: "oklch(0.45 0.18 50)" }} />
              <h4 className="text-sm font-semibold text-foreground">Historique des relances</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              Toutes les relances envoyées à ce stagiaire (CMA et financement).
            </p>
            {loadingRelances ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : !relancesData || relancesData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3">
                <Bell className="w-8 h-8 text-muted-foreground opacity-40" />
                <p className="text-sm text-muted-foreground">Aucune relance envoyée pour ce stagiaire.</p>
                <p className="text-xs text-muted-foreground">Utilisez le menu ⋯ dans le tableau de session pour envoyer une relance.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {relancesData.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border p-4 space-y-2"
                    style={{
                      borderColor: r.statut === "erreur" ? "oklch(0.85 0.10 25)" : "var(--border)",
                      backgroundColor: r.statut === "erreur" ? "oklch(0.97 0.03 25)" : "var(--muted)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {r.type === "cma" ? (
                          <Award className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.38 0.15 145)" }} />
                        ) : (
                          <CreditCard className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.35 0.15 270)" }} />
                        )}
                        <span className="text-xs font-semibold text-foreground">
                          {r.type === "cma" ? "Relance CMA" : "Relance financement"}
                        </span>
                      </div>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
                        style={{
                          backgroundColor: r.statut === "envoye" ? "oklch(0.93 0.06 145)" : "oklch(0.93 0.06 25)",
                          color: r.statut === "envoye" ? "oklch(0.35 0.15 145)" : "oklch(0.40 0.18 25)",
                        }}
                      >
                        {r.statut === "envoye" ? "✓ Envoyé" : "✗ Erreur"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{r.sujet}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Par {r.auteur} → {r.envoyeA}</span>
                      <span>{new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                    {r.statut === "erreur" && r.erreurMessage && (
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: "oklch(0.40 0.18 25)" }}>
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{r.erreurMessage}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {/* ── Modal Modifier la fiche ── */}
      {showEditFiche && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh]" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
                <span className="font-bold text-sm text-foreground">Modifier la fiche</span>
              </div>
              <button onClick={() => setShowEditFiche(false)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Identité */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Identité</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Prénom</label>
                    <input type="text" value={editPrenom} onChange={e => setEditPrenom(e.target.value)} placeholder="Jean" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Nom <span className="text-red-500">*</span></label>
                    <input type="text" value={editNom} onChange={e => setEditNom(e.target.value)} placeholder="DUPONT" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Date de naissance</label>
                    <input type="text" value={editDateNaissance} onChange={e => setEditDateNaissance(e.target.value)} placeholder="JJ/MM/AAAA" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Lieu de naissance</label>
                    <input type="text" value={editLieuNaissance} onChange={e => setEditLieuNaissance(e.target.value)} placeholder="Paris" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">N° carte professionnelle</label>
                    <input type="text" value={editNumCarteProf} onChange={e => setEditNumCarteProf(e.target.value)} placeholder="VTC-2024-XXXXX" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Préfecture de délivrance</label>
                    <input type="text" value={editPrefectureDelivrance} onChange={e => setEditPrefectureDelivrance(e.target.value)} placeholder="Paris" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
              </div>

              {/* Coordonnées */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Coordonnées</h4>
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Téléphone</label>
                    <input type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="06 00 00 00 00" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Email</label>
                    <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="jean@exemple.fr" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Adresse</label>
                    <AddressAutocomplete
                      value={editAdresseF}
                      onChange={setEditAdresseF}
                      onSelect={({ adresse: a, codePostal: cp, ville: v }) => { setEditAdresseF(a); setEditCodePostalF(cp); setEditVilleF(v); }}
                      placeholder="Adresse..."
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Code postal</label>
                      <input type="text" value={editCodePostalF} onChange={e => setEditCodePostalF(e.target.value)} placeholder="75000" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Ville</label>
                      <input type="text" value={editVilleF} onChange={e => setEditVilleF(e.target.value)} placeholder="Paris" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 px-5 py-4 border-t" style={{ borderColor: "var(--border)" }}>
              <button onClick={() => setShowEditFiche(false)} className="flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors hover:bg-muted" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
                Annuler
              </button>
              <button
                onClick={handleSaveFiche}
                disabled={updateFicheMutation.isPending}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                {updateFicheMutation.isPending ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Enregistrement...</span>
                ) : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
       )}
    </div>
  );
}

// ─── Bouton génération situation financière ────────────────────────────────────
function GenerateSituationFinanciereButton({ stagiaireId, stagiaireNom }: { stagiaireId: number; stagiaireNom: string }) {
  const [loading, setLoading] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);

  const { data: sessions } = trpc.stagiaires.getSessions.useQuery({ stagiaireId });

  const generateMutation = trpc.stagiaires.situationFinanciere.useMutation({
    onSuccess: (data: { url: string }) => {
      setLoading(false);
      if (data?.url) window.open(data.url, "_blank");
    },
    onError: (e: { message: string }) => {
      setLoading(false);
      toast.error(e.message);
    },
  });

  const sessionId = selectedSessionId ?? sessions?.[0]?.session?.id;

  return (
    <div className="flex items-center gap-2">
      {sessions && sessions.length > 1 && (
        <select
          value={selectedSessionId ?? ""}
          onChange={e => setSelectedSessionId(e.target.value ? Number(e.target.value) : null)}
          className="text-xs px-2 py-1 rounded-lg border bg-background focus:outline-none"
          style={{ borderColor: "var(--border)", maxWidth: 140 }}>
          {sessions.map(s => (
            <option key={s.session.id} value={s.session.id}>{s.session.titre}</option>
          ))}
        </select>
      )}
      <button
        onClick={() => {
          if (!sessionId) { toast.error("Aucune session trouvée"); return; }
          setLoading(true);
          generateMutation.mutate({ stagiaireId, sessionId });
        }}
        disabled={loading || !sessionId}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        style={{ backgroundColor: "oklch(0.35 0.15 270)" }}>
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
        {loading ? "Génération..." : "Générer PDF"}
      </button>
    </div>
  );
}
