import React, { createContext, useContext, useEffect, useMemo } from "react";
import { trpc } from "@/lib/trpc";

// ─── Theme color mappings ────────────────────────────────────────────────────
const THEME_COLORS: Record<string, {
  brandNavy: string; brandNavyLight: string; brandNavyDark: string;
  brandGold: string; brandGoldLight: string; brandGoldDark: string;
  primary: string; ring: string; sidebar: string; sidebarForeground: string;
  sidebarAccent: string; sidebarBorder: string; sidebarRing: string;
  secondaryForeground: string;
}> = {
  navy: {
    brandNavy: "oklch(0.27 0.08 255)", brandNavyLight: "oklch(0.32 0.09 255)", brandNavyDark: "oklch(0.20 0.08 255)",
    brandGold: "oklch(0.78 0.16 85)", brandGoldLight: "oklch(0.85 0.14 85)", brandGoldDark: "oklch(0.70 0.18 85)",
    primary: "oklch(0.27 0.08 255)", ring: "oklch(0.27 0.08 255)",
    sidebar: "oklch(0.27 0.08 255)", sidebarForeground: "oklch(0.85 0.02 255)",
    sidebarAccent: "oklch(0.32 0.09 255)", sidebarBorder: "oklch(0.32 0.09 255)",
    sidebarRing: "oklch(0.78 0.16 85)", secondaryForeground: "oklch(0.27 0.08 255)",
  },
  emerald: {
    brandNavy: "oklch(0.30 0.10 160)", brandNavyLight: "oklch(0.35 0.10 160)", brandNavyDark: "oklch(0.22 0.08 160)",
    brandGold: "oklch(0.75 0.18 155)", brandGoldLight: "oklch(0.82 0.14 155)", brandGoldDark: "oklch(0.65 0.18 155)",
    primary: "oklch(0.30 0.10 160)", ring: "oklch(0.30 0.10 160)",
    sidebar: "oklch(0.30 0.10 160)", sidebarForeground: "oklch(0.90 0.03 160)",
    sidebarAccent: "oklch(0.35 0.10 160)", sidebarBorder: "oklch(0.35 0.10 160)",
    sidebarRing: "oklch(0.75 0.18 155)", secondaryForeground: "oklch(0.30 0.10 160)",
  },
  violet: {
    brandNavy: "oklch(0.30 0.15 285)", brandNavyLight: "oklch(0.38 0.14 285)", brandNavyDark: "oklch(0.22 0.12 285)",
    brandGold: "oklch(0.72 0.15 300)", brandGoldLight: "oklch(0.82 0.10 300)", brandGoldDark: "oklch(0.62 0.18 300)",
    primary: "oklch(0.30 0.15 285)", ring: "oklch(0.30 0.15 285)",
    sidebar: "oklch(0.30 0.15 285)", sidebarForeground: "oklch(0.88 0.04 285)",
    sidebarAccent: "oklch(0.38 0.14 285)", sidebarBorder: "oklch(0.38 0.14 285)",
    sidebarRing: "oklch(0.72 0.15 300)", secondaryForeground: "oklch(0.30 0.15 285)",
  },
  rose: {
    brandNavy: "oklch(0.35 0.15 10)", brandNavyLight: "oklch(0.42 0.14 10)", brandNavyDark: "oklch(0.25 0.12 10)",
    brandGold: "oklch(0.72 0.18 15)", brandGoldLight: "oklch(0.82 0.12 15)", brandGoldDark: "oklch(0.62 0.20 15)",
    primary: "oklch(0.35 0.15 10)", ring: "oklch(0.35 0.15 10)",
    sidebar: "oklch(0.35 0.15 10)", sidebarForeground: "oklch(0.90 0.03 10)",
    sidebarAccent: "oklch(0.42 0.14 10)", sidebarBorder: "oklch(0.42 0.14 10)",
    sidebarRing: "oklch(0.72 0.18 15)", secondaryForeground: "oklch(0.35 0.15 10)",
  },
  amber: {
    brandNavy: "oklch(0.35 0.10 60)", brandNavyLight: "oklch(0.42 0.10 60)", brandNavyDark: "oklch(0.25 0.08 60)",
    brandGold: "oklch(0.78 0.16 75)", brandGoldLight: "oklch(0.85 0.12 75)", brandGoldDark: "oklch(0.68 0.18 75)",
    primary: "oklch(0.35 0.10 60)", ring: "oklch(0.35 0.10 60)",
    sidebar: "oklch(0.35 0.10 60)", sidebarForeground: "oklch(0.90 0.03 60)",
    sidebarAccent: "oklch(0.42 0.10 60)", sidebarBorder: "oklch(0.42 0.10 60)",
    sidebarRing: "oklch(0.78 0.16 75)", secondaryForeground: "oklch(0.35 0.10 60)",
  },
  slate: {
    brandNavy: "oklch(0.30 0.02 260)", brandNavyLight: "oklch(0.38 0.02 260)", brandNavyDark: "oklch(0.22 0.02 260)",
    brandGold: "oklch(0.65 0.03 260)", brandGoldLight: "oklch(0.75 0.02 260)", brandGoldDark: "oklch(0.55 0.04 260)",
    primary: "oklch(0.30 0.02 260)", ring: "oklch(0.30 0.02 260)",
    sidebar: "oklch(0.30 0.02 260)", sidebarForeground: "oklch(0.85 0.01 260)",
    sidebarAccent: "oklch(0.38 0.02 260)", sidebarBorder: "oklch(0.38 0.02 260)",
    sidebarRing: "oklch(0.65 0.03 260)", secondaryForeground: "oklch(0.30 0.02 260)",
  },
  ocean: {
    brandNavy: "oklch(0.30 0.10 230)", brandNavyLight: "oklch(0.38 0.10 230)", brandNavyDark: "oklch(0.22 0.08 230)",
    brandGold: "oklch(0.72 0.14 220)", brandGoldLight: "oklch(0.82 0.10 220)", brandGoldDark: "oklch(0.62 0.16 220)",
    primary: "oklch(0.30 0.10 230)", ring: "oklch(0.30 0.10 230)",
    sidebar: "oklch(0.30 0.10 230)", sidebarForeground: "oklch(0.88 0.03 230)",
    sidebarAccent: "oklch(0.38 0.10 230)", sidebarBorder: "oklch(0.38 0.10 230)",
    sidebarRing: "oklch(0.72 0.14 220)", secondaryForeground: "oklch(0.30 0.10 230)",
  },
  sunset: {
    brandNavy: "oklch(0.35 0.12 35)", brandNavyLight: "oklch(0.42 0.12 35)", brandNavyDark: "oklch(0.25 0.10 35)",
    brandGold: "oklch(0.75 0.16 50)", brandGoldLight: "oklch(0.85 0.12 50)", brandGoldDark: "oklch(0.65 0.18 50)",
    primary: "oklch(0.35 0.12 35)", ring: "oklch(0.35 0.12 35)",
    sidebar: "oklch(0.35 0.12 35)", sidebarForeground: "oklch(0.90 0.03 35)",
    sidebarAccent: "oklch(0.42 0.12 35)", sidebarBorder: "oklch(0.42 0.12 35)",
    sidebarRing: "oklch(0.75 0.16 50)", secondaryForeground: "oklch(0.35 0.12 35)",
  },
};

