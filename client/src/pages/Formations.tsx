import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  BookOpen, Plus, Pencil, Trash2, Clock, Euro, GraduationCap,
  CheckCircle, XCircle, Search, Filter, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

// ─── Types ────────────────────────────────────────────────────────────────────

type TypeFormation = "taxi_initial" | "vtc_initial" | "passerelle_vtc" | "passerelle_taxi" | "recyclage" | "autre";
type Modalite = "presentiel" | "distanciel" | "hybride";

const TYPE_LABELS: Record<TypeFormation, string> = {
  taxi_initial: "Taxi Initial",
  vtc_initial: "VTC Initial",
  passerelle_vtc: "Passerelle → VTC",
  passerelle_taxi: "Passerelle → Taxi",
  recyclage: "Recyclage",
  autre: "Autre",
};

const TYPE_COLORS: Record<TypeFormation, { color: string; bg: string }> = {
  taxi_initial:    { color: "oklch(0.45 0.18 255)", bg: "oklch(0.95 0.04 255)" },
  vtc_initial:     { color: "oklch(0.45 0.18 145)", bg: "oklch(0.95 0.04 145)" },
  passerelle_vtc:  { color: "oklch(0.50 0.18 290)", bg: "oklch(0.95 0.04 290)" },
  passerelle_taxi: { color: "oklch(0.50 0.18 200)", bg: "oklch(0.95 0.04 200)" },
  recyclage:       { color: "oklch(0.50 0.18 50)",  bg: "oklch(0.95 0.04 50)"  },
  autre:           { color: "oklch(0.50 0.05 0)",   bg: "oklch(0.95 0.01 0)"   },
};

const MODALITE_LABELS: Record<Modalite, string> = {
  presentiel: "Présentiel",
  distanciel: "Distanciel",
  hybride: "Hybride",
};

// ─── FormationModal ───────────────────────────────────────────────────────────

