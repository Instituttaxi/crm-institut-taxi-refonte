import {
  Settings, Palette, LayoutDashboard, Bell, Type, Paintbrush, Sparkles,
  BarChart3, Circle, Square, Gauge, Minus, Check,
  Mail, MessageSquare, Users2, UserCircle, Shield, Trash2, Upload, Camera,
  Send, AlertTriangle, Eye, EyeOff, Phone, Key, Server,
} from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

// ─── Constants ────────────────────────────────────────────────────────────────

const FONTS = [
  { value: "Inter", label: "Inter", style: "'Inter', sans-serif" },
  { value: "Poppins", label: "Poppins", style: "'Poppins', sans-serif" },
  { value: "Roboto", label: "Roboto", style: "'Roboto', sans-serif" },
  { value: "Montserrat", label: "Montserrat", style: "'Montserrat', sans-serif" },
  { value: "Nunito", label: "Nunito", style: "'Nunito', sans-serif" },
  { value: "Open Sans", label: "Open Sans", style: "'Open Sans', sans-serif" },
  { value: "Lato", label: "Lato", style: "'Lato', sans-serif" },
  { value: "Raleway", label: "Raleway", style: "'Raleway', sans-serif" },
];

const THEMES = [
  { value: "navy", label: "Bleu Marine", primary: "#1e2d5a", accent: "#f0b429", bg: "#f8fafc" },
  { value: "emerald", label: "Émeraude", primary: "#065f46", accent: "#34d399", bg: "#f0fdf4" },
  { value: "violet", label: "Violet", primary: "#5b21b6", accent: "#a78bfa", bg: "#f5f3ff" },
  { value: "rose", label: "Rose", primary: "#9f1239", accent: "#fb7185", bg: "#fff1f2" },
  { value: "amber", label: "Ambre", primary: "#92400e", accent: "#fbbf24", bg: "#fffbeb" },
  { value: "slate", label: "Ardoise", primary: "#334155", accent: "#94a3b8", bg: "#f8fafc" },
  { value: "ocean", label: "Océan", primary: "#0c4a6e", accent: "#38bdf8", bg: "#f0f9ff" },
  { value: "sunset", label: "Coucher de soleil", primary: "#9a3412", accent: "#fb923c", bg: "#fff7ed" },
];

const KPI_STYLES = [
  { value: "arrondi", label: "Arrondi", icon: Circle, desc: "Cards arrondies" },
  { value: "compact", label: "Compact", icon: Square, desc: "Design minimal" },
  { value: "compteur", label: "Compteur", icon: Gauge, desc: "Avec progression" },
  { value: "minimal", label: "Minimal", icon: Minus, desc: "Ultra-épuré" },
  { value: "gradient", label: "Gradient", icon: Sparkles, desc: "Dégradé couleurs" },
];

const KPI_PRESETS = [
  { label: "Classique", colors: ["oklch(0.40 0.15 240)", "oklch(0.40 0.15 145)", "oklch(0.50 0.17 70)", "oklch(0.40 0.12 270)"] },
  { label: "Océan", colors: ["oklch(0.40 0.15 230)", "oklch(0.45 0.12 200)", "oklch(0.50 0.10 180)", "oklch(0.40 0.15 260)"] },
  { label: "Forêt", colors: ["oklch(0.40 0.15 145)", "oklch(0.45 0.12 130)", "oklch(0.50 0.10 100)", "oklch(0.40 0.12 160)"] },
  { label: "Coucher", colors: ["oklch(0.50 0.20 25)", "oklch(0.50 0.17 50)", "oklch(0.50 0.15 70)", "oklch(0.45 0.18 0)"] },
  { label: "Monochrome", colors: ["oklch(0.30 0 0)", "oklch(0.40 0 0)", "oklch(0.50 0 0)", "oklch(0.60 0 0)"] },
];

const RAPPEL_OPTIONS = [
  { value: 15, label: "15 min" }, { value: 30, label: "30 min" },
  { value: 60, label: "1h" }, { value: 120, label: "2h" },
  { value: 1440, label: "1 jour" }, { value: 2880, label: "2 jours" },
];

