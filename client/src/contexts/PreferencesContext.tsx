import { createContext, useContext, useEffect, type ReactNode } from "react";
import { trpc } from "@/lib/trpc";

// ─── Theme Mappings ───────────────────────────────────────────────────────────

const THEME_VARS: Record<string, Record<string, string>> = {
  navy: {
    "--brand-navy": "oklch(0.30 0.08 255)",
    "--brand-navy-light": "oklch(0.40 0.10 255)",
    "--brand-gold": "oklch(0.75 0.16 85)",
    "--brand-gold-light": "oklch(0.90 0.08 85)",
  },
  emerald: {
    "--brand-navy": "oklch(0.30 0.10 160)",
    "--brand-navy-light": "oklch(0.40 0.12 160)",
    "--brand-gold": "oklch(0.70 0.18 155)",
    "--brand-gold-light": "oklch(0.90 0.08 155)",
  },
  violet: {
    "--brand-navy": "oklch(0.30 0.12 285)",
    "--brand-navy-light": "oklch(0.40 0.14 285)",
    "--brand-gold": "oklch(0.70 0.15 290)",
    "--brand-gold-light": "oklch(0.90 0.06 290)",
  },
  rose: {
    "--brand-navy": "oklch(0.35 0.14 10)",
    "--brand-navy-light": "oklch(0.45 0.16 10)",
    "--brand-gold": "oklch(0.70 0.18 15)",
    "--brand-gold-light": "oklch(0.90 0.06 15)",
  },
  amber: {
    "--brand-navy": "oklch(0.35 0.12 60)",
    "--brand-navy-light": "oklch(0.45 0.14 60)",
    "--brand-gold": "oklch(0.75 0.16 70)",
    "--brand-gold-light": "oklch(0.92 0.06 70)",
  },
  slate: {
    "--brand-navy": "oklch(0.30 0.02 260)",
    "--brand-navy-light": "oklch(0.40 0.02 260)",
    "--brand-gold": "oklch(0.65 0.03 260)",
    "--brand-gold-light": "oklch(0.90 0.01 260)",
  },
  ocean: {
    "--brand-navy": "oklch(0.30 0.10 230)",
    "--brand-navy-light": "oklch(0.40 0.12 230)",
    "--brand-gold": "oklch(0.70 0.14 210)",
    "--brand-gold-light": "oklch(0.90 0.06 210)",
  },
  sunset: {
    "--brand-navy": "oklch(0.35 0.14 35)",
    "--brand-navy-light": "oklch(0.45 0.16 35)",
    "--brand-gold": "oklch(0.72 0.16 50)",
    "--brand-gold-light": "oklch(0.92 0.06 50)",
  },
};

const FONT_URLS: Record<string, string> = {
  Inter: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap",
  Poppins: "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap",
  Roboto: "https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap",
  Montserrat: "https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap",
  Nunito: "https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700&display=swap",
  "Open Sans": "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap",
  Lato: "https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700&display=swap",
  Raleway: "https://fonts.googleapis.com/css2?family=Raleway:wght@300;400;500;600;700&display=swap",
};

// ─── Context ──────────────────────────────────────────────────────────────────

interface PreferencesContextValue {
  police: string;
  theme: string;
  glassEffect: boolean;
  kpiStyle: string;
  kpiColor1: string;
  kpiColor2: string;
  kpiColor3: string;
  kpiColor4: string;
  isLoading: boolean;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  police: "Inter",
  theme: "navy",
  glassEffect: false,
  kpiStyle: "arrondi",
  kpiColor1: "oklch(0.40 0.15 240)",
  kpiColor2: "oklch(0.40 0.15 145)",
  kpiColor3: "oklch(0.50 0.17 70)",
  kpiColor4: "oklch(0.40 0.12 270)",
  isLoading: true,
});

export function usePreferences() {
  return useContext(PreferencesContext);
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { data: prefs, isLoading } = trpc.preferences.get.useQuery(undefined, {
    staleTime: 60_000,
    retry: 1,
  });

  // Apply font
  useEffect(() => {
    const font = prefs?.police || "Inter";
    // Load Google Font
    const linkId = "pref-font-link";
    let link = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (FONT_URLS[font]) {
      link.href = FONT_URLS[font];
    }
    // Apply to body
    document.documentElement.style.fontFamily = `'${font}', sans-serif`;
  }, [prefs?.police]);

  // Apply theme colors
  useEffect(() => {
    const theme = prefs?.theme || "navy";
    const vars = THEME_VARS[theme] || THEME_VARS.navy;
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [prefs?.theme]);

  // Apply glass effect
  useEffect(() => {
    const glass = prefs?.glassEffect ?? false;
    document.documentElement.classList.toggle("glass-enabled", glass);
  }, [prefs?.glassEffect]);

  const value: PreferencesContextValue = {
    police: prefs?.police || "Inter",
    theme: prefs?.theme || "navy",
    glassEffect: prefs?.glassEffect ?? false,
    kpiStyle: prefs?.kpiStyle || "arrondi",
    kpiColor1: prefs?.kpiColor1 || "oklch(0.40 0.15 240)",
    kpiColor2: prefs?.kpiColor2 || "oklch(0.40 0.15 145)",
    kpiColor3: prefs?.kpiColor3 || "oklch(0.50 0.17 70)",
    kpiColor4: prefs?.kpiColor4 || "oklch(0.40 0.12 270)",
    isLoading,
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}