function FormationModal({
  open,
  onClose,
  formation,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  formation?: any;
  onSaved: () => void;
}) {
  const isEdit = !!formation;
  const [nom, setNom] = useState(formation?.nom ?? "");
  const [type, setType] = useState<TypeFormation>(formation?.type ?? "taxi_initial");
  const [dureeHeures, setDureeHeures] = useState(String(formation?.dureeHeures ?? ""));
  const [prixHT, setPrixHT] = useState(String(formation?.prixHT ?? ""));
  const [description, setDescription] = useState(formation?.description ?? "");
  const [prerequis, setPrerequis] = useState(formation?.prerequis ?? "");
  const [modalite, setModalite] = useState<Modalite>(formation?.modalite ?? "presentiel");
  const [objectifs, setObjectifs] = useState(formation?.objectifs ?? "");
  const [certificationVisee, setCertificationVisee] = useState(formation?.certificationVisee ?? "");
  const [actif, setActif] = useState(formation?.actif ?? true);
  const [saving, setSaving] = useState(false);

  const createMut = trpc.formations.create.useMutation();
  const updateMut = trpc.formations.update.useMutation();

  const handleSave = async () => {
    if (!nom.trim()) { toast.error("Le nom est obligatoire"); return; }
    if (!prixHT || isNaN(parseFloat(prixHT))) { toast.error("Le prix HT est invalide"); return; }
    setSaving(true);
    try {
      if (isEdit) {
        await updateMut.mutateAsync({
          id: formation.id,
          nom: nom.trim(),
          type,
          dureeHeures: parseInt(dureeHeures) || 0,
          prixHT: parseFloat(prixHT).toFixed(2),
          description: description || undefined,
          prerequis: prerequis || undefined,
          modalite,
          objectifs: objectifs || undefined,
          certificationVisee: certificationVisee || undefined,
          actif,
        });
        toast.success("Formation mise à jour");
      } else {
        await createMut.mutateAsync({
          nom: nom.trim(),
          type,
          dureeHeures: parseInt(dureeHeures) || 0,
          prixHT: parseFloat(prixHT).toFixed(2),
          description: description || undefined,
          prerequis: prerequis || undefined,
          modalite,
          objectifs: objectifs || undefined,
          certificationVisee: certificationVisee || undefined,
        });
        toast.success("Formation créée");
      }
      onSaved();
      onClose();
    } catch (e) {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" style={{ color: "var(--brand-navy)" }} />
            {isEdit ? "Modifier la formation" : "Nouvelle formation"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Nom */}
          <div className="space-y-1.5">
            <Label>Nom de la formation <span className="text-red-500">*</span></Label>
            <Input value={nom} onChange={e => setNom(e.target.value)} placeholder="Ex: Formation Taxi Initial — Permis B" />
          </div>

          {/* Type + Modalité */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Type de formation <span className="text-red-500">*</span></Label>
              <Select value={type} onValueChange={v => setType(v as TypeFormation)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TYPE_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Modalité</Label>
              <Select value={modalite} onValueChange={v => setModalite(v as Modalite)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(MODALITE_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Durée + Prix */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Durée (heures)</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  type="number"
                  min={0}
                  value={dureeHeures}
                  onChange={e => setDureeHeures(e.target.value)}
                  placeholder="Ex: 140"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Prix HT (€) <span className="text-red-500">*</span></Label>
              <div className="relative">
                <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  type="number"
                  min={0}
                  step={0.01}
                  value={prixHT}
                  onChange={e => setPrixHT(e.target.value)}
                  placeholder="Ex: 1500.00"
                />
              </div>
              <p className="text-xs text-muted-foreground">Ce tarif sera proposé par défaut dans les fiches stagiaires et factures (modifiable à tout moment)</p>
            </div>
          </div>

          {/* Certification visée */}
          <div className="space-y-1.5">
            <Label>Certification visée</Label>
            <Input value={certificationVisee} onChange={e => setCertificationVisee(e.target.value)} placeholder="Ex: Carte professionnelle Taxi, Carte VTC..." />
          </div>

          {/* Objectifs */}
          <div className="space-y-1.5">
            <Label>Objectifs pédagogiques</Label>
            <Textarea rows={3} value={objectifs} onChange={e => setObjectifs(e.target.value)} placeholder="Décrire les objectifs de la formation..." />
          </div>

          {/* Prérequis */}
          <div className="space-y-1.5">
            <Label>Prérequis</Label>
            <Textarea rows={2} value={prerequis} onChange={e => setPrerequis(e.target.value)} placeholder="Ex: Permis B, niveau B2 en français..." />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Description détaillée de la formation..." />
          </div>

          {/* Actif */}
          {isEdit && (
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div>
                <p className="font-medium text-sm">Formation active</p>
                <p className="text-xs text-muted-foreground">Une formation inactive n'apparaît plus dans les sélecteurs</p>
              </div>
              <Switch checked={actif} onCheckedChange={setActif} />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSave} disabled={saving} style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
            {saving ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Créer la formation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── FormationCard ────────────────────────────────────────────────────────────

function FormationCard({ formation, onEdit, onDelete }: { formation: any; onEdit: () => void; onDelete: () => void }) {
  const colors = TYPE_COLORS[formation.type as TypeFormation] ?? TYPE_COLORS.autre;
  const prixHT = parseFloat(formation.prixHT ?? "0");
  const prixTTC = prixHT * 1.2;

  return (
    <div className={`bg-white rounded-xl border p-5 flex flex-col gap-4 shadow-sm hover:shadow-md transition-shadow ${!formation.actif ? "opacity-60" : ""}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ color: colors.color, backgroundColor: colors.bg }}
            >
              {TYPE_LABELS[formation.type as TypeFormation] ?? formation.type}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {MODALITE_LABELS[formation.modalite as Modalite] ?? formation.modalite}
            </span>
            {!formation.actif && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-500">Inactive</span>
            )}
          </div>
          <h3 className="font-semibold text-sm leading-snug">{formation.nom}</h3>
          {formation.certificationVisee && (
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
              <GraduationCap className="w-3 h-3" />
              {formation.certificationVisee}
            </p>
          )}
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-muted-foreground hover:text-red-500"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Prix + Durée */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-muted-foreground mb-0.5">Prix HT</p>
          <p className="font-bold text-lg" style={{ color: "var(--brand-navy)" }}>
            {prixHT.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}
          </p>
          <p className="text-xs text-muted-foreground">
            TTC : {prixTTC.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}
          </p>
        </div>
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-muted-foreground mb-0.5">Durée</p>
          <p className="font-bold text-lg" style={{ color: "var(--brand-navy)" }}>
            {formation.dureeHeures}h
          </p>
          <p className="text-xs text-muted-foreground">de formation</p>
        </div>
      </div>

      {/* Objectifs */}
      {formation.objectifs && (
        <p className="text-xs text-muted-foreground line-clamp-2 border-t pt-3">{formation.objectifs}</p>
      )}

      {/* Prérequis */}
      {formation.prerequis && (
        <div className="text-xs text-muted-foreground bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
          <span className="font-medium text-amber-700">Prérequis : </span>{formation.prerequis}
        </div>
      )}
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function Formations() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("tous");
  const [filterActif, setFilterActif] = useState<string>("actif");
  const [showModal, setShowModal] = useState(false);
  const [editFormation, setEditFormation] = useState<any>(null);

  const { data: formations = [], refetch, isLoading } = trpc.formations.list.useQuery({ actifOnly: false });
  const deleteMut = trpc.formations.delete.useMutation();

  const handleDelete = async (id: number, nom: string) => {
    if (!confirm(`Supprimer la formation "${nom}" ?`)) return;
    try {
      await deleteMut.mutateAsync({ id });
      toast.success("Formation supprimée");
      refetch();
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  // Filtres
  const filtered = formations.filter(f => {
    const matchSearch = !search || f.nom.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "tous" || f.type === filterType;
    const matchActif = filterActif === "tous" || (filterActif === "actif" ? f.actif : !f.actif);
    return matchSearch && matchType && matchActif;
  });

  // KPIs
  const actives = formations.filter(f => f.actif);
  const prixMoyen = actives.length
    ? actives.reduce((s, f) => s + parseFloat(f.prixHT ?? "0"), 0) / actives.length
    : 0;
  const dureeTotal = actives.reduce((s, f) => s + (f.dureeHeures ?? 0), 0);

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold" style={{ color: "var(--brand-navy)" }}>Catalogue de formations</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{formations.length} formation{formations.length > 1 ? "s" : ""} au catalogue</p>
        </div>
        <Button
          onClick={() => { setEditFormation(null); setShowModal(true); }}
          style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle formation
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Formations actives", value: actives.length, icon: CheckCircle, color: "var(--color-success)", bg: "var(--color-success-bg)" },
          { label: "Formations inactives", value: formations.length - actives.length, icon: XCircle, color: "var(--color-danger)", bg: "var(--color-danger-bg)" },
          { label: "Prix moyen HT", value: prixMoyen.toLocaleString("fr-FR", { style: "currency", currency: "EUR" }), icon: Euro, color: "var(--brand-gold)", bg: "oklch(0.97 0.04 80)" },
          { label: "Heures totales", value: `${dureeTotal}h`, icon: Clock, color: "var(--color-info)", bg: "var(--color-info-bg)" },
        ].map(kpi => (
          <div key={kpi.label} className="bg-white rounded-xl border p-4 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: kpi.bg }}>
              <kpi.icon className="w-5 h-5" style={{ color: kpi.color }} />
            </div>
            <div>
              <p className="text-base sm:text-xl font-bold" style={{ color: "var(--brand-navy)" }}>{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Rechercher une formation..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-52">
            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les types</SelectItem>
            {Object.entries(TYPE_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterActif} onValueChange={setFilterActif}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="actif">Actives seulement</SelectItem>
            <SelectItem value="inactif">Inactives seulement</SelectItem>
            <SelectItem value="tous">Toutes</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground ml-auto">{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</span>
      </div>

      {/* Grille de formations */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl border p-5 h-48 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Aucune formation trouvée</p>
          <p className="text-sm mt-1">Créez votre première formation pour commencer</p>
          <Button
            className="mt-4"
            onClick={() => { setEditFormation(null); setShowModal(true); }}
            style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Créer une formation
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map(f => (
            <FormationCard
              key={f.id}
              formation={f}
              onEdit={() => { setEditFormation(f); setShowModal(true); }}
              onDelete={() => handleDelete(f.id, f.nom)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <FormationModal
          open={showModal}
          onClose={() => { setShowModal(false); setEditFormation(null); }}
          formation={editFormation}
          onSaved={() => refetch()}
        />
      )}
    </div>
  );
}
