import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  BookOpen, Plus, Trash2, Edit3, Save, X, ChevronDown, ChevronRight,
  HelpCircle, CheckCircle2, Clock, GraduationCap, FileText, AlertCircle
} from "lucide-react";

type Programme = {
  id: number;
  sessionId: number;
  titre: string;
  objectifs: string | null;
  contenu: string | null;
  dureeHeures: number | null;
  typeFormation: string;
  referenceReglementaire: string | null;
};

type Question = {
  id: number;
  programmeId: number | null;
  module: string | null;
  question: string;
  choixA: string;
  choixB: string;
  choixC: string | null;
  choixD: string | null;
  bonneReponse: string;
  explication: string | null;
  difficulte: string | null;
};

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  taxi: { label: "Taxi", color: "oklch(0.55 0.18 250)" },
  vtc: { label: "VTC", color: "oklch(0.55 0.18 150)" },
  passerelle: { label: "Passerelle", color: "oklch(0.55 0.18 300)" },
  autre: { label: "Autre", color: "oklch(0.55 0.05 0)" },
};

const MODULES_TAXI = [
  "Réglementation du transport de personnes",
  "Géographie locale",
  "Mécanique et sécurité",
  "Premiers secours",
  "Relation client et communication",
  "Gestion d'entreprise",
  "Prévention des discriminations et violences sexuelles et sexistes",
];

