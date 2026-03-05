import { useEffect, useRef, useState } from "react";

/**
 * Hook de protection de navigation.
 * Intercepte les tentatives de navigation (pushState, popstate)
 * quand `isDirty` est true et expose une modale de confirmation.
 *
 * Usage :
 *   const { showGuard, confirmNavigation, cancelNavigation } = useNavigationGuard(isDirty);
 *   {showGuard && <ConfirmModal onConfirm={confirmNavigation} onCancel={cancelNavigation} />}
 */
export function useNavigationGuard(isDirty: boolean) {
  const [showGuard, setShowGuard] = useState(false);
  // Stocke l'URL cible interceptée pour naviguer après confirmation
  const pendingUrl = useRef<string | null>(null);
  // Référence stable pour éviter les closures périmées
  const isDirtyRef = useRef(isDirty);
  useEffect(() => { isDirtyRef.current = isDirty; }, [isDirty]);

  useEffect(() => {
    // ── Fermeture d'onglet ──────────────────────────────────────────────
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirtyRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    // ── Interception pushState (wouter utilise history.pushState) ───────
    const originalPushState = history.pushState.bind(history);
    history.pushState = function (state, title, url) {
      if (isDirtyRef.current && url) {
        const target = typeof url === "string" ? url : String(url);
        // Ne pas intercepter si c'est la même URL (ex: invalidation query)
        if (target !== window.location.pathname + window.location.search) {
          pendingUrl.current = target;
          setShowGuard(true);
          return; // bloquer la navigation
        }
      }
      originalPushState(state, title, url);
    };

    // ── Interception bouton Précédent/Suivant ───────────────────────────
    const handlePopState = (e: PopStateEvent) => {
      if (!isDirtyRef.current) return;
      e.preventDefault();
      // Remettre l'URL courante (annuler le popstate)
      history.pushState(null, "", window.location.href);
      pendingUrl.current = "__back__";
      setShowGuard(true);
    };
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
      // Restaurer pushState original
      history.pushState = originalPushState;
    };
  }, []); // intentionnellement vide — on utilise isDirtyRef

  const confirmNavigation = () => {
    setShowGuard(false);
    const target = pendingUrl.current;
    pendingUrl.current = null;
    if (target && target !== "__back__") {
      // Naviguer sans guard (isDirty sera false après handleCancel/handleSave)
      history.pushState(null, "", target);
      window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    } else if (target === "__back__") {
      history.back();
    }
  };

  const cancelNavigation = () => {
    setShowGuard(false);
    pendingUrl.current = null;
  };

  return { showGuard, confirmNavigation, cancelNavigation };
}
