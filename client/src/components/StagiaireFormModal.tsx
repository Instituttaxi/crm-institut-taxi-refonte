import { useState } from "react";
import { X, User, Phone, Mail, MapPin, CreditCard, BookOpen, FileCheck, Euro, Check } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import type { Stagiaire } from "./StagiaireSlideOver";
const FINANCEMENTS = ["CPF", "Pôle Emploi", "Autofinancement", "OPCO", "—"];
const CMA_STATUTS = ["Non initié", "En attente", "Payé traitement", "Dossier complexe", "Validé CMA"];
const MODES_PAIEMENT = ["Virement", "CB", "Chèque", "Espèces", "CPF", "Prise en charge"];

const financementColors: Record<string, { color: string; bg: string }> = {
  CPF:              { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
  "Pôle Emploi":   { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
  Autofinancement:  { color: "oklch(0.55 0.18 85)",  bg: "oklch(0.97 0.04 85)" },
  OPCO:             { color: "oklch(0.55 0.15 300)", bg: "oklch(0.96 0.04 300)" },
  "—":              { color: "oklch(0.44 0 0)",      bg: "oklch(0.93 0 0)" },
};

interface StagiaireFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (stagiaire: Omit<Stagiaire, "id">) => void;
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).map(w => w[0]?.toUpperCase() || "").slice(0, 2).join("");
}

export default function StagiaireFormModal({ open, onClose, onSubmit }: StagiaireFormModalProps) {
  // Catalogue de formations depuis la base de données
  const { data: formationsCatalogue = [] } = trpc.formations.list.useQuery({ actifOnly: true });

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    phone: "",
    email: "",
    ville: "",
    formation: "",
    financement: "—",
    statutCMA: "Non initié",
    numeroCMA: "",
    montantTotal: "",
    modePaiement: "Virement",
    montantAcompte: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const set = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => { const n = { ...e }; delete n[field]; return n; });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nom.trim()) e.nom = "Le nom est obligatoire";
    if (!form.phone.trim()) e.phone = "Le téléphone est obligatoire";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Email invalide";
    if (form.montantTotal && isNaN(Number(form.montantTotal))) e.montantTotal = "Montant invalide";
    if (form.montantAcompte && isNaN(Number(form.montantAcompte))) e.montantAcompte = "Montant invalide";
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);

    const fullName = `${form.prenom} ${form.nom}`.trim();
    const montantTotal = form.montantTotal ? Number(form.montantTotal) : 0;
    const montantAcompte = form.montantAcompte ? Number(form.montantAcompte) : 0;
    const today = new Date().toLocaleDateString("fr-FR");

    const newStagiaire: Omit<Stagiaire, "id"> = {
      initials: getInitials(fullName),
      name: fullName,
      phone: form.phone,
      email: form.email,
      ville: form.ville,
      financement: form.financement,
      formations: form.formation ? 1 : 0,
      inscrit: today,
      statutCMA: form.statutCMA,
      numeroCMA: form.numeroCMA || undefined,
      montantTotal,
      paiements: montantAcompte > 0 ? [{
        date: today,
        montant: montantAcompte,
        mode: form.modePaiement,
        ref: `REF-${Date.now().toString().slice(-6)}`,
      }] : [],
      notes: form.notes,
      customFields: [],
    };

    setTimeout(() => {
      onSubmit(newStagiaire);
      toast.success(`✓ Stagiaire ${fullName} ajouté avec succès !`);
      setSubmitting(false);
      onClose();
      setForm({ nom: "", prenom: "", phone: "", email: "", ville: "", formation: "", financement: "—", statutCMA: "Non initié", numeroCMA: "", montantTotal: "", modePaiement: "Virement", montantAcompte: "", notes: "" });
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "oklch(0 0 0 / 0.45)" }}>
      <div
        className="bg-card w-full max-w-xl rounded-2xl flex flex-col max-h-[90vh]"
        style={{ boxShadow: "0 20px 60px oklch(0 0 0 / 0.25)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--color-success-bg)" }}>
              <User className="w-4 h-4" style={{ color: "var(--color-success)" }} />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Nouveau stagiaire</h2>
              <p className="text-xs text-muted-foreground">Remplissez les informations du stagiaire</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-6 py-5 space-y-5">

            {/* Identité */}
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
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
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
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
                    style={{ borderColor: errors.nom ? "var(--color-danger)" : "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = errors.nom ? "var(--color-danger)" : "var(--border)"}
                  />
                  {errors.nom && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.nom}</p>}
                </div>
              </div>
            </section>

            {/* Contact */}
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
                    />
                  </div>
                  {errors.email && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.email}</p>}
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-foreground mb-1">Ville</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      value={form.ville}
                      onChange={e => set("ville", e.target.value)}
                      placeholder="Paris 11e, Montreuil..."
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }}
                      onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                      onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Formation */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5" /> Formation
              </h3>
              <select
                value={form.formation}
                onChange={e => {
                  const val = e.target.value;
                  set("formation", val);
                  // Pré-remplir le montant avec le prix catalogue si le champ est vide
                  if (val) {
                    const found = formationsCatalogue.find(f => f.nom === val);
                    if (found && !form.montantTotal) {
                      setForm(prev => ({ ...prev, formation: val, montantTotal: String(parseFloat(found.prixHT ?? "0").toFixed(2)) }));
                      return;
                    }
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                style={{ borderColor: "var(--border)" }}
              >
                <option value="">Non définie</option>
                {formationsCatalogue.length > 0 ? (
                  formationsCatalogue.map(f => (
                    <option key={f.id} value={f.nom}>
                      {f.nom} — {parseFloat(f.prixHT ?? "0").toLocaleString("fr-FR", { style: "currency", currency: "EUR" })} HT
                    </option>
                  ))
                ) : (
                  ["Initiale Taxi", "Initiale VTC", "Passerelle VTC", "FCO Taxi", "FCO VTC"].map(f => (
                    <option key={f}>{f}</option>
                  ))
                )}
              </select>
              {form.formation && formationsCatalogue.find(f => f.nom === form.formation) && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Euro className="w-3 h-3" />
                  Prix catalogue : <strong>{parseFloat(formationsCatalogue.find(f => f.nom === form.formation)!.prixHT ?? "0").toLocaleString("fr-FR", { style: "currency", currency: "EUR" })} HT</strong> — pré-rempli dans le montant (modifiable)
                </p>
              )}
            </section>

            {/* Financement */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5" /> Financement
              </h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {FINANCEMENTS.map(f => {
                  const cfg = financementColors[f] || financementColors["—"];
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

              {/* Montant total */}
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

            {/* CMA */}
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

            {/* Notes */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Notes</h3>
              <textarea
                value={form.notes}
                onChange={e => set("notes", e.target.value)}
                rows={3}
                placeholder="Informations complémentaires sur ce stagiaire..."
                className="w-full px-3 py-2 text-sm rounded-xl border bg-background resize-none focus:outline-none transition-colors"
                style={{ borderColor: "var(--border)" }}
                onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
              />
            </section>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border flex gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl border transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-opacity"
              style={{ backgroundColor: "var(--color-success)", opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
