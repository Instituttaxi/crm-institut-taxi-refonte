import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, LogIn, GraduationCap, Shield, Users, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [, navigate] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur de connexion");
        return;
      }
      toast.success(`Bienvenue, ${data.user?.name || "Utilisateur"} !`);
      // Force full page reload to re-initialize auth context
      window.location.href = "/";
    } catch (err: any) {
      toast.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: Users, label: "Gestion des stagiaires" },
    { icon: GraduationCap, label: "Suivi des formations" },
    { icon: FileText, label: "Documents Qualiopi" },
    { icon: Shield, label: "Données sécurisées" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Brand */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ backgroundColor: "var(--brand-navy)" }}
      >
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, white 1px, transparent 1px),
                              radial-gradient(circle at 80% 20%, white 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-10"
          style={{ backgroundColor: "var(--brand-gold)" }}
        />
        <div
          className="absolute -top-16 -left-16 w-64 h-64 rounded-full opacity-5"
          style={{ backgroundColor: "var(--brand-gold)" }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg"
              style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}
            >
              iT
            </div>
            <div>
              <div className="text-white font-bold text-xl leading-tight">Institut Taxi</div>
              <div className="text-sm font-medium" style={{ color: "oklch(0.65 0.04 255)" }}>
                Formations Taxi & VTC
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Votre outil de<br />
            <span style={{ color: "var(--brand-gold)" }}>gestion centralisée</span>
          </h1>
          <p className="text-base mb-10" style={{ color: "oklch(0.72 0.03 255)" }}>
            Gérez vos stagiaires, sessions de formation et documents officiels depuis une interface moderne et sécurisée.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg"
                style={{ backgroundColor: "oklch(0.32 0.09 255 / 0.5)" }}
              >
                <div
                  className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: "oklch(0.78 0.16 85 / 0.2)" }}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: "var(--brand-gold)" }} />
                </div>
                <span className="text-sm font-medium text-white">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-xs" style={{ color: "oklch(0.50 0.04 255)" }}>
            Centre de formation agréé · Hauts-de-Seine · Qualiopi
          </p>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black"
              style={{ backgroundColor: "var(--brand-navy)", color: "var(--brand-gold)" }}
            >
              iT
            </div>
            <div>
              <div className="font-bold text-lg" style={{ color: "var(--brand-navy)" }}>Institut Taxi</div>
              <div className="text-xs text-muted-foreground">Formations Taxi & VTC</div>
            </div>
          </div>

          {/* Form header */}
          <div className="mb-8">
            <div className="w-10 h-1 rounded-full mb-4" style={{ backgroundColor: "var(--brand-gold)" }} />
            <h2 className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>Connexion</h2>
            <p className="text-sm text-muted-foreground mt-1">Accès réservé aux équipes Institut Taxi</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--foreground)" }}>
                Adresse email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.fr"
                required
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-offset-1"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                }}
                onFocus={e => {
                  e.currentTarget.style.borderColor = "var(--brand-navy)";
                  e.currentTarget.style.boxShadow = `0 0 0 3px oklch(0.27 0.08 255 / 0.1)`;
                }}
                onBlur={e => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--foreground)" }}>
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-lg border transition-all focus:outline-none"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--background)",
                    color: "var(--foreground)",
                  }}
                  onFocus={e => {
                    e.currentTarget.style.borderColor = "var(--brand-navy)";
                    e.currentTarget.style.boxShadow = `0 0 0 3px oklch(0.27 0.08 255 / 0.1)`;
                  }}
                  onBlur={e => {
                    e.currentTarget.style.borderColor = "var(--border)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-60"
              style={{
                backgroundColor: "var(--brand-navy)",
                color: "white",
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = "var(--brand-navy-light)"; }}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = "var(--brand-navy)"}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Se connecter
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-10">
            CRM · Institut Taxi © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
