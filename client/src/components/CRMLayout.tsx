import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  LayoutDashboard,
  Building2,
  UserSearch,
  Users,
  CalendarDays,
  Calendar,
  FileText,
  Receipt,
  TrendingUp,
  GraduationCap,
  Handshake,
  BookOpen,
  Archive,
  Sparkles,
  UserCog,
  ArrowUpDown,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    title: "Principal",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Mon Organisme", href: "/organisme", icon: Building2 },
    ],
  },
  {
    title: "Gestion",
    items: [
      { label: "Prospects", href: "/prospects", icon: UserSearch },
      { label: "Stagiaires", href: "/stagiaires", icon: Users },
      { label: "Sessions", href: "/sessions", icon: CalendarDays },
      { label: "Plannings", href: "/plannings", icon: Calendar },
      { label: "Documents", href: "/documents", icon: FileText },
    ],
  },
  {
    title: "Finance",
    items: [
      { label: "Facturation", href: "/facturation", icon: Receipt },
      { label: "Finances", href: "/finances", icon: TrendingUp },
    ],
  },
  {
    title: "Pédagogie",
    items: [
      { label: "Pédagogie", href: "/pedagogie", icon: GraduationCap },
      { label: "Partenaires", href: "/partenaires", icon: Handshake },
      { label: "Formations", href: "/formations", icon: BookOpen },
      { label: "Archivage", href: "/archivage", icon: Archive },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Intelligence IA", href: "/ia", icon: Sparkles },
      { label: "Utilisateurs", href: "/utilisateurs", icon: UserCog },
      { label: "Migration", href: "/migration", icon: ArrowUpDown },
      { label: "Paramètres", href: "/parametres", icon: Settings },
    ],
  },
];

interface CRMLayoutProps {
  children: React.ReactNode;
}

export default function CRMLayout({ children }: CRMLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      logout();
    },
  });

  const userInitials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "IA";

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col h-full transition-all duration-300 ease-in-out flex-shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
        style={{ backgroundColor: "var(--brand-navy)" }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b" style={{ borderColor: "var(--brand-navy-light)" }}>
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Logo iTTi */}
              <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs"
                style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
                iT
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm leading-tight text-white">Institut Taxi</div>
                <div className="text-xs leading-tight" style={{ color: "oklch(0.65 0.04 255)" }}>CRM</div>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs mx-auto"
              style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
              iT
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="flex-shrink-0 w-6 h-6 rounded flex items-center justify-center transition-colors"
              style={{ color: "oklch(0.65 0.04 255)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "white")}
              onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.65 0.04 255)")}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              className="absolute -right-3 top-6 w-6 h-6 rounded-full border flex items-center justify-center bg-white shadow-sm z-10"
              style={{ borderColor: "var(--border)" }}
            >
              <ChevronRight className="w-3 h-3" style={{ color: "var(--brand-navy)" }} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {navGroups.map((group) => (
            <div key={group.title} className="mb-2">
              {!collapsed && (
                <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider mb-1"
                  style={{ color: "oklch(0.50 0.04 255)" }}>
                  {group.title}
                </div>
              )}
              {collapsed && <div className="my-1 mx-2 h-px" style={{ backgroundColor: "oklch(0.35 0.07 255)" }} />}
              {group.items.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                const Icon = item.icon;

                if (collapsed) {
                  return (
                    <Tooltip key={item.href} delayDuration={0}>
                      <TooltipTrigger asChild>
                        <Link href={item.href}>
                          <div
                            className={cn(
                              "flex items-center justify-center w-10 h-10 rounded-lg mx-auto mb-0.5 cursor-pointer transition-all duration-150",
                              isActive
                                ? "text-white"
                                : "text-slate-400 hover:text-white"
                            )}
                            style={isActive ? { backgroundColor: "oklch(0.78 0.16 85 / 0.2)", color: "var(--brand-gold)" } : {}}
                            onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = "oklch(0.32 0.09 255 / 0.6)"; }}
                            onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = ""; }}
                          >
                            <Icon className="w-4.5 h-4.5" />
                          </div>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="text-xs">
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer mb-0.5",
                        isActive ? "font-semibold" : ""
                      )}
                      style={
                        isActive
                          ? { backgroundColor: "oklch(0.78 0.16 85 / 0.15)", color: "var(--brand-gold)" }
                          : { color: "oklch(0.75 0.03 255)" }
                      }
                      onMouseEnter={e => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = "oklch(0.32 0.09 255 / 0.6)";
                          e.currentTarget.style.color = "white";
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = "";
                          e.currentTarget.style.color = "oklch(0.75 0.03 255)";
                        }
                      }}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full"
                          style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Profile */}
        <div className="border-t p-3" style={{ borderColor: "var(--brand-navy-light)" }}>
          {collapsed ? (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => logoutMutation.mutate()}
                  className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto transition-colors"
                  style={{ color: "oklch(0.65 0.04 255)" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "white")}
                  onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.65 0.04 255)")}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Déconnexion</TooltipContent>
            </Tooltip>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
                {userInitials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-white truncate">{user?.name || "Institut Admin"}</div>
                <div className="text-xs truncate" style={{ color: "oklch(0.55 0.04 255)" }}>Administrateur</div>
              </div>
              <button
                onClick={() => logoutMutation.mutate()}
                className="flex-shrink-0 w-7 h-7 rounded flex items-center justify-center transition-colors"
                style={{ color: "oklch(0.55 0.04 255)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "white")}
                onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.55 0.04 255)")}
                title="Déconnexion"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-14 flex items-center gap-4 px-6 border-b bg-card flex-shrink-0"
          style={{ borderColor: "var(--border)" }}>
          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--muted-foreground)" }} />
              <input
                type="text"
                placeholder="Rechercher un stagiaire, prospect… (Ctrl+K)"
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
                onFocus={e => e.currentTarget.style.borderColor = "var(--brand-navy)"}
                onBlur={e => e.currentTarget.style.borderColor = "var(--border)"}
              />
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              {new Date().toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }).toUpperCase()}
            </span>
            <button className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-muted relative"
              style={{ color: "var(--muted-foreground)" }}>
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
