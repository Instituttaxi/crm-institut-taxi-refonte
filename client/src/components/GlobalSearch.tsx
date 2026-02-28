import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Search, Users, GraduationCap, X, ArrowRight, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useDebounce } from "@/hooks/useDebounce";

interface SearchResult {
  id: number;
  type: "prospect" | "stagiaire";
  name: string;
  phone: string;
  email?: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  badgeBg?: string;
}

interface GlobalSearchProps {
  onSelectProspect?: (id: number) => void;
  onSelectStagiaire?: (id: number) => void;
}

export default function GlobalSearch({ onSelectProspect, onSelectStagiaire }: GlobalSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [, navigate] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  // Ouvrir/fermer avec Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Focus input à l'ouverture
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const { data: searchData, isLoading } = trpc.search.global.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length >= 2 }
  );

  const results: SearchResult[] = searchData ?? [];

  // Navigation clavier dans les résultats
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, results.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)); }
      if (e.key === "Enter" && results[activeIndex]) {
        handleSelect(results[activeIndex]);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, results, activeIndex]);

  const handleSelect = useCallback((result: SearchResult) => {
    setOpen(false);
    if (result.type === "prospect") {
      navigate("/prospects");
      setTimeout(() => onSelectProspect?.(result.id), 100);
    } else {
      navigate("/stagiaires");
      setTimeout(() => onSelectStagiaire?.(result.id), 100);
    }
  }, [navigate, onSelectProspect, onSelectStagiaire]);

  const prospects = results.filter(r => r.type === "prospect");
  const stagiaires = results.filter(r => r.type === "stagiaire");

  return (
    <>
      {/* Trigger dans la topbar */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors w-full max-w-sm"
        style={{
          backgroundColor: "oklch(0.97 0 0)",
          border: "1px solid var(--border)",
          color: "var(--muted-foreground)",
        }}
      >
        <Search className="w-4 h-4 flex-shrink-0" />
        <span className="flex-1 text-left text-sm">Rechercher un stagiaire, prospect... </span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-mono"
          style={{ backgroundColor: "var(--border)", color: "var(--muted-foreground)" }}>
          Ctrl+K
        </kbd>
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
          style={{ backgroundColor: "oklch(0 0 0 / 0.45)" }}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg mx-4 rounded-2xl overflow-hidden"
            style={{
              backgroundColor: "var(--card)",
              boxShadow: "0 20px 60px oklch(0 0 0 / 0.25)",
              border: "1px solid var(--border)",
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
              <Search className="w-5 h-5 flex-shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => { setQuery(e.target.value); setActiveIndex(0); }}
                placeholder="Rechercher un prospect ou un stagiaire..."
                className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
              />
              {isLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
              {query && !isLoading && (
                <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd
                onClick={() => setOpen(false)}
                className="cursor-pointer px-1.5 py-0.5 rounded text-xs font-mono"
                style={{ backgroundColor: "var(--border)", color: "var(--muted-foreground)" }}
              >
                Esc
              </kbd>
            </div>

            {/* Résultats */}
            <div className="max-h-80 overflow-y-auto">
              {debouncedQuery.length < 2 && (
                <div className="px-4 py-8 text-center">
                  <Search className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-30" />
                  <p className="text-sm text-muted-foreground">Tapez au moins 2 caractères pour rechercher</p>
                  <p className="text-xs text-muted-foreground mt-1">Nom, téléphone ou email</p>
                </div>
              )}

              {debouncedQuery.length >= 2 && !isLoading && results.length === 0 && (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm text-muted-foreground">Aucun résultat pour <strong>"{debouncedQuery}"</strong></p>
                </div>
              )}

              {prospects.length > 0 && (
                <div>
                  <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border)" }}>
                    <Users className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Prospects ({prospects.length})
                    </span>
                  </div>
                  {prospects.map((r, idx) => {
                    const globalIdx = idx;
                    return (
                      <ResultItem
                        key={`p-${r.id}`}
                        result={r}
                        isActive={activeIndex === globalIdx}
                        onSelect={() => handleSelect(r)}
                        onHover={() => setActiveIndex(globalIdx)}
                      />
                    );
                  })}
                </div>
              )}

              {stagiaires.length > 0 && (
                <div>
                  <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border)", borderTop: prospects.length > 0 ? "1px solid var(--border)" : "none" }}>
                    <GraduationCap className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Stagiaires ({stagiaires.length})
                    </span>
                  </div>
                  {stagiaires.map((r, idx) => {
                    const globalIdx = prospects.length + idx;
                    return (
                      <ResultItem
                        key={`s-${r.id}`}
                        result={r}
                        isActive={activeIndex === globalIdx}
                        onSelect={() => handleSelect(r)}
                        onHover={() => setActiveIndex(globalIdx)}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {results.length > 0 && (
              <div className="px-4 py-2 border-t flex items-center gap-3 text-xs text-muted-foreground" style={{ borderColor: "var(--border)" }}>
                <span className="flex items-center gap-1"><kbd className="px-1 rounded" style={{ backgroundColor: "var(--border)" }}>↑↓</kbd> naviguer</span>
                <span className="flex items-center gap-1"><kbd className="px-1 rounded" style={{ backgroundColor: "var(--border)" }}>↵</kbd> ouvrir</span>
                <span className="flex items-center gap-1"><kbd className="px-1 rounded" style={{ backgroundColor: "var(--border)" }}>Esc</kbd> fermer</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function ResultItem({ result, isActive, onSelect, onHover }: {
  result: SearchResult;
  isActive: boolean;
  onSelect: () => void;
  onHover: () => void;
}) {
  const Icon = result.type === "prospect" ? Users : GraduationCap;
  const iconColor = result.type === "prospect" ? "oklch(0.40 0.15 240)" : "oklch(0.40 0.15 145)";
  const iconBg = result.type === "prospect" ? "oklch(0.96 0.04 240)" : "oklch(0.96 0.04 145)";

  return (
    <button
      onClick={onSelect}
      onMouseEnter={onHover}
      className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
      style={{ backgroundColor: isActive ? "oklch(0.97 0.02 255)" : "transparent" }}
    >
      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: iconBg }}>
        <Icon className="w-4 h-4" style={{ color: iconColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-foreground truncate">{result.name}</div>
        <div className="text-xs text-muted-foreground truncate">{result.phone}{result.email ? ` · ${result.email}` : ""}</div>
      </div>
      {result.badge && (
        <span className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: result.badgeBg, color: result.badgeColor }}>
          {result.badge}
        </span>
      )}
      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
    </button>
  );
}
