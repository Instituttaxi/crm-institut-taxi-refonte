import { Building2, MapPin, Phone, Mail, Globe, Award, FileCheck, Edit3, Save } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const orgData = {
  nom: "Institut Taxi",
  siret: "123 456 789 00012",
  nda: "11 92 12345 92",
  adresse: "Gennevilliers, Hauts-de-Seine (92)",
  telephone: "01 XX XX XX XX",
  email: "contact@institut-taxi.fr",
  site: "www.institut-taxi.fr",
  certifications: ["Qualiopi", "Agrément Préfectoral", "RNCP"],
  formations: ["Initiale Taxi", "Initiale VTC", "FCO Taxi", "FCO VTC", "Passerelle Taxi→VTC"],
};

export default function Organisme() {
  const [editing, setEditing] = useState(false);

  const handleSave = () => {
    setEditing(false);
    toast.success("Informations sauvegardées");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <Building2 className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-foreground">Mon Organisme</h1>
            <p className="text-xs text-muted-foreground">Informations de votre centre de formation</p>
          </div>
        </div>
        {editing ? (
          <Button onClick={handleSave} className="gap-2 text-sm" style={{ backgroundColor: "var(--color-success)", color: "white" }}>
            <Save className="w-4 h-4" /> Sauvegarder
          </Button>
        ) : (
          <Button onClick={() => setEditing(true)} variant="outline" className="gap-2 text-sm">
            <Edit3 className="w-4 h-4" /> Modifier
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Identité */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Identité de l'organisme
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: "Raison sociale", value: orgData.nom },
                { label: "SIRET", value: orgData.siret },
                { label: "N° Déclaration d'activité", value: orgData.nda },
              ].map((field) => (
                <div key={field.label}>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">{field.label}</label>
                  {editing ? (
                    <input
                      defaultValue={field.value}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none"
                      style={{ borderColor: "var(--border)" }}
                      onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                      onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
                    />
                  ) : (
                    <div className="text-sm font-medium text-foreground">{field.value}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Phone className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Coordonnées
            </h3>
            <div className="space-y-3">
              {[
                { label: "Adresse", value: orgData.adresse, icon: MapPin },
                { label: "Téléphone", value: orgData.telephone, icon: Phone },
                { label: "Email", value: orgData.email, icon: Mail },
                { label: "Site web", value: orgData.site, icon: Globe },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: "var(--brand-navy)" }} />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    {editing ? (
                      <input
                        defaultValue={value}
                        className="w-full px-2 py-1 text-sm rounded border bg-background focus:outline-none mt-0.5"
                        style={{ borderColor: "var(--border)" }}
                      />
                    ) : (
                      <div className="text-sm font-medium text-foreground">{value}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Certifications */}
          <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
              <Award className="w-4 h-4" style={{ color: "var(--brand-gold)" }} />
              Certifications
            </h3>
            <div className="space-y-2">
              {orgData.certifications.map((cert) => (
                <div key={cert} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: "var(--color-success-bg)" }}>
                  <FileCheck className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--color-success)" }} />
                  <span className="text-xs font-semibold" style={{ color: "var(--color-success)" }}>{cert}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Formations */}
          <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
              <Building2 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Formations dispensées
            </h3>
            <div className="space-y-1.5">
              {orgData.formations.map((f, i) => {
                const colors = ["var(--brand-navy)", "var(--brand-gold)", "var(--color-success)", "var(--color-info)", "oklch(0.55 0.15 300)"];
                return (
                  <div key={f} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: colors[i % colors.length] }} />
                    <span className="text-xs text-foreground">{f}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
