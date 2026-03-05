import { useState, useEffect, useRef, useCallback } from "react";
import { MapPin, Loader2 } from "lucide-react";

interface AddressSuggestion {
  label: string;
  postcode: string;
  city: string;
  street: string;
}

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
  /**
   * Filtre optionnel par département (ex: "92", "93", "95").
   * Si non renseigné, toute la France est couverte.
   */
  departement?: string;
  /**
   * Département de l'organisme (ex: "92") pour tri prioritaire.
   * Les adresses de ce département apparaissent en premier.
   */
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
  departement,
  orgDepartement,
}: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
    if (query.length < 3) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }
    // Nettoyer la requête : supprimer numéro et mots génériques pour améliorer la pertinence API
    const cleanQuery = query
      .replace(/^\d+\s*/, "")                             // supprimer numéro de rue en début
      .replace(/\b(rue|avenue|av|boulevard|bd|impasse|imp|chemin|allée|allee|passage|place|voie)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    const apiQuery = cleanQuery.length >= 3 ? cleanQuery : query;
    setIsLoading(true);
    try {
      // On demande 15 résultats pour avoir assez de candidats IDF après tri
      let url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(apiQuery)}&limit=15`;
      // Pas de filtre postcode par département ici (filtre côté client ci-dessous)
      const res = await fetch(url);
      if (!res.ok) throw new Error("API error");
      const data = await res.json();

      // Filtrer côté client par département si fourni (le paramètre postcode de l'API
      // filtre par code postal exact, pas par département — on filtre donc par préfixe)
      let features = data.features ?? [];
      if (departement) {
        features = features.filter((f: any) =>
          (f.properties.postcode ?? "").startsWith(departement)
        );
      }

      const IDF = ["75","77","78","91","92","93","94","95"];
      const results: AddressSuggestion[] = features.map((f: any) => ({
        // label = adresse complète (numéro + rue + ville + CP) — utilisé pour l'affichage
        label: f.properties.label ?? "",
        postcode: f.properties.postcode ?? "",
        city: f.properties.city ?? "",
        // street = numéro + nom de rue uniquement (sans ville/CP) — utilisé pour remplir le champ adresse
        street: f.properties.name ?? f.properties.label ?? "",
      }));
      // Tri à 3 niveaux : département organisme (1) > IDF (2) > reste France (3)
      const getPriority = (postcode: string): number => {
        const dep = postcode.slice(0, 2);
        if (orgDepartement && dep === orgDepartement) return 1;
        if (IDF.includes(dep)) return 2;
        return 3;
      };
      results.sort((a, b) => getPriority(a.postcode) - getPriority(b.postcode));
      // Garder les 10 premiers après tri IDF
      setSuggestions(results.slice(0, 10));
      setIsOpen(results.length > 0);
      setActiveIndex(-1);
    } catch {
      setSuggestions([]);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  }, [departement, orgDepartement]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 300);
  };

  const handleSelect = (suggestion: AddressSuggestion) => {
    onSelect({
      adresse: suggestion.street,
      codePostal: suggestion.postcode,
      ville: suggestion.city,
      departement: suggestion.postcode.slice(0, 2),
    });
    // Afficher le label complet dans le champ après sélection
    onChange(suggestion.street);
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
          {suggestions.map((s, i) => (
            <button
              key={i}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); handleSelect(s); }}
              className="w-full flex items-start gap-2 px-3 py-2.5 text-left hover:bg-muted/60 transition-colors"
              style={i === activeIndex ? { backgroundColor: "oklch(0.94 0.02 255)" } : {}}
            >
              <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                {/* Afficher le label complet (numéro + rue + ville + CP) */}
                <div className="text-sm font-medium text-foreground truncate">{s.label || s.street}</div>
                <div className="text-xs text-muted-foreground">{s.postcode} {s.city} ({s.postcode.slice(0, 2)})</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
