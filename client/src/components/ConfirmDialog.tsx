/**
 * ConfirmDialog — AlertDialog de confirmation réutilisable
 * Remplace les window.confirm() natifs par un dialog shadcn/ui cohérent.
 *
 * Usage :
 *   const [confirmState, setConfirmState] = useState<ConfirmState>(null);
 *   <ConfirmDialog state={confirmState} onClose={() => setConfirmState(null)} />
 *   // Déclencher :
 *   setConfirmState({ title: "Supprimer ?", description: "...", onConfirm: () => ... });
 */
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface ConfirmState {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
  onConfirm: () => void;
}

interface Props {
  state: ConfirmState | null;
  onClose: () => void;
}

export function ConfirmDialog({ state, onClose }: Props) {
  if (!state) return null;

  const { title, description, confirmLabel = "Confirmer", cancelLabel = "Annuler", variant = "danger", onConfirm } = state;

  const confirmClass =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700 text-white focus:ring-red-600"
      : variant === "warning"
      ? "bg-amber-500 hover:bg-amber-600 text-white focus:ring-amber-500"
      : "bg-primary hover:bg-primary/90 text-primary-foreground";

  return (
    <AlertDialog open={!!state} onOpenChange={(open) => { if (!open) onClose(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            className={confirmClass}
            onClick={() => { onConfirm(); onClose(); }}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