// ─── Font loading ────────────────────────────────────────────────────────────
const FONT_URLS: Record<string, string> = {
  Inter: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap",
  Poppins: "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap",
  Roboto: "https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap",
  Montserrat: "https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap",
  Nunito: "https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700;800&display=swap",
  "Open Sans": "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700;800&display=swap",
  Lato: "https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap",
  Raleway: "https://fonts.googleapis.com/css2?family=Raleway:wght@300;400;500;600;700;800&display=swap",
};

function loadFont(fontName: string) {
  const url = FONT_URLS[fontName];
  if (!url) return;
  const existingLink = document.querySelector(`link[data-font="${fontName}"]`);
  if (existingLink) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  link.setAttribute("data-font", fontName);
  document.head.appendChild(link);
}

// ─── Context ─────────────────────────────────────────────────────────────────
interface PreferencesContextType {
  police: string;
  theme: string;
  glassEffect: boolean;
  isLoading: boolean;
}

const PreferencesContext = createContext<PreferencesContextType>({
  police: "Inter", theme: "navy", glassEffect: false, isLoading: true,
});

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const { data: prefs, isLoading } = trpc.preferences.get.useQuery(undefined, {
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const currentPrefs = useMemo(() => ({
    police: prefs?.police || "Inter",
    theme: prefs?.theme || "navy",
    glassEffect: prefs?.glassEffect || false,
    isLoading,
  }), [prefs?.police, prefs?.theme, prefs?.glassEffect, isLoading]);

  // Apply font
  useEffect(() => {
    const fontName = currentPrefs.police;
    loadFont(fontName);
    const root = document.documentElement;
    root.style.setProperty("--font-sans", `'${fontName}', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`);
    document.body.style.fontFamily = `'${fontName}', ui-sans-serif, system-ui, sans-serif`;
  }, [currentPrefs.police]);

  // Apply theme colors
  useEffect(() => {
    const colors = THEME_COLORS[currentPrefs.theme] || THEME_COLORS.navy;
    const root = document.documentElement;
    root.style.setProperty("--brand-navy", colors.brandNavy);
    root.style.setProperty("--brand-navy-light", colors.brandNavyLight);
    root.style.setProperty("--brand-navy-dark", colors.brandNavyDark);
    root.style.setProperty("--brand-gold", colors.brandGold);
    root.style.setProperty("--brand-gold-light", colors.brandGoldLight);
    root.style.setProperty("--brand-gold-dark", colors.brandGoldDark);
    root.style.setProperty("--primary", colors.primary);
    root.style.setProperty("--ring", colors.ring);
    root.style.setProperty("--sidebar", colors.sidebar);
    root.style.setProperty("--sidebar-foreground", colors.sidebarForeground);
    root.style.setProperty("--sidebar-accent", colors.sidebarAccent);
    root.style.setProperty("--sidebar-border", colors.sidebarBorder);
    root.style.setProperty("--sidebar-ring", colors.sidebarRing);
    root.style.setProperty("--secondary-foreground", colors.secondaryForeground);
  }, [currentPrefs.theme]);

  // Apply glassmorphism effect
  useEffect(() => {
    if (currentPrefs.glassEffect) {
      document.documentElement.classList.add("glass-effect");
    } else {
      document.documentElement.classList.remove("glass-effect");
    }
  }, [currentPrefs.glassEffect]);

  return (
    <PreferencesContext.Provider value={currentPrefs}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
