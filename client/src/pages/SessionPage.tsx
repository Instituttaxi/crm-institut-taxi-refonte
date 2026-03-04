import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import SessionSlideOver from "@/components/SessionSlideOver";
import { ArrowLeft } from "lucide-react";

export default function SessionPage() {
  const params = useParams<{ id: string }>();
  const sessionId = params.id ? parseInt(params.id, 10) : null;
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  if (!sessionId || isNaN(sessionId)) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Session introuvable.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-screen bg-background">
      {/* Breadcrumb retour */}
      <div className="px-4 pt-4 pb-0 flex-shrink-0">
        <button
          onClick={() => navigate("/sessions")}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Retour aux sessions
        </button>
      </div>

      {/* SessionSlideOver en mode plein écran — sans wrapper fixed */}
      <div className="flex-1 overflow-y-auto">
        <SessionSlideOver
          sessionId={sessionId}
          onClose={() => navigate("/sessions")}
          onDeleted={() => {
            utils.sessions.list.invalidate();
            navigate("/sessions");
          }}
          inline
        />
      </div>
    </div>
  );
}
