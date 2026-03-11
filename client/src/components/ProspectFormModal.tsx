import { useState } from "react";
import { X, User, Phone, Mail, MapPin, Tag, Briefcase, BookOpen, AlertTriangle, MessageSquare, Check } from "lucide-react";
import { toast } from "sonner";
import type { Prospect } from "./ProspectSlideOver";
import CityAutocomplete from "./CityAutocomplete";
import AddressAutocomplete from "./AddressAutocomplete";
import { FORMATIONS_ALL as FORMATIONS } from "@shared/formations";

const SOURCES = ["MaFormation", "Google Ads", "Facebook", "Bouche à oreille", "Site web", "Recommandation", "Pôle Emploi", "Appel téléphonique", "Passage spontané", "Recommandation client", "Partenaire", "Autre"];
const COMMERCIAUX = ["Institut Admin", "Zaineb GHADGHADI", "Lynda ABDAT"];
const PRIORITES = [
  { value: "haute", label: "Haute", color: "oklch(0.55 0.20 25)", bg: "oklch(0.97 0.04 25)" },
  { value: "moyenne", label: "Moyenne", color: "oklch(0.60 0.17 70)", bg: "oklch(0.97 0.04 70)" },
  { value: "basse", label: "Basse", color: "oklch(0.55 0.15 145)", bg: "oklch(0.96 0.04 145)" },
];
const STATUTS = ["Nouveau", "Contacté", "Intéressé", "Accord verbal", "Docs en attente", "Docs reçus"];

interface ProspectFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (prospect: Omit<Prospect, "id">) => void;
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).map(w => w[0]?.toUpperCase() || "").slice(0, 2).join("");
}

export default function ProspectFormModal({ open, onClose, onSubmit }: ProspectFormModalProps) {
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    phone: "",
    email: "",
    adresse: "",
    codePostal: "",
    ville: "",
    source: "",
    commercial: "Institut Admin",
    formation: "",
    zone: "",
    priorite: "moyenne",
    statut: "Nouveau",
    relance: "J+1",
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
    if (!form.source) e.source = "La source est obligatoire";
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    const fullName = `${form.prenom} ${form.nom}`.trim();
    const newProspect: Omit<Prospect, "id"> = {
      initials: getInitials(fullName),
      name: fullName,
      phone: form.phone,
      email: form.email,
      adresse: form.adresse,
      codePostal: form.codePostal,
      ville: form.ville,
      source: form.source,
      commercial: form.commercial,
      formation: form.formation,
      zone: form.zone,
      status: form.statut,
      priorite: form.priorite,
      relance: form.relance,
      nbRelances: 0,
      nbRepositionnements: 0,
      notes: form.notes,
      customFields: [],
    };
    setTimeout(() => {
      onSubmit(newProspect);
      toast.success(`✓ Prospect ${fullName} ajouté avec succès !`);
      setSubmitting(false);
      onClose();
      setForm({ nom: "", prenom: "", phone: "", email: "", adresse: "", codePostal: "", ville: "", source: "", commercial: "Institut Admin", formation: "", zone: "", priorite: "moyenne", statut: "Nouveau", relance: "J+1", notes: "" });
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
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
              <User className="w-4 h-4" style={{ color: "oklch(0.40 0.15 240)" }} />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Nouveau prospect</h2>
              <p className="text-xs text-muted-foreground">Remplissez les informations du prospect</p>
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
                    placeholder="Mohamed"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
                    style={{ borderColor: "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = errors.nom ? "var(--color-danger)" : "var(--border)"}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Nom <span style={{ color: "var(--color-danger)" }}>*</span></label>
                  <input
                    type="text"
                    value={form.nom}
                    onChange={e => set("nom", e.target.value)}
                    placeholder="Amara"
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
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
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
                      placeholder="m.amara@email.com"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
                      style={{ borderColor: errors.email ? "var(--color-danger)" : "var(--border)" }}
                      onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                      onBlur={e => e.currentTarget.style.borderColor = errors.email ? "var(--color-danger)" : "var(--border)"}
                    />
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
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Code postal</label>
                  <input
                    type="text"
                    value={form.codePostal}
                    onChange={e => set("codePostal", e.target.value)}
                    placeholder="75001"
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
                    style={{ borderColor: "var(--border)" }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                    onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Ville</label>
                  <CityAutocomplete
                    value={form.ville}
                    onChange={(ville) => set("ville", ville)}
                    placeholder="Paris, Lyon..."
                  />
                </div>
              </div>
            </section>

            {/* Qualification */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <Tag className="w-3.5 h-3.5" /> Qualification
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Source <span style={{ color: "var(--color-danger)" }}>*</span></label>
                  <select
                    value={form.source}
                    onChange={e => set("source", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: errors.source ? "var(--color-danger)" : "var(--border)" }}
                  >
                    <option value="">Choisir...</option>
                    {SOURCES.map(s => <option key={s}>{s}</option>)}
                  </select>
                  {errors.source && <p className="text-xs mt-1" style={{ color: "var(--color-danger)" }}>{errors.source}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Commercial</label>
                  <select
                    value={form.commercial}
                    onChange={e => set("commercial", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {COMMERCIAUX.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Formation visée</label>
                  <select
                    value={form.formation}
                    onChange={e => { set("formation", e.target.value); if (!e.target.value.toLowerCase().includes('taxi')) set('zone', ''); }}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <option value="">Sélectionner...</option>
                    {FORMATIONS.map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
                {form.formation.toLowerCase().includes('taxi') && (
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">Département souhaité</label>
                    <select
                      value={form.zone}
                      onChange={e => set("zone", e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <option value="">Non précisé</option>
                      <option value="75">75 – Paris</option>
                      <option value="93">93 – Seine-Saint-Denis</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Statut initial</label>
                  <select
                    value={form.statut}
                    onChange={e => set("statut", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border bg-background focus:outline-none"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {STATUTS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </section>

            {/* Priorité */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5" /> Priorité
              </h3>
              <div className="flex gap-2">
                {PRIORITES.map(p => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => set("priorite", p.value)}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all"
                    style={{
                      backgroundColor: form.priorite === p.value ? p.bg : "transparent",
                      color: form.priorite === p.value ? p.color : "var(--muted-foreground)",
                      borderColor: form.priorite === p.value ? p.color : "var(--border)",
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Relance */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Prochaine relance</h3>
              <div className="flex gap-2 flex-wrap">
                {["Aujourd'hui", "Demain", "J+2", "J+3", "J+5", "J+7", "J+14"].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => set("relance", r)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all"
                    style={{
                      backgroundColor: form.relance === r ? "var(--brand-navy)" : "transparent",
                      color: form.relance === r ? "white" : "var(--muted-foreground)",
                      borderColor: form.relance === r ? "var(--brand-navy)" : "var(--border)",
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </section>

            {/* Notes */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5" /> Notes
              </h3>
              <textarea
                value={form.notes}
                onChange={e => set("notes", e.target.value)}
                rows={3}
                placeholder="Informations complémentaires sur ce prospect..."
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
              style={{ backgroundColor: "var(--brand-navy)", opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><Check className="w-4 h-4" /> Ajouter le prospect</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
