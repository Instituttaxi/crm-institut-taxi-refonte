import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";
import { getLoginUrl } from "./const";
import { useEffect } from "react";

// Layout
import CRMLayout from "./components/CRMLayout";

// Pages
import Dashboard from "./pages/Dashboard";
import Organisme from "./pages/Organisme";
import Prospects from "./pages/Prospects";
import Stagiaires from "./pages/Stagiaires";
import Sessions from "./pages/Sessions";
import Finances from "./pages/Finances";
import Parametres from "./pages/Parametres";
import IntelligenceIA from "./pages/IntelligenceIA";
import PlaceholderPage from "./pages/Placeholder";
import Facturation from "./pages/Facturation";
import Pedagogie from "./pages/Pedagogie";
import DocumentsPage from "./pages/Documents";
import Formations from "./pages/Formations";
import Partenaires from "./pages/Partenaires";
import Archives from "./pages/Archives";
import Plannings from "./pages/Plannings";
import ConformiteQualiopi from "./pages/ConformiteQualiopi";
import DossierProspect from "./pages/DossierProspect";

// Lucide icons for placeholder pages
import {
  UserCog,
  ArrowUpDown,
} from "lucide-react";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [loading, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--brand-navy)" }}>
        <div className="text-center">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg mx-auto mb-4"
            style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}
          >
            iT
          </div>
          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <AuthGuard>
      <CRMLayout>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/organisme" component={Organisme} />
          <Route path="/prospects" component={Prospects} />
          <Route path="/stagiaires" component={Stagiaires} />
          <Route path="/sessions" component={Sessions} />
          <Route path="/plannings">
            {() => <Plannings />}
          </Route>
          <Route path="/documents" component={DocumentsPage} />
          <Route path="/facturation" component={Facturation} />
          <Route path="/finances" component={Finances} />
          <Route path="/pedagogie" component={Pedagogie} />
          <Route path="/conformite" component={ConformiteQualiopi} />
          <Route path="/partenaires" component={Partenaires} />
          <Route path="/formations">
            {() => <Formations />}
          </Route>
          <Route path="/archivage" component={Archives} />
          <Route path="/ia" component={IntelligenceIA} />
          <Route path="/utilisateurs">
            {() => <PlaceholderPage title="Utilisateurs" subtitle="Gestion des comptes et rôles" icon={UserCog} color="var(--color-info)" bg="var(--color-info-bg)" />}
          </Route>
          <Route path="/migration">
            {() => <PlaceholderPage title="Migration" subtitle="Import et export de données" icon={ArrowUpDown} color="var(--color-warning)" bg="var(--color-warning-bg)" />}
          </Route>
          <Route path="/parametres" component={Parametres} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </CRMLayout>
    </AuthGuard>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Switch>
            {/* Public route - no auth required */}
            <Route path="/dossier/:token">
              {(params: { token: string }) => <DossierProspect token={params.token} />}
            </Route>
            {/* All other routes require auth */}
            <Route>
              <AppRoutes />
            </Route>
          </Switch>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
