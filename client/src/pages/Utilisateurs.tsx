import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Users, Shield, ShieldCheck, Trash2, Search, UserPlus, Mail, Phone,
  Briefcase, Calendar, Clock, Activity, Edit2, Save, X, Eye, EyeOff, KeyRound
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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string; email: string; phone: string; poste: string; role: "admin" | "user"; password: string;
  }>({ name: "", email: "", phone: "", poste: "", role: "user", password: "" });
  const [showEditPassword, setShowEditPassword] = useState(false);

  // Create form
  const [createForm, setCreateForm] = useState({
    name: "", email: "", password: "", role: "user" as "admin" | "user", phone: "", poste: "",
  });
  const [showCreatePassword, setShowCreatePassword] = useState(false);

  const { data: usersList = [], isLoading } = trpc.utilisateurs.list.useQuery();
  const { data: userCount } = trpc.utilisateurs.count.useQuery();
  const { data: activityData } = trpc.utilisateurs.activityLog.useQuery(
    { limit: 50 },
    { enabled: activeTab === "journal" }
  );
  const utils = trpc.useUtils();

  const createMut = trpc.utilisateurs.create.useMutation({
    onSuccess: () => {
      utils.utilisateurs.list.invalidate();
      utils.utilisateurs.count.invalidate();
      toast.success("Utilisateur créé avec succès");
      setShowCreateModal(false);
      setCreateForm({ name: "", email: "", password: "", role: "user", phone: "", poste: "" });
    },
    onError: (err) => toast.error(`Erreur : ${err.message}`),
  });

  const updateMut = trpc.utilisateurs.update.useMutation({
    onSuccess: () => {
      utils.utilisateurs.list.invalidate();
      toast.success("Utilisateur mis à jour");
      setEditingUserId(null);
    },
    onError: (err) => toast.error(`Erreur : ${err.message}`),
  });

  const updateRoleMut = trpc.utilisateurs.updateRole.useMutation({
    onSuccess: () => {
      utils.utilisateurs.list.invalidate();
      utils.utilisateurs.count.invalidate();
      toast.success("Rôle mis à jour avec succès");
    },
    onError: (err) => toast.error(`Erreur : ${err.message}`),
  });

  const deleteMut = trpc.utilisateurs.delete.useMutation({
    onSuccess: () => {
      utils.utilisateurs.list.invalidate();
      utils.utilisateurs.count.invalidate();
      toast.success("Utilisateur supprimé");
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

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name || !createForm.email || !createForm.password) {
      toast.error("Nom, email et mot de passe sont requis");
      return;
    }
    if (createForm.password.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    createMut.mutate(createForm);
  };

  const handleToggleRole = (userId: number, currentRole: string) => {
    if (!isAdmin) { toast.error("Seul un administrateur peut modifier les rôles."); return; }
    const newRole = currentRole === "admin" ? "user" : "admin";
    const confirmMsg = newRole === "admin"
      ? "Voulez-vous promouvoir cet utilisateur en administrateur ?"
      : "Voulez-vous retirer les droits administrateur de cet utilisateur ?";
    if (confirm(confirmMsg)) {
      updateRoleMut.mutate({ userId, role: newRole });
    }
  };

  const handleDelete = (userId: number, userName: string) => {
    if (!isAdmin) { toast.error("Seul un administrateur peut supprimer un utilisateur."); return; }
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${userName || "cet utilisateur"} ? Cette action est irréversible.`)) {
      deleteMut.mutate({ userId });
    }
  };

  const startEdit = (u: any) => {
    setEditingUserId(u.id);
    setEditForm({
      name: u.name || "", email: u.email || "", phone: u.phone || "",
      poste: u.poste || "", role: u.role || "user", password: "",
    });
    setShowEditPassword(false);
  };

  const handleSaveEdit = () => {
    if (!editingUserId) return;
    const data: any = {
      userId: editingUserId,
      name: editForm.name,
      email: editForm.email,
      phone: editForm.phone,
      poste: editForm.poste,
    };
    if (isAdmin) data.role = editForm.role;
    if (editForm.password && editForm.password.length >= 6) data.password = editForm.password;
    updateMut.mutate(data);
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
        {isAdmin && (
          <Button
            onClick={() => setShowCreateModal(true)}
            style={{ backgroundColor: "var(--brand-navy)", color: "white" }}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Nouvel utilisateur
          </Button>
        )}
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

      {/* ─── Create User Modal ─────────────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowCreateModal(false)}>
          <div className="bg-background rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <UserPlus className="h-5 w-5" style={{ color: "var(--brand-gold)" }} />
                Créer un utilisateur
              </h2>
              <button onClick={() => setShowCreateModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom complet *</label>
                  <Input
                    value={createForm.name}
                    onChange={e => setCreateForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Jean Dupont"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email *</label>
                  <Input
                    type="email"
                    value={createForm.email}
                    onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="jean@institut-taxi.fr"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mot de passe * (min. 6 caractères)</label>
                <div className="relative">
                  <Input
                    type={showCreatePassword ? "text" : "password"}
                    value={createForm.password}
                    onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePassword(!showCreatePassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showCreatePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Téléphone</label>
                  <Input
                    value={createForm.phone}
                    onChange={e => setCreateForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="06 12 34 56 78"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Poste</label>
                  <Input
                    value={createForm.poste}
                    onChange={e => setCreateForm(f => ({ ...f, poste: e.target.value }))}
                    placeholder="Responsable pédagogique"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Rôle</label>
                <select
                  value={createForm.role}
                  onChange={e => setCreateForm(f => ({ ...f, role: e.target.value as "admin" | "user" }))}
                  className="w-full px-3 py-2 text-sm rounded-lg border bg-background text-foreground"
                  style={{ borderColor: "var(--border)" }}
                >
                  <option value="user">Utilisateur</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>Annuler</Button>
                <Button type="submit" disabled={createMut.isPending} style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
                  {createMut.isPending ? "Création..." : "Créer l'utilisateur"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <>
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Rechercher un utilisateur..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>

          {/* Info banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800 flex items-center gap-2">
            <KeyRound className="h-4 w-4 flex-shrink-0" />
            Compte admin par défaut : <strong>admin@institut-taxi.fr</strong> / <strong>admin123</strong> — Pensez à changer le mot de passe.
          </div>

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
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                          {u.avatar ? (
                            <img src={u.avatar} alt={u.name || ""} className="w-12 h-12 rounded-full object-cover" />
                          ) : (
                            <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: "var(--brand-navy)" }}>
                              {(u.name || "?").charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>

                        {/* Info / Edit form */}
                        <div className="flex-1 min-w-0">
                          {isEditing ? (
                            <div className="space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-medium mb-1">Nom</label>
                                  <Input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} placeholder="Nom complet" className="text-sm" />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium mb-1">Email</label>
                                  <Input type="email" value={editForm.email} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} placeholder="Email" className="text-sm" />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium mb-1">Téléphone</label>
                                  <Input value={editForm.phone} onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))} placeholder="Téléphone" className="text-sm" />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium mb-1">Poste</label>
                                  <Input value={editForm.poste} onChange={e => setEditForm(f => ({ ...f, poste: e.target.value }))} placeholder="Poste" className="text-sm" />
                                </div>
                              </div>
                              {isAdmin && (
                                <div>
                                  <label className="block text-xs font-medium mb-1">Rôle</label>
                                  <select
                                    value={editForm.role}
                                    onChange={e => setEditForm(f => ({ ...f, role: e.target.value as "admin" | "user" }))}
                                    className="w-full sm:w-48 px-3 py-2 text-sm rounded-lg border bg-background text-foreground"
                                    style={{ borderColor: "var(--border)" }}
                                    disabled={isSelf}
                                  >
                                    <option value="user">Utilisateur</option>
                                    <option value="admin">Administrateur</option>
                                  </select>
                                </div>
                              )}
                              <div>
                                <label className="block text-xs font-medium mb-1">Nouveau mot de passe (laisser vide pour ne pas changer)</label>
                                <div className="relative w-full sm:w-72">
                                  <Input
                                    type={showEditPassword ? "text" : "password"}
                                    value={editForm.password}
                                    onChange={e => setEditForm(f => ({ ...f, password: e.target.value }))}
                                    placeholder="••••••••"
                                    className="text-sm pr-10"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowEditPassword(!showEditPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                  >
                                    {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                  </button>
                                </div>
                              </div>
                              <div className="flex gap-2 pt-1">
                                <Button size="sm" onClick={handleSaveEdit} disabled={updateMut.isPending} style={{ backgroundColor: "var(--brand-navy)", color: "white" }}>
                                  <Save className="h-3.5 w-3.5 mr-1" /> {updateMut.isPending ? "Enregistrement..." : "Enregistrer"}
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => setEditingUserId(null)}>
                                  <X className="h-3.5 w-3.5 mr-1" /> Annuler
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground">{u.name || "Utilisateur sans nom"}</h3>
                                {isSelf && (
                                  <Badge variant="outline" className="text-xs" style={{ borderColor: "var(--brand-gold)", color: "var(--brand-gold)" }}>Vous</Badge>
                                )}
                                <Badge variant={u.role === "admin" ? "default" : "secondary"} className="text-xs" style={u.role === "admin" ? { backgroundColor: "var(--brand-gold)", color: "var(--brand-navy)" } : {}}>
                                  {u.role === "admin" ? <><ShieldCheck className="h-3 w-3 mr-1" /> Admin</> : <><Shield className="h-3 w-3 mr-1" /> Utilisateur</>}
                                </Badge>
                              </div>
                              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                                {u.email && <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {u.email}</span>}
                                {u.phone && <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {u.phone}</span>}
                                {u.poste && <span className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" /> {u.poste}</span>}
                              </div>
                              <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground/70">
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Inscrit le {formatDate(u.createdAt)}</span>
                                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Dernière connexion : {formatDateTime(u.lastSignedIn)}</span>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Actions */}
                        {!isEditing && (isAdmin || isSelf) && (
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Button variant="outline" size="sm" onClick={() => startEdit(u)}>
                              <Edit2 className="h-4 w-4 mr-1" /> Modifier
                            </Button>
                            {isAdmin && !isSelf && (
                              <Button
                                variant="outline" size="sm"
                                className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                onClick={() => handleDelete(u.id, u.name)}
                                disabled={deleteMut.isPending}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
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
                <span className="text-xs text-muted-foreground ml-auto">{activityData?.total ?? 0} entrée(s)</span>
              </div>
              {!activityData?.logs?.length ? (
                <div className="text-center py-12">
                  <Activity className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground font-medium">Aucune activité enregistrée</p>
                  <p className="text-sm text-muted-foreground mt-1">Les actions des utilisateurs apparaîtront ici.</p>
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
                            <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ backgroundColor: mc.bg, color: mc.color }}>{log.module}</span>
                            <span className="text-xs text-muted-foreground capitalize">{log.action}</span>
                          </div>
                          {log.entityLabel && <p className="text-xs text-muted-foreground mt-0.5">{log.entityLabel}</p>}
                          {log.details && <p className="text-xs text-muted-foreground/70 mt-0.5">{log.details}</p>}
                          <p className="text-[10px] text-muted-foreground/50 mt-1">{formatDateTime(log.createdAt)}</p>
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
