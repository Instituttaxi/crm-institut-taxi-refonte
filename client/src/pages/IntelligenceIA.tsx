import { useState, useRef, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
  FileText,
  Printer,
  Trash2,
  Brain,
  Plus,
  MessageSquare,
  TrendingUp,
  Lightbulb,
  Download,
  RotateCcw,
  BookOpen,
  Tag,
  Settings2,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  actions?: {
    type: string;
    label: string;
    result: string;
    documentUrl?: string;
  }[];
  timestamp?: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Composant principal
// ═══════════════════════════════════════════════════════════════════════════════

export default function IntelligenceIA() {
  const [activeTab, setActiveTab] = useState<"chat" | "memoire">("chat");

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-border bg-card px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg" style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.50 0.18 280))" }}>
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Assistant IA</h1>
              <p className="text-xs text-muted-foreground">Votre copilote CRM intelligent</p>
            </div>
          </div>
          <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === "chat"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chat</span>
            </button>
            <button
              onClick={() => setActiveTab("memoire")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === "memoire"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mémoire</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0">
        {activeTab === "chat" ? <ChatPanel /> : <MemoryPanel />}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Panel Chat
// ═══════════════════════════════════════════════════════════════════════════════

function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Charger les suggestions proactives
  const { data: suggestions } = trpc.ia.suggestions.useQuery(undefined, {
    refetchInterval: 60000,
  });

  // Charger l'historique
  const { data: history } = trpc.ia.history.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });

  // Mutation chat
  const chatMutation = trpc.ia.chat.useMutation({
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          actions: data.actions,
          timestamp: new Date(),
        },
      ]);
      setIsLoading(false);
    },
    onError: (error) => {
      toast.error("Erreur de l'IA : " + error.message);
      setIsLoading(false);
    },
  });

  // Mutation clear history
  const clearMutation = trpc.ia.clearHistory.useMutation({
    onSuccess: () => {
      setMessages([]);
      toast.success("Historique effacé");
    },
  });

  // Charger l'historique au montage
  useEffect(() => {
    if (history && history.length > 0 && !historyLoaded) {
      const loaded: ChatMessage[] = history.map((h: any) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
        actions: h.metadata?.actions,
        timestamp: new Date(h.createdAt),
      }));
      setMessages(loaded);
      setHistoryLoaded(true);
    }
  }, [history, historyLoaded]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = useCallback(
    (text?: string) => {
      const msg = text || input.trim();
      if (!msg || isLoading) return;

      setMessages((prev) => [
        ...prev,
        { role: "user", content: msg, timestamp: new Date() },
      ]);
      setInput("");
      setIsLoading(true);
      chatMutation.mutate({ message: msg });
    },
    [input, isLoading, chatMutation]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const showWelcome = messages.length === 0;

  return (
    <div className="h-full flex flex-col">
      {/* Messages area */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-4">
          {showWelcome ? (
            <WelcomeScreen
              suggestions={suggestions || []}
              onSuggestionClick={(s) => sendMessage(s)}
            />
          ) : (
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <MessageBubble key={i} message={msg} />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 border-t border-border bg-card/80 backdrop-blur-sm px-4 py-3">
        <div className="max-w-3xl mx-auto">
          {/* Quick suggestions when there are messages */}
          {!showWelcome && suggestions && suggestions.length > 0 && (
            <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
              {suggestions.slice(0, 3).map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full border border-border bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Demandez-moi n'importe quoi... (Ex: Inscris M. Dupont en formation Taxi à 1500€)"
              className="min-h-[44px] max-h-[120px] resize-none bg-background"
              rows={1}
              disabled={isLoading}
            />
            <div className="flex gap-1 flex-shrink-0">
              <Button
                size="icon"
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading}
                className="text-white h-[44px] w-[44px]"
                style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.50 0.18 280))" }}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
              {messages.length > 0 && (
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => clearMutation.mutate()}
                  className="h-[44px] w-[44px]"
                  title="Effacer l'historique"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Écran d'accueil
// ═══════════════════════════════════════════════════════════════════════════════

function WelcomeScreen({
  suggestions,
  onSuggestionClick,
}: {
  suggestions: string[];
  onSuggestionClick: (s: string) => void;
}) {
  const quickActions = [
    {
      icon: <TrendingUp className="w-5 h-5" />,
      label: "Résumé de l'activité",
      prompt: "Montre-moi le résumé complet de l'activité",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <User className="w-5 h-5" />,
      label: "Inscrire un stagiaire",
      prompt: "Je veux inscrire un nouveau stagiaire",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <FileText className="w-5 h-5" />,
      label: "Créer une facture",
      prompt: "Crée-moi une facture",
      color: "from-orange-500 to-amber-500",
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      label: "Suggestions du jour",
      prompt: "Quelles actions me recommandes-tu aujourd'hui ?",
      color: "from-violet-500 to-purple-500",
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[55vh] text-center px-4">
      {/* Logo */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl" style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.50 0.18 280))" }}>
          <Bot className="w-10 h-10 text-white" />
        </div>
        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-background flex items-center justify-center">
          <Sparkles className="w-3 h-3 text-white" />
        </div>
      </div>

      <h2 className="text-lg sm:text-2xl font-bold text-foreground mb-2">
        Bonjour, je suis votre assistant IA
      </h2>
      <p className="text-muted-foreground max-w-md mb-8">
        Je peux gérer vos prospects, inscrire des stagiaires, créer des factures,
        analyser votre activité et bien plus. Dites-moi ce dont vous avez besoin.
      </p>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mb-8">
        {quickActions.map((action, i) => (
          <button
            key={i}
            onClick={() => onSuggestionClick(action.prompt)}
            className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-all hover:shadow-md text-left group"
          >
            <div
              className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform`}
            >
              {action.icon}
            </div>
            <span className="text-sm font-medium text-foreground">
              {action.label}
            </span>
          </button>
        ))}
      </div>

      {/* Suggestions dynamiques */}
      {suggestions.length > 0 && (
        <div className="w-full max-w-lg">
          <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5 justify-center">
            <Lightbulb className="w-3.5 h-3.5" />
            Suggestions basées sur votre activité
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => onSuggestionClick(s)}
                className="text-xs px-4 py-2 rounded-full border bg-muted/30 hover:bg-muted transition-colors"
                style={{ borderColor: "oklch(0.75 0.1 300)", color: "oklch(0.55 0.15 300)" }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Bulle de message
// ═══════════════════════════════════════════════════════════════════════════════

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
          isUser ? "bg-primary text-primary-foreground" : ""
        }`}
        style={!isUser ? { background: "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.50 0.18 280))" } : undefined}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-white" />}
      </div>

      {/* Content */}
      <div className={`flex-1 min-w-0 ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block max-w-full px-4 py-3 ${
            isUser
              ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
              : "bg-muted rounded-2xl rounded-tl-sm"
          }`}
        >
          <div className="text-sm whitespace-pre-wrap break-words text-left">
            {message.content}
          </div>
        </div>

        {/* Actions exécutées */}
        {message.actions && message.actions.length > 0 && (
          <div className="mt-2 space-y-2 text-left">
            {message.actions.map((action, i) => (
              <ActionCard key={i} action={action} />
            ))}
          </div>
        )}

        {/* Timestamp */}
        {message.timestamp && (
          <p className="text-[10px] text-muted-foreground mt-1 px-1">
            {message.timestamp.toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Card d'action exécutée
// ═══════════════════════════════════════════════════════════════════════════════

function ActionCard({
  action,
}: {
  action: { type: string; label: string; result: string; documentUrl?: string };
}) {
  const isSuccess = action.result.startsWith("✅");
  const isError = action.result.startsWith("❌");
  const isMemory = action.type === "memoriser" || action.type === "voir_memoire";
  const isDocument = !!action.documentUrl;

  const getIcon = () => {
    if (isDocument) return <FileText className="w-4 h-4" />;
    if (isMemory) return <Brain className="w-4 h-4" />;
    if (action.type.startsWith("voir_") || action.type.startsWith("rechercher_"))
      return <TrendingUp className="w-4 h-4" />;
    return <Sparkles className="w-4 h-4" />;
  };

  const getBorderColor = () => {
    if (isSuccess) return "border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20";
    if (isError) return "border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20";
    return "border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20";
  };

  return (
    <Card className={`border ${getBorderColor()} shadow-sm`}>
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          <div className="mt-0.5 text-muted-foreground">{getIcon()}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-[10px] font-mono">
                {action.label}
              </Badge>
            </div>
            <p className="text-xs text-foreground whitespace-pre-wrap break-words">
              {action.result}
            </p>
          </div>
        </div>

        {/* Boutons document */}
        {isDocument && (
          <div className="flex gap-2 mt-3 pt-2 border-t border-border">
            <Button
              size="sm"
              variant="outline"
              className="text-xs gap-1.5"
              onClick={() => window.open(action.documentUrl, "_blank")}
            >
              <Download className="w-3.5 h-3.5" />
              Télécharger PDF
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs gap-1.5"
              onClick={() => {
                const printWindow = window.open(action.documentUrl, "_blank");
                if (printWindow) {
                  printWindow.addEventListener("load", () => {
                    printWindow.print();
                  });
                }
              }}
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimer
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Indicateur de frappe
// ═══════════════════════════════════════════════════════════════════════════════

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.50 0.18 280))" }}>
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: "oklch(0.55 0.15 300)" }} />
          <span className="text-sm text-muted-foreground">
            Réflexion en cours...
          </span>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Panel Mémoire
// ═══════════════════════════════════════════════════════════════════════════════

function MemoryPanel() {
  const [newCle, setNewCle] = useState("");
  const [newContenu, setNewContenu] = useState("");
  const [newCategorie, setNewCategorie] = useState<string>("process");
  const [showAddDialog, setShowAddDialog] = useState(false);

  const { data: memories, refetch } = trpc.ia.memory.list.useQuery();
  const upsertMutation = trpc.ia.memory.upsert.useMutation({
    onSuccess: () => {
      toast.success("Information mémorisée");
      refetch();
      setNewCle("");
      setNewContenu("");
      setShowAddDialog(false);
    },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.ia.memory.delete.useMutation({
    onSuccess: () => {
      toast.success("Information supprimée");
      refetch();
    },
  });

  const categories = [
    { value: "process", label: "Process", icon: <Settings2 className="w-3.5 h-3.5" />, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
    { value: "tarif", label: "Tarif", icon: <Tag className="w-3.5 h-3.5" />, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" },
    { value: "template", label: "Template", icon: <FileText className="w-3.5 h-3.5" />, color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" },
    { value: "preference", label: "Préférence", icon: <Sparkles className="w-3.5 h-3.5" />, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
    { value: "contact", label: "Contact", icon: <User className="w-3.5 h-3.5" />, color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300" },
    { value: "autre", label: "Autre", icon: <BookOpen className="w-3.5 h-3.5" />, color: "bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300" },
  ];

  const getCategoryStyle = (cat: string) => {
    return categories.find((c) => c.value === cat)?.color || categories[5].color;
  };

  const getCategoryIcon = (cat: string) => {
    return categories.find((c) => c.value === cat)?.icon || categories[5].icon;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 px-4 sm:px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Brain className="w-5 h-5" style={{ color: "oklch(0.55 0.15 300)" }} />
              Base de connaissances
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enseignez vos process, tarifs et préférences à l'IA
            </p>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1.5 text-white" style={{ background: "linear-gradient(135deg, oklch(0.55 0.15 300), oklch(0.50 0.18 280))" }}>
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Ajouter</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter une information</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Catégorie</label>
                  <Select value={newCategorie} onValueChange={setNewCategorie}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          <span className="flex items-center gap-2">
                            {c.icon} {c.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Identifiant (clé)</label>
                  <Input
                    value={newCle}
                    onChange={(e) => setNewCle(e.target.value)}
                    placeholder="Ex: tarif_taxi_initial, process_inscription"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Contenu</label>
                  <Textarea
                    value={newContenu}
                    onChange={(e) => setNewContenu(e.target.value)}
                    placeholder="Ex: Le tarif initial de la formation Taxi est de 1500€ HT..."
                    rows={4}
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={() =>
                    upsertMutation.mutate({
                      cle: newCle,
                      contenu: newContenu,
                      categorie: newCategorie as any,
                    })
                  }
                  disabled={!newCle || !newContenu || upsertMutation.isPending}
                >
                  {upsertMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Mémoriser
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Memory list */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="px-4 sm:px-6 py-4 space-y-3">
          {!memories || memories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <Brain className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">
                Mémoire vide
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Ajoutez vos process, tarifs et préférences ici, ou dites-les
                directement à l'IA dans le chat — elle les retiendra
                automatiquement.
              </p>
            </div>
          ) : (
            memories.map((m: any) => (
              <Card key={m.id} className="border border-border hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`text-[10px] ${getCategoryStyle(m.categorie)}`}>
                          <span className="flex items-center gap-1">
                            {getCategoryIcon(m.categorie)}
                            {m.categorie}
                          </span>
                        </Badge>
                        <span className="text-xs font-mono text-muted-foreground truncate">
                          {m.cle}
                        </span>
                      </div>
                      <p className="text-sm text-foreground whitespace-pre-wrap">
                        {m.contenu}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-2">
                        Mis à jour le{" "}
                        {new Date(m.updatedAt).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive flex-shrink-0"
                      onClick={() => deleteMutation.mutate({ id: m.id })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
