import {
  ArrowUpDown, Download, Upload, FileSpreadsheet, Users, GraduationCap,
  Calendar, CheckCircle2, AlertCircle, Loader2, X, FileText, Info,
} from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

// ─── CSV Helpers ─────────────────────────────────────────────────────────────
function arrayToCSV(headers: string[], rows: string[][]): string {
  const escape = (v: string) => {
    if (v.includes(",") || v.includes('"') || v.includes("\n")) {
      return `"${v.replace(/"/g, '""')}"`;
    }
    return v;
  };
  const lines = [headers.map(escape).join(",")];
  for (const row of rows) {
    lines.push(row.map(escape).join(","));
  }
  return "\uFEFF" + lines.join("\n"); // BOM for Excel compatibility
}

function downloadCSV(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function parseCSV(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  return lines.map(line => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') { current += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { current += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === "," || ch === ";") { result.push(current.trim()); current = ""; }
        else { current += ch; }
      }
    }
    result.push(current.trim());
    return result;
  });
}

// ─── Types ───────────────────────────────────────────────────────────────────
type ExportType = "prospects" | "stagiaires" | "sessions";
type ImportType = "prospects" | "stagiaires";

const EXPORT_CONFIGS: { type: ExportType; label: string; icon: typeof Users; desc: string }[] = [
  { type: "prospects", label: "Prospects", icon: Users, desc: "Tous les prospects avec leurs informations" },
  { type: "stagiaires", label: "Stagiaires", icon: GraduationCap, desc: "Tous les stagiaires inscrits" },
  { type: "sessions", label: "Sessions", icon: Calendar, desc: "Toutes les sessions de formation" },
];

const IMPORT_CONFIGS: { type: ImportType; label: string; icon: typeof Users; desc: string; requiredCols: string[]; optionalCols: string[] }[] = [
  {
    type: "prospects", label: "Prospects", icon: Users,
    desc: "Importer des prospects depuis un fichier CSV",
    requiredCols: ["Nom"],
    optionalCols: ["Prénom", "Email", "Téléphone", "Type Formation", "Financement", "Source"],
  },
  {
    type: "stagiaires", label: "Stagiaires", icon: GraduationCap,
    desc: "Importer des stagiaires depuis un fichier CSV",
    requiredCols: ["Nom"],
    optionalCols: ["Prénom", "Email", "Téléphone", "Type Formation", "Financement", "Date Naissance", "Adresse"],
  },
];

