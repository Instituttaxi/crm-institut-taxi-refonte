import { useState } from "react";
import { X, FileText, Download, Loader2, CheckCircle, ChevronDown, ChevronUp, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  getDocumentsParTypeSession,
  getEtapeCourante,
  ETAPE_LABELS,
  type EtapeFormation,
  type DocInfo,
} from "../../../shared/documentsParSession";

interface DocumentsStagiairePanelProps {
  open: boolean;
  onClose: () => void;
  stagiaire: {
    id: number;
    nom: string;
    prenom?: string | null;
  };
  session: {
    id: number;
    titre: string;
    typeFormation?: string | null;
    dateDebut?: string | null;
    dateFin?: string | null;
  };
}

// ─── Couleurs par étape ───────────────────────────────────────────────────────
const ETAPE_STYLES: Record<EtapeFormation, { badge: string; header: string; border: string }> = {
  avant:   { badge: "bg-blue-100 text-blue-800",   header: "bg-blue-50 border-blue-200",   border: "border-blue-200" },
  pendant: { badge: "bg-green-100 text-green-800",  header: "bg-green-50 border-green-200",  border: "border-green-200" },
  apres:   { badge: "bg-amber-100 text-amber-800",  header: "bg-amber-50 border-amber-200",  border: "border-amber-200" },
};

// ─── Composant d'un document individuel ──────────────────────────────────────
function DocRow({
  doc,
  sessionId,
  stagiaireId,
  stagiaireNom,
}: {
  doc: DocInfo;
  sessionId: number;
  stagiaireId: number;
  stagiaireNom: string;
}) {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<{ url: string } | null>(null);

  const generateMutation = trpc.qualiopiDocs.generateForStagiaire.useMutation({
    onSuccess: (data) => {
      setGenerated({ url: data.url });
      setGenerating(false);
      toast.success(`${doc.label} généré pour ${stagiaireNom}`);
    },
    onError: (err) => {
      setGenerating(false);
      toast.error(`Erreur : ${err.message}`);
    },
  });

  const handleGenerate = () => {
    setGenerating(true);
    generateMutation.mutate({
      type: doc.type,
      sessionId,
      stagiaireId,
    });
  };

  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      {/* Icône */}
      <div className="mt-0.5 flex-shrink-0">
        {generated ? (
          <CheckCircle className="w-4 h-4 text-green-500" />
        ) : (
          <FileText className="w-4 h-4 text-gray-400" />
        )}
      </div>

      {/* Infos */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-900">{doc.label}</span>
          {doc.prioritaire && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700">
              <Star className="w-2.5 h-2.5" />
              Prioritaire
            </span>
          )}
          {!doc.needsStagiaire && (
            <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
              Session
            </span>
          )}
        </div>
        {doc.description && (
          <p className="text-xs text-gray-500 mt-0.5">{doc.description}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {generated ? (
          <a
            href={generated.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded hover:bg-green-100 transition-colors"
          >
            <Download className="w-3 h-3" />
            Télécharger
          </a>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={handleGenerate}
            disabled={generating}
            className="h-7 px-2.5 text-xs"
          >
            {generating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              "Générer"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── Section par étape ────────────────────────────────────────────────────────
function EtapeSection({
  etape,
  docs,
  isCurrent,
  sessionId,
  stagiaireId,
  stagiaireNom,
}: {
  etape: EtapeFormation;
  docs: DocInfo[];
  isCurrent: boolean;
  sessionId: number;
  stagiaireId: number;
  stagiaireNom: string;
}) {
  const [expanded, setExpanded] = useState(isCurrent);
  const info = ETAPE_LABELS[etape];
  const styles = ETAPE_STYLES[etape];

  if (docs.length === 0) return null;

  return (
    <div className={`rounded-lg border ${styles.border} overflow-hidden mb-3`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className={`w-full flex items-center justify-between px-4 py-3 ${styles.header} transition-colors hover:opacity-90`}
      >
        <div className="flex items-center gap-2">
          <span className="text-base">{info.icon}</span>
          <span className="text-sm font-semibold text-gray-800">{info.label}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles.badge}`}>
            {docs.length} document{docs.length > 1 ? "s" : ""}
          </span>
          {isCurrent && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white border border-current text-gray-700 shadow-sm">
              Étape actuelle
            </span>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </button>

      {expanded && (
        <div className="px-4 bg-white">
          {docs.map((doc) => (
            <DocRow
              key={doc.type}
              doc={doc}
              sessionId={sessionId}
              stagiaireId={stagiaireId}
              stagiaireNom={stagiaireNom}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Composant principal ──────────────────────────────────────────────────────
export default function DocumentsStagiairePanel({
  open,
  onClose,
  stagiaire,
  session,
}: DocumentsStagiairePanelProps) {
  if (!open) return null;

  const nomComplet = [stagiaire.prenom, stagiaire.nom].filter(Boolean).join(" ");
  const documentsParEtape = getDocumentsParTypeSession(session.typeFormation);
  const etapeCourante = getEtapeCourante(session.dateDebut, session.dateFin);

  const etapes: EtapeFormation[] = ["avant", "pendant", "apres"];

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />

      {/* Panneau */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <h2 className="text-base font-bold text-gray-900 truncate">
                Documents — {nomComplet}
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              Session : {session.titre}
              {session.typeFormation && (
                <span className="ml-2 text-gray-400">· {session.typeFormation}</span>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="ml-3 p-1.5 rounded-md hover:bg-gray-200 transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Étape courante badge */}
        <div className="px-5 py-3 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Étape de la formation :</span>
            <Badge
              className={`text-xs ${ETAPE_STYLES[etapeCourante].badge}`}
              variant="outline"
            >
              {ETAPE_LABELS[etapeCourante].icon} {ETAPE_LABELS[etapeCourante].label}
            </Badge>
          </div>
        </div>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-xs text-gray-500 mb-4">
            Documents organisés par étape de formation. Les documents de l'étape actuelle sont ouverts par défaut.
          </p>

          {etapes.map((etape) => (
            <EtapeSection
              key={etape}
              etape={etape}
              docs={documentsParEtape[etape]}
              isCurrent={etape === etapeCourante}
              sessionId={session.id}
              stagiaireId={stagiaire.id}
              stagiaireNom={nomComplet}
            />
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-200 bg-gray-50">
          <Button variant="outline" onClick={onClose} className="w-full text-sm">
            Fermer
          </Button>
        </div>
      </div>
    </>
  );
}