// Standalone programme form (no session required for standalone use)
function ProgrammeForm({ onSave, onCancel }: { onSave: (data: any) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    sessionId: 0,
    titre: "",
    objectifs: "",
    contenu: "",
    dureeHeures: "",
    typeFormation: "taxi" as "taxi" | "vtc" | "passerelle" | "autre",
    referenceReglementaire: "",
  });
  const { data: sessionsList = [] } = trpc.sessions.list.useQuery();

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-4">
      <h4 className="font-semibold text-sm text-blue-900">Nouveau programme pédagogique</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Titre du programme *</label>
          <Input value={form.titre} onChange={e => setForm(p => ({ ...p, titre: e.target.value }))} placeholder="Programme Taxi Initial" className="bg-white text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Session associée *</label>
          <select
            value={form.sessionId}
            onChange={e => setForm(p => ({ ...p, sessionId: parseInt(e.target.value) }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={0}>-- Sélectionnez une session --</option>
            {(sessionsList as any[]).map((s: any) => (
              <option key={s.id} value={s.id}>{s.titre}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Type de formation</label>
          <select
            value={form.typeFormation}
            onChange={e => setForm(p => ({ ...p, typeFormation: e.target.value as any }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.entries(TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Durée (heures)</label>
          <Input type="number" value={form.dureeHeures} onChange={e => setForm(p => ({ ...p, dureeHeures: e.target.value }))} placeholder="140" className="bg-white text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Référence réglementaire</label>
          <Input value={form.referenceReglementaire} onChange={e => setForm(p => ({ ...p, referenceReglementaire: e.target.value }))} placeholder="Arrêté du 20 mars 2024" className="bg-white text-sm" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Objectifs pédagogiques</label>
          <Textarea value={form.objectifs} onChange={e => setForm(p => ({ ...p, objectifs: e.target.value }))} placeholder="À l'issue de la formation, le stagiaire sera capable de..." rows={3} className="bg-white text-sm" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Contenu / Modules</label>
          <Textarea value={form.contenu} onChange={e => setForm(p => ({ ...p, contenu: e.target.value }))} placeholder="Module 1 : Réglementation...\nModule 2 : Géographie..." rows={4} className="bg-white text-sm" />
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel} className="text-sm">Annuler</Button>
        <Button
          onClick={() => {
            if (!form.titre) { toast.error("Le titre est obligatoire"); return; }
            if (!form.sessionId) { toast.error("Veuillez sélectionner une session"); return; }
            onSave({ ...form, dureeHeures: form.dureeHeures ? parseInt(form.dureeHeures) : undefined });
          }}
          className="text-sm text-white"
          style={{ backgroundColor: "var(--brand-navy)" }}
        >
          <Save className="w-4 h-4 mr-1" /> Créer le programme
        </Button>
      </div>
    </div>
  );
}

function QuestionForm({ programmeId, onSave, onCancel }: { programmeId: number; onSave: (data: any) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    programmeId,
    module: "",
    question: "",
    choixA: "",
    choixB: "",
    choixC: "",
    choixD: "",
    bonneReponse: "A" as "A" | "B" | "C" | "D",
    explication: "",
    difficulte: "moyen" as "facile" | "moyen" | "difficile",
  });

  const reponseColors: Record<string, string> = { A: "blue", B: "green", C: "orange", D: "purple" };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3 mt-3">
      <h5 className="font-semibold text-xs text-gray-700 uppercase tracking-wide">Nouvelle question QCM</h5>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Module</label>
          <select value={form.module} onChange={e => setForm(p => ({ ...p, module: e.target.value }))}
            className="w-full px-2 py-1.5 text-xs rounded border border-gray-200 bg-white focus:outline-none">
            <option value="">Sélectionner...</option>
            {MODULES_TAXI.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Difficulté</label>
          <select value={form.difficulte} onChange={e => setForm(p => ({ ...p, difficulte: e.target.value as any }))}
            className="w-full px-2 py-1.5 text-xs rounded border border-gray-200 bg-white focus:outline-none">
            <option value="facile">Facile</option>
            <option value="moyen">Moyen</option>
            <option value="difficile">Difficile</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Bonne réponse</label>
          <select value={form.bonneReponse} onChange={e => setForm(p => ({ ...p, bonneReponse: e.target.value as any }))}
            className="w-full px-2 py-1.5 text-xs rounded border border-gray-200 bg-white focus:outline-none">
            {["A", "B", "C", "D"].map(r => <option key={r} value={r}>Réponse {r}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Question *</label>
        <Textarea value={form.question} onChange={e => setForm(p => ({ ...p, question: e.target.value }))} placeholder="Quelle est la durée minimale de formation initiale Taxi ?" rows={2} className="bg-white text-sm" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {(["A", "B", "C", "D"] as const).map(letter => (
          <div key={letter} className={`flex items-center gap-2 p-2 rounded-lg border ${form.bonneReponse === letter ? "border-green-400 bg-green-50" : "border-gray-200 bg-white"}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 bg-${reponseColors[letter]}-500`} style={{ backgroundColor: form.bonneReponse === letter ? "#22c55e" : "#94a3b8" }}>{letter}</span>
            <Input
              value={form[`choix${letter}` as keyof typeof form] as string}
              onChange={e => setForm(p => ({ ...p, [`choix${letter}`]: e.target.value }))}
              placeholder={`Choix ${letter}${letter === "C" || letter === "D" ? " (optionnel)" : " *"}`}
              className="border-0 bg-transparent text-sm p-0 h-auto focus-visible:ring-0"
            />
          </div>
        ))}
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Explication (optionnel)</label>
        <Input value={form.explication} onChange={e => setForm(p => ({ ...p, explication: e.target.value }))} placeholder="La durée minimale est fixée par l'arrêté du..." className="bg-white text-sm" />
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onCancel} className="text-xs">Annuler</Button>
        <Button size="sm" onClick={() => {
          if (!form.question || !form.choixA || !form.choixB) { toast.error("Question et choix A/B obligatoires"); return; }
          onSave(form);
        }} className="text-xs text-white" style={{ backgroundColor: "var(--brand-navy)" }}>
          <Plus className="w-3 h-3 mr-1" /> Ajouter
        </Button>
      </div>
    </div>
  );
}

function ProgrammeCard({ programme, onDelete }: { programme: Programme; onDelete: (id: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [showQForm, setShowQForm] = useState(false);
  const { data: questions = [], refetch: refetchQ } = trpc.pedagogie.getQuestions.useQuery({ programmeId: programme.id });
  const createQ = trpc.pedagogie.createQuestion.useMutation({ onSuccess: () => { refetchQ(); setShowQForm(false); toast.success("Question ajoutée"); } });
  const deleteQ = trpc.pedagogie.deleteQuestion.useMutation({ onSuccess: () => { refetchQ(); toast.success("Question supprimée"); } });

  const typeInfo = TYPE_LABELS[programme.typeFormation] ?? TYPE_LABELS.autre;
  const diffColors: Record<string, string> = { facile: "#22c55e", moyen: "#f59e0b", difficile: "#ef4444" };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden" style={{ boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
      <div className="p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setExpanded(!expanded)}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${typeInfo.color}20` }}>
          <BookOpen className="w-4 h-4" style={{ color: typeInfo.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground truncate">{programme.titre}</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium text-white flex-shrink-0" style={{ backgroundColor: typeInfo.color }}>{typeInfo.label}</span>
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            {programme.dureeHeures && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> {programme.dureeHeures}h
              </span>
            )}
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <HelpCircle className="w-3 h-3" /> {questions.length} question{questions.length !== 1 ? "s" : ""}
            </span>
            {programme.referenceReglementaire && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <FileText className="w-3 h-3" /> {programme.referenceReglementaire}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={e => { e.stopPropagation(); onDelete(programme.id); }} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {expanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border px-4 pb-4 pt-3 space-y-4">
          {programme.objectifs && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Objectifs</p>
              <p className="text-sm text-foreground whitespace-pre-wrap">{programme.objectifs}</p>
            </div>
          )}
          {programme.contenu && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Contenu</p>
              <p className="text-sm text-foreground whitespace-pre-wrap">{programme.contenu}</p>
            </div>
          )}

          {/* Questions QCM */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Questions QCM ({questions.length})</p>
              <Button size="sm" variant="outline" onClick={() => setShowQForm(!showQForm)} className="text-xs gap-1">
                <Plus className="w-3 h-3" /> Ajouter une question
              </Button>
            </div>

            {showQForm && (
              <QuestionForm
                programmeId={programme.id}
                onSave={data => createQ.mutate(data)}
                onCancel={() => setShowQForm(false)}
              />
            )}

            {questions.length === 0 && !showQForm && (
              <div className="text-center py-6 text-muted-foreground">
                <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">Aucune question. Cliquez sur "Ajouter une question" pour commencer.</p>
              </div>
            )}

            <div className="space-y-2 mt-2">
              {(questions as Question[]).map((q, idx) => (
                <div key={q.id} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-gray-500">Q{idx + 1}</span>
                        {q.module && <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded">{q.module}</span>}
                        {q.difficulte && (
                          <span className="text-xs px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: diffColors[q.difficulte] ?? "#94a3b8" }}>
                            {q.difficulte}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-foreground mb-2">{q.question}</p>
                      <div className="grid grid-cols-2 gap-1">
                        {(["A", "B", "C", "D"] as const).map(letter => {
                          const val = q[`choix${letter}` as keyof Question] as string;
                          if (!val) return null;
                          const isCorrect = q.bonneReponse === letter;
                          return (
                            <div key={letter} className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs ${isCorrect ? "bg-green-50 text-green-700 font-medium" : "text-gray-600"}`}>
                              {isCorrect ? <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" /> : <span className="w-3 h-3 flex-shrink-0" />}
                              <span className="font-bold">{letter}.</span> {val}
                            </div>
                          );
                        })}
                      </div>
                      {q.explication && <p className="text-xs text-muted-foreground mt-1 italic">💡 {q.explication}</p>}
                    </div>
                    <button onClick={() => deleteQ.mutate({ id: q.id })} className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors flex-shrink-0">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Pedagogie() {
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState("tous");

  // We use sessionId=0 for standalone programmes (not tied to a specific session)
  const { data: programmes = [], isLoading, refetch } = trpc.pedagogie.getProgrammes.useQuery({ sessionId: 0 });
  const createProg = trpc.pedagogie.createProgramme.useMutation({
    onSuccess: () => { refetch(); setShowForm(false); toast.success("Programme créé"); },
    onError: () => toast.error("Erreur lors de la création"),
  });
  const deleteProg = trpc.pedagogie.deleteProgramme.useMutation({
    onSuccess: () => { refetch(); toast.success("Programme supprimé"); },
  });

  const filtered = filterType === "tous" ? programmes : (programmes as Programme[]).filter(p => p.typeFormation === filterType);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "oklch(0.96 0.02 255)" }}>
            <GraduationCap className="w-4.5 h-4.5" style={{ color: "var(--brand-navy)" }} />
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-foreground">Pédagogie</h1>
            <p className="text-xs text-muted-foreground">Programmes de formation et banque de questions QCM</p>
          </div>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2 text-sm text-white" style={{ backgroundColor: "var(--brand-navy)" }}>
          <Plus className="w-4 h-4" /> Nouveau programme
        </Button>
      </div>

      {/* Alerte réglementaire */}
      <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50">
        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-800">Arrêté du 20 mars 2024 (en vigueur depuis le 1er avril 2024)</p>
          <p className="text-xs text-amber-700 mt-0.5">Tous les programmes Taxi et VTC doivent inclure un module obligatoire sur la <strong>prévention des discriminations et des violences sexuelles et sexistes</strong> (infractions, article 225-1 du code pénal, acteurs de prévention).</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-2">
        {[{ k: "tous", label: "Tous" }, ...Object.entries(TYPE_LABELS).map(([k, v]) => ({ k, label: v.label }))].map(({ k, label }) => (
          <button
            key={k}
            onClick={() => setFilterType(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterType === k ? "text-white" : "bg-card border border-border text-muted-foreground hover:bg-gray-50"}`}
            style={filterType === k ? { backgroundColor: "var(--brand-navy)" } : {}}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Formulaire de création */}
      {showForm && (
        <ProgrammeForm
          onSave={data => createProg.mutate(data)}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Liste des programmes */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: "var(--brand-navy)" }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <BookOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <p className="text-sm font-medium text-foreground">Aucun programme</p>
          <p className="text-xs text-muted-foreground mt-1">Créez votre premier programme pédagogique</p>
          <Button onClick={() => setShowForm(true)} className="mt-4 text-sm text-white" style={{ backgroundColor: "var(--brand-navy)" }}>
            <Plus className="w-4 h-4 mr-1" /> Créer un programme
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {(filtered as Programme[]).map(prog => (
            <ProgrammeCard key={prog.id} programme={prog} onDelete={id => deleteProg.mutate({ id })} />
          ))}
        </div>
      )}
    </div>
  );
}