// ─── Export Card ─────────────────────────────────────────────────────────────
function ExportCard({ type, label, icon: Icon, desc }: typeof EXPORT_CONFIGS[0]) {
  const [loading, setLoading] = useState(false);
  const utils = trpc.useUtils();

  const handleExport = async () => {
    setLoading(true);
    try {
      let data: { headers: string[]; rows: string[][]; count: number };
      if (type === "prospects") {
        data = await utils.migration.exportProspects.fetch();
      } else if (type === "stagiaires") {
        data = await utils.migration.exportStagiaires.fetch();
      } else {
        data = await utils.migration.exportSessions.fetch();
      }
      const csv = arrayToCSV(data.headers, data.rows);
      const date = new Date().toLocaleDateString("fr-FR").replace(/\//g, "-");
      downloadCSV(`${type}_${date}.csv`, csv);
      toast.success(`${data.count} ${label.toLowerCase()} exporté(e)s`);
    } catch {
      toast.error("Erreur lors de l'export");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 hover:shadow-md transition-all">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: "oklch(0.96 0.02 255)", color: "var(--brand-navy)" }}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm">{label}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
        </div>
        <button onClick={handleExport} disabled={loading}
          className="px-4 py-2 rounded-lg text-xs font-semibold text-white flex items-center gap-2 transition-all disabled:opacity-50"
          style={{ backgroundColor: "var(--brand-navy)" }}>
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          Exporter CSV
        </button>
      </div>
    </div>
  );
}

// ─── Import Card ─────────────────────────────────────────────────────────────
function ImportCard({ type, label, icon: Icon, desc, requiredCols, optionalCols }: typeof IMPORT_CONFIGS[0]) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ headers: string[]; rows: string[][]; mapping: Record<string, number> } | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; errors: number; total: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const importProspects = trpc.migration.importProspects.useMutation();
  const importStagiaires = trpc.migration.importStagiaires.useMutation();

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseCSV(text);
      if (parsed.length < 2) { toast.error("Le fichier doit contenir au moins un en-tête et une ligne de données"); return; }
      const headers = parsed[0];
      const rows = parsed.slice(1).filter(r => r.some(c => c.trim()));
      // Auto-map columns
      const mapping: Record<string, number> = {};
      const allCols = [...requiredCols, ...optionalCols];
      for (const col of allCols) {
        const idx = headers.findIndex(h => h.toLowerCase().trim() === col.toLowerCase().trim());
        if (idx >= 0) mapping[col] = idx;
      }
      setPreview({ headers, rows, mapping });
    };
    reader.readAsText(f);
  }, [requiredCols, optionalCols]);

  const handleImport = async () => {
    if (!preview) return;
    setImporting(true);
    try {
      const mappedRows = preview.rows.map(row => {
        const obj: Record<string, string> = {};
        for (const [col, idx] of Object.entries(preview.mapping)) {
          const key = col === "Nom" ? "nom" : col === "Prénom" ? "prenom" : col === "Email" ? "email"
            : col === "Téléphone" ? "telephone" : col === "Type Formation" ? "typeFormation"
            : col === "Financement" ? "financement" : col === "Source" ? "source"
            : col === "Date Naissance" ? "dateNaissance" : col === "Adresse" ? "adresse" : col;
          obj[key] = row[idx] || "";
        }
        return obj;
      }).filter(r => r.nom?.trim());

      let res;
      if (type === "prospects") {
        res = await importProspects.mutateAsync({ rows: mappedRows as any });
      } else {
        res = await importStagiaires.mutateAsync({ rows: mappedRows as any });
      }
      setResult(res);
      toast.success(`${res.imported} ${label.toLowerCase()} importé(e)s avec succès`);
      if (res.errors > 0) toast.warning(`${res.errors} erreur(s) lors de l'import`);
    } catch {
      toast.error("Erreur lors de l'import");
    } finally {
      setImporting(false);
    }
  };

  const reset = () => { setFile(null); setPreview(null); setResult(null); if (fileRef.current) fileRef.current.value = ""; };

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: "oklch(0.96 0.04 145)", color: "oklch(0.40 0.15 145)" }}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm">{label}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
        </div>
      </div>

      {/* Column info */}
      <div className="rounded-lg p-3 mb-4" style={{ backgroundColor: "oklch(0.97 0.02 240)" }}>
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "var(--brand-navy)" }} />
          <div className="text-xs">
            <p className="font-medium mb-1" style={{ color: "var(--brand-navy)" }}>Format attendu (CSV avec séparateur virgule ou point-virgule) :</p>
            <p><span className="font-semibold">Obligatoire :</span> {requiredCols.join(", ")}</p>
            <p><span className="font-semibold">Optionnel :</span> {optionalCols.join(", ")}</p>
          </div>
        </div>
      </div>

      {/* File input */}
      {!file && (
        <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed border-border hover:border-[var(--brand-navy)] transition-all cursor-pointer">
          <Upload className="w-8 h-8 text-muted-foreground" />
          <span className="text-sm font-medium">Glissez un fichier CSV ou cliquez pour sélectionner</span>
          <span className="text-xs text-muted-foreground">Format .csv uniquement</span>
          <input ref={fileRef} type="file" accept=".csv,.txt" className="hidden" onChange={handleFile} />
        </label>
      )}

      {/* Preview */}
      {preview && !result && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" style={{ color: "var(--brand-navy)" }} />
              <span className="text-sm font-medium">{file?.name}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{preview.rows.length} lignes</span>
            </div>
            <button onClick={reset} className="p-1 rounded hover:bg-muted"><X className="w-4 h-4" /></button>
          </div>

          {/* Column mapping */}
          <div className="text-xs mb-3">
            <p className="font-medium mb-1">Colonnes détectées :</p>
            <div className="flex flex-wrap gap-1.5">
              {preview.headers.map((h, i) => {
                const mapped = Object.entries(preview.mapping).find(([, idx]) => idx === i);
                return (
                  <span key={i} className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                    style={{
                      backgroundColor: mapped ? "oklch(0.96 0.04 145)" : "oklch(0.97 0 0)",
                      color: mapped ? "oklch(0.35 0.15 145)" : "oklch(0.50 0 0)",
                    }}>
                    {h} {mapped ? `→ ${mapped[0]}` : ""}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Preview table */}
          <div className="overflow-x-auto rounded-lg border border-border mb-4 max-h-48">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/50">
                  {preview.headers.map((h, i) => <th key={i} className="px-3 py-2 text-left font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {preview.rows.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-t border-border">
                    {row.map((cell, j) => <td key={j} className="px-3 py-1.5 truncate max-w-[150px]">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.rows.length > 5 && (
              <div className="text-center text-xs text-muted-foreground py-2 bg-muted/30">
                ... et {preview.rows.length - 5} lignes supplémentaires
              </div>
            )}
          </div>

          <button onClick={handleImport} disabled={importing}
            className="w-full py-2.5 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            style={{ backgroundColor: "oklch(0.45 0.15 145)" }}>
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Importer {preview.rows.length} {label.toLowerCase()}
          </button>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="text-center py-4">
          <CheckCircle2 className="w-10 h-10 mx-auto mb-2" style={{ color: "oklch(0.55 0.15 145)" }} />
          <p className="font-semibold text-sm mb-1">Import terminé</p>
          <div className="flex items-center justify-center gap-4 text-xs">
            <span style={{ color: "oklch(0.45 0.15 145)" }}>{result.imported} importé(e)s</span>
            {result.errors > 0 && <span style={{ color: "oklch(0.55 0.20 25)" }}>{result.errors} erreur(s)</span>}
          </div>
          <button onClick={reset} className="mt-3 text-xs font-medium underline text-muted-foreground hover:text-foreground">
            Importer un autre fichier
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function Migration() {
  const [tab, setTab] = useState<"export" | "import">("export");

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: "oklch(0.96 0.04 70)", color: "oklch(0.50 0.17 70)" }}>
          <ArrowUpDown className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Migration</h1>
          <p className="text-sm text-muted-foreground">Import et export de données CSV</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-muted mb-6">
        <button onClick={() => setTab("export")}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all"
          style={{
            backgroundColor: tab === "export" ? "var(--card)" : "transparent",
            color: tab === "export" ? "var(--brand-navy)" : "var(--muted-foreground)",
            boxShadow: tab === "export" ? "0 1px 3px oklch(0 0 0 / 10%)" : "none",
          }}>
          <Download className="w-4 h-4" /> Exporter
        </button>
        <button onClick={() => setTab("import")}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all"
          style={{
            backgroundColor: tab === "import" ? "var(--card)" : "transparent",
            color: tab === "import" ? "oklch(0.45 0.15 145)" : "var(--muted-foreground)",
            boxShadow: tab === "import" ? "0 1px 3px oklch(0 0 0 / 10%)" : "none",
          }}>
          <Upload className="w-4 h-4" /> Importer
        </button>
      </div>

      {/* Export tab */}
      {tab === "export" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Exportez vos données au format CSV compatible Excel</p>
          </div>
          {EXPORT_CONFIGS.map(c => <ExportCard key={c.type} {...c} />)}
        </div>
      )}

      {/* Import tab */}
      {tab === "import" && (
        <div className="space-y-4">
          <div className="flex items-start gap-2 p-3 rounded-lg" style={{ backgroundColor: "oklch(0.97 0.04 70)" }}>
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "oklch(0.50 0.17 70)" }} />
            <p className="text-xs" style={{ color: "oklch(0.40 0.12 70)" }}>
              L'import crée de nouvelles entrées. Les doublons ne sont pas détectés automatiquement.
              Vérifiez votre fichier avant d'importer.
            </p>
          </div>
          {IMPORT_CONFIGS.map(c => <ImportCard key={c.type} {...c} />)}
        </div>
      )}
    </div>
  );
}
