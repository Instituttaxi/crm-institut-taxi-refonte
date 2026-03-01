import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Building2, Phone, Mail, Globe, MapPin, FileText,
  CreditCard, Save, Upload, CheckCircle2, Award, Edit3
} from "lucide-react";

const CERTIFICATIONS_OPTIONS = [
  "Qualiopi", "Datadock", "RNCP", "CPF", "OPCO", "ISO 9001", "Agrément Préfectoral",
];

export default function Organisme() {
  const { data: settings, isLoading, refetch } = trpc.organisme.get.useQuery();
  const updateMutation = trpc.organisme.update.useMutation({
    onSuccess: () => { toast.success("Paramètres sauvegardés"); refetch(); },
    onError: () => toast.error("Erreur lors de la sauvegarde"),
  });

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [selectedCerts, setSelectedCerts] = useState<string[]>([]);

  useEffect(() => {
    if (settings) {
      setForm({
        nom: settings.nom ?? "",
        siret: settings.siret ?? "",
        nda: settings.nda ?? "",
        adresse: settings.adresse ?? "",
        codePostal: settings.codePostal ?? "",
        ville: settings.ville ?? "",
        telephone: settings.telephone ?? "",
        email: settings.email ?? "",
        siteWeb: settings.siteWeb ?? "",
        tvaIntracommunautaire: settings.tvaIntracommunautaire ?? "",
        iban: settings.iban ?? "",
        bic: settings.bic ?? "",
        mentionsLegales: settings.mentionsLegales ?? "",
        logoUrl: settings.logoUrl ?? "",
        tamponsUrl: settings.tamponsUrl ?? "",
        signatureUrl: settings.signatureUrl ?? "",
      });
      try { setSelectedCerts(JSON.parse(settings.certifications ?? "[]")); }
      catch { setSelectedCerts([]); }
    }
  }, [settings]);

  const handleChange = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  const toggleCert = (cert: string) => setSelectedCerts(prev =>
    prev.includes(cert) ? prev.filter(c => c !== cert) : [...prev, cert]
  );

  const handleSave = () => {
    updateMutation.mutate({ ...form, certifications: JSON.stringify(selectedCerts) });
    setEditing(false);
  };

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: "var(--brand-navy)" }} />
    </div>
  );

  const Field = ({ label, k, placeholder = "", type = "text" }: { label: string; k: string; placeholder?: string; type?: string }) => (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
      {editing ? (
        <Input type={type} value={form[k] ?? ""} onChange={e => handleChange(k, e.target.value)} placeholder={placeholder} className="bg-background text-sm" />
      ) : (
        <div className="text-sm font-medium text-foreground py-1">{form[k] || <span className="text-muted-foreground italic">Non renseigné</span>}</div>
      )}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <Building2 className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Mon Organisme</h1>
            <p className="text-xs text-muted-foreground">Informations injectées automatiquement dans tous les documents</p>
          </div>
        </div>
        {editing ? (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing(false)} className="text-sm">Annuler</Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending} className="gap-2 text-sm text-white" style={{ backgroundColor: "var(--brand-navy)" }}>
              <Save className="w-4 h-4" />
              {updateMutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
            </Button>
          </div>
        ) : (
          <Button onClick={() => setEditing(true)} variant="outline" className="gap-2 text-sm">
            <Edit3 className="w-4 h-4" /> Modifier
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-5">
          {/* Identité */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Identité de l'organisme
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Raison sociale" k="nom" placeholder="Institut Taxi Formation" />
              <Field label="SIRET" k="siret" placeholder="123 456 789 00012" />
              <Field label="N° Déclaration d'Activité (NDA)" k="nda" placeholder="11 75 XXXXX 75" />
              <Field label="N° TVA intracommunautaire" k="tvaIntracommunautaire" placeholder="FR 12 123456789" />
            </div>
          </div>

          {/* Coordonnées */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Coordonnées
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2"><Field label="Adresse" k="adresse" placeholder="12 rue de la Formation" /></div>
              <Field label="Code postal" k="codePostal" placeholder="75001" />
              <Field label="Ville" k="ville" placeholder="Paris" />
              <Field label="Téléphone" k="telephone" placeholder="01 23 45 67 89" />
              <Field label="Email" k="email" placeholder="contact@organisme.fr" type="email" />
              <div className="md:col-span-2"><Field label="Site web" k="siteWeb" placeholder="https://www.organisme.fr" type="url" /></div>
            </div>
          </div>

          {/* Informations bancaires */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <CreditCard className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Informations bancaires
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="IBAN" k="iban" placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX" />
              <Field label="BIC / SWIFT" k="bic" placeholder="BNPAFRPP" />
            </div>
          </div>

          {/* Mentions légales */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Mentions légales
            </h3>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Pied de page des documents</label>
              {editing ? (
                <Textarea
                  value={form.mentionsLegales ?? ""}
                  onChange={e => handleChange("mentionsLegales", e.target.value)}
                  placeholder="Organisme de formation enregistré sous le numéro... TVA non applicable selon l'article 261-4-4° du CGI..."
                  rows={4}
                  className="bg-background text-sm"
                />
              ) : (
                <div className="text-sm text-foreground whitespace-pre-wrap py-1">
                  {form.mentionsLegales || <span className="text-muted-foreground italic">Non renseigné</span>}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Colonne droite */}
        <div className="space-y-5">
          {/* Certifications */}
          <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
              <Award className="w-4 h-4" style={{ color: "var(--brand-gold)" }} />
              Certifications & Labels
            </h3>
            <div className="flex flex-wrap gap-2">
              {CERTIFICATIONS_OPTIONS.map(cert => (
                <button
                  key={cert}
                  onClick={() => editing && toggleCert(cert)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    selectedCerts.includes(cert)
                      ? "border-green-500 bg-green-50 text-green-700"
                      : editing
                        ? "border-gray-200 bg-white text-gray-500 hover:border-gray-300 cursor-pointer"
                        : "border-gray-200 bg-white text-gray-400 cursor-default"
                  }`}
                >
                  {selectedCerts.includes(cert) && <CheckCircle2 className="w-3 h-3" />}
                  {cert}
                </button>
              ))}
            </div>
          </div>

          {/* Visuels */}
          <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
              <Upload className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Visuels & Signatures
            </h3>
            <p className="text-xs text-muted-foreground mb-3">Injectés automatiquement dans les PDF générés.</p>
            <div className="space-y-4">
              {[
                { label: "Logo", k: "logoUrl", hint: "PNG/SVG recommandé" },
                { label: "Tampon", k: "tamponsUrl", hint: "PNG transparent" },
                { label: "Signature", k: "signatureUrl", hint: "PNG transparent" },
              ].map(({ label, k, hint }) => (
                <div key={k} className="space-y-1">
                  <label className="block text-xs font-medium text-muted-foreground">{label} <span className="font-normal">({hint})</span></label>
                  {editing ? (
                    <Input
                      value={form[k] ?? ""}
                      onChange={e => handleChange(k, e.target.value)}
                      placeholder="URL de l'image..."
                      className="text-xs bg-background"
                    />
                  ) : null}
                  {form[k] ? (
                    <img src={form[k]} alt={label} className="h-14 object-contain rounded border border-border p-1 bg-gray-50" />
                  ) : (
                    <div className="h-14 rounded border border-dashed border-border flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">Aucun visuel</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
