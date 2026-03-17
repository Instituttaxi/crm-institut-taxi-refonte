import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { PreferencesProvider } from "./contexts/PreferencesContext";
import { useAuth } from "./_core/hooks/useAuth";
import { getLoginUrl } from "./const";
import { useEffect, lazy, Suspense } from "react";

// Layout
import CRMLayout from "./components/CRMLayout";

// Pages critiques (chargées immédiatement)
import Dashboard from "./pages/Dashboard";
import Sessions from "./pages/Sessions";
import Stagiaires from "./pages/Stagiaires";
import Prospects from "./pages/Prospects";
import Login from "./pages/Login";

// Pages secondaires (lazy-loadées à la demande)
const Organisme = lazy(() => import("./pages/Organisme"));
const Inscriptions = lazy(() => import("./pages/Inscriptions"));
const SessionPage = lazy(() => import("./pages/SessionPage"));
const Finances = lazy(() => import("./pages/Finances"));
const Parametres = lazy(() => import("./pages/Parametres"));
const IntelligenceIA = lazy(() => import("./pages/IntelligenceIA"));
const Facturation = lazy(() => import("./pages/Facturation"));
const Pedagogie = lazy(() => import("./pages/Pedagogie"));
const DocumentsPage = lazy(() => import("./pages/Documents"));
const Formations = lazy(() => import("./pages/Formations"));
const Partenaires = lazy(() => import("./pages/Partenaires"));
const Archives = lazy(() => import("./pages/Archives"));
const RenouvellementsFCO = lazy(() => import("./pages/RenouvellementsFCO"));
const Plannings = lazy(() => import("./pages/Plannings"));
const ConformiteQualiopi = lazy(() => import("./pages/ConformiteQualiopi"));
const DossierProspect = lazy(() => import("./pages/DossierProspect"));
const Migration = lazy(() => import("./pages/Migration"));
const Utilisateurs = lazy(() => import("./pages/Utilisateurs"));

// Composant de chargement léger pour Suspense
function PageLoader() {
  return (
    <div className="flex items-center justify-center h-48">
      <div className="w-6 h-6 border-2 border-muted border-t-primary rounded-full animate-spin" />
    </div>
  );
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate(getLoginUrl());
    }
  }, [loading, isAuthenticated, navigate]);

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
      <PreferencesProvider>
      <CRMLayout>
        <Suspense fallback={<PageLoader />}>
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/organisme" component={Organisme} />
            <Route path="/prospects" component={Prospects} />
            <Route path="/inscriptions" component={Inscriptions} />
            <Route path="/stagiaires" component={Stagiaires} />
            <Route path="/sessions" component={Sessions} />
            <Route path="/sessions/:id">
              {(params: { id: string }) => <SessionPage />}
            </Route>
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
            <Route path="/renouvellements-fco" component={RenouvellementsFCO} />
            <Route path="/ia" component={IntelligenceIA} />
            <Route path="/utilisateurs" component={Utilisateurs} />
            <Route path="/migration" component={Migration} />
            <Route path="/parametres" component={Parametres} />
            <Route path="/404" component={NotFound} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </CRMLayout>
      </PreferencesProvider>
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
            {/* Public routes - no auth required */}
            <Route path="/login" component={Login} />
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
