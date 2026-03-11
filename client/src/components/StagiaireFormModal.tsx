import { useState, useEffect } from "react";
import { X, User, Phone, Mail, MapPin, CreditCard, BookOpen, FileCheck, Euro, Check, Loader2, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { getFormationsForType } from "@shared/formations";
import AddressAutocomplete from "./AddressAutocomplete";

// ─── Constantes ──────────────────────────────────────────────────────────────

const FINANCEMENTS = ["CPF", "Pôle Emploi", "Autofinancement", "OPCO", "—"];
const FINANCEMENTS_FCO = ["CB", "Chèque", "Espèces", "Virement", "—"];
const financementFCOColors: Record<string, { color: string; bg: string }> = {
  CB:        { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Chèque":  { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  "Espèces": { color: "oklch(0.55 0.18 85)",  bg: "oklch(0.97 0.04 85)" },
  Virement:  { color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  "—":       { color: "oklch(0.44 0 0)",      bg: "oklch(0.93 0 0)" },
};
const CMA_STATUTS = ["Non initié", "En attente", "Payé traitement", "Dossier complexe", "Validé CMA"];
const MODES_PAIEMENT = ["Virement", "CB", "Chèque", "Espèces", "CPF", "Prise en charge"];

const CRENEAU_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  jour:      { label: "Jour",      color: "oklch(0.35 0.15 240)", bg: "oklch(0.93 0.06 240)" },
  soir:      { label: "Soir",      color: "oklch(0.35 0.15 145)", bg: "oklch(0.93 0.06 145)" },
  weekend:   { label: "Week-end",  color: "oklch(0.35 0.15 290)", bg: "oklch(0.93 0.06 290)" },
  repassage: { label: "Repassage", color: "oklch(0.45 0.18 55)",  bg: "oklch(0.95 0.06 55)"  },
};

const financementColors: Record<string, { color: string; bg: string }> = {
  CPF:              { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Pôle Emploi":   { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  Autofinancement:  { color: "oklch(0.55 0.18 85)",  bg: "oklch(0.97 0.04 85)" },
  OPCO:             { color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  "—":              { color: "oklch(0.44 0 0)",      bg: "oklch(0.93 0 0)" },
};

// ─── Props ───────────────────────────────────────────────────────────────────

interface StagiaireFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Contexte session (optionnel) — si fourni, le stagiaire sera inscrit automatiquement */
  sessionId?: number;
  sessionTitre?: string;
  typeSession?: "preparation" | "fco" | "mobilite";
  /** Callback appelé après création réussie (pour invalider les listes parentes) */
  onCreated?: () => void;
}

//// ─── Composant ────────────────────────────────────────────────────────────────

export default function StagiaireFormModal({
  open,
  onClose,
  sessionId,
  sessionTitre,
  typeSession,
  onCreated,
}: StagiaireFormModalProps) {
  const utils = trpc.useUtils();

  // ── Queries (hors session uniquement) ──
  const { data: allSessions = [] } = trpc.sessions.list.useQuery(undefined, {
    enabled: open && !sessionId,
  });
  const { data: allStagiaires = [] } = trpc.stagiaires.list.useQuery(undefined, {
    enabled: open,
  });
  const emailSuggestions = allStagiaires
    .map(s => (s as any).email)
    .filter((e): e is string => !!e && e.includes("@"));

  // ── Mutations ──
  const createMutation = trpc.stagiaires.create.useMutation();
  const inscrireMutation = trpc.sessions.inscrire.useMutation();

  // ── State formulaire ──
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    phone: "",
    email: "",
    adresse: "",
    codePostal: "",
    ville: "",
    formation: "",
    formule: "",
    dureePersonnalisee: "",
    financement: "—",
    statutCMA: "Non initié",
    numeroCMA: "",
    montantTotal: "",
    modePaiement: "Virement",
    montantAcompte: "",
    notes: "",
    // FCO / Mobilité
    dateNaissance: "",
    lieuNaissance: "",
    numCarteProf: "",
    prefectureDelivrance: "",
    typeFormationFCO: "",
    dateAttestationFCO: "",
  });

  // ── State session (hors contexte) ──
   const [selectedTypeSession, setSelectedTypeSession] = useState<"preparation" | "fco" | "mobilite" | "">("")
  const [selectedSessionId, setSelectedSessionId] = useState<number | "">("")
  const [selectedCreneau, setSelectedCreneau] = useState<"jour" | "soir" | "weekend" | "repassage" | "">("")
  const [selectedParcours, setSelectedParcours] = useState<"initiale" | "passerelle" | "repassage">("initiale")
  const [selectedCategorie, setSelectedCategorie] = useState<"taxi" | "vtc">("taxi")
  const [selectedZone, setSelectedZone] = useState("")

  // Pré-remplissage automatique typeFormationFCO selon catégorie + typeSession
  useEffect(() => {
    if (effectiveTypeSession === "fco" || effectiveTypeSession === "mobilite") {
      const prefix = effectiveTypeSession === "fco" ? "FCO" : "Mobilité";
      const suffix = selectedCategorie === "taxi" ? "Taxi" : "VTC";
      set("typeFormationFCO", `${prefix} ${suffix}`);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategorie, effectiveTypeSession]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  // ── Helpers ──
  const set = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => { const n = { ...e }; delete n[field]; return n; });
  };

  const effectiveTypeSession = typeSession ?? (selectedTypeSession || undefined);
  const effectiveSessionId = sessionId ?? (selectedSessionId !== "" ? Number(selectedSessionId) : undefined);

  const filteredSessions = allSessions.filter(s => {
    if (!selectedTypeSession) return true;
    return s.typeSession === selectedTypeSession;
  });

  const formations = getFormationsForType(effectiveTypeSession);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nom.trim()) e.nom = "Le nom est obligatoire";
    if (!form.phone.trim()) e.phone = "Le téléphone est obligatoire";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Email invalide";
    if (form.montantTotal && isNaN(Number(form.montantTotal))) e.montantTotal = "Montant invalide";
    if (form.montantAcompte && isNaN(Number(form.montantAcompte))) e.montantAcompte = "Montant invalide";
    // Créneau obligatoire si session initiale
    if (effectiveTypeSession === "preparation" && !selectedCreneau) e.creneau = "Le créneau est obligatoire";
    // Session obligatoire si hors contexte
    if (!sessionId && !selectedSessionId) e.session = "Veuillez sélectionner une session";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);

    try {
      const today = new Date().toLocaleDateString("fr-FR");
      const montantTotal = form.montantTotal ? Number(form.montantTotal) : 0;
      const montantAcompte = form.montantAcompte ? Number(form.montantAcompte) : 0;

      // 1) Créer le stagiaire
      const { id: newStagiaireId } = await createMutation.mutateAsync({
        nom: form.nom.trim(),
        prenom: form.prenom.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        adresse: form.adresse.trim() || undefined,
        codePostal: form.codePostal.trim() || undefined,
        ville: form.ville.trim() || undefined,
        formation: form.formation || undefined,
        formule: form.formule || undefined,
        dureePersonnalisee: form.dureePersonnalisee ? parseInt(form.dureePersonnalisee, 10) : undefined,
        financement: form.financement,
        montantTotal,
        statutCMA: form.statutCMA,
        numeroCMA: form.numeroCMA.trim() || undefined,
        dateNaissance: form.dateNaissance.trim() || undefined,
        lieuNaissance: form.lieuNaissance.trim() || undefined,
        numCarteProf: form.numCarteProf.trim() || undefined,
        prefectureDelivrance: form.prefectureDelivrance.trim() || undefined,
        typeFormationFCO: form.typeFormationFCO || undefined,
        dateAttestationFCO: form.dateAttestationFCO.trim() || undefined,
        notes: form.notes.trim() || undefined,
        customFields: [],
        acompte: montantAcompte > 0 ? {
          montant: montantAcompte,
          mode: form.modePaiement,
          date: today,
        } : undefined,
      });

      // 2) Inscrire à la session si applicable
      if (effectiveSessionId) {
        await inscrireMutation.mutateAsync({
          sessionId: effectiveSessionId,
          stagiaireId: newStagiaireId,
          creneau: selectedCreneau || undefined,
          ...(effectiveTypeSession !== "preparation" ? {
            parcours: selectedParcours,
            categorie: selectedCategorie,
            zone: selectedCategorie === "taxi" && selectedZone ? selectedZone : undefined,
          } : {}),
        } as any);
        utils.sessions.getById.invalidate({ id: effectiveSessionId });
      }

      utils.stagiaires.list.invalidate();
      onCreated?.();

      const fullName = `${form.prenom} ${form.nom}`.trim();
      toast.success(`✓ Stagiaire ${fullName} ajouté avec succès !`);

      // Reset
      setForm({ nom: "", prenom: "", phone: "", email: "", adresse: "", codePostal: "", ville: "", formation: "", formule: "", dureePersonnalisee: "", financement: "—", statutCMA: "Non initié", numeroCMA: "", montantTotal: "", modePaiement: "Virement", montantAcompte: "", notes: "", dateNaissance: "", lieuNaissance: "", numCarteProf: "", prefectureDelivrance: "", typeFormationFCO: "", dateAttestationFCO: "" });
      setSelectedTypeSession("");
      setSelectedSessionId("");
      setSelectedCreneau("");
      setSelectedParcours("initiale");
      setSelectedCategorie("taxi");
      setSelectedZone("");
      setErrors({});
      onClose();
    } catch (err: any) {
      toast.error(`Erreur : ${err?.message ?? "Impossible de créer le stagiaire"}`);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Rendu ──
  const typeSessionLabel = typeSession === "preparation" ? "Préparation" : typeSession === "fco" ? "FCO" : typeSession === "mobilite" ? "Mobilité" : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" style={{ backgroundColor: "oklch(0 0 0 / 0.45)" }}>
      <div
        className="bg-card w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl flex flex-col h-[95dvh] sm:max-h-[90vh]"
        style={{ boxShadow: "0 20px 60px oklch(0 0 0 / 0.25)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.93 0.06 145)" }}>
              <User className="w-4 h-4" style={{ color: "oklch(0.35 0.15 145)" }} />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Nouveau stagiaire</h2>
              <p className="text-xs text-muted-foreground">
                {sessionTitre ? `Inscription : ${sessionTitre}` : "Remplissez les informations du stagiaire"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Form scrollable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
          <div className="px-5 py-5 space-y-5 flex-1">

            {/* ── Bloc session contextuel ── */}
            {sessionId && (
              <div
                className="rounded-xl p-3 border flex items-start gap-3"
                style={{ backgroundColor: "oklch(0.97 0.02 240)", borderColor: "oklch(0.85 0.06 240)" }}
              >
                <MapPinned className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "oklch(0.40 0.15 240)" }} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {typeSessionLabel && <span className="mr-1">{typeSessionLabel} —</span>}
                    {sessionTitre ?? `Session #${sessionId}`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">10 rue de la Sablière 92230 Gennevilliers</p>
                </div>
              </div>
            )}

            {/* ── Sélection session (hors contexte) ── */}
            {!sessionId && (
              <section>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Session</h3>
                <div className="space-y-3">
                  {/* Type de session */}
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Type de session <span style={{ color: "var(--color-danger)" }}>*</span>
                    </label>
                    <select
                      value={selectedTypeSession}
                      onChange={e => {
                        setSelectedTypeSession(e.target.value as any);
                        setSelectedSessionId("");
                        setSelectedCreneau("");
                        setForm(f => ({ ...f, formation: "" }));
                        if (errors.session) setErrors(er => { const n = { ...er }; delete n.session; return n; });
                      }}
                      className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: errors.session ? "var(--color-danger)" : "var(--border)" }}
                    >
                      <option value="">Sélectionner un type</option>
                      <option value="preparation">Préparation examen</option>
                      <option value="fco">FCO</option>
                      <option value="mobilite">Mobilité</option>
                    </select>
                  </div>

                  {/* Session */}
                  {selectedTypeSession && (
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">
                        Session <span style={{ color: "var(--color-danger)" }}>*</span>
                      </label>
                      <select
                        value={selectedSessionId}
                        onChange={e => {
                          setSelectedSessionId(e.target.value === "" ? "" : Number(e.target.value));
                          if (errors.session) setErrors(er => { const n = { ...er }; delete n.session; return n; });
                        }}
                        className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                        style={{ borderColor: errors.session ? "var(--color-danger)" : "var(--border)" }}
                      >
                        <option value="">Sélectionner une session</option>
                        {filteredSessions.map(s => (
                          <option key={s.id} value={s.id}>{s.titre}</option>
                        ))}
                      </select>
                      {errors.session && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.session}</p>}
                    </div>
                  )}
                  {/* Parcours / Catégorie / Zone — FCO et Mobilité uniquement */}
                  {(selectedTypeSession === "fco" || selectedTypeSession === "mobilite") && (
                    <div className="space-y-3 p-3 rounded-xl" style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Détails inscription</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-foreground mb-1">Parcours</label>
                          <select value={selectedParcours} onChange={e => setSelectedParcours(e.target.value as any)}
                            className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                            style={{ borderColor: "var(--border)" }}>
                            <option value="initiale">Initiale</option>
                            <option value="passerelle">Passerelle</option>
                            <option value="repassage">Repassage</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-foreground mb-1">Catégorie</label>
                          <select value={selectedCategorie} onChange={e => setSelectedCategorie(e.target.value as any)}
                            className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                            style={{ borderColor: "var(--border)" }}>
                            <option value="taxi">Taxi</option>
                            <option value="vtc">VTC</option>
                          </select>
                        </div>
                      </div>
                      {selectedCategorie === "taxi" && (
                        <div>
                          <label className="block text-xs font-medium text-foreground mb-1">Zone / Département</label>
                          <input type="text" value={selectedZone} onChange={e => setSelectedZone(e.target.value)}
                            placeholder="Ex: 75, 93, 94..."
                            className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                            style={{ borderColor: "var(--border)" }} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ── Créneau (session initiale uniquement) ── */}
            {effectiveTypeSession === "initiale" && (
              <section>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Formule / Créneau</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(["jour", "soir", "weekend", "repassage"] as const).map(c => {
                    const cfg = CRENEAU_CONFIG[c];
                    const active = selectedCreneau === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setSelectedCreneau(c);
                          if (errors.creneau) setErrors(er => { const n = { ...er }; delete n.creneau; return n; });
                          // Pré-sélection automatique de la formule selon le créneau (modifiable)
                          if (!form.formule) {
                            const formuleMap: Record<string, string> = {
                              jour: "Initiale Jour",
                              soir: "Initiale Soir",
                              weekend: "Initiale Week-end",
                            };
                            if (formuleMap[c]) set("formule", formuleMap[c]);
                          }
                        }}
                        className="py-2.5 rounded-xl text-sm font-semibold border-2 transition-all"
                        style={{
                          backgroundColor: active ? cfg.bg : "transparent",
                          color: active ? cfg.color : "var(--muted-foreground)",
                          borderColor: active ? cfg.color : errors.creneau ? "var(--color-danger)" : "var(--border)",
                        }}
                      >
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
                {errors.creneau && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.creneau}</p>}
              </section>
            )}

            {/* ── Identité ── */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <User className="w-3.5 h-3.5" /> Identité
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Prénom</label>
                  <input
                    type="text"
                    value={form.prenom}
                    onChange={e => set("prenom", e.target.value)}
                    placeholder="Hanene"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Nom <span style={{ color: "var(--color-danger)" }}>*</span></label>
                  <input
                    type="text"
                    value={form.nom}
                    onChange={e => set("nom", e.target.value)}
                    placeholder="TOUATI"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: errors.nom ? "var(--color-danger)" : "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = errors.nom ? "var(--color-danger)" : "var(--border)"}
                  />
                  {errors.nom && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.nom}</p>}
                </div>
              </div>
            </section>

            {/* ── Contact ── */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <Phone className="w-3.5 h-3.5" /> Contact
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Téléphone <span style={{ color: "var(--color-danger)" }}>*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={e => set("phone", e.target.value)}
                      placeholder="06 12 34 56 78"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: errors.phone ? "var(--color-danger)" : "var(--border)" }}
                      onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                      onBlur={e => e.currentTarget.style.borderColor = errors.phone ? "var(--color-danger)" : "var(--border)"}
                    />
                  </div>
                  {errors.phone && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.phone}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => set("email", e.target.value)}
                      placeholder="h.touati@email.com"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: errors.email ? "var(--color-danger)" : "var(--border)" }}
                      onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                      onBlur={e => e.currentTarget.style.borderColor = errors.email ? "var(--color-danger)" : "var(--border)"}
                      list="email-suggestions"
                      autoComplete="off"
                    />
                    <datalist id="email-suggestions">
                      {emailSuggestions.map(email => (
                        <option key={email} value={email} />
                      ))}
                    </datalist>
                  </div>
                  {errors.email && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.email}</p>}
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-foreground mb-1">Adresse</label>
                  <AddressAutocomplete
                    value={form.adresse}
                    onChange={v => set("adresse", v)}
                    onSelect={({ adresse, codePostal, ville }) => {
                      set("adresse", adresse);
                      set("codePostal", codePostal);
                      set("ville", ville);
                    }}
                    placeholder="12 rue de la Paix"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Code postal</label>
                  <input
                    type="text"
                    value={form.codePostal}
                    onChange={e => set("codePostal", e.target.value)}
                    placeholder="75011"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Ville</label>
                  <input
                    type="text"
                    value={form.ville}
                    onChange={e => set("ville", e.target.value)}
                    placeholder="Paris"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
                  />
                </div>
              </div>
            </section>

            {/* ── Formation ── */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5" /> Formation
              </h3>
              <select
                value={form.formation}
                onChange={e => set("formation", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              >
                <option value="">Non définie</option>
                {formations.map(f => <option key={f} value={f}>{f}</option>)}
              </select>

              {/* Formule */}
              <div className="mt-3">
                <label className="block text-xs font-medium text-foreground mb-1">Formule</label>
                <select
                  value={form.formule}
                  onChange={e => set("formule", e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }}
                >
                  <option value="">Non définie</option>
                  {["Initiale Jour", "Initiale Soir", "Initiale Week-end", "Passerelle", "Mobilité", "Formation Continue"].map(f => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Durée personnalisée */}
              <div className="mt-3">
                <label className="block text-xs font-medium text-foreground mb-1">Durée personnalisée (heures) <span className="text-muted-foreground">(optionnel)</span></label>
                <input
                  type="number"
                  min="0"
                  value={form.dureePersonnalisee}
                  onChange={e => set("dureePersonnalisee", e.target.value)}
                  placeholder="Ex: 45"
                  className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
            </section>

            {/* ── Financement ── */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5" /> Financement
              </h3>
              {(effectiveTypeSession === "continue" || effectiveTypeSession === "mobilite") && (
                <p className="text-xs text-muted-foreground mb-2 italic">Modes de paiement FCO/Mobilité uniquement</p>
              )}
              <div className="flex flex-wrap gap-2 mb-3">
                {(effectiveTypeSession === "continue" || effectiveTypeSession === "mobilite" ? FINANCEMENTS_FCO : FINANCEMENTS).map(f => {
                  const cfg = (effectiveTypeSession === "continue" || effectiveTypeSession === "mobilite" ? financementFCOColors : financementColors)[f] || financementColors["—"];
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => set("financement", f)}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all"
                      style={{
                        backgroundColor: form.financement === f ? cfg.bg : "transparent",
                        color: form.financement === f ? cfg.color : "var(--muted-foreground)",
                        borderColor: form.financement === f ? cfg.color : "var(--border)",
                      }}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Montant total (€)</label>
                  <div className="relative">
                    <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="number"
                      value={form.montantTotal}
                      onChange={e => set("montantTotal", e.target.value)}
                      placeholder="1350"
                      min="0"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: errors.montantTotal ? "var(--color-danger)" : "var(--border)" }}
                      onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                      onBlur={e => e.currentTarget.style.borderColor = errors.montantTotal ? "var(--color-danger)" : "var(--border)"}
                    />
                  </div>
                  {errors.montantTotal && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.montantTotal}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Acompte initial (€)</label>
                  <div className="relative">
                    <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="number"
                      value={form.montantAcompte}
                      onChange={e => set("montantAcompte", e.target.value)}
                      placeholder="0"
                      min="0"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: errors.montantAcompte ? "var(--color-danger)" : "var(--border)" }}
                      onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                      onBlur={e => e.currentTarget.style.borderColor = errors.montantAcompte ? "var(--color-danger)" : "var(--border)"}
                    />
                  </div>
                  {errors.montantAcompte && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.montantAcompte}</p>}
                </div>
                {Number(form.montantAcompte) > 0 && (
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-foreground mb-1">Mode de paiement de l'acompte</label>
                    <select
                      value={form.modePaiement}
                      onChange={e => set("modePaiement", e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }}
                    >
                      {MODES_PAIEMENT.map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                )}
              </div>
            </section>

            {/* ── FCO / Mobilité ── */}
            {(effectiveTypeSession === "continue" || effectiveTypeSession === "mobilite") && (
              <section>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FileCheck className="w-3.5 h-3.5" /> Informations FCO / Mobilité
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">Date de naissance</label>
                    <input type="text" value={form.dateNaissance} onChange={e => set("dateNaissance", e.target.value)} placeholder="JJ/MM/AAAA" className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">Lieu de naissance</label>
                    <input type="text" value={form.lieuNaissance} onChange={e => set("lieuNaissance", e.target.value)} placeholder="Ville" className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">N° carte professionnelle</label>
                    <input type="text" value={form.numCarteProf} onChange={e => set("numCarteProf", e.target.value)} placeholder="Ex: 2024-123456" className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">Préfecture de délivrance</label>
                    <input type="text" value={form.prefectureDelivrance} onChange={e => set("prefectureDelivrance", e.target.value)} placeholder="Ex: Hauts-de-Seine" className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">Type de formation FCO</label>
                    <select value={form.typeFormationFCO} onChange={e => set("typeFormationFCO", e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
                      <option value="">Non défini</option>
                      <option value="FCO Taxi">FCO Taxi</option>
                      <option value="FCO VTC">FCO VTC</option>
                      <option value="Mobilité Taxi">Mobilité Taxi</option>
                      <option value="Mobilité VTC">Mobilité VTC</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">Date attestation FCO</label>
                    <input type="text" value={form.dateAttestationFCO} onChange={e => set("dateAttestationFCO", e.target.value)} placeholder="JJ/MM/AAAA" className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
                  </div>
                </div>
              </section>
            )}

            {/* ── CMA (masqué pour FCO) ── */}
            {effectiveTypeSession !== "continue" && effectiveTypeSession !== "mobilite" && (
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <FileCheck className="w-3.5 h-3.5" /> Dossier CMA
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Statut CMA</label>
                  <select
                    value={form.statutCMA}
                    onChange={e => set("statutCMA", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {CMA_STATUTS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Numéro CMA</label>
                  <input
                    type="text"
                    value={form.numeroCMA}
                    onChange={e => set("numeroCMA", e.target.value)}
                    placeholder="CMA-2026-XXX"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
                  />
                </div>
              </div>
            </section>
            )}

            {/* ── Notes ── */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Notes</h3>
              <textarea
                value={form.notes}
                onChange={e => set("notes", e.target.value)}
                rows={3}
                placeholder="Informations complémentaires sur ce stagiaire..."
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background resize-none focus:outline-none"
                style={{ borderColor: "var(--border)" }}
                onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
              />
            </section>

          </div>

          {/* Footer sticky */}
          <div className="px-5 py-4 border-t border-border flex gap-3 flex-shrink-0 bg-card">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 text-sm font-semibold rounded-xl border transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-opacity"
              style={{ backgroundColor: "oklch(0.40 0.15 145)", opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <><Check className="w-4 h-4" /> Ajouter le stagiaire</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
