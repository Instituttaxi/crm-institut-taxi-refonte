import {
  Building2, MapPin, Phone, Mail, Globe, Award, FileCheck, Save, Upload,
  Shield, Calendar, Hash, Image, Stamp, PenTool, Loader2, Trash2, Eye,
  CheckCircle2, AlertCircle, CreditCard, FileText
} from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import AddressAutocomplete from "@/components/AddressAutocomplete";

type FileUploadType = "logo" | "tampon" | "signature" | "cachet";

function FileUploadCard({
  type,
  label,
  icon: Icon,
  currentUrl,
  onUpload,
  onRemove,
  uploading,
}: {
  type: FileUploadType;
  label: string;
  icon: React.ElementType;
  currentUrl: string | null | undefined;
  onUpload: (type: FileUploadType, file: File) => void;
  onRemove: (type: FileUploadType) => void;
  uploading: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner un fichier image (PNG, JPG)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Le fichier ne doit pas dépasser 5 Mo");
      return;
    }
    onUpload(type, file);
    e.target.value = "";
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
        <span className="text-sm font-semibold text-foreground">{label}</span>
      </div>
      {currentUrl ? (
        <div className="space-y-3">
          <div className="relative rounded-lg overflow-hidden border border-border bg-muted/30" style={{ minHeight: "80px" }}>
            <img
              src={currentUrl}
              alt={label}
              className="w-full h-auto max-h-32 object-contain p-2"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1.5 text-xs"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
              Remplacer
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs text-destructive hover:text-destructive"
              onClick={() => onRemove(type)}
              disabled={uploading}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-muted-foreground/50 transition-colors cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          ) : (
            <Upload className="w-6 h-6 text-muted-foreground" />
          )}
          <span className="text-xs text-muted-foreground">
            {uploading ? "Upload en cours..." : "Cliquer pour uploader"}
          </span>
          <span className="text-[10px] text-muted-foreground/70">PNG, JPG — max 5 Mo</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

export default function Organisme() {
  const utils = trpc.useUtils();
  const { data: orgData, isLoading } = trpc.organisme.get.useQuery();
  const updateMutation = trpc.organisme.update.useMutation({
    onSuccess: () => {
      utils.organisme.get.invalidate();
      toast.success("Modifications enregistrées avec succès", {
        icon: <CheckCircle2 className="w-4 h-4 text-green-500" />,
      });
    },
    onError: (err) => {
      toast.error("Erreur lors de la sauvegarde : " + err.message);
    },
  });
  const uploadMutation = trpc.organisme.uploadFile.useMutation({
    onSuccess: () => {
      utils.organisme.get.invalidate();
      toast.success("Fichier uploadé avec succès");
    },
    onError: (err) => {
      toast.error("Erreur upload : " + err.message);
    },
  });

  // Form state
  const [form, setForm] = useState({
    nom: "",
    siret: "",
    nda: "",
    agrementPrefectoral: "",
    adresse: "",
    codePostal: "",
    ville: "",
    telephone: "",
    email: "",
    siteWeb: "",
    tvaIntracommunautaire: "",
    exoneréTVA: false,
    iban: "",
    bic: "",
    mentionsLegales: "",
    couleurPrincipale: "",
    // Certification Qualiopi
    qualiopiActif: false,
    organismeCertificateur: "",
    dateCertification: "",
    dateValiditeCertification: "",
    numeroCertificat: "",
  });
  // isDirty : true si l'utilisateur a modifié le form sans encore sauvegarder
  const [isDirty, setIsDirty] = useState(false);

  // Sync form with loaded data — ne pas écraser les modifications en cours
  useEffect(() => {
    if (orgData && !isDirty) {
      setForm({
        nom: orgData.nom ?? "",
        siret: orgData.siret ?? "",
        nda: orgData.nda ?? "",
        agrementPrefectoral: (orgData as any).agrementPrefectoral ?? "",
        adresse: orgData.adresse ?? "",
        codePostal: orgData.codePostal ?? "",
        ville: orgData.ville ?? "",
        telephone: orgData.telephone ?? "",
        email: orgData.email ?? "",
        siteWeb: orgData.siteWeb ?? "",
        couleurPrincipale: orgData.couleurPrincipale ?? "",
        tvaIntracommunautaire: orgData.tvaIntracommunautaire ?? "",
        exoneréTVA: (orgData as any).exoneréTVA ?? false,
        iban: orgData.iban ?? "",
        bic: orgData.bic ?? "",
        mentionsLegales: orgData.mentionsLegales ?? "",
        qualiopiActif: (orgData as any).qualiopiActif ?? false,
        organismeCertificateur: (orgData as any).organismeCertificateur ?? "",
        dateCertification: (orgData as any).dateCertification ?? "",
        dateValiditeCertification: (orgData as any).dateValiditeCertification ?? "",
        numeroCertificat: (orgData as any).numeroCertificat ?? "",
      });
    }
  }, [orgData]);

  const handleChange = (field: string, value: string | boolean) => {
    setIsDirty(true);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCancel = () => {
    if (orgData) {
      setForm({
        nom: orgData.nom ?? "",
        siret: orgData.siret ?? "",
        nda: orgData.nda ?? "",
        agrementPrefectoral: (orgData as any).agrementPrefectoral ?? "",
        adresse: orgData.adresse ?? "",
        codePostal: orgData.codePostal ?? "",
        ville: orgData.ville ?? "",
        telephone: orgData.telephone ?? "",
        email: orgData.email ?? "",
        siteWeb: orgData.siteWeb ?? "",
        couleurPrincipale: orgData.couleurPrincipale ?? "",
        tvaIntracommunautaire: orgData.tvaIntracommunautaire ?? "",
        exoneréTVA: (orgData as any).exoneréTVA ?? false,
        iban: orgData.iban ?? "",
        bic: orgData.bic ?? "",
        mentionsLegales: orgData.mentionsLegales ?? "",
        // Certification Qualiopi
        qualiopiActif: orgData.qualiopiActif ?? false,
        organismeCertificateur: (orgData as any).organismeCertificateur ?? "",
        dateCertification: (orgData as any).dateCertification ?? "",
        dateValiditeCertification: (orgData as any).dateValiditeCertification ?? "",
        numeroCertificat: (orgData as any).numeroCertificat ?? "",
      });
    }
    setIsDirty(false);
  };

  const handleSave = () => {
    // Fusionner les données existantes avec les valeurs du form
    // pour éviter d'écraser les champs non présents dans le form (logoUrl, tamponsUrl, signatureUrl)
    const merged = {
      ...(orgData ?? {}),
      ...form,
    };
    setIsDirty(false);
    updateMutation.mutate(merged as any);
  };

  const handleFileUpload = useCallback(async (type: FileUploadType, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadMutation.mutate({
        type,
        fileBase64: base64,
        fileName: file.name,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  }, [uploadMutation]);

  const handleFileRemove = useCallback((type: FileUploadType) => {
    const fieldMap: Record<FileUploadType, string> = {
      logo: "logoUrl",
      tampon: "tamponsUrl",
      signature: "signatureUrl",
      cachet: "cachetUrl",
    };
    updateMutation.mutate({ [fieldMap[type]]: "" } as any);
  }, [updateMutation]);

  // Hook de navigation — DOIT être avant tout early return
  const { showGuard, confirmNavigation, cancelNavigation, saveAndLeave, saving: guardSaving } = useNavigationGuard(isDirty, handleSave);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const inputClass = "w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Guard de navigation */}
      {showGuard && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={cancelNavigation} />
          <div className="relative z-10 bg-card rounded-2xl shadow-2xl border border-border p-6 w-full max-w-sm mx-4">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                   style={{ backgroundColor: "oklch(0.97 0.04 70)" }}>
                <AlertCircle className="w-4.5 h-4.5" style={{ color: "oklch(0.50 0.17 70)" }} />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground">Modifications non sauvegardées</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Vous avez des modifications non sauvegardées. Voulez-vous vraiment quitter cette page ?
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={cancelNavigation} disabled={guardSaving}>
                Annuler
              </Button>
              <Button
                size="sm"
                onClick={() => { handleCancel(); confirmNavigation(); }}
                disabled={guardSaving}
                style={{ backgroundColor: "oklch(0.45 0.20 25)", color: "white" }}
              >
                Continuer sans sauvegarder
              </Button>
              <Button
                size="sm"
                onClick={saveAndLeave}
                disabled={guardSaving}
                style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
              >
                {guardSaving ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Sauvegarde...</>
                ) : (
                  <><Save className="w-3.5 h-3.5" /> Sauvegarder et quitter</>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <Building2 className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-foreground">Mon Organisme</h1>
            <p className="text-xs text-muted-foreground">Informations administratives, certification et identité visuelle</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isDirty && (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: "oklch(0.97 0.04 70)", color: "oklch(0.45 0.17 70)" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              Modifications non sauvegardées
            </span>
          )}
          {isDirty && (
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={updateMutation.isPending}
              className="gap-2 text-sm"
            >
              Annuler
            </Button>
          )}
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="gap-2 text-sm transition-colors"
            style={{
              backgroundColor: isDirty ? "oklch(0.60 0.17 55)" : "var(--brand-navy)",
              color: "white",
            }}
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Enregistrer
            {isDirty && <span className="w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse" />}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — Informations administratives */}
        <div className="lg:col-span-2 space-y-5">
          {/* Section A — Informations administratives */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              A. Informations administratives
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Raison sociale *</label>
                <input
                  value={form.nom}
                  onChange={(e) => handleChange("nom", e.target.value)}
                  placeholder="Ex : Institut Taxi"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">SIRET *</label>
                <input
                  value={form.siret}
                  onChange={(e) => handleChange("siret", e.target.value)}
                  placeholder="Ex : 123 456 789 00012"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    N° Déclaration d'Activité (NDA) *
                  </span>
                </label>
                <input
                  value={form.nda}
                  onChange={(e) => handleChange("nda", e.target.value)}
                  placeholder="Ex : 11 92 12345 92"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    N° Agrément préfectoral
                  </span>
                </label>
                <input
                  value={form.agrementPrefectoral}
                  onChange={(e) => handleChange("agrementPrefectoral", e.target.value)}
                  placeholder="Ex : PREF-2024-001"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">TVA</label>
                <div className="flex items-center gap-3 mb-2">
                  <button
                    type="button"
                    onClick={() => handleChange("exoneréTVA", !form.exoneréTVA)}
                    className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0"
                    style={{ backgroundColor: form.exoneréTVA ? "var(--brand-navy)" : "oklch(0.80 0 0)" }}
                    aria-checked={form.exoneréTVA}
                    role="switch"
                  >
                    <span
                      className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform"
                      style={{ transform: form.exoneréTVA ? "translateX(18px)" : "translateX(2px)" }}
                    />
                  </button>
                  <span className="text-sm text-foreground">
                    {form.exoneréTVA
                      ? <span className="font-medium text-green-700">Exonéré de TVA <span className="font-normal text-xs text-muted-foreground">(article 261-4-4° du CGI)</span></span>
                      : <span className="text-muted-foreground">Assujetti à la TVA</span>
                    }
                  </span>
                </div>
                {!form.exoneréTVA && (
                  <input
                    value={form.tvaIntracommunautaire}
                    onChange={(e) => handleChange("tvaIntracommunautaire", e.target.value)}
                    placeholder="Ex : FR12345678901"
                    className={inputClass}
                    style={{ borderColor: "var(--border)" }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Coordonnées */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Phone className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Coordonnées
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Adresse</span>
                </label>
                <AddressAutocomplete
                  value={form.adresse}
                  onChange={v => handleChange("adresse", v)}
                  onSelect={({ adresse, codePostal, ville }) => {
                    handleChange("adresse", adresse);
                    handleChange("codePostal", codePostal);
                    handleChange("ville", ville);
                  }}
                  placeholder="Ex : 12 rue de la Formation"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Code postal</label>
                <input
                  value={form.codePostal}
                  onChange={(e) => handleChange("codePostal", e.target.value)}
                  placeholder="Ex : 92230"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Ville</label>
                <input
                  value={form.ville}
                  onChange={(e) => handleChange("ville", e.target.value)}
                  placeholder="Ex : Gennevilliers"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> Téléphone</span>
                </label>
                <input
                  value={form.telephone}
                  onChange={(e) => handleChange("telephone", e.target.value)}
                  placeholder="Ex : 01 XX XX XX XX"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                </label>
                <input
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="Ex : contact@institut-taxi.fr"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> Site web</span>
                </label>
                <input
                  value={form.siteWeb}
                  onChange={(e) => handleChange("siteWeb", e.target.value)}
                  placeholder="Ex : www.institut-taxi.fr"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <span>🎨</span> Couleur principale PDF
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.couleurPrincipale || "#1e2d5a"}
                    onChange={(e) => handleChange("couleurPrincipale", e.target.value)}
                    className="w-10 h-9 rounded border border-border cursor-pointer p-0.5"
                    title="Couleur principale des documents PDF"
                  />
                  <input
                    value={form.couleurPrincipale}
                    onChange={(e) => handleChange("couleurPrincipale", e.target.value)}
                    placeholder="Ex : #1e2d5a"
                    className={inputClass}
                    style={{ borderColor: "var(--border)" }}
                  />
                  {form.couleurPrincipale && (
                    <button
                      type="button"
                      onClick={() => handleChange("couleurPrincipale", "")}
                      className="text-xs text-muted-foreground hover:text-foreground"
                      title="Réinitialiser"
                    >✕</button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Appliquée à tous les documents PDF générés.</p>
              </div>
            </div>
          </div>

          {/* Informations bancaires */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <CreditCard className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Informations bancaires
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">IBAN</label>
                <input
                  value={form.iban}
                  onChange={(e) => handleChange("iban", e.target.value)}
                  placeholder="Ex : FR76 XXXX XXXX XXXX"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">BIC</label>
                <input
                  value={form.bic}
                  onChange={(e) => handleChange("bic", e.target.value)}
                  placeholder="Ex : BNPAFRPP"
                  className={inputClass}
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
            </div>
          </div>

          {/* Mentions légales */}
          <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              Mentions légales
            </h3>
            <textarea
              value={form.mentionsLegales}
              onChange={(e) => handleChange("mentionsLegales", e.target.value)}
              placeholder="Mentions légales à afficher sur les documents officiels..."
              rows={4}
              className={`${inputClass} resize-y`}
              style={{ borderColor: "var(--border)" }}
            />
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Section B — Certification Qualiopi */}
          <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Award className="w-4 h-4" style={{ color: "var(--brand-gold)" }} />
              B. Certification Qualiopi
            </h3>

            {/* Toggle Qualiopi */}
            <div className="flex items-center justify-between mb-4 p-3 rounded-lg" style={{ backgroundColor: form.qualiopiActif ? "var(--color-success-bg)" : "oklch(0.96 0.01 0)" }}>
              <div className="flex items-center gap-2">
                {form.qualiopiActif ? (
                  <CheckCircle2 className="w-4 h-4" style={{ color: "var(--color-success)" }} />
                ) : (
                  <AlertCircle className="w-4 h-4 text-muted-foreground" />
                )}
                <span className="text-sm font-medium text-foreground">
                  {form.qualiopiActif ? "Certifié Qualiopi" : "Non certifié"}
                </span>
              </div>
              <button
                onClick={() => handleChange("qualiopiActif", !form.qualiopiActif)}
                className={`relative w-11 h-6 rounded-full transition-colors ${form.qualiopiActif ? "" : "bg-muted"}`}
                style={form.qualiopiActif ? { backgroundColor: "var(--color-success)" } : {}}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${form.qualiopiActif ? "translate-x-5" : ""}`}
                />
              </button>
            </div>

            {form.qualiopiActif && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Organisme certificateur</label>
                  <input
                    value={form.organismeCertificateur}
                    onChange={(e) => handleChange("organismeCertificateur", e.target.value)}
                    placeholder="Ex : ICPF"
                    className={inputClass}
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Date de certification</span>
                  </label>
                  <input
                    type="date"
                    value={form.dateCertification}
                    onChange={(e) => handleChange("dateCertification", e.target.value)}
                    className={inputClass}
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Date de validité</span>
                  </label>
                  <input
                    type="date"
                    value={form.dateValiditeCertification}
                    onChange={(e) => handleChange("dateValiditeCertification", e.target.value)}
                    className={inputClass}
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    <span className="flex items-center gap-1"><Hash className="w-3 h-3" /> N° de certificat</span>
                  </label>
                  <input
                    value={form.numeroCertificat}
                    onChange={(e) => handleChange("numeroCertificat", e.target.value)}
                    placeholder="Ex : CERT-2024-001"
                    className={inputClass}
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section C — Identité visuelle */}
          <div className="bg-card rounded-xl border border-border p-5" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
            <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Image className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              C. Identité visuelle
            </h3>
            <div className="space-y-4">
              <FileUploadCard
                type="logo"
                label="Logo entreprise"
                icon={Image}
                currentUrl={orgData?.logoUrl}
                onUpload={handleFileUpload}
                onRemove={handleFileRemove}
                uploading={uploadMutation.isPending}
              />
              <FileUploadCard
                type="cachet"
                label="Cachet de l'organisme (PDF)"
                icon={Stamp}
                currentUrl={orgData?.cachetUrl}
                onUpload={handleFileUpload}
                onRemove={handleFileRemove}
                uploading={uploadMutation.isPending}
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-3">
              Ces éléments seront automatiquement injectés dans tous les documents générés (contrats, attestations, règlement intérieur, etc.)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
