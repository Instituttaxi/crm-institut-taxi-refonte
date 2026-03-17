import { useState, useEffect } from "react";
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
  ShieldCheck,
  Settings,
  RotateCcw,
  ClipboardList,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import GlobalSearch from "@/components/GlobalSearch";
import BottomNav from "@/components/BottomNav";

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
    ],
  },
  {
    title: "Gestion",
    items: [
      { label: "Prospects", href: "/prospects", icon: UserSearch },
      { label: "Stagiaires", href: "/stagiaires", icon: Users },
      { label: "Sessions", href: "/sessions", icon: CalendarDays },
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
    title: "Administration",
    items: [
      { label: "Intelligence IA", href: "/ia", icon: Sparkles },
      { label: "Paramètres", href: "/parametres", icon: Settings },
    ],
  },
];

// Items avancés masqués par défaut (section repliable)
const navGroupsAdvanced: NavGroup[] = [
  {
    title: "Avancé",
    items: [
      { label: "Mon Organisme", href: "/organisme", icon: Building2 },
      { label: "Plannings", href: "/plannings", icon: Calendar },
      { label: "Conformité Qualiopi", href: "/conformite", icon: ShieldCheck },
      { label: "Renouvellements FCO", href: "/renouvellements-fco", icon: RotateCcw },
      { label: "Pédagogie", href: "/pedagogie", icon: GraduationCap },
      { label: "Formations", href: "/formations", icon: BookOpen },
      { label: "Partenaires", href: "/partenaires", icon: Handshake },
      { label: "Archivage", href: "/archivage", icon: Archive },
      { label: "Utilisateurs", href: "/utilisateurs", icon: UserCog },
      { label: "Migration", href: "/migration", icon: ArrowUpDown },
    ],
  },
];

interface CRMLayoutProps {
  children: React.ReactNode;
}

