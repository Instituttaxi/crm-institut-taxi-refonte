import { X, Download, ExternalLink, Loader2 } from "lucide-react";

interface PdfPreviewModalProps {
  url: string | null;
  title?: string;
  onClose: () => void;
}

/**
 * Modale de prévisualisation PDF intégrée.
 * Affiche le PDF dans un <iframe> avec barre d'actions (télécharger, ouvrir onglet, fermer).
 */
export default function PdfPreviewModal({ url, title, onClose }: PdfPreviewModalProps) {
  if (!url) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: "oklch(0 0 0 / 0.6)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-card rounded-2xl border border-border flex flex-col overflow-hidden"
        style={{
          width: "min(900px, 95vw)",
          height: "min(90vh, 900px)",
          boxShadow: "0 25px 60px oklch(0 0 0 / 0.35)",
        }}
      >
        {/* Barre de titre */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border flex-shrink-0">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{title || "Prévisualisation PDF"}</p>
            <p className="text-[11px] text-muted-foreground">Aperçu avant génération définitive</p>
          </div>
          <a
            href={url}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:bg-muted transition-colors"
            title="Télécharger"
          >
            <Download className="w-3.5 h-3.5" />
            Télécharger
          </a>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:bg-muted transition-colors"
            title="Ouvrir dans un nouvel onglet"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Nouvel onglet
          </a>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
            title="Fermer"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Iframe PDF */}
        <div className="flex-1 relative bg-gray-100">
          <iframe
            src={`${url}#toolbar=1&navpanes=0`}
            className="w-full h-full border-0"
            title={title || "PDF"}
          />
        </div>
      </div>
    </div>
  );
}
