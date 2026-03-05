import { useState, useEffect, useRef, useCallback } from "react";
import { MapPin, Loader2 } from "lucide-react";

interface AddressAutocompleteProps {
  /** Valeur actuelle du champ adresse */
  value: string;
  /** Appelé quand l'utilisateur tape dans le champ */
  onChange: (value: string) => void;
  /** Appelé quand une suggestion est sélectionnée — remplit adresse, codePostal, ville, departement */
  onSelect: (address: { adresse: string; codePostal: string; ville: string; departement: string }) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  /** @deprecated non utilisé — conservé pour compatibilité ascendante */
  departement?: string;
  /** @deprecated non utilisé — conservé pour compatibilité ascendante */
  orgDepartement?: string;
}

export default function AddressAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = "Adresse...",
  className = "",
  style,
  disabled = false,
}: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastQueryRef = useRef<string>("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Fermer le dropdown si clic en dehors
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (query: string) => {
    // Spec 2 : seuil minimum 4 caractères
    if (query.trim().length < 4) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }
    // Spec 4 : éviter les recherches identiques
    if (query === lastQueryRef.current) return;
    lastQueryRef.current = query;

    setIsLoading(true);
    try {
      // Spec 1 : URL avec lat/lon Paris pour prioriser les résultats proches d'IDF
      const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(query)}&limit=8&autocomplete=1&type=housenumber&lat=48.8566&lon=2.3522`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      const features = data.features ?? [];
      setSuggestions(features);
      setIsOpen(features.length > 0);
      setActiveIndex(-1);
    } catch {
      setSuggestions([]);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    // Spec 3 : debounce 400ms
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 400);
  };

  const handleSelect = (feature: any) => {
    const props = feature.properties;
    // Spec 6 : onSelect avec properties
    onSelect({
      adresse: props.name ?? "",
      codePostal: props.postcode ?? "",
      ville: props.city ?? "",
      departement: (props.postcode ?? "").slice(0, 2),
    });
    // Spec 7 : afficher uniquement numéro + rue (sans CP ni ville) dans le champ adresse
    onChange(props.name ?? "");
    setSuggestions([]);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className={className}
          style={style}
          autoComplete="off"
        />
        {isLoading && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div
          className="absolute z-50 w-full mt-1 bg-card border border-border rounded-xl shadow-lg overflow-hidden"
          style={{ maxHeight: "280px", overflowY: "auto" }}
        >
          {suggestions.map((feature, i) => {
            const props = feature.properties;
            return (
              <button
                key={i}
                type="button"
                onMouseDown={(e) => { e.preventDefault(); handleSelect(feature); }}
                className="w-full flex items-start gap-2 px-3 py-2.5 text-left hover:bg-muted/60 transition-colors"
                style={i === activeIndex ? { backgroundColor: "oklch(0.94 0.02 255)" } : {}}
              >
                <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-muted-foreground" />
                {/* Spec 5 : afficher suggestion.properties.label */}
                <span className="text-sm text-foreground truncate">{props.label ?? ""}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
