import { Link, useLocation } from "wouter";
import { LayoutDashboard, UserSearch, Sparkles, Settings, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Prospects", href: "/prospects", icon: UserSearch },
  { label: "Stagiaires", href: "/stagiaires", icon: Users },
  { label: "IA", href: "/ia", icon: Sparkles },
  { label: "Paramètres", href: "/parametres", icon: Settings },
];

export default function BottomNav() {
  const [location] = useLocation();

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-card/95 backdrop-blur-lg"
      style={{ borderColor: "var(--border)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-14">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <button
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 w-14 h-full transition-colors",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-xl flex items-center justify-center transition-all",
                    isActive ? "scale-105" : ""
                  )}
                  style={
                    isActive
                      ? { backgroundColor: "oklch(0.27 0.08 255 / 0.12)", color: "var(--brand-navy)" }
                      : {}
                  }
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <span
                  className={cn(
                    "text-[10px] leading-tight font-medium",
                    isActive ? "font-semibold" : ""
                  )}
                  style={isActive ? { color: "var(--brand-navy)", fontWeight: 700 } : {}}
                >
                  {item.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
