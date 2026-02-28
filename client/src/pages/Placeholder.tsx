import { LucideIcon } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
  bg?: string;
}

export default function PlaceholderPage({ title, subtitle, icon: Icon, color = "var(--brand-navy)", bg = "oklch(0.96 0.02 255)" }: PlaceholderPageProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: bg }}>
          <Icon className="w-4.5 h-4.5" style={{ color }} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">{title}</h1>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-12 text-center" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: bg }}>
          <Icon className="w-8 h-8" style={{ color }} />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-2">{title}</h2>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
          Cette section est en cours de développement. Les fonctionnalités seront disponibles prochainement.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold"
          style={{ backgroundColor: bg, color }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: color }} />
          En développement
        </div>
      </div>
    </div>
  );
}
