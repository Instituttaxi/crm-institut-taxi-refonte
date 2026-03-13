/**
 * NouvelleInscriptionSlideOver
 * Composant réutilisable pour créer une inscription.
 * - Recherche automatique du stagiaire par téléphone/email
 * - Création automatique si non trouvé
 * - Session pré-remplie optionnelle (depuis page Session)
 */
import { useState, useEffect } from "react";
import { X, UserPlus, Search, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { FORMATIONS_ALL, isTaxiFormation } from "../../../shared/formations";
import { FINANCEMENTS_ALL } from "../../../shared/financement";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  /** Si fourni, la session est pré-remplie et non modifiable */
  prefilledSessionId?: number;
  prefilledSessionTitre?: string;
}

type Step = "search" | "form";
type FoundType = "stagiaire" | "prospect" | null;

export function NouvelleInscriptionSlideOver({ open, onClose, onSuccess, prefilledSessionId, prefilledSessionTitre }: Props) {
  const [step, setStep] = useState<Step>("search");
  const [searchPhone, setSearchPhone] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchNom, setSearchNom] = useState("");
  const [foundStagiaire, setFoundStagiaire] = useState<{ id: number; nom: string; prenom?: string | null; phone: string } | null>(null);
  const [foundType, setFoundType] = useState<FoundType>(null);
  const [foundProspectId, setFoundProspectId] = useState<number | undefined>(undefined);
  const [searchDone, setSearchDone] = useState(false);

  // Formulaire
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [formation, setFormation] = useState("");
  const [sessionId, setSessionId] = useState<number | undefined>(prefilledSessionId);
  const [creneau, setCreneau] = useState<"jour" | "soir" | "weekend" | "repassage">("jour");
  const [zone, setZone] = useState("");
  const [financement, setFinancement] = useState("");
  const [montantTotal, setMontantTotal] = useState(0);
  const [montantPaye, setMontantPaye] = useState(0);
  const [adresse, setAdresse] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [ville, setVille] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  // Données
  const { data: sessions } = trpc.sessions.list.useQuery();
  const { data: stagiairesData } = trpc.stagiaires.list.useQuery();
  const { data: prospectsData } = trpc.prospects.list.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.inscriptions.create.useMutation({
    onSuccess: () => {
      utils.inscriptions.list.invalidate();
      utils.stagiaires.list.invalidate();
      utils.sessions.list.invalidate();
      onSuccess?.();
      handleClose();
    },
    onError: (e) => setError(e.message),
  });

  useEffect(() => {
    if (prefilledSessionId) setSessionId(prefilledSessionId);
  }, [prefilledSessionId]);

  function handleClose() {
    setStep("search");
    setSearchPhone("");
    setSearchEmail("");
    setSearchNom("");
    setFoundStagiaire(null);
    setFoundType(null);
    setFoundProspectId(undefined);
    setSearchDone(false);
    setNom(""); setPrenom(""); setPhone(""); setEmail("");
    setFormation(""); setSessionId(prefilledSessionId); setCreneau("jour");
    setZone(""); setFinancement(""); setMontantTotal(0); setMontantPaye(0);
    setAdresse(""); setCodePostal(""); setVille("");
    setNotes(""); setError("");
    onClose();
  }

  function handleSearch() {
    if (!searchPhone && !searchEmail && !searchNom) return;
    const phone = searchPhone.trim();
    const mail = searchEmail.trim();
    const nameQ = searchNom.trim().toLowerCase();
    // 1. Chercher dans les stagiaires existants
    const foundS = (stagiairesData ?? []).find(s =>
      (phone && s.phone === phone) ||
      (mail && s.email === mail) ||
      (nameQ && (
        s.nom?.toLowerCase().includes(nameQ) ||
        s.prenom?.toLowerCase().includes(nameQ) ||
        `${s.prenom} ${s.nom}`.toLowerCase().includes(nameQ) ||
        `${s.nom} ${s.prenom}`.toLowerCase().includes(nameQ)
      ))
    );
    if (foundS) {
      setFoundStagiaire({ id: foundS.id, nom: foundS.nom, prenom: foundS.prenom, phone: foundS.phone });
      setFoundType("stagiaire");
      setNom(foundS.nom);
      setPrenom(foundS.prenom ?? "");
      setPhone(foundS.phone);
      setEmail(foundS.email ?? "");
      setSearchDone(true);
      setStep("form");
      return;
    }
    // 2. Chercher dans les prospects
    const foundP = (prospectsData ?? []).find((p: any) =>
      (phone && p.phone === phone) ||
      (mail && p.email === mail) ||
      (nameQ && (
        p.nom?.toLowerCase().includes(nameQ) ||
        p.prenom?.toLowerCase().includes(nameQ) ||
        `${p.prenom} ${p.nom}`.toLowerCase().includes(nameQ) ||
        `${p.nom} ${p.prenom}`.toLowerCase().includes(nameQ)
      ))
    );
    if (foundP) {
      // Pré-remplir avec les données du prospect (sera créé comme nouveau stagiaire)
      setFoundStagiaire(null);
      setFoundType("prospect");
      setFoundProspectId(foundP.id);
      setNom(foundP.nom ?? "");
      setPrenom(foundP.prenom ?? "");
      setPhone(foundP.phone ?? phone);
      setEmail(foundP.email ?? mail);
      setFormation(foundP.formation ?? "");
      setAdresse(foundP.adresse ?? "");
      setCodePostal(foundP.codePostal ?? "");
      setVille(foundP.ville ?? "");
    } else {
      setFoundStagiaire(null);
      setFoundType(null);
      setFoundProspectId(undefined);
      setPhone(phone);
      setEmail(mail);
    }
    setSearchDone(true);
    setStep("form");
  }

  function handleSkipSearch() {
    setSearchDone(true);
    setStep("form");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!sessionId) { setError("Veuillez sélectionner une session."); return; }
    if (!foundStagiaire && (!nom || !phone)) { setError("Nom et téléphone requis."); return; }
    createMutation.mutate({
      stagiaireId: foundStagiaire?.id,
      prospectId: foundProspectId,
      nom: nom || undefined,
      prenom: prenom || undefined,
      phone: phone || undefined,
      email: email || undefined,
      formation: formation || undefined,
      sessionId,
      creneau,
      zone: zone || undefined,
      financement: financement || undefined,
      montantTotal,
      montantPaye,
      notes: notes || undefined,
      adresse: adresse || undefined,
      codePostal: codePostal || undefined,
      ville: ville || undefined,
    });
  }

  if (!open) return null;

  const selectedSession = sessions?.find(s => s.id === sessionId);
  const showDeptTaxi = formation ? isTaxiFormation(formation) : true;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div className="flex-1 bg-black/40" onClick={handleClose} />
      {/* Panel */}
      <div className="w-full max-w-lg bg-background shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-lg">Nouvelle inscription</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClose}><X className="w-4 h-4" /></Button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Étape 1 : Recherche */}
          {step === "search" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Recherchez un stagiaire ou un prospect existant par nom, prénom, téléphone ou email.</p>
              <div className="space-y-3">
                <div>
                  <Label>Nom ou Prénom</Label>
                  <Input placeholder="Ex : Martin ou Jean" value={searchNom} onChange={e => setSearchNom(e.target.value)} />
                </div>
                <div>
                  <Label>Téléphone</Label>
                  <Input placeholder="06 12 34 56 78" value={searchPhone} onChange={e => setSearchPhone(e.target.value)} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input placeholder="exemple@email.com" value={searchEmail} onChange={e => setSearchEmail(e.target.value)} />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleSearch} className="flex-1" disabled={!searchPhone && !searchEmail && !searchNom}>
                  <Search className="w-4 h-4 mr-2" />Rechercher
                </Button>
                <Button variant="outline" onClick={handleSkipSearch}>Passer</Button>
              </div>
            </div>
          )}

          {/* Étape 2 : Formulaire */}
          {step === "form" && (
            <form id="form-inscription" onSubmit={handleSubmit} className="space-y-4">
              {/* Résultat de recherche */}
              {searchDone && foundStagiaire && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <div className="text-sm">
                    <span className="font-medium text-green-800 dark:text-green-200">Stagiaire trouvé : </span>
                    <span className="text-green-700 dark:text-green-300">{foundStagiaire.prenom} {foundStagiaire.nom} — {foundStagiaire.phone}</span>
                  </div>
                </div>
              )}
              {searchDone && !foundStagiaire && foundType === "prospect" && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                  <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <div className="text-sm">
                    <span className="font-medium text-blue-800 dark:text-blue-200">Prospect trouvé : </span>
                    <span className="text-blue-700 dark:text-blue-300">{nom} {prenom} — ses informations ont été pré-remplies. Un profil stagiaire sera créé automatiquement.</span>
                  </div>
                </div>
              )}
              {searchDone && !foundStagiaire && foundType === null && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <p className="text-sm text-amber-700 dark:text-amber-300">Aucun stagiaire ni prospect trouvé — un nouveau profil sera créé automatiquement.</p>
                </div>
              )}

              {/* Informations personnelles (si nouveau stagiaire) */}
              {!foundStagiaire && (
                <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Informations personnelles</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Nom <span className="text-destructive">*</span></Label>
                      <Input value={nom} onChange={e => setNom(e.target.value)} required />
                    </div>
                    <div>
                      <Label>Prénom</Label>
                      <Input value={prenom} onChange={e => setPrenom(e.target.value)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Téléphone <span className="text-destructive">*</span></Label>
                      <Input value={phone} onChange={e => setPhone(e.target.value)} required />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input type="email" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {/* Formation */}
              <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Formation</p>
                <div>
                  <Label>Formation</Label>
                  <Select value={formation} onValueChange={setFormation}>
                    <SelectTrigger><SelectValue placeholder="Sélectionner une formation" /></SelectTrigger>
                    <SelectContent>
                      {FORMATIONS_ALL.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Session <span className="text-destructive">*</span></Label>
                  {prefilledSessionId ? (
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">{prefilledSessionTitre ?? `Session #${prefilledSessionId}`}</Badge>
                      <span className="text-xs text-muted-foreground">(pré-remplie)</span>
                    </div>
                  ) : (
                    <Select value={sessionId ? String(sessionId) : ""} onValueChange={v => setSessionId(Number(v))}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner une session" /></SelectTrigger>
                      <SelectContent>
                        {(sessions ?? []).map(s => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.titre} — {s.dateDebut}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Créneau</Label>
                    <Select value={creneau} onValueChange={v => setCreneau(v as typeof creneau)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jour">Jour</SelectItem>
                        <SelectItem value="soir">Soir</SelectItem>
                        <SelectItem value="weekend">Weekend</SelectItem>
                        <SelectItem value="repassage">Repassage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {showDeptTaxi && (
                    <div>
                      <Label>Département Taxi</Label>
                      <Input placeholder="ex. 75, 92, 93…" value={zone} onChange={e => setZone(e.target.value)} />
                    </div>
                  )}
                </div>
              </div>

              {/* Financement */}
              <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Financement</p>
                <div>
                  <Label>Mode de financement</Label>
                  <Select value={financement} onValueChange={setFinancement}>
                    <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                    <SelectContent>
                      {FINANCEMENTS_ALL.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Montant total (€)</Label>
                    <Input type="number" min={0} value={montantTotal} onChange={e => setMontantTotal(Number(e.target.value))} />
                  </div>
                  <div>
                    <Label>Montant payé (€)</Label>
                    <Input type="number" min={0} value={montantPaye} onChange={e => setMontantPaye(Number(e.target.value))} />
                  </div>
                </div>
                {montantTotal > 0 && (
                  <div className="text-sm text-muted-foreground">
                    Reste à payer : <span className={montantTotal - montantPaye > 0 ? "text-destructive font-medium" : "text-green-600 font-medium"}>
                      {montantTotal - montantPaye} €
                    </span>
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <Label>Notes</Label>
                <Input placeholder="Remarques éventuelles…" value={notes} onChange={e => setNotes(e.target.value)} />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer */}
        {step === "form" && (
          <div className="flex gap-2 px-6 py-4 border-t">
            <Button variant="outline" onClick={() => setStep("search")} className="flex-1">Retour</Button>
            <Button form="form-inscription" type="submit" className="flex-1" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Création…" : foundStagiaire ? "Inscrire" : "Créer et inscrire"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
