import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import SessionSlideOver, { DocumentsSection, FlyerSection } from "@/components/SessionSlideOver";
import { PlanningTheoriqueTab, PlanningPratiqueTab } from "@/pages/Plannings";
import { ArrowLeft, Users, BookOpen, Car, FileText } from "lucide-react";

type Tab = "stagiaires" | "theorique" | "pratique" | "documents";

const TABS: { key: Tab; label: string; icon: typeof Users }[] = [
  { key: "stagiaires", label: "Stagiaires", icon: Users },
  { key: "theorique", label: "Théorie", icon: BookOpen },
  { key: "pratique", label: "Conduite", icon: Car },
  { key: "documents", label: "Documents", icon: FileText },
];

export default function SessionPage() {
  const params = useParams<{ id: string }>();
  const sessionId = params.id ? parseInt(params.id, 10) : null;
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState<Tab>("stagiaires");

  // Load session title for the breadcrumb
  const { data: session } = trpc.sessions.getById.useQuery(
    { id: sessionId! },
    { enabled: !!sessionId }
  );

  if (!sessionId || isNaN(sessionId)) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Session introuvable.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="px-4 pt-4 pb-0 flex-shrink-0 flex items-center gap-2">
        <button
          onClick={() => navigate("/sessions")}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Sessions
        </button>
        {session && (
          <>
            <span className="text-xs text-muted-foreground">/</span>
            <span className="text-xs font-medium text-foreground truncate max-w-xs">{session.titre}</span>
          </>
        )}
      </div>

      {/* Tab bar */}
      <div className="px-4 pt-3 pb-0 flex-shrink-0 border-b border-border">
        <div className="flex gap-0">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                activeTab === key
                  ? "border-[var(--brand-navy)] text-[var(--brand-navy)]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "stagiaires" && (
          <SessionSlideOver
            sessionId={sessionId}
            onClose={() => navigate("/sessions")}
            onDeleted={() => {
              utils.sessions.list.invalidate();
              navigate("/sessions");
            }}
            inline
          />
        )}

        {activeTab === "theorique" && (
          <div className="p-4">
            <PlanningTheoriqueTab />
          </div>
        )}

        {activeTab === "pratique" && (
          <div className="p-4">
            <PlanningPratiqueTab />
          </div>
        )}

        {activeTab === "documents" && (
          <div className="p-4 max-w-3xl space-y-4">
            <FlyerSection
              sessionId={sessionId}
              flyerUrl={session?.flyerUrl}
              onUpdate={() => utils.sessions.getById.invalidate({ id: sessionId! })}
            />
            <DocumentsSection sessionId={sessionId} />
          </div>
        )}
      </div>
    </div>
  );
}
