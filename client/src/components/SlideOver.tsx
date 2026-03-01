import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SlideOverProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  width?: string;
}

export default function SlideOver({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = "480px",
}: SlideOverProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        style={{ backgroundColor: "oklch(0 0 0 / 0.35)" }}
        onClick={onClose}
      />

      {/* Panel — full width on mobile, fixed width on desktop */}
      <div
        className={cn(
          "fixed top-0 right-0 bottom-0 z-50 flex flex-col bg-card transition-transform duration-300 ease-out",
        )}
        style={{
          width: isMobile ? "100vw" : width,
          maxWidth: "100vw",
          transform: open ? "translateX(0)" : "translateX(100%)",
          boxShadow: isMobile ? "none" : "-8px 0 40px oklch(0 0 0 / 0.15)",
          borderRadius: isMobile ? "0" : "18px 0 0 18px",
        }}
      >
        {/* Header */}
        {(title || subtitle) && (
          <div className="flex items-start justify-between p-4 sm:p-5 border-b border-border flex-shrink-0">
            <div className="min-w-0 flex-1">
              {title && <h2 className="text-base font-bold text-foreground truncate">{title}</h2>}
              {subtitle && <p className="text-xs text-muted-foreground mt-0.5 truncate">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-muted ml-3 flex-shrink-0"
              style={{ color: "var(--muted-foreground)" }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </>
  );
}
