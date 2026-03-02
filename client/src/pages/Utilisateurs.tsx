import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Users, Shield, ShieldCheck, Trash2, Search, UserPlus, Mail, Phone,
  Briefcase, Calendar, Clock, Activity, ChevronDown, ChevronUp, Edit2, Save, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

type TabType = "users" | "journal";

export default function Utilisateurs() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("users");
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; phone: string; poste: string }>({ name: "", phone: "", poste: "" });

  const { data: usersList = [], isLoading } = trpc.utilisateurs.list.useQuery();
  const { data: userCount } = trpc.utilisateurs.count.useQuery();
  const { data: activityData } = trpc.utilisateurs.activityLog.useQuery(
    { limit: 50 },
    { enabled: activeTab === "journal" }
  );
  const utils = trpc.useUtils();

  const updateRoleMut = trpc.utilisateurs.updateRole.useMutation({
    onSuccess: () => {
      utils.utilisateurs.list.invalidate();
      utils.utilisateurs.count.invalidate();
      utils.utilisateurs.activityLog.invalidate();
      toast.success("Rôle mis à jour avec succès");
    },
    onError: (err) => toast.error(`Erreur : ${err.message}`),
  });

  const deleteMut = trpc.utilisateurs.delete.useMutation({
    onSuccess: () => {
      utils.utilisateurs.list.invalidate();
      utils.utilisateurs.count.invalidate();
      utils.utilisateurs.activityLog.invalidate();
      toast.success("Utilisateur supprimé");
    },
    onError: (err) => toast.error(`Erreur : ${err.message}`),
  });

  const updateProfilMut = trpc.profil.update.useMutation({
    onSuccess: () => {
      utils.utilisateurs.list.invalidate();
      toast.success("Profil mis à jour");
      setEditingUserId(null);
    },
    onError: (err) => toast.error(`Erreur : ${err.message}`),
  });

  const isAdmin = currentUser?.role === "admin";

  const filtered = usersList.filter((u: any) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      (u.name || "").toLowerCase().includes(term) ||
      (u.email || "").toLowerCase().includes(term) ||
      (u.poste || "").toLowerCase().includes(term)
    );
  });

  const adminCount = usersList.filter((u: any) => u.role === "admin").length;
  const userCountNonAdmin = usersList.filter((u: any) => u.role === "user").length;

  const handleToggleRole = (userId: number, currentRole: string) => {
    if (!isAdmin) {
      toast.error("Seul un administrateur peut modifier les rôles.");
      return;
    }
    const newRole = currentRole === "admin" ? "user" : "admin";
    const confirmMsg = newRole === "admin"
      ? "Voulez-vous promouvoir cet utilisateur en administrateur ?"
      : "Voulez-vous retirer les droits administrateur de cet utilisateur ?";
    if (confirm(confirmMsg)) {
      updateRoleMut.mutate({ userId, role: newRole });
    }
  };

  const handleDelete = (userId: number, userName: string) => {
    if (!isAdmin) {
      toast.error("Seul un administrateur peut supprimer un utilisateur.");
      return;
    }
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${userName || "cet utilisateur"} ? Cette action est irréversible.`)) {
      deleteMut.mutate({ userId });
    }
  };

  const startEdit = (u: any) => {
    setEditingUserId(u.id);
    setEditForm({ name: u.name || "", phone: u.phone || "", poste: u.poste || "" });
  };

  const handleSaveEdit = () => {
    if (!editingUserId) return;
    updateProfilMut.mutate(editForm);
  };

  const formatDate = (d: any) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatDateTime = (d: any) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const actionIcons: Record<string, string> = {
    create: "➕", update: "✏️", delete: "🗑️", login: "🔑", logout: "🚪",
  };
  const moduleColors: Record<string, { bg: string; color: string }> = {
    prospects: { bg: "oklch(0.96 0.04 240)", color: "oklch(0.40 0.15 240)" },
    stagiaires: { bg: "oklch(0.96 0.04 145)", color: "oklch(0.40 0.15 145)" },
    sessions: { bg: "oklch(0.97 0.04 70)", color: "oklch(0.50 0.17 70)" },
    factures: { bg: "oklch(0.96 0.04 25)", color: "oklch(0.45 0.20 25)" },
    organisme: { bg: "oklch(0.96 0.04 270)", color: "oklch(0.40 0.12 270)" },
    utilisateurs: { bg: "oklch(0.96 0.04 300)", color: "oklch(0.40 0.15 300)" },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="h-7 w-7" style={{ color: "var(--brand-gold)" }} />
            Utilisateurs & Droits
          </h1>
          <p className="text-muted-foreground mt-1">Gestion des comptes, rôles et journal d'activité</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-l-4" style={{ borderLeftColor: "var(--brand-navy)" }}>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{userCount ?? usersList.length}</p>
              <p className="text-sm text-muted-foreground">Total utilisateurs</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4" style={{ borderLeftColor: "var(--brand-gold)" }}>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" }}>
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{adminCount}</p>
              <p className="text-sm text-muted-foreground">Administrateurs</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-100 text-emerald-700">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{userCountNonAdmin}</p>
              <p className="text-sm text-muted-foreground">Utilisateurs standard</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: "var(--muted)" }}>
        {([
          { id: "users" as TabType, label: "Utilisateurs", icon: Users },
          { id: "journal" as TabType, label: "Journal d'activité", icon: Activity },
        ]).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "users" && (
        <>
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un utilisateur..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Info banner */}
          {!isAdmin && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800 flex items-center gap-2">
              <Shield className="h-4 w-4 flex-shrink-0" />
              Vous avez un accès en lecture seule. Seuls les administrateurs peuvent modifier les rôles ou supprimer des utilisateurs.
            </div>
          )}

          {/* Users list */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted rounded w-1/3" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground font-medium">
                  {search ? "Aucun utilisateur trouvé pour cette recherche" : "Aucun utilisateur enregistré"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Les utilisateurs apparaissent ici après leur première connexion au CRM.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((u: any) => {
                const isSelf = currentUser?.id === u.id;
                const isEditing = editingUserId === u.id;
                return (
                  <Card key={u.id} className={`transition-all hover:shadow-md ${isSelf ? "ring-2" : ""}`} style={isSelf ? { borderColor: "var(--brand-gold)" } : {}}>
                    <CardContent className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                          {u.avatar ? (
                            <img src={u.avatar} alt={u.name || ""} className="w-12 h-12 rounded-full object-cover" />
                          ) : (
                            <div
                              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                              style={{ backgroundColor: "var(--brand-navy)" }}
                            >
                              {(u.name || "?").charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          {isEditing ? (
                            <div className="space-y-2">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <Input
                                  value={editForm.name}
                                  onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                                  placeholder="Nom"
                                  className="text-sm"
                                />
                                <Input
                                  value={editForm.phone}
                                  onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                                  placeholder="Téléphone"
                                  className="text-sm"
                                />
                                <Input
                                  value={editForm.poste}
                                  onChange={e => setEditForm(f => ({ ...f, poste: e.target.value }))}
                                  placeholder="Poste"
                                  className="text-sm"
                                />
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" onClick={handleSaveEdit} disabled={updateProfilMut.isPending}>
                                  <Save className="h-3.5 w-3.5 mr-1" /> Enregistrer
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => setEditingUserId(null)}>
                                  <X className="h-3.5 w-3.5 mr-1" /> Annuler
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground">
                                  {u.name || "Utilisateur sans nom"}
                                </h3>
                                {isSelf && (
                                  <Badge variant="outline" className="text-xs" style={{ borderColor: "var(--brand-gold)", color: "var(--brand-gold)" }}>
                                    Vous
                                  </Badge>
                                )}
                                <Badge
                                  variant={u.role === "admin" ? "default" : "secondary"}
                                  className="text-xs"
                                  style={u.role === "admin" ? { backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" } : {}}
                                >
                                  {u.role === "admin" ? (
                                    <><ShieldCheck className="h-3 w-3 mr-1" /> Administrateur</>
                                  ) : (
                                    <><Shield className="h-3 w-3 mr-1" /> Utilisateur</>
                                  )}
                                </Badge>
                              </div>

                              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                                {u.email && (
                                  <span className="flex items-center gap-1.5">
                                    <Mail className="h-3.5 w-3.5" /> {u.email}
                                  </span>
                                )}
                                {u.phone && (
                                  <span className="flex items-center gap-1.5">
                                    <Phone className="h-3.5 w-3.5" /> {u.phone}
                                  </span>
                                )}
                                {u.poste && (
                                  <span className="flex items-center gap-1.5">
                                    <Briefcase className="h-3.5 w-3.5" /> {u.poste}
                                  </span>
                                )}
                              </div>

                              <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground/70">
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" /> Inscrit le {formatDate(u.createdAt)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" /> Dernière connexion : {formatDateTime(u.lastSignedIn)}
                                </span>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Actions */}
                        {isAdmin && !isEditing && (
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {isSelf && (
                              <Button variant="outline" size="sm" onClick={() => startEdit(u)}>
                                <Edit2 className="h-4 w-4 mr-1" /> Modifier
                              </Button>
                            )}
                            {!isSelf && (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleToggleRole(u.id, u.role)}
                                  disabled={updateRoleMut.isPending}
                                  title={u.role === "admin" ? "Rétrograder en utilisateur" : "Promouvoir en administrateur"}
                                >
                                  {u.role === "admin" ? (
                                    <><Shield className="h-4 w-4 mr-1" /> Rétrograder</>
                                  ) : (
                                    <><ShieldCheck className="h-4 w-4 mr-1" /> Promouvoir</>
                                  )}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                  onClick={() => handleDelete(u.id, u.name)}
                                  disabled={deleteMut.isPending}
                                  title="Supprimer l'utilisateur"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === "journal" && (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="h-5 w-5" style={{ color: "var(--brand-navy)" }} />
                <h3 className="font-semibold text-foreground">Journal d'activité</h3>
                <span className="text-xs text-muted-foreground ml-auto">
                  {activityData?.total ?? 0} entrée(s)
                </span>
              </div>

              {!activityData?.logs?.length ? (
                <div className="text-center py-12">
                  <Activity className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground font-medium">Aucune activité enregistrée</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Les actions des utilisateurs apparaîtront ici au fur et à mesure de l'utilisation du CRM.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {activityData.logs.map((log: any) => {
                    const mc = moduleColors[log.module] || { bg: "var(--muted)", color: "var(--muted-foreground)" };
                    return (
                      <div key={log.id} className="flex items-start gap-3 py-2.5 border-b last:border-b-0" style={{ borderColor: "var(--border)" }}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ backgroundColor: mc.bg }}>
                          {actionIcons[log.action] || "📋"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-foreground">{log.userName || "Système"}</span>
                            <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ backgroundColor: mc.bg, color: mc.color }}>
                              {log.module}
                            </span>
                            <span className="text-xs text-muted-foreground capitalize">{log.action}</span>
                          </div>
                          {log.entityLabel && (
                            <p className="text-xs text-muted-foreground mt-0.5">{log.entityLabel}</p>
                          )}
                          {log.details && (
                            <p className="text-xs text-muted-foreground/70 mt-0.5">{log.details}</p>
                          )}
                          <p className="text-[10px] text-muted-foreground/50 mt-1">
                            {formatDateTime(log.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
