import { useState, useMemo, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Handshake, Plus, Pencil, Archive, Phone, Mail, MapPin, Globe,
  Search, Star, StarOff, Clock, Euro, ChevronDown, X, ExternalLink,
  Building2, Shield, Stethoscope, Landmark, Car, Banknote, Scale, MoreHorizontal,
  Copy, User, FileDown, CheckSquare, Square, Loader2, Send,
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
import { Checkbox } from "@/components/ui/checkbox";

// ─── Types & Config ──────────────────────────────────────────────────────────

type Categorie = "cabinet_comptable" | "assurance" | "medecin" | "prefecture" | "auto_ecole" | "banque" | "avocat" | "autre";

const CATEGORIE_CONFIG: Record<Categorie, { label: string; icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  cabinet_comptable: { label: "Cabinet comptable", icon: Building2,    color: "oklch(0.45 0.18 255)", bg: "oklch(0.95 0.04 255)" },
  assurance:         { label: "Assurance",         icon: Shield,       color: "oklch(0.45 0.18 145)", bg: "oklch(0.95 0.04 145)" },
  medecin:           { label: "Médecin",           icon: Stethoscope,  color: "oklch(0.50 0.18 25)",  bg: "oklch(0.95 0.04 25)"  },
  prefecture:        { label: "Préfecture",        icon: Landmark,     color: "oklch(0.45 0.18 290)", bg: "oklch(0.95 0.04 290)" },
  auto_ecole:        { label: "Auto-école",        icon: Car,          color: "oklch(0.50 0.18 50)",  bg: "oklch(0.95 0.04 50)"  },
  banque:            { label: "Banque",            icon: Banknote,     color: "oklch(0.45 0.18 200)", bg: "oklch(0.95 0.04 200)" },
  avocat:            { label: "Avocat",            icon: Scale,        color: "oklch(0.50 0.15 340)", bg: "oklch(0.95 0.04 340)" },
  autre:             { label: "Autre",             icon: MoreHorizontal, color: "oklch(0.50 0.05 0)", bg: "oklch(0.95 0.01 0)"   },
};

const ALL_CATEGORIES = Object.keys(CATEGORIE_CONFIG) as Categorie[];

// ─── PartenaireModal ─────────────────────────────────────────────────────────

function PartenaireModal({
  open,
  onClose,
  partenaire,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  partenaire?: any;
  onSaved: () => void;
}) {
  const [categorie, setCategorie] = useState<Categorie>(partenaire?.categorie ?? "cabinet_comptable");
  const [nom, setNom] = useState(partenaire?.nom ?? "");
  const [contact, setContact] = useState(partenaire?.contact ?? "");
  const [telephone, setTelephone] = useState(partenaire?.telephone ?? "");
  const [email, setEmail] = useState(partenaire?.email ?? "");
  const [adresse, setAdresse] = useState(partenaire?.adresse ?? "");
  const [codePostal, setCodePostal] = useState(partenaire?.codePostal ?? "");
  const [ville, setVille] = useState(partenaire?.ville ?? "");
  const [siteWeb, setSiteWeb] = useState(partenaire?.siteWeb ?? "");
  const [specialite, setSpecialite] = useState(partenaire?.specialite ?? "");
  const [tarifs, setTarifs] = useState(partenaire?.tarifs ?? "");
  const [horaires, setHoraires] = useState(partenaire?.horaires ?? "");
  const [notes, setNotes] = useState(partenaire?.notes ?? "");
  const [recommande, setRecommande] = useState(partenaire?.recommande ?? false);
  const [actif, setActif] = useState(partenaire?.actif ?? true);

  const createMut = trpc.partenaires.create.useMutation({
    onSuccess: () => { toast.success("Partenaire ajouté"); onSaved(); onClose(); },
    onError: () => toast.error("Erreur lors de l'ajout"),
  });
  const updateMut = trpc.partenaires.update.useMutation({
    onSuccess: () => { toast.success("Partenaire mis à jour"); onSaved(); onClose(); },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const handleSubmit = () => {
    if (!nom.trim()) { toast.error("Le nom est requis"); return; }
    const data = {
      categorie, nom: nom.trim(),
      contact: contact || undefined,
      telephone: telephone || undefined,
      email: email || undefined,
      adresse: adresse || undefined,
      codePostal: codePostal || undefined,
      ville: ville || undefined,
      siteWeb: siteWeb || undefined,
      specialite: specialite || undefined,
      tarifs: tarifs || undefined,
      horaires: horaires || undefined,
      notes: notes || undefined,
      recommande, actif,
    };
    if (partenaire?.id) {
      updateMut.mutate({ id: partenaire.id, ...data });
    } else {
      createMut.mutate(data);
    }
  };

  const isLoading = createMut.isPending || updateMut.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Handshake className="w-5 h-5" style={{ color: "var(--brand-navy)" }} />
            {partenaire ? "Modifier le partenaire" : "Nouveau partenaire"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Catégorie */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Catégorie *</Label>
            <div className="grid grid-cols-4 gap-2">
              {ALL_CATEGORIES.map(cat => {
                const cfg = CATEGORIE_CONFIG[cat];
                const Icon = cfg.icon;
                const selected = categorie === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategorie(cat)}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all text-xs font-medium"
                    style={{
                      borderColor: selected ? cfg.color : "var(--border)",
                      backgroundColor: selected ? cfg.bg : "transparent",
                      color: selected ? cfg.color : "var(--muted-foreground)",
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-center leading-tight">{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nom + Contact */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Nom / Raison sociale *</Label>
              <Input value={nom} onChange={e => setNom(e.target.value)} placeholder="Ex: Cabinet Dupont" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Contact principal</Label>
              <Input value={contact} onChange={e => setContact(e.target.value)} placeholder="Ex: M. Martin" />
            </div>
          </div>

          {/* Téléphone + Email */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Téléphone</Label>
              <Input value={telephone} onChange={e => setTelephone(e.target.value)} placeholder="01 23 45 67 89" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Email</Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="contact@cabinet.fr" />
            </div>
          </div>

          {/* Adresse */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">Adresse</Label>
            <Input value={adresse} onChange={e => setAdresse(e.target.value)} placeholder="12 rue de la Paix" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Code postal</Label>
              <Input value={codePostal} onChange={e => setCodePostal(e.target.value)} placeholder="75001" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Ville</Label>
              <Input value={ville} onChange={e => setVille(e.target.value)} placeholder="Paris" />
            </div>
          </div>

          {/* Site web + Spécialité */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Site web</Label>
              <Input value={siteWeb} onChange={e => setSiteWeb(e.target.value)} placeholder="https://www.cabinet.fr" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Spécialité</Label>
              <Input value={specialite} onChange={e => setSpecialite(e.target.value)} placeholder="Ex: Spécialisé taxi/VTC" />
            </div>
          </div>

          {/* Tarifs + Horaires */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Tarifs indicatifs</Label>
              <Input value={tarifs} onChange={e => setTarifs(e.target.value)} placeholder="Ex: Consultation 50€" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Horaires</Label>
              <Input value={horaires} onChange={e => setHoraires(e.target.value)} placeholder="Ex: Lun-Ven 9h-18h" />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">Notes</Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Informations complémentaires..." rows={3} />
          </div>

          {/* Switches */}
          <div className="flex items-center gap-6 pt-1">
            <div className="flex items-center gap-2">
              <Switch checked={recommande} onCheckedChange={setRecommande} />
              <Label className="text-sm flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500" /> Recommandé
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={actif} onCheckedChange={setActif} />
              <Label className="text-sm">Actif</Label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={isLoading}
            style={{ backgroundColor: "var(--brand-navy)" }}
            className="text-white"
          >
            {isLoading ? "Enregistrement..." : partenaire ? "Mettre à jour" : "Ajouter"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── PartenaireCard ──────────────────────────────────────────────────────────

function PartenaireCard({
  partenaire,
  onEdit,
  onDelete,
  selected,
  onToggleSelect,
  selectionMode,
}: {
  partenaire: any;
  onEdit: () => void;
  onDelete: () => void;
  selected: boolean;
  onToggleSelect: () => void;
  selectionMode: boolean;
}) {
  const cfg = CATEGORIE_CONFIG[partenaire.categorie as Categorie] ?? CATEGORIE_CONFIG.autre;
  const Icon = cfg.icon;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copié`);
  };

  return (
    <div
      className={`bg-card rounded-2xl border shadow-sm hover:shadow-md transition-all overflow-hidden group cursor-pointer ${selected ? "border-[var(--brand-navy)] ring-2 ring-[var(--brand-navy)]/20" : "border-border"}`}
      onClick={selectionMode ? onToggleSelect : undefined}
    >
      {/* Header avec catégorie */}
      <div className="px-5 py-3.5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {selectionMode && (
            <Checkbox
              checked={selected}
              onCheckedChange={() => onToggleSelect()}
              className="flex-shrink-0 mt-0.5"
              onClick={e => e.stopPropagation()}
            />
          )}
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cfg.bg }}>
            <span style={{ color: cfg.color }}><Icon className="w-5 h-5" /></span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-foreground truncate">{partenaire.nom}</h3>
              {partenaire.recommande && (
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 flex-shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0" style={{ borderColor: cfg.color, color: cfg.color }}>
                {cfg.label}
              </Badge>
              {partenaire.specialite && (
                <span className="text-xs text-muted-foreground truncate">{partenaire.specialite}</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={onEdit} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
            <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          <button onClick={onDelete} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-amber-50 transition-colors">
            <Archive className="w-3.5 h-3.5 text-amber-600" />
          </button>
        </div>
      </div>

      {/* Infos de contact */}
      <div className="px-5 pb-4 space-y-2">
        {partenaire.contact && (
          <div className="flex items-center gap-2 text-xs text-foreground">
            <User className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{partenaire.contact}</span>
          </div>
        )}
        {partenaire.telephone && (
          <div className="flex items-center gap-2 text-xs text-foreground group/item cursor-pointer" onClick={() => copyToClipboard(partenaire.telephone, "Téléphone")}>
            <Phone className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="truncate hover:underline">{partenaire.telephone}</span>
            <Copy className="w-3 h-3 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-opacity flex-shrink-0" />
          </div>
        )}
        {partenaire.email && (
          <div className="flex items-center gap-2 text-xs text-foreground group/item cursor-pointer" onClick={() => copyToClipboard(partenaire.email, "Email")}>
            <Mail className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="truncate hover:underline">{partenaire.email}</span>
            <Copy className="w-3 h-3 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-opacity flex-shrink-0" />
          </div>
        )}
        {(partenaire.adresse || partenaire.ville) && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">
              {[partenaire.adresse, partenaire.codePostal, partenaire.ville].filter(Boolean).join(", ")}
            </span>
          </div>
        )}
        {partenaire.siteWeb && (
          <div className="flex items-center gap-2 text-xs">
            <Globe className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <a href={partenaire.siteWeb.startsWith("http") ? partenaire.siteWeb : `https://${partenaire.siteWeb}`}
              target="_blank" rel="noopener noreferrer"
              className="truncate hover:underline" style={{ color: cfg.color }}
            >
              {partenaire.siteWeb.replace(/^https?:\/\//, "")}
              <ExternalLink className="w-3 h-3 inline ml-1" />
            </a>
          </div>
        )}
        {partenaire.horaires && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{partenaire.horaires}</span>
          </div>
        )}
        {partenaire.tarifs && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Euro className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{partenaire.tarifs}</span>
          </div>
        )}
        {partenaire.notes && (
          <p className="text-xs text-muted-foreground mt-2 line-clamp-2 italic">{partenaire.notes}</p>
        )}
        {!partenaire.actif && (
          <Badge variant="outline" className="text-[10px] mt-1 text-red-500 border-red-300">Inactif</Badge>
        )}
      </div>
    </div>
  );
}

// ─── Page Partenaires ────────────────────────────────────────────────────────

export default function Partenaires() {
  const [search, setSearch] = useState("");
  const [filterCategorie, setFilterCategorie] = useState<string>("toutes");
  const [showModal, setShowModal] = useState(false);
  const [editPartenaire, setEditPartenaire] = useState<any>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSearch, setEmailSearch] = useState("");
  const [sendingStagiaireId, setSendingStagiaireId] = useState<number | null>(null);

  const { data: partenaires = [], isLoading, refetch } = trpc.partenaires.list.useQuery();
  const { data: allStagiaires = [] } = trpc.stagiaires.list.useQuery();
  const archiveMut = trpc.archives.archive.useMutation({
    onSuccess: () => { toast.success("Partenaire archivé"); refetch(); },
    onError: () => toast.error("Erreur lors de l'archivage"),
  });

  const filtered = useMemo(() => {
    return partenaires.filter(p => {
      const matchSearch = !search ||
        p.nom.toLowerCase().includes(search.toLowerCase()) ||
        (p.ville ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (p.specialite ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (p.contact ?? "").toLowerCase().includes(search.toLowerCase());
      const matchCat = filterCategorie === "toutes" || p.categorie === filterCategorie;
      return matchSearch && matchCat;
    });
  }, [partenaires, search, filterCategorie]);

  // Grouper par catégorie pour l'affichage
  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    for (const p of filtered) {
      if (!groups[p.categorie]) groups[p.categorie] = [];
      groups[p.categorie].push(p);
    }
    // Trier par ordre des catégories
    return ALL_CATEGORIES
      .filter(cat => groups[cat]?.length)
      .map(cat => ({ categorie: cat, items: groups[cat] }));
  }, [filtered]);

  const stats = useMemo(() => {
    const total = partenaires.length;
    const recommandes = partenaires.filter(p => p.recommande).length;
    const categories = new Set(partenaires.map(p => p.categorie)).size;
    return { total, recommandes, categories };
  }, [partenaires]);

  const generatePdfMut = trpc.partenaires.generatePdf.useMutation({
    onSuccess: (data) => {
      window.open(data.url, "_blank");
      toast.success("PDF généré avec succès");
    },
    onError: () => toast.error("Erreur lors de la génération du PDF"),
  });

  const sendByEmailMut = trpc.partenaires.sendByEmail.useMutation({
    onSuccess: (data) => {
      toast.success(`Email envoyé à ${data.stagiaireNom} (${data.stagiaireEmail})`);
      if (data.previewUrl) {
        console.log("[Email Preview]", data.previewUrl);
      }
      setShowEmailModal(false);
      setSendingStagiaireId(null);
    },
    onError: (e) => {
      toast.error(`Erreur : ${e.message}`);
      setSendingStagiaireId(null);
    },
  });

  const handleEdit = (p: any) => { setEditPartenaire(p); setShowModal(true); };
  const handleDelete = (id: number) => {
    if (confirm("Archiver ce partenaire ?")) archiveMut.mutate({ entity: "partenaire", id });
  };

  const toggleSelect = useCallback((id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(filtered.map(p => p.id)));
  }, [filtered]);

  const deselectAll = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const handleGeneratePdf = () => {
    const ids = selectedIds.size > 0 ? Array.from(selectedIds) : filtered.map(p => p.id);
    if (ids.length === 0) { toast.error("Aucun partenaire à exporter"); return; }
    generatePdfMut.mutate({ ids });
  };

  const toggleSelectionMode = () => {
    if (selectionMode) {
      setSelectionMode(false);
      setSelectedIds(new Set());
    } else {
      setSelectionMode(true);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Annuaire Partenaires</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Contacts professionnels à transmettre à vos candidats
          </p>
        </div>
        <div className="flex items-center gap-2">
          {partenaires.length > 0 && (
            <>
              <Button
                variant="outline"
                onClick={toggleSelectionMode}
                className={`gap-2 ${selectionMode ? "border-[var(--brand-navy)] text-[var(--brand-navy)]" : ""}`}
              >
                {selectionMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                {selectionMode ? "Annuler" : "Sélectionner"}
              </Button>
              <Button
                onClick={handleGeneratePdf}
                disabled={generatePdfMut.isPending}
                className="gap-2 text-white"
                style={{ backgroundColor: "oklch(0.45 0.18 145)" }}
              >
                {generatePdfMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                {selectionMode && selectedIds.size > 0
                  ? `PDF (${selectedIds.size})`
                  : "PDF"}
              </Button>
              <Button
                onClick={() => setShowEmailModal(true)}
                className="gap-2 text-white"
                style={{ backgroundColor: "var(--brand-navy)" }}
              >
                <Send className="w-4 h-4" />
                {selectionMode && selectedIds.size > 0
                  ? `Envoyer (${selectedIds.size})`
                  : "Envoyer par email"}
              </Button>
            </>
          )}
          <Button
            onClick={() => { setEditPartenaire(null); setShowModal(true); }}
            style={{ backgroundColor: "var(--brand-navy)" }}
            className="text-white gap-2"
          >
            <Plus className="w-4 h-4" /> Nouveau partenaire
          </Button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl p-4 border border-border shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.04 240)" }}>
              <Handshake className="w-4 h-4" style={{ color: "oklch(0.40 0.15 240)" }} />
            </div>
            <span className="text-xs font-medium text-muted-foreground">Total partenaires</span>
          </div>
          <div className="text-xl font-bold" style={{ color: "oklch(0.40 0.15 240)" }}>{stats.total}</div>
        </div>
        <div className="bg-card rounded-2xl p-4 border border-border shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.06 80)" }}>
              <Star className="w-4 h-4" style={{ color: "oklch(0.55 0.18 80)" }} />
            </div>
            <span className="text-xs font-medium text-muted-foreground">Recommandés</span>
          </div>
          <div className="text-xl font-bold" style={{ color: "oklch(0.55 0.18 80)" }}>{stats.recommandes}</div>
        </div>
        <div className="bg-card rounded-2xl p-4 border border-border shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.04 145)" }}>
              <Building2 className="w-4 h-4" style={{ color: "oklch(0.40 0.15 145)" }} />
            </div>
            <span className="text-xs font-medium text-muted-foreground">Catégories</span>
          </div>
          <div className="text-xl font-bold" style={{ color: "oklch(0.40 0.15 145)" }}>{stats.categories}</div>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher par nom, ville, spécialité..."
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterCategorie("toutes")}
            className="px-3 py-2 text-xs font-semibold rounded-xl border transition-all"
            style={{
              backgroundColor: filterCategorie === "toutes" ? "var(--brand-navy)" : "transparent",
              color: filterCategorie === "toutes" ? "white" : "var(--muted-foreground)",
              borderColor: filterCategorie === "toutes" ? "var(--brand-navy)" : "var(--border)",
            }}
          >
            Toutes ({partenaires.length})
          </button>
          {ALL_CATEGORIES.map(cat => {
            const cfg = CATEGORIE_CONFIG[cat];
            const count = partenaires.filter(p => p.categorie === cat).length;
            if (count === 0) return null;
            const Icon = cfg.icon;
            const selected = filterCategorie === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategorie(cat)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all"
                style={{
                  backgroundColor: selected ? cfg.bg : "transparent",
                  color: selected ? cfg.color : "var(--muted-foreground)",
                  borderColor: selected ? cfg.color : "var(--border)",
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {cfg.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenu */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "var(--brand-navy)", borderTopColor: "transparent" }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border shadow-sm p-12 text-center">
          <Handshake className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-base font-semibold text-foreground">
            {partenaires.length === 0 ? "Aucun partenaire enregistré" : "Aucun résultat"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {partenaires.length === 0
              ? "Ajoutez vos premiers partenaires professionnels"
              : "Essayez de modifier vos filtres de recherche"}
          </p>
          {partenaires.length === 0 && (
            <Button
              onClick={() => { setEditPartenaire(null); setShowModal(true); }}
              className="mt-4 text-white"
              style={{ backgroundColor: "var(--brand-navy)" }}
            >
              <Plus className="w-4 h-4 mr-2" /> Ajouter un partenaire
            </Button>
          )}
        </div>
      ) : filterCategorie !== "toutes" ? (
        /* Vue filtrée par catégorie : grille plate */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(p => (
            <PartenaireCard
              key={p.id}
              partenaire={p}
              onEdit={() => handleEdit(p)}
              onDelete={() => handleDelete(p.id)}
              selected={selectedIds.has(p.id)}
              onToggleSelect={() => toggleSelect(p.id)}
              selectionMode={selectionMode}
            />
          ))}
        </div>
      ) : (
        /* Vue toutes catégories : groupé */
        <div className="space-y-8">
          {grouped.map(({ categorie, items }) => {
            const cfg = CATEGORIE_CONFIG[categorie];
            const Icon = cfg.icon;
            return (
              <div key={categorie}>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: cfg.bg }}>
                    <span style={{ color: cfg.color }}><Icon className="w-4 h-4" /></span>
                  </div>
                  <h2 className="text-base font-bold text-foreground">{cfg.label}</h2>
                  <Badge variant="outline" className="text-xs" style={{ borderColor: cfg.color, color: cfg.color }}>
                    {items.length}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {items.map(p => (
                    <PartenaireCard
                      key={p.id}
                      partenaire={p}
                      onEdit={() => handleEdit(p)}
                      onDelete={() => handleDelete(p.id)}
                      selected={selectedIds.has(p.id)}
                      onToggleSelect={() => toggleSelect(p.id)}
                      selectionMode={selectionMode}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Partenaire */}
      {showModal && (
        <PartenaireModal
          open={showModal}
          onClose={() => { setShowModal(false); setEditPartenaire(null); }}
          partenaire={editPartenaire}
          onSaved={() => refetch()}
        />
      )}

      {/* Modal Envoi par Email */}
      <Dialog open={showEmailModal} onOpenChange={setShowEmailModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" style={{ color: "var(--brand-navy)" }} />
              Envoyer par email
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Sélectionnez le stagiaire à qui envoyer l'annuaire partenaires par email.
              {selectionMode && selectedIds.size > 0
                ? ` (${selectedIds.size} partenaires sélectionnés)`
                : ` (${filtered.length} partenaires)`}
            </p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={emailSearch}
                onChange={e => setEmailSearch(e.target.value)}
                placeholder="Rechercher un stagiaire..."
                className="pl-9"
              />
            </div>
            <div className="max-h-[300px] overflow-y-auto space-y-1 border rounded-lg p-1">
              {allStagiaires
                .filter(s => {
                  if (!emailSearch) return true;
                  const q = emailSearch.toLowerCase();
                  return s.nom.toLowerCase().includes(q) || (s.email ?? "").toLowerCase().includes(q);
                })
                .map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      if (!s.email) {
                        toast.error(`${s.nom} n'a pas d'adresse email renseignée`);
                        return;
                      }
                      setSendingStagiaireId(s.id);
                      const ids = selectedIds.size > 0 ? Array.from(selectedIds) : filtered.map(p => p.id);
                      sendByEmailMut.mutate({ ids, stagiaireId: s.id });
                    }}
                    disabled={sendByEmailMut.isPending}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                      sendingStagiaireId === s.id && sendByEmailMut.isPending
                        ? "bg-blue-50"
                        : "hover:bg-muted/50"
                    } ${!s.email ? "opacity-50" : ""}`}
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ backgroundColor: "var(--brand-navy)" }}>
                      {s.nom.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{s.nom}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {s.email ?? "Pas d'email"}
                      </p>
                    </div>
                    {sendingStagiaireId === s.id && sendByEmailMut.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin text-blue-500 flex-shrink-0" />
                    ) : s.email ? (
                      <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 flex-shrink-0" />
                    )}
                  </button>
                ))}
              {allStagiaires.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">Aucun stagiaire enregistré</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEmailModal(false)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