const SMS_PROVIDERS = [
  { value: "twilio", label: "Twilio", desc: "Leader mondial" },
  { value: "vonage", label: "Vonage", desc: "Alternative populaire" },
  { value: "ovh", label: "OVH SMS", desc: "Hébergeur français" },
  { value: "free_mobile", label: "Free Mobile", desc: "API gratuite Free" },
  { value: "autre", label: "Autre", desc: "Provider custom" },
];

type Tab = "apparence" | "dashboard" | "notifications" | "email" | "sms" | "utilisateurs" | "profil";

// ─── Small Components ─────────────────────────────────────────────────────────

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)}
      className="relative w-10 h-5.5 rounded-full transition-all duration-200 flex-shrink-0"
      style={{ backgroundColor: checked ? "var(--brand-navy)" : "var(--muted)" }}>
      <div className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-all duration-200 shadow-sm"
        style={{ left: checked ? "calc(100% - 1.25rem)" : "0.125rem" }} />
    </button>
  );
}

function FormField({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-foreground">{label}</label>
      {children}
      {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = "text", icon: Icon }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <div className="relative">
      {Icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"><Icon className="w-3.5 h-3.5" /></div>}
      <input type={isPw && show ? "text" : type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-sm px-3 py-2.5 rounded-xl border border-border bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[var(--brand-navy)] focus:ring-offset-1 transition-all"
        style={{ paddingLeft: Icon ? "2.25rem" : undefined }} />
      {isPw && (
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
          {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Parametres() {
  const [tab, setTab] = useState<Tab>("apparence");
  const { user } = useAuth();
  const { data: prefs, isLoading } = trpc.preferences.get.useQuery();
  const utils = trpc.useUtils();
  const updateMut = trpc.preferences.update.useMutation({
    onSuccess: (newPrefs) => {
      utils.preferences.get.setData(undefined, newPrefs);
      toast.success("Préférences enregistrées");
    },
  });
  const save = (data: Parameters<typeof updateMut.mutate>[0]) => updateMut.mutate(data);

  const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "apparence", label: "Apparence", icon: Palette },
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "email", label: "Email / SMTP", icon: Mail },
    { key: "sms", label: "SMS", icon: MessageSquare },
    { key: "utilisateurs", label: "Utilisateurs", icon: Users2 },
    { key: "profil", label: "Mon Profil", icon: UserCircle },
  ];

  if (isLoading || !prefs) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-12 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
        <div className="h-96 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
          <Settings className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Paramètres</h1>
          <p className="text-xs text-muted-foreground">Personnalisez votre CRM, configurez les intégrations et gérez les utilisateurs</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl flex-wrap" style={{ backgroundColor: "var(--muted)" }}>
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200"
            style={{
              backgroundColor: tab === key ? "var(--card)" : "transparent",
              color: tab === key ? "var(--foreground)" : "var(--muted-foreground)",
              boxShadow: tab === key ? "0 1px 3px oklch(0 0 0 / 0.08)" : "none",
            }}>
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-card rounded-2xl border border-border p-4 sm:p-6" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        {tab === "apparence" && <TabApparence prefs={prefs} save={save} />}
        {tab === "dashboard" && <TabDashboard prefs={prefs} save={save} />}
        {tab === "notifications" && <TabNotifications prefs={prefs} save={save} />}
        {tab === "email" && <TabEmail />}
        {tab === "sms" && <TabSms />}
        {tab === "utilisateurs" && <TabUtilisateurs currentUser={user} />}
        {tab === "profil" && <TabProfil />}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB APPARENCE
// ═══════════════════════════════════════════════════════════════════════════════

function TabApparence({ prefs, save }: { prefs: any; save: (d: any) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Type className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Police d'écriture</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {FONTS.map((f) => (
            <button key={f.value} onClick={() => save({ police: f.value })}
              className="p-3 rounded-xl border transition-all duration-200 text-left"
              style={{
                fontFamily: f.style,
                borderColor: prefs.police === f.value ? "var(--brand-navy)" : "var(--border)",
                backgroundColor: prefs.police === f.value ? "oklch(0.96 0.02 255)" : "transparent",
              }}>
              <div className="text-sm font-semibold text-foreground">{f.label}</div>
              <div className="text-xs text-muted-foreground mt-1" style={{ fontFamily: f.style }}>Aa Bb 123</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Paintbrush className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Thème de couleur</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {THEMES.map((t) => (
            <button key={t.value} onClick={() => save({ theme: t.value })}
              className="p-3 rounded-xl border transition-all duration-200 text-left"
              style={{
                borderColor: prefs.theme === t.value ? t.primary : "var(--border)",
                backgroundColor: prefs.theme === t.value ? t.bg : "transparent",
              }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-5 h-5 rounded-full" style={{ backgroundColor: t.primary }} />
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: t.accent }} />
                {prefs.theme === t.value && <Check className="w-3.5 h-3.5 ml-auto" style={{ color: t.primary }} />}
              </div>
              <div className="text-xs font-semibold text-foreground">{t.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Effets visuels</h3>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl border border-border">
          <div>
            <div className="text-sm font-semibold text-foreground">Effet Glassmorphism</div>
            <div className="text-xs text-muted-foreground mt-0.5">Transparence et flou sur les panneaux</div>
          </div>
          <Toggle checked={prefs.glassEffect} onChange={(v) => save({ glassEffect: v })} />
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════

function TabDashboard({ prefs, save }: { prefs: any; save: (d: any) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Style des KPI</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {KPI_STYLES.map((s) => {
            const Icon = s.icon;
            return (
              <button key={s.value} onClick={() => save({ kpiStyle: s.value })}
                className="p-4 rounded-xl border transition-all duration-200 text-center"
                style={{
                  borderColor: prefs.kpiStyle === s.value ? "var(--brand-navy)" : "var(--border)",
                  backgroundColor: prefs.kpiStyle === s.value ? "oklch(0.96 0.02 255)" : "transparent",
                }}>
                <Icon className="w-6 h-6 mx-auto mb-2" style={{ color: prefs.kpiStyle === s.value ? "var(--brand-navy)" : "var(--muted-foreground)" }} />
                <div className="text-xs font-semibold text-foreground">{s.label}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{s.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Couleurs des KPI</h3>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {KPI_PRESETS.map((p) => (
            <button key={p.label} onClick={() => save({ kpiColor1: p.colors[0], kpiColor2: p.colors[1], kpiColor3: p.colors[2], kpiColor4: p.colors[3] })}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium transition-colors hover:border-foreground/30">
              <div className="flex gap-0.5">
                {p.colors.map((c, i) => <div key={i} className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />)}
              </div>
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {(["kpiColor1", "kpiColor2", "kpiColor3", "kpiColor4"] as const).map((key, i) => (
            <div key={key} className="space-y-2">
              <div className="text-xs font-medium text-muted-foreground">KPI {i + 1}</div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg border border-border" style={{ backgroundColor: prefs[key] }} />
                <input type="text" value={prefs[key]} onChange={(e) => save({ [key]: e.target.value })}
                  className="flex-1 text-xs px-2 py-1.5 rounded-lg border border-border bg-transparent text-foreground font-mono" style={{ maxWidth: "160px" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════════

function TabNotifications({ prefs, save }: { prefs: any; save: (d: any) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Relances automatiques</h3>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl border border-border">
          <div>
            <div className="text-sm font-semibold text-foreground">Relance prospects inactifs</div>
            <div className="text-xs text-muted-foreground mt-0.5">Alerte quand un prospect n'a pas été contacté</div>
          </div>
          <Toggle checked={prefs.notifRelanceActif} onChange={(v) => save({ notifRelanceActif: v })} />
        </div>
        {prefs.notifRelanceActif && (
          <div className="ml-4 mt-3 p-4 rounded-xl border border-border" style={{ backgroundColor: "var(--muted)" }}>
            <div className="text-xs font-medium text-muted-foreground mb-2">Délai avant relance</div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 5, 7, 14, 30].map((d) => (
                <button key={d} onClick={() => save({ delaiRelanceJours: d })}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                  style={{
                    borderColor: prefs.delaiRelanceJours === d ? "var(--brand-navy)" : "var(--border)",
                    backgroundColor: prefs.delaiRelanceJours === d ? "oklch(0.96 0.02 255)" : "transparent",
                    color: prefs.delaiRelanceJours === d ? "var(--brand-navy)" : "var(--muted-foreground)",
                  }}>
                  {d} jour{d > 1 ? "s" : ""}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Rappels de rendez-vous</h3>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl border border-border">
          <div>
            <div className="text-sm font-semibold text-foreground">Rappels RDV prospects</div>
            <div className="text-xs text-muted-foreground mt-0.5">Notification avant chaque rendez-vous</div>
          </div>
          <Toggle checked={prefs.notifRdvActif} onChange={(v) => save({ notifRdvActif: v })} />
        </div>
        {prefs.notifRdvActif && (
          <div className="ml-4 mt-3 p-4 rounded-xl border border-border" style={{ backgroundColor: "var(--muted)" }}>
            <div className="text-xs font-medium text-muted-foreground mb-2">Rappeler</div>
            <div className="flex flex-wrap gap-2">
              {RAPPEL_OPTIONS.map((opt) => (
                <button key={opt.value} onClick={() => save({ rappelRdvMinutes: opt.value })}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                  style={{
                    borderColor: prefs.rappelRdvMinutes === opt.value ? "var(--brand-navy)" : "var(--border)",
                    backgroundColor: prefs.rappelRdvMinutes === opt.value ? "oklch(0.96 0.02 255)" : "transparent",
                    color: prefs.rappelRdvMinutes === opt.value ? "var(--brand-navy)" : "var(--muted-foreground)",
                  }}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: "oklch(0.97 0.04 85)" }}>
        <div className="text-xs font-semibold text-foreground mb-1">Configuration requise</div>
        <div className="text-xs text-muted-foreground">
          Pour l'envoi réel d'emails et SMS, configurez les onglets <strong>Email / SMTP</strong> et <strong>SMS</strong>.
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB EMAIL / SMTP
// ═══════════════════════════════════════════════════════════════════════════════

function TabEmail() {
  const { data: config, isLoading } = trpc.smtp.get.useQuery();
  const utils = trpc.useUtils();
  const updateMut = trpc.smtp.update.useMutation({
    onSuccess: () => { utils.smtp.get.invalidate(); toast.success("Configuration SMTP enregistrée"); },
    onError: (e) => toast.error(e.message),
  });
  const testMut = trpc.smtp.test.useMutation({
    onSuccess: () => toast.success("Email de test envoyé avec succès !"),
    onError: (e) => toast.error(`Échec : ${e.message}`),
  });

  const [form, setForm] = useState({ host: "", port: 587, secure: false, user: "", pass: "", fromEmail: "", fromName: "Institut Taxi", actif: false });
  const [testEmail, setTestEmail] = useState("");
  const [init, setInit] = useState(false);

  if (!init && config) {
    setForm({ host: config.host || "", port: config.port || 587, secure: config.secure || false, user: config.user || "", pass: config.pass || "", fromEmail: config.fromEmail || "", fromName: config.fromName || "Institut Taxi", actif: config.actif || false });
    setInit(true);
  }

  if (isLoading) return <div className="h-48 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Mail className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Configuration du serveur SMTP</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-6">Configurez votre serveur email pour l'envoi de documents, relances et notifications depuis le CRM.</p>

        <div className="flex items-center justify-between p-4 rounded-xl border border-border mb-6">
          <div>
            <div className="text-sm font-semibold text-foreground">Activer l'envoi d'emails</div>
            <div className="text-xs text-muted-foreground mt-0.5">Les emails seront envoyés via votre serveur SMTP</div>
          </div>
          <Toggle checked={form.actif} onChange={(v) => setForm({ ...form, actif: v })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Serveur SMTP" hint="ex: smtp.gmail.com, smtp.office365.com">
            <TextInput value={form.host} onChange={(v) => setForm({ ...form, host: v })} placeholder="smtp.example.com" icon={Server} />
          </FormField>
          <FormField label="Port" hint="587 (TLS), 465 (SSL), 25 (non sécurisé)">
            <TextInput value={String(form.port)} onChange={(v) => setForm({ ...form, port: parseInt(v) || 587 })} placeholder="587" />
          </FormField>
          <FormField label="Identifiant / Email">
            <TextInput value={form.user} onChange={(v) => setForm({ ...form, user: v })} placeholder="user@example.com" icon={Mail} />
          </FormField>
          <FormField label="Mot de passe / App Password">
            <TextInput value={form.pass} onChange={(v) => setForm({ ...form, pass: v })} placeholder="••••••••" type="password" icon={Key} />
          </FormField>
          <FormField label="Email émetteur" hint="L'adresse qui apparaîtra dans le champ 'De'">
            <TextInput value={form.fromEmail} onChange={(v) => setForm({ ...form, fromEmail: v })} placeholder="contact@institut-taxi.fr" icon={Mail} />
          </FormField>
          <FormField label="Nom de l'émetteur" hint="Le nom affiché dans la boîte de réception">
            <TextInput value={form.fromName} onChange={(v) => setForm({ ...form, fromName: v })} placeholder="Institut Taxi" />
          </FormField>
        </div>

        <div className="flex items-center gap-3 mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.secure} onChange={(e) => setForm({ ...form, secure: e.target.checked })} className="w-4 h-4 rounded border-border" />
            <span className="text-xs text-foreground">Connexion sécurisée (SSL/TLS)</span>
          </label>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button onClick={() => updateMut.mutate(form)} disabled={updateMut.isPending}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white transition-all" style={{ backgroundColor: "var(--brand-navy)" }}>
            {updateMut.isPending ? "Enregistrement..." : "Enregistrer la configuration"}
          </button>
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Send className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Tester la configuration</h3>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
          <div className="flex-1 w-full sm:max-w-sm">
            <FormField label="Adresse email de test">
              <TextInput value={testEmail} onChange={setTestEmail} placeholder="test@example.com" icon={Mail} />
            </FormField>
          </div>
          <button onClick={() => { if (!testEmail) return toast.error("Saisissez une adresse email"); testMut.mutate({ destinataire: testEmail }); }}
            disabled={testMut.isPending || !form.actif}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border whitespace-nowrap"
            style={{ borderColor: "var(--brand-navy)", color: form.actif ? "var(--brand-navy)" : "var(--muted-foreground)", opacity: form.actif ? 1 : 0.5 }}>
            {testMut.isPending ? "Envoi..." : "Envoyer un email test"}
          </button>
        </div>
        {!form.actif && (
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-600">
            <AlertTriangle className="w-3.5 h-3.5" /> Activez l'envoi d'emails pour pouvoir tester
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB SMS
// ═══════════════════════════════════════════════════════════════════════════════

function TabSms() {
  const { data: config, isLoading } = trpc.smsConfig.get.useQuery();
  const utils = trpc.useUtils();
  const updateMut = trpc.smsConfig.update.useMutation({
    onSuccess: () => { utils.smsConfig.get.invalidate(); toast.success("Configuration SMS enregistrée"); },
    onError: (e) => toast.error(e.message),
  });

  const [form, setForm] = useState({ provider: "twilio" as "twilio" | "vonage" | "ovh" | "free_mobile" | "autre", apiKey: "", apiSecret: "", senderNumber: "", actif: false });
  const [init, setInit] = useState(false);

  if (!init && config) {
    setForm({ provider: (config.provider as any) || "twilio", apiKey: config.apiKey || "", apiSecret: config.apiSecret || "", senderNumber: config.senderNumber || "", actif: config.actif || false });
    setInit(true);
  }

  if (isLoading) return <div className="h-48 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <MessageSquare className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Configuration SMS</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-6">Envoyez des SMS de rappel, confirmations et notifications à vos stagiaires et prospects.</p>

        <div className="flex items-center justify-between p-4 rounded-xl border border-border mb-6">
          <div>
            <div className="text-sm font-semibold text-foreground">Activer l'envoi de SMS</div>
            <div className="text-xs text-muted-foreground mt-0.5">Les SMS seront envoyés via le provider sélectionné</div>
          </div>
          <Toggle checked={form.actif} onChange={(v) => setForm({ ...form, actif: v })} />
        </div>

        <div className="mb-6">
          <div className="text-xs font-medium text-foreground mb-3">Fournisseur SMS</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {SMS_PROVIDERS.map((p) => (
              <button key={p.value} onClick={() => setForm({ ...form, provider: p.value as any })}
                className="p-3 rounded-xl border transition-all duration-200 text-left"
                style={{
                  borderColor: form.provider === p.value ? "var(--brand-navy)" : "var(--border)",
                  backgroundColor: form.provider === p.value ? "oklch(0.96 0.02 255)" : "transparent",
                }}>
                <div className="text-xs font-semibold text-foreground">{p.label}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Clé API (API Key / Account SID)" hint="Identifiant de votre compte">
            <TextInput value={form.apiKey} onChange={(v) => setForm({ ...form, apiKey: v })} placeholder="Clé API" icon={Key} />
          </FormField>
          <FormField label="Secret API (Auth Token)" hint="Token d'authentification">
            <TextInput value={form.apiSecret} onChange={(v) => setForm({ ...form, apiSecret: v })} placeholder="Secret API" type="password" icon={Key} />
          </FormField>
          <FormField label="Numéro émetteur" hint="Numéro expéditeur (+33...)">
            <TextInput value={form.senderNumber} onChange={(v) => setForm({ ...form, senderNumber: v })} placeholder="+33612345678" icon={Phone} />
          </FormField>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button onClick={() => updateMut.mutate(form)} disabled={updateMut.isPending}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white transition-all" style={{ backgroundColor: "var(--brand-navy)" }}>
            {updateMut.isPending ? "Enregistrement..." : "Enregistrer la configuration"}
          </button>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: "oklch(0.97 0.02 255)" }}>
        <div className="text-xs font-semibold text-foreground mb-1">Comment obtenir vos identifiants ?</div>
        <div className="text-xs text-muted-foreground space-y-1">
          <p><strong>Twilio :</strong> Créez un compte sur twilio.com, récupérez Account SID et Auth Token.</p>
          <p><strong>OVH :</strong> Activez l'API SMS dans votre espace client OVH.</p>
          <p><strong>Free Mobile :</strong> Activez "Notifications par SMS" dans votre espace abonné Free.</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB UTILISATEURS
// ═══════════════════════════════════════════════════════════════════════════════

function TabUtilisateurs({ currentUser }: { currentUser: any }) {
  const { data: usersList, isLoading } = trpc.utilisateurs.list.useQuery();
  const { data: userCount } = trpc.utilisateurs.count.useQuery();
  const utils = trpc.useUtils();
  const updateRoleMut = trpc.utilisateurs.updateRole.useMutation({
    onSuccess: () => { utils.utilisateurs.list.invalidate(); toast.success("Rôle mis à jour"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMut = trpc.utilisateurs.delete.useMutation({
    onSuccess: () => { utils.utilisateurs.list.invalidate(); utils.utilisateurs.count.invalidate(); toast.success("Utilisateur supprimé"); },
    onError: (e) => toast.error(e.message),
  });

  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const isAdmin = currentUser?.role === "admin";
  const MAX_USERS = 10;

  if (isLoading) return <div className="h-48 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Users2 className="w-4 h-4 text-muted-foreground" />
            <h3 className="font-semibold text-sm text-foreground">Gestion des utilisateurs</h3>
          </div>
          <div className="text-xs px-2.5 py-1 rounded-lg font-medium"
            style={{
              backgroundColor: (userCount || 0) >= MAX_USERS ? "oklch(0.95 0.08 25)" : "oklch(0.96 0.02 255)",
              color: (userCount || 0) >= MAX_USERS ? "oklch(0.45 0.15 25)" : "var(--brand-navy)",
            }}>
            {userCount || 0} / {MAX_USERS}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mb-6">
          Les utilisateurs se connectent via Manus OAuth. Gérez leurs rôles et permissions ici.
        </p>
      </div>

      <div className="space-y-3">
        {(usersList || []).map((u: any) => {
          const isMe = u.id === currentUser?.id;
          const initials = u.name ? u.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) : "??";
          return (
            <div key={u.id} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border border-border transition-all hover:shadow-sm">
              <div className="flex-shrink-0">
                {u.avatar ? (
                  <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>{initials}</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground truncate">{u.name || "Sans nom"}</span>
                  {isMe && <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ backgroundColor: "oklch(0.96 0.02 255)", color: "var(--brand-navy)" }}>Vous</span>}
                </div>
                <div className="text-xs text-muted-foreground truncate">{u.email || "—"}</div>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                {u.role === "admin" ? (
                  <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg"
                    style={{ backgroundColor: "oklch(0.95 0.08 85)", color: "oklch(0.45 0.15 85)" }}>
                    <Shield className="w-3 h-3" /> Admin
                  </span>
                ) : (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-lg" style={{ backgroundColor: "var(--muted)", color: "var(--muted-foreground)" }}>Utilisateur</span>
                )}
              </div>
              {isAdmin && !isMe && (
                <div className="flex items-center gap-1.5">
                  <button onClick={() => updateRoleMut.mutate({ userId: u.id, role: u.role === "admin" ? "user" : "admin" })}
                    disabled={updateRoleMut.isPending}
                    className="text-[10px] sm:text-xs px-2 sm:px-2.5 py-1.5 rounded-lg border border-border transition-colors hover:bg-muted">
                    {u.role === "admin" ? "Rétrograder" : "Promouvoir"}
                  </button>
                  {confirmDelete === u.id ? (
                    <div className="flex items-center gap-1">
                      <button onClick={() => { deleteMut.mutate({ userId: u.id }); setConfirmDelete(null); }}
                        className="text-[10px] px-2 py-1.5 rounded-lg text-white" style={{ backgroundColor: "oklch(0.55 0.2 25)" }}>OK</button>
                      <button onClick={() => setConfirmDelete(null)} className="text-[10px] px-2 py-1.5 rounded-lg border border-border">Non</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmDelete(u.id)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-red-50"
                      style={{ color: "oklch(0.55 0.2 25)" }}><Trash2 className="w-3.5 h-3.5" /></button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!isAdmin && (
        <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: "oklch(0.97 0.04 85)" }}>
          <div className="flex items-center gap-2 text-xs text-amber-700">
            <AlertTriangle className="w-3.5 h-3.5" /> Seul un administrateur peut gérer les utilisateurs.
          </div>
        </div>
      )}

      <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: "oklch(0.97 0.02 255)" }}>
        <div className="text-xs font-semibold text-foreground mb-1">Comment ajouter un utilisateur ?</div>
        <div className="text-xs text-muted-foreground">
          Les utilisateurs sont ajoutés automatiquement lors de leur première connexion. Partagez le lien du CRM. Limite : {MAX_USERS} utilisateurs.
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB PROFIL
// ═══════════════════════════════════════════════════════════════════════════════

function TabProfil() {
  const { data: profile, isLoading } = trpc.profil.get.useQuery();
  const utils = trpc.useUtils();
  const updateMut = trpc.profil.update.useMutation({
    onSuccess: () => { utils.profil.get.invalidate(); utils.auth.me.invalidate(); toast.success("Profil mis à jour"); },
    onError: (e) => toast.error(e.message),
  });
  const uploadAvatarMut = trpc.profil.uploadAvatar.useMutation({
    onSuccess: () => { utils.profil.get.invalidate(); utils.auth.me.invalidate(); utils.utilisateurs.list.invalidate(); toast.success("Avatar mis à jour"); },
    onError: (e) => toast.error(e.message),
  });
  const removeAvatarMut = trpc.profil.removeAvatar.useMutation({
    onSuccess: () => { utils.profil.get.invalidate(); utils.auth.me.invalidate(); utils.utilisateurs.list.invalidate(); toast.success("Avatar supprimé"); },
  });

  const [form, setForm] = useState({ name: "", email: "", phone: "", poste: "" });
  const [init, setInit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!init && profile) {
    setForm({ name: profile.name || "", email: profile.email || "", phone: (profile as any).phone || "", poste: (profile as any).poste || "" });
    setInit(true);
  }

  const handleAvatarUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("L'image ne doit pas dépasser 2 Mo"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadAvatarMut.mutate({ base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  }, [uploadAvatarMut]);

  if (isLoading) return <div className="h-48 rounded-xl animate-pulse" style={{ backgroundColor: "var(--muted)" }} />;

  const initials = profile?.name ? profile.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) : "??";

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <UserCircle className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Mon profil</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-6">Gérez vos informations personnelles et votre photo de profil.</p>
      </div>

      {/* Avatar */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="relative group">
          {(profile as any)?.avatar ? (
            <img src={(profile as any).avatar} alt="Avatar" className="w-20 h-20 rounded-2xl object-cover border-2 border-border" />
          ) : (
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-xl font-bold border-2 border-border"
              style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>{initials}</div>
          )}
          <button onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 rounded-2xl flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
            <Camera className="w-6 h-6 text-white" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarUpload} className="hidden" />
        </div>
        <div className="space-y-2 text-center sm:text-left">
          <div className="text-sm font-semibold text-foreground">{profile?.name || "Votre nom"}</div>
          <div className="text-xs text-muted-foreground">{profile?.email || "Votre email"}</div>
          <div className="flex gap-2 justify-center sm:justify-start">
            <button onClick={() => fileInputRef.current?.click()} disabled={uploadAvatarMut.isPending}
              className="text-xs px-3 py-1.5 rounded-lg border border-border transition-colors hover:bg-muted flex items-center gap-1.5">
              <Upload className="w-3 h-3" /> {uploadAvatarMut.isPending ? "Upload..." : "Changer la photo"}
            </button>
            {(profile as any)?.avatar && (
              <button onClick={() => removeAvatarMut.mutate()} disabled={removeAvatarMut.isPending}
                className="text-xs px-3 py-1.5 rounded-lg border border-border transition-colors hover:bg-red-50" style={{ color: "oklch(0.55 0.2 25)" }}>
                Supprimer
              </button>
            )}
          </div>
          <div className="text-[10px] text-muted-foreground">JPG, PNG ou WebP. Max 2 Mo.</div>
        </div>
      </div>

      {/* Form */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Nom complet">
          <TextInput value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Jean Dupont" icon={UserCircle} />
        </FormField>
        <FormField label="Adresse email">
          <TextInput value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="jean@institut-taxi.fr" icon={Mail} />
        </FormField>
        <FormField label="Téléphone">
          <TextInput value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+33 6 12 34 56 78" icon={Phone} />
        </FormField>
        <FormField label="Poste / Fonction">
          <TextInput value={form.poste} onChange={(v) => setForm({ ...form, poste: v })} placeholder="Directeur, Formateur, Secrétaire..." />
        </FormField>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={() => updateMut.mutate(form)} disabled={updateMut.isPending}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white transition-all" style={{ backgroundColor: "var(--brand-navy)" }}>
          {updateMut.isPending ? "Enregistrement..." : "Enregistrer les modifications"}
        </button>
      </div>

      <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: "var(--muted)" }}>
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <div>
            <div className="text-xs font-semibold text-foreground">
              Rôle : {(profile as any)?.role === "admin" ? "Administrateur" : "Utilisateur"}
            </div>
            <div className="text-[10px] text-muted-foreground">
              {(profile as any)?.role === "admin" ? "Accès complet, y compris la gestion des utilisateurs." : "Contactez un admin pour modifier votre rôle."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
