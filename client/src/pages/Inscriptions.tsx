import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { FORMATIONS_ALL } from "@shared/formations";
import { FINANCEMENTS_PREPARATION, FINANCEMENTS_FCO_MOBILITE } from "@shared/financement";
import { useLocation } from "wouter";

const ALL_FINANCEMENTS = Array.from(new Set([...FINANCEMENTS_PREPARATION, ...FINANCEMENTS_FCO_MOBILITE]));

const STATUTS_CMA = ["Non initié", "En cours", "Validé", "Refusé"];

// ─── Slide-over Modifier Inscription ──────────────────────────────────────────
function ModifierInscriptionSlideOver({
  inscription,
  onClose,
}: {
  inscription: any;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const [financement, setFinancement] = useState(inscription.financement ?? "");
  const [zone, setZone] = useState(inscription.zone ?? "");
  const [montantTotal, setMontantTotal] = useState(Number(inscription.montantTotal ?? 0));
  const [montantPaye, setMontantPaye] = useState(Number(inscription.montantPaye ?? 0));
  const [notes, setNotes] = useState(inscription.notes ?? "");

  const updateMutation = trpc.inscriptions.update.useMutation({
    onSuccess: () => {
      utils.inscriptions.list.invalidate();
      onClose();
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      inscriptionId: inscription.id,
      financement: financement || undefined,
      zone: zone || undefined,
      montantTotal,
      montantPaye,
      notes: notes || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "rgba(0,0,0,0.4)" }}>
      <div className="w-full max-w-md bg-background h-full overflow-y-auto flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-base font-semibold">Modifier l'inscription</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
        </div>
        <div className="p-5 space-y-4 flex-1">
          <div>
            <p className="text-sm font-medium text-foreground">{inscription.stagiairePrenom} {inscription.stagiaireNom}</p>
            <p className="text-xs text-muted-foreground">{inscription.sessionTitre ?? inscription.sessionTypeFormation ?? "—"}</p>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Financement</label>
            <select value={financement} onChange={e => setFinancement(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
              <option value="">— Sélectionner —</option>
              {ALL_FINANCEMENTS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Département Taxi</label>
            <input type="text" value={zone} onChange={e => setZone(e.target.value)} placeholder="75, 93…" className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Montant total (€)</label>
              <input type="number" min="0" step="0.01" value={montantTotal} onChange={e => setMontantTotal(parseFloat(e.target.value) || 0)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Montant payé (€)</label>
              <input type="number" min="0" step="0.01" value={montantPaye} onChange={e => setMontantPaye(parseFloat(e.target.value) || 0)} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }} />
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 text-sm rounded-lg border bg-background focus:outline-none resize-none" style={{ borderColor: "var(--border)" }} />
          </div>
        </div>
        <div className="px-5 py-4 border-t flex gap-2">
          <button onClick={onClose} className="flex-1 px-4 py-2 text-sm rounded-lg border hover:bg-accent transition-colors">Annuler</button>
          <button onClick={handleSave} disabled={updateMutation.isPending} className="flex-1 px-4 py-2 text-sm rounded-lg text-white font-medium transition-colors" style={{ background: "oklch(0.45 0.15 145)" }}>
            {updateMutation.isPending ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page principale Inscriptions ─────────────────────────────────────────────
export default function Inscriptions() {
  const [, setLocation] = useLocation();
  const [searchQ, setSearchQ] = useState("");
  const [filtreFormation, setFiltreFormation] = useState("");
  const [filtreFinancement, setFiltreFinancement] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [filtreStatutCMA, setFiltreStatutCMA] = useState("");
  const [selectedInscription, setSelectedInscription] = useState<any | null>(null);
  const [slideOver, setSlideOver] = useState<"modifier" | "dossier" | null>(null);

  const { data: inscriptions = [], isLoading } = trpc.inscriptions.list.useQuery({
    formation: filtreFormation || undefined,
    financement: filtreFinancement || undefined,
    statut: filtreStatut || undefined,
    statutCMA: filtreStatutCMA || undefined,
  });

  const filtered = useMemo(() => {
    if (!searchQ.trim()) return inscriptions;
    const q = searchQ.toLowerCase();
    return inscriptions.filter((i: any) =>
      `${i.stagiairePrenom} ${i.stagiaireNom}`.toLowerCase().includes(q) ||
      (i.sessionTitre ?? "").toLowerCase().includes(q) ||
      (i.stagiairePhone ?? "").includes(q) ||
      (i.stagiaireEmail ?? "").toLowerCase().includes(q)
    );
  }, [inscriptions, searchQ]);

  const totalMontant = filtered.reduce((s: number, i: any) => s + Number(i.montantTotal ?? 0), 0);
  const totalPaye = filtered.reduce((s: number, i: any) => s + Number(i.montantPaye ?? 0), 0);
  const totalReste = totalMontant - totalPaye;

  const openModifier = (insc: any) => { setSelectedInscription(insc); setSlideOver("modifier"); };
  const openDossier = (insc: any) => { setSelectedInscription(insc); setSlideOver("dossier"); };
  const closeSlideOver = () => { setSelectedInscription(null); setSlideOver(null); };

  const getStatutBadge = (statut: string) => {
    if (statut === "annule") return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700">Annulé</span>;
    return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-100 text-green-700">Actif</span>;
  };

  const getCMABadge = (cma: string | null) => {
    if (!cma || cma === "Non initié") return <span className="text-xs text-muted-foreground">—</span>;
    if (cma === "Validé") return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-100 text-green-700">{cma}</span>;
    if (cma === "En cours") return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-100 text-yellow-700">{cma}</span>;
    return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700">{cma}</span>;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Inscriptions</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} inscription{filtered.length > 1 ? "s" : ""}</p>
        </div>
      </div>

      {/* KPI rapides */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total facturé", value: `${totalMontant.toLocaleString("fr-FR")} €`, color: "oklch(0.55 0.15 270)" },
          { label: "Total encaissé", value: `${totalPaye.toLocaleString("fr-FR")} €`, color: "oklch(0.45 0.15 145)" },
          { label: "Reste à payer", value: `${totalReste.toLocaleString("fr-FR")} €`, color: totalReste > 0 ? "oklch(0.55 0.18 30)" : "oklch(0.45 0.15 145)" },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-xl border bg-card p-3">
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="text-lg font-bold mt-0.5" style={{ color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Rechercher un stagiaire…"
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-lg border bg-background focus:outline-none w-52"
          style={{ borderColor: "var(--border)" }}
        />
        <select value={filtreFormation} onChange={e => setFiltreFormation(e.target.value)} className="px-3 py-1.5 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
          <option value="">Toutes formations</option>
          {FORMATIONS_ALL.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <select value={filtreFinancement} onChange={e => setFiltreFinancement(e.target.value)} className="px-3 py-1.5 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
          <option value="">Tous financements</option>
          {ALL_FINANCEMENTS.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <select value={filtreStatut} onChange={e => setFiltreStatut(e.target.value)} className="px-3 py-1.5 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
          <option value="">Tous statuts</option>
          <option value="actif">Actif</option>
          <option value="annule">Annulé</option>
        </select>
        <select value={filtreStatutCMA} onChange={e => setFiltreStatutCMA(e.target.value)} className="px-3 py-1.5 text-sm rounded-lg border bg-background focus:outline-none" style={{ borderColor: "var(--border)" }}>
          <option value="">Tous CMA</option>
          {STATUTS_CMA.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {(filtreFormation || filtreFinancement || filtreStatut || filtreStatutCMA || searchQ) && (
          <button onClick={() => { setFiltreFormation(""); setFiltreFinancement(""); setFiltreStatut(""); setFiltreStatutCMA(""); setSearchQ(""); }} className="px-3 py-1.5 text-xs rounded-lg border hover:bg-accent transition-colors text-muted-foreground">
            Réinitialiser
          </button>
        )}
      </div>

      {/* Tableau */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">Stagiaire</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">Session</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">Dept</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">Financement</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">CMA</th>
                <th className="px-3 py-2.5 text-right text-xs font-semibold text-muted-foreground">Total</th>
                <th className="px-3 py-2.5 text-right text-xs font-semibold text-muted-foreground">Payé</th>
                <th className="px-3 py-2.5 text-right text-xs font-semibold text-muted-foreground">Reste</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">Statut</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">Date</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={11} className="px-3 py-8 text-center text-muted-foreground text-sm">Chargement…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={11} className="px-3 py-8 text-center text-muted-foreground text-sm">Aucune inscription trouvée</td></tr>
              ) : filtered.map((insc: any) => {
                const total = Number(insc.montantTotal ?? 0);
                const paye = Number(insc.montantPaye ?? 0);
                const reste = Math.max(0, total - paye);
                return (
                  <tr key={insc.id} className="border-b hover:bg-muted/20 transition-colors">
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <p className="font-medium text-foreground">{insc.stagiairePrenom} {insc.stagiaireNom}</p>
                      <p className="text-xs text-muted-foreground">{insc.stagiairePhone ?? insc.stagiaireEmail ?? "—"}</p>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <p className="text-foreground">{insc.sessionTitre ?? insc.sessionTypeFormation ?? "—"}</p>
                      {insc.sessionDateDebut && <p className="text-xs text-muted-foreground">{new Date(insc.sessionDateDebut).toLocaleDateString("fr-FR")}</p>}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-foreground">{insc.zone ?? "—"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {insc.financement ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700">{insc.financement}</span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{getCMABadge(insc.statutCMA)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-right font-medium text-foreground">{total > 0 ? `${total.toFixed(0)} €` : "—"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-right font-medium" style={{ color: paye >= total && total > 0 ? "oklch(0.40 0.15 145)" : "var(--foreground)" }}>{paye > 0 ? `${paye.toFixed(0)} €` : "—"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-right font-medium" style={{ color: reste > 0 ? "oklch(0.55 0.18 30)" : "oklch(0.40 0.15 145)" }}>{reste > 0 ? `${reste.toFixed(0)} €` : "✓"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{getStatutBadge(insc.statut)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-xs text-muted-foreground">{new Date(insc.createdAt).toLocaleDateString("fr-FR")}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openModifier(insc)} className="px-2 py-1 text-xs rounded border hover:bg-accent transition-colors" title="Modifier">Modifier</button>
                        <button onClick={() => openDossier(insc)} className="px-2 py-1 text-xs rounded border hover:bg-accent transition-colors" title="Voir dossier">Dossier</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Modifier */}
      {slideOver === "modifier" && selectedInscription && (
        <ModifierInscriptionSlideOver inscription={selectedInscription} onClose={closeSlideOver} />
      )}

      {/* Slide-over Dossier (ouvre StagiaireSlideOver via navigation) */}
      {slideOver === "dossier" && selectedInscription && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="w-full max-w-md bg-background h-full overflow-y-auto flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <h2 className="text-base font-semibold">Dossier stagiaire</h2>
              <button onClick={closeSlideOver} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm font-medium">{selectedInscription.stagiairePrenom} {selectedInscription.stagiaireNom}</p>
              <p className="text-xs text-muted-foreground">{selectedInscription.stagiairePhone} · {selectedInscription.stagiaireEmail}</p>
              <button
                onClick={() => { closeSlideOver(); setLocation(`/stagiaires?id=${selectedInscription.stagiaireId}`); }}
                className="w-full px-4 py-2 text-sm rounded-lg text-white font-medium transition-colors"
                style={{ background: "oklch(0.45 0.15 145)" }}
              >
                Ouvrir la fiche complète
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
