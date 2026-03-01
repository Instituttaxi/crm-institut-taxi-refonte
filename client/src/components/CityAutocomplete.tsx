import { useState, useEffect, useRef } from "react";
import { MapPin } from "lucide-react";

interface CityAutocompleteProps {
  value: string;
  onChange: (ville: string, codePostal?: string) => void;
  placeholder?: string;
  error?: boolean;
}

interface Commune {
  nom: string;
  code: string;
  codesPostaux: string[];
  departement: { code: string; nom: string };
}

export default function CityAutocomplete({ value, onChange, placeholder = "Code postal ou ville...", error }: CityAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<{ label: string; ville: string; cp: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync external value
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Close on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const search = async (q: string) => {
    if (q.length < 2) { setSuggestions([]); return; }
    setLoading(true);
    try {
      // Detect if input is a postal code (starts with digits)
      const isPostalCode = /^\d{2,5}$/.test(q.trim());
      const url = isPostalCode
        ? `https://geo.api.gouv.fr/communes?codePostal=${q.trim()}&fields=nom,code,codesPostaux,departement&limit=10`
        : `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q.trim())}&fields=nom,code,codesPostaux,departement&limit=10`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("API error");
      const data: Commune[] = await res.json();

      const results: { label: string; ville: string; cp: string }[] = [];
      for (const commune of data) {
        for (const cp of commune.codesPostaux) {
          if (isPostalCode && !cp.startsWith(q.trim())) continue;
          results.push({
            label: `${cp} — ${commune.nom} (${commune.departement.code})`,
            ville: commune.nom,
            cp,
          });
        }
      }
      // Sort by postal code
      results.sort((a, b) => a.cp.localeCompare(b.cp));
      setSuggestions(results.slice(0, 8));
      setShowSuggestions(results.length > 0);
    } catch {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (val: string) => {
    setQuery(val);
    onChange(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 300);
  };

  const handleSelect = (item: { label: string; ville: string; cp: string }) => {
    const display = `${item.cp} ${item.ville}`;
    setQuery(display);
    onChange(display, item.cp);
    setShowSuggestions(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground z-10" />
      <input
        type="text"
        value={query}
        onChange={e => handleInputChange(e.target.value)}
        onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border bg-background focus:outline-none transition-colors"
        style={{ borderColor: error ? "var(--color-danger)" : "var(--border)" }}
      />
      {loading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <div className="w-3.5 h-3.5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
        </div>
      )}

      {/* Dropdown suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          className="absolute left-0 right-0 top-full mt-1 z-50 bg-card border rounded-xl shadow-lg overflow-hidden max-h-52 overflow-y-auto"
          style={{ borderColor: "var(--border)", boxShadow: "0 8px 24px oklch(0 0 0 / 0.12)" }}
        >
          {suggestions.map((item, i) => (
            <button
              key={`${item.cp}-${item.ville}-${i}`}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left px-3 py-2.5 text-sm transition-colors flex items-center gap-2"
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--muted)")}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <MapPin className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              <span className="text-foreground">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