export default function CRMLayout({ children }: CRMLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();

  // Alertes sessions : badge rouge sur l'item Sessions
  const { data: alertesData } = trpc.sessions.alertes.useQuery(undefined, {
    enabled: !!user,
    refetchInterval: 5 * 60 * 1000, // rafraîchir toutes les 5 min
    staleTime: 2 * 60 * 1000,
  });
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => { logout(); },
  });

  // Fetch user profile for avatar
  const { data: profile } = trpc.profil.get.useQuery(undefined, { enabled: !!user });

  const userInitials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "IA";

  const avatarUrl = (profile as any)?.avatar || null;

  // Close mobile sidebar on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const renderAvatar = (size: "sm" | "md") => {
    const cls = size === "sm" ? "w-8 h-8 text-xs" : "w-10 h-10 text-sm";
    if (avatarUrl) {
      return <img src={avatarUrl} alt={user?.name || ""} className={cn(cls, "rounded-full object-cover flex-shrink-0")} />;
    }
    return (
      <div className={cn(cls, "rounded-full flex items-center justify-center font-bold flex-shrink-0")}
        style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
        {userInitials}
      </div>
    );
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b" style={{ borderColor: "var(--brand-navy-light)" }}>
        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-2.5 min-w-0">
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
        {collapsed && !isMobile && (
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs mx-auto"
            style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
            iT
          </div>
        )}
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)}
            aria-label="Fermer le menu"
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: "oklch(0.65 0.04 255)" }}>
            <X className="w-5 h-5" />
          </button>
        ) : (
          <>
            {!collapsed && (
              <button onClick={() => setCollapsed(true)}
                aria-label="Réduire la barre latérale"
                className="flex-shrink-0 w-6 h-6 rounded flex items-center justify-center transition-colors"
                style={{ color: "oklch(0.65 0.04 255)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "white")}
                onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.65 0.04 255)")}>
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            {collapsed && (
              <button onClick={() => setCollapsed(false)}
                aria-label="Étendre la barre latérale"
                className="absolute -right-3 top-6 w-6 h-6 rounded-full border flex items-center justify-center bg-white shadow-sm z-10"
                style={{ borderColor: "var(--border)" }}>
                <ChevronRight className="w-3 h-3" style={{ color: "var(--brand-navy)" }} />
              </button>
            )}
          </>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {navGroups.map((group) => (
          <div key={group.title} className="mb-2">
            {(!collapsed || isMobile) && (
              <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider mb-1"
                style={{ color: "oklch(0.50 0.04 255)" }}>
                {group.title}
              </div>
            )}
            {collapsed && !isMobile && <div className="my-1 mx-2 h-px" style={{ backgroundColor: "oklch(0.35 0.07 255)" }} />}
            {group.items.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              const Icon = item.icon;
              // Badge dynamique pour Sessions
              const dynamicBadge = item.href === "/sessions" && alertesData?.total ? alertesData.total : item.badge;

              if (collapsed && !isMobile) {
                return (
                  <Tooltip key={item.href} delayDuration={0}>
                    <TooltipTrigger asChild>
                      <Link href={item.href}>
                        <div
                          className={cn(
                            "flex items-center justify-center w-10 h-10 rounded-lg mx-auto mb-0.5 cursor-pointer transition-all duration-150",
                            isActive ? "text-white" : "text-slate-400 hover:text-white"
                          )}
                          style={isActive ? { backgroundColor: "oklch(0.78 0.16 85 / 0.2)", color: "var(--brand-gold)" } : {}}
                          onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = "oklch(0.32 0.09 255 / 0.6)"; }}
                          onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = ""; }}>
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="text-xs">{item.label}</TooltipContent>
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
                    }}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {dynamicBadge !== undefined && dynamicBadge > 0 && (
                      <span className="ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full"
                        style={{ backgroundColor: item.href === "/sessions" ? "oklch(0.55 0.22 25)" : "var(--brand-gold)", color: "white" }}>
                        {dynamicBadge}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        ))}

        {/* Section Avancé repliable */}
        {(!collapsed || isMobile) && (
          <div className="mb-2">
            <button
              onClick={() => setShowAdvanced(v => !v)}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider mb-1 transition-colors rounded-lg"
              style={{ color: "oklch(0.50 0.04 255)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "oklch(0.75 0.03 255)")}
              onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.50 0.04 255)")}>
              <ChevronRight className={cn("w-3 h-3 transition-transform", showAdvanced && "rotate-90")} />
              Avancé
            </button>
            {showAdvanced && navGroupsAdvanced[0].items.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              const Icon = item.icon;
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
                    }}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      {/* User Profile */}
      <div className="border-t p-3" style={{ borderColor: "var(--brand-navy-light)" }}>
        {collapsed && !isMobile ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <button onClick={() => logoutMutation.mutate()}
                className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto transition-colors"
                style={{ color: "oklch(0.65 0.04 255)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "white")}
                onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.65 0.04 255)")}>
                <LogOut className="w-4 h-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Déconnexion</TooltipContent>
          </Tooltip>
        ) : (
          <div className="flex items-center gap-2.5">
            {renderAvatar("sm")}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate">{user?.name || "Institut Admin"}</div>
              <div className="text-xs truncate" style={{ color: "oklch(0.55 0.04 255)" }}>
                {user?.role === "admin" ? "Administrateur" : "Utilisateur"}
              </div>
            </div>
            <button onClick={() => logoutMutation.mutate()}
              className="flex-shrink-0 w-7 h-7 rounded flex items-center justify-center transition-colors"
              style={{ color: "oklch(0.55 0.04 255)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "white")}
              onMouseLeave={e => (e.currentTarget.style.color = "oklch(0.55 0.04 255)")}
              title="Déconnexion">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col h-full transition-all duration-300 ease-in-out flex-shrink-0 relative",
          collapsed ? "w-16" : "w-60"
        )}
        style={{ backgroundColor: "var(--brand-navy)" }}>
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        </div>
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 flex flex-col transition-transform duration-300 ease-in-out lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ backgroundColor: "var(--brand-navy)" }}>
        {renderSidebarContent(true)}
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        {/* Mobile header — blue background */}
        <header className="lg:hidden h-14 flex items-center px-3 flex-shrink-0 relative"
          style={{ backgroundColor: "var(--brand-navy)" }}>
          {/* Hamburger left — 44px touch target */}
          <button onClick={() => setMobileOpen(true)}
            aria-label="Ouvrir le menu de navigation"
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-opacity active:opacity-70"
            style={{ color: "white" }}>
            <Menu className="w-5 h-5" />
          </button>

          {/* Centered title */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-base font-bold tracking-wide" style={{ color: "white" }}>iTTi CRM</span>
          </div>

          {/* Right actions — bell + avatar */}
          <div className="flex items-center gap-1 ml-auto">
            <button aria-label="Notifications" className="w-11 h-11 rounded-xl flex items-center justify-center transition-opacity active:opacity-70"
              style={{ color: "white" }}>
              <Bell className="w-5 h-5" />
            </button>
            <Link href="/parametres">
              <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
                {renderAvatar("sm")}
              </div>
            </Link>
          </div>
        </header>

        {/* Desktop header */}
        <header className="hidden lg:flex h-14 items-center gap-3 px-6 border-b bg-card flex-shrink-0"
          style={{ borderColor: "var(--border)" }}>
          {/* Search globale */}
          <div className="flex-1 max-w-md">
            <GlobalSearch />
          </div>
          {/* Right actions */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              {new Date().toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }).toUpperCase()}
            </span>
            <button aria-label="Notifications" className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-muted"
              style={{ color: "var(--muted-foreground)" }}>
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-0 sm:p-2 lg:p-4 pb-16 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Bottom Navigation Bar - Mobile only */}
      <BottomNav />
    </div>
  );
}
