# CRM Institut Taxi — Refonte Complète

## Design System & Layout
- [x] Définir la palette de couleurs (bleu marine #1e2d5a + or #f0b429 + neutres)
- [x] Configurer Tailwind CSS avec les tokens de design
- [x] Configurer les polices (Inter)
- [x] Créer le composant Sidebar avec icônes Lucide
- [x] Créer le layout principal DashboardLayout personnalisé (CRMLayout)
- [x] Créer la page Login redesignée
- [x] Créer les composants réutilisables (KPI Card, Badge, Table, etc.)

## Pages principales
- [x] Page Dashboard (KPI, graphiques, analyse stratégique)
- [x] Page Prospects (pipeline, tableau, filtres)
- [x] Page Stagiaires (liste, filtres, stats)
- [x] Page Sessions (liste, calendrier, statuts)

## Pages secondaires
- [x] Page Plannings (placeholder)
- [x] Page Documents (placeholder)
- [x] Page Facturation (placeholder)
- [x] Page Finances
- [x] Page Pédagogie (placeholder)
- [x] Page Partenaires (placeholder)
- [x] Page Formations (placeholder)
- [x] Page Archivage (placeholder)
- [x] Page Intelligence IA
- [x] Page Utilisateurs (placeholder)
- [x] Page Mon Organisme
- [x] Page Paramètres

## Backend / Base de données
- [ ] Schéma DB (stagiaires, prospects, sessions, formations, documents, factures)
- [ ] Procédures tRPC pour chaque entité
- [ ] Données de démonstration

## Tests
- [x] Tests vitest pour les procédures principales (4 tests passés)

## Phase 2 — Fonctionnalités métier

- [x] Refonte visuelle page Prospects (meilleur layout, cards, bandes priorité)
- [x] Refonte visuelle page Stagiaires (meilleur layout, cards, infos complètes)
- [x] Composant SlideOver réutilisable (panneau 480px depuis la droite)
- [x] ProspectSlideOver : fiche complète prospect avec statut, relances, historique, bouton Inscrire
- [x] StagiaireSlideOver : fiche complète avec bloc CMA, financement, paiements
- [x] Vue Kanban pour les prospects (colonnes par statut)
- [x] Module CMA : numéro, statut cliquable, dates, historique
- [x] Module Financement : montant total/payé/reste, liste paiements, ajouter paiement
- [x] Inscription express : prospect → stagiaire en un clic avec modale de confirmation
- [x] Champs dynamiques configurables sur Prospects (ajout/suppression de champs)
- [x] Champs dynamiques configurables sur Stagiaires (ajout/suppression de champs)

## Phase 3 — Formulaires de saisie

- [x] Modal "Nouveau prospect" : nom, téléphone, email, ville, source, commercial, formation, priorité, notes
- [x] Modal "Nouveau stagiaire" : nom, téléphone, email, ville, financement, formation, date inscription, statut CMA
- [x] Validation des champs obligatoires avec messages d'erreur
- [x] Ajout instantané dans la liste après soumission

## Phase 4 — Base de données

- [x] Schéma Drizzle : table prospects (nom, téléphone, email, ville, source, commercial, formation, statut, priorité, relance, notes, champs custom)
- [x] Schéma Drizzle : table stagiaires (nom, téléphone, email, ville, financement, formation, statut CMA, numéro CMA, montant total, notes, champs custom)
- [x] Schéma Drizzle : table paiements_stagiaires (date, montant, mode, référence)
- [x] Migration de la base de données (pnpm db:push)
- [x] Helpers DB : CRUD prospects (list, create, update, delete)
- [x] Helpers DB : CRUD stagiaires (list, create, update, delete)
- [x] Procédures tRPC : prospects (list, create, updateStatus, delete)
- [x] Procédures tRPC : stagiaires (list, create, updateCMA, addPaiement, delete)
- [x] Frontend Prospects : remplacer les données statiques par trpc.prospects.list
- [x] Frontend Stagiaires : remplacer les données statiques par trpc.stagiaires.list
- [x] Tests vitest pour les procédures DB (8 tests)

## Phase 5 — Recherche globale

- [x] Composant GlobalSearch : palette de commandes style Spotlight (modal centré)
- [x] Raccourci clavier Ctrl+K pour ouvrir/fermer
- [x] Recherche en temps réel prospects + stagiaires (debounce 300ms)
- [x] Résultats groupés par catégorie (Prospects / Stagiaires) avec icônes
- [x] Clic sur un résultat : navigation vers la page
- [x] Procédure tRPC search.global (interroge prospects et stagiaires simultanément)
- [x] Intégration dans CRMLayout (topbar)
- [x] Tests vitest pour la procédure search.global (4 tests)

## Phase 6 — Sessions de formation

- [ ] Schéma Drizzle : table sessions (titre, type formation, date début/fin, lieu, formateur, capacité, statut)
- [ ] Schéma Drizzle : table inscriptions_sessions (sessionId, stagiaireId, statut présence, notes)
- [x] Migration DB (pnpm db:push)
- [ ] Helpers DB : CRUD sessions + inscriptions
- [ ] Procédures tRPC : sessions (list, create, update, delete, getById)
- [ ] Procédures tRPC : inscriptions (inscrire stagiaire, lister inscrits, marquer présence, désinscrire)
- [ ] Page Sessions : liste des sessions avec cards visuelles (barre de remplissage, statut)
- [ ] Modal création session : titre, type, dates, lieu, formateur, capacité max
- [ ] Modal inscription : sélectionner stagiaires depuis la liste DB
- [ ] SlideOver session : détails + liste des inscrits + gestion présences
- [x] Tests vitest pour les procédures sessions (4 tests)

## Phase 7 — Dashboard temps réel

- [x] Procédure tRPC dashboard.stats (KPI : nb prospects, stagiaires, CA encaissé, CMA validés)
- [x] Procédure tRPC dashboard.recentActivity (10 dernières actions : nouveaux prospects/stagiaires)
- [x] Procédure tRPC dashboard.prospectsParStatut (pour graphique en anneau)
- [x] Procédure tRPC dashboard.stagiairesParFinancement (pour graphique barres)
- [x] Page Dashboard : KPI cards branchées sur les vraies données
- [x] Section activités récentes (timeline des derniers ajouts)
- [x] Graphique prospects par statut (PieChart)
- [x] Graphique stagiaires par financement (BarChart)
- [x] Alertes intelligentes (prospects à relancer aujourd'hui)
- [x] Tests vitest pour les procédures dashboard (4 tests)

## Phase 8 — Page Sessions complète

- [x] Modal "Nouvelle session" : titre, type formation, dates, heures, lieu, formateur, capacité max, statut
- [x] SessionSlideOver : détail session, liste inscrits, marquage présences
- [x] Modal inscription stagiaire dans une session (sélecteur depuis liste stagiaires)
- [x] Page Sessions branchée sur tRPC (liste, création, mise à jour statut)
- [x] Barre de remplissage visuelle (nb inscrits / capacité max)
- [x] Tests vitest pour les procédures sessions (4 tests)

## Phase 9 — Sessions dans fiche stagiaire

- [x] Procédure tRPC stagiaires.getSessions (sessions d'un stagiaire)
- [x] Procédure tRPC stagiaires.sessionsDisponibles (sessions où il n'est pas encore inscrit)
- [x] Onglet "Sessions" dans StagiaireSlideOver : liste des sessions inscrites
- [x] Bouton "Inscrire à une session" → sélecteur de sessions disponibles
- [x] Affichage statut présence par session (Inscrit / Présent / Absent)
- [x] Tests vitest pour la procédure stagiaires.getSessions (38 tests au total)

## Phase 10 — Facturation

- [x] Schéma Drizzle : table factures (numéro, type devis/facture, stagiaire, montant, statut, lignes)
- [x] Migration DB (pnpm db:push)
- [x] Génération PDF côté serveur avec pdfkit (logo, entête organisme, lignes, TVA, total)
- [x] Helpers DB : CRUD factures
- [x] Procédures tRPC : factures.list, factures.create, factures.updateStatut, factures.generatePdf
- [x] Page Facturation : liste avec filtres (devis/facture, statut, période)
- [x] Formulaire "Nouvelle facture/devis" : sélection stagiaire, lignes de prestation, remise, TVA
- [x] Bouton "Télécharger PDF" par document
- [x] Suivi statut : Brouillon → Envoyé → Payé → Annulé
- [x] KPI cards : total facturé, encaissé, en attente, en retard
- [x] Tests vitest pour les procédures factures (8 tests)

## Phase 11 — Bouton Créer facture depuis fiche stagiaire

- [x] Bouton "Créer une facture" dans le SlideOver stagiaire (onglet Paiements ou header)
- [x] Mini-formulaire pré-rempli : nom stagiaire, type financement → ligne de prestation auto
- [x] Redirection vers Facturation après création avec confirmation toast
- [x] Tests vitest pour la logique de pré-remplissage (46 tests au total)

## Phase 26 — Version mobile responsive + PWA

- [x] Rendre le CRMLayout responsive mobile (sidebar hamburger, navigation tactile)
- [x] Adapter toutes les pages principales en responsive (Dashboard, Prospects, Stagiaires, etc.)
- [x] Transformer le CRM en PWA (manifest.json, service worker, meta tags)
- [x] Générer les icônes PWA (192x192, 512x512)
- [ ] Ajouter le bouton "Installer l'application" dans les paramètres ou le header
- [ ] Tester l'installation PWA sur mobile

## Phase 27 — Bug fix : pages vides

- [x] Diagnostiquer pourquoi Formations, Archivage, Pédagogie, Partenaires sont vides
- [x] Corriger les routes ou composants manquants (fichiers + routers + helpers + pdfService + emailService restaurés depuis git)
- [x] Vérifier le rendu de chaque page (0 erreur TypeScript, 61 tests passés)

## Phase 28 — Assistant IA copilote CRM tout-puissant

- [x] Table DB ia_memory : mémoire persistante (process, tarifs, préférences, templates appris)
- [x] Table DB ia_conversations : historique des conversations pour contexte
- [x] Architecture backend : procédure tRPC ia.chat avec invokeLLM + tool-calling multi-étapes
- [x] Outils IA — Chaîne inscription complète : créer prospect → stagiaire → inscrire session → générer devis/facture → convention → tous docs PDF prêts à imprimer
- [x] Outils IA — Actions opérationnelles : créer/modifier prospect, stagiaire, session, facture, inscription
- [x] Outils IA — Actions documentaires : modifier templates factures, contrats, attestations, émargements
- [x] Outils IA — Analytics : stats dashboard, CA, taux remplissage, prospects chauds, impayés
- [x] Outils IA — Communication : préparer SMS/email de relance, rappel session
- [x] Outils IA — Recherche : chercher prospect/stagiaire/session par nom ou critère
- [x] Outils IA — Mémoire : apprendre les process utilisateur, retenir les préférences, enrichir la base de connaissances
- [x] Outils IA — Suggestions proactives : analyser l'activité et proposer des actions
- [x] Système de confirmation : l'IA propose un plan d'action, attend la validation avant exécution
- [x] Page IntelligenceIA.tsx : chat fonctionnel, suggestions proactives, documents PDF, boutons imprimer
- [x] Tests Vitest pour les procédures IA (70 tests, 10 fichiers, 0 erreur)

## Phase 29 — Optimisation mobile

- [x] Dashboard : titre et bouton "+ Nouveau stagiaire" se chevauchent sur mobile → empilés verticalement
- [x] Dashboard : KPI cards trop grandes, textes débordent → padding/font réduits sur mobile
- [x] Dashboard : espacement trop large entre sections sur mobile → gap réduit
- [x] CRMLayout : header mobile trop espacé, contenu coupé en haut → h-12, padding réduit
- [x] Main content padding réduit à p-0 sur mobile

## Phase 30 — Flyers commerciaux, bottom nav mobile, responsive pages

- [x] Ajouter champ flyerUrl à la table sessions en DB
- [x] Helper DB : upload/get flyer par session
- [x] Procédure tRPC : session.uploadFlyer, session.getFlyer, session.deleteFlyer
- [x] UI Sessions : bouton upload flyer dans la fiche session (upload, voir, supprimer, remplacer)
- [x] Intégrer le flyer dans les emails de relance (flyerUrl disponible via session)
- [x] Bottom navigation bar mobile (Dashboard, Prospects, Stagiaires, IA, Paramètres)
- [x] Optimiser responsive mobile : page Prospects
- [x] Optimiser responsive mobile : page Stagiaires
- [x] Optimiser responsive mobile : page Facturation
- [x] Optimiser responsive mobile : page Sessions
- [x] Optimiser responsive mobile : autres pages (Documents, Plannings, Formations, Partenaires, Pédagogie, Archives, Finances, Organisme, IA, Paramètres)

## Phase 31 — Bugs mobile prospect + fonctionnalités avancées

- [x] Bug : aperçu prospect pleine largeur mobile (SlideOver w-full sur mobile)
- [x] Auto-complétion ville par code postal (API geo.api.gouv.fr) dans ProspectFormModal
- [x] Bouton "Inscrire en session" directement depuis la fiche prospect
- [x] Envoi flyer + liste documents en one-shot avec génération de lien formulaire
- [x] Formulaire prospect en ligne /dossier/:token (page publique sans auth)
- [x] Le prospect dépose ses documents et appuie sur "Envoyer" → stockés sur S3 + DB

## Phase 32 — Sessions multi-formations

- [x] Modifier le champ typeFormation de la table sessions pour supporter plusieurs domaines (varchar 512)
- [x] Mettre à jour les helpers DB pour les sessions multi-formations
- [x] Mettre à jour le formulaire de création de session (cases à cocher multi-domaines)
- [x] Mettre à jour l'affichage des sessions (badges multi-formations)
- [x] Mettre à jour le SessionSlideOver pour afficher les formations multiples
- [x] Titre de session auto-généré à partir des formations sélectionnées + dates

## Phase 33 — Bug : inscription prospect dans une session existante

- [x] Analyser le flux prospect → session (bouton "Inscrire en session" dans ProspectSlideOver)
- [x] Corriger la logique pour permettre d'inscrire un prospect dans une session déjà créée
- [x] S'assurer que le sélecteur de sessions affiche bien les sessions existantes
- [x] Tester le flux complet : prospect → sélection session → conversion stagiaire + inscription

## Phase 34 — Refonte module Documents Qualiopi + Recherche + IA raccourcis

### Schéma DB & Backend
- [x] Table document_templates : templates de documents (titre, bloc, contenu HTML, champs dynamiques, mentions Qualiopi, isCustom)
- [x] Table generated_documents : documents générés (stagiaireId, sessionId, templateId, pdfUrl, bloc, statut)
- [x] Seed des 16 templates Qualiopi par défaut (Bloc Inscription: bulletin inscription, convention, contrat, convocation, règlement intérieur, programme, livret accueil / Bloc Intermédiaire: feuille émargement, évaluation intermédiaire, attestation assiduité / Bloc Final: attestation fin formation, attestation compétences, certificat réalisation, questionnaire satisfaction, bilan pédagogique)
- [x] Helpers DB : CRUD templates + CRUD documents générés

### Service PDF Qualiopi
- [x] Service de génération PDF avec mentions obligatoires Qualiopi (n° déclaration activité, SIRET, objectifs, durée, modalités évaluation, tarif, etc.)
- [x] Template PDF : Bulletin d'inscription
- [x] Template PDF : Convention de formation
- [x] Template PDF : Contrat de formation professionnelle
- [x] Template PDF : Convocation à la formation
- [x] Template PDF : Règlement intérieur
- [x] Template PDF : Programme de formation détaillé
- [x] Template PDF : Livret d'accueil
- [x] Template PDF : Feuille d'émargement (par demi-journée)
- [x] Template PDF : Évaluation intermédiaire
- [x] Template PDF : Attestation d'assiduité
- [x] Template PDF : Attestation de fin de formation
- [x] Template PDF : Attestation de compétences acquises
- [x] Template PDF : Certificat de réalisation
- [x] Template PDF : Questionnaire de satisfaction
- [x] Template PDF : Bilan pédagogique

### Procédures tRPC
- [x] documents.listTemplates : lister tous les templates par bloc
- [x] documents.generateForStagiaire : générer un document pour un stagiaire donné
- [x] documents.generateBulkForSession : générer un document pour tous les stagiaires d'une session
- [x] documents.listGenerated : lister les documents générés (filtres par stagiaire, session, bloc)
- [x] documents.createTemplate : créer un nouveau template personnalisé
- [x] documents.updateTemplate : modifier un template existant
- [x] documents.deleteTemplate : supprimer un template custom

### Page Documents refonte
- [x] Vue en 3 blocs (Inscription / Intermédiaire / Final) avec cards par type de document
- [x] Sélecteur session + stagiaire pour générer un document
- [x] Bouton "Générer pour toute la session" (masse) par bloc ou par document
- [x] Liste des documents déjà générés avec téléchargement PDF
- [x] Interface de création de nouveau template (titre, bloc, contenu, champs dynamiques)

### Intégration dans les fiches
- [x] Après inscription prospect → session : proposer immédiatement de générer les documents Bloc Inscription
- [x] Fiche stagiaire : onglet Documents avec tous les documents générés + boutons de génération
- [x] Fiche session : onglet Documents avec génération en masse pour tous les inscrits

### Recherche par premières lettres
- [x] Corriger la recherche globale (Ctrl+K) pour fonctionner dès 2 caractères (déjà OK)
- [x] Corriger la recherche dans la liste Prospects (insensible à la casse avec LOWER)
- [x] Corriger la recherche dans la liste Stagiaires (insensible à la casse avec LOWER)

### IA apprentissage raccourcis
- [x] L'IA mémorise les workflows répétitifs de l'utilisateur (intégré via proposition automatique après inscription)
- [x] L'IA propose des raccourcis quand elle détecte un pattern connu (ex: après inscription → "Générer les documents Bloc Inscription ?")

## Phase 35 — Tableau de bord Conformité Qualiopi

### Backend
- [ ] Procédure tRPC qualiopiDocs.conformite : calcul de conformité par session (docs générés vs docs requis par bloc)
- [ ] Helper DB : compter les documents générés par session, par bloc, par type

### Page Conformité Qualiopi
- [ ] Vue d'ensemble : KPI globaux (sessions conformes, partiellement conformes, non conformes)
- [ ] Liste des sessions avec indicateur visuel (vert = 100%, orange = partiel, rouge = 0%)
- [ ] Détail par session : progression par bloc (Inscription, Intermédiaire, Final) avec barre de progression
- [ ] Détail par bloc : liste des types de documents requis avec statut (généré/manquant) par stagiaire
- [ ] Filtres : par statut de conformité, par session, par période
- [ ] Intégrer la page dans la navigation sidebar

## Phase 35 — Tableau de bord Conformité Qualiopi

### Backend
- [x] Procédure tRPC qualiopiDocs.conformite : scoring par session (docs générés vs docs requis par bloc et par stagiaire)
- [x] Helper DB : compter documents générés par session/bloc/stagiaire

### Page Conformité Qualiopi
- [x] Vue d'ensemble : KPI (sessions conformes vert, partielles orange, non conformes rouge)
- [x] Liste des sessions avec indicateur visuel vert/orange/rouge et score %
- [x] Détail par session : progression par bloc (Inscription, Intermédiaire, Final) avec barre de progression
- [x] Détail par stagiaire : quels documents générés, quels manquants
- [x] Filtres par statut de conformité

### Navigation
- [x] Ajouter la page Conformité dans la sidebar (section Gestion)

## Phase 36 — Export PDF conformité + Police sans-serif moderne

### Police sans-serif moderne
- [x] Ajouter la police Inter (Google Fonts) dans index.html (déjà présente, élargie à tous les poids)
- [x] Mettre à jour index.css pour utiliser Inter comme --font-sans dans @theme inline
- [x] Vérifier que la police s'applique sur tout le CRM (sidebar, pages, modales)

### Export PDF rapport de conformité
- [x] Créer une procédure tRPC pour générer le rapport PDF de conformité d'une session
- [x] Le PDF contient : infos session, score global, détail par bloc, détail par stagiaire/document
- [x] Ajouter un bouton "Exporter PDF" sur la page Conformité Qualiopi (quand une session est sélectionnée)

## Phase 37 — Audit et correction de toutes les pages du CRM
- [x] Auditer la page Paramètres (paramétrage visuel ne s'applique pas)
- [x] Auditer la page Migration (ne fonctionne pas — placeholder vide)
- [x] Auditer la page Pédagogie (page vide, aucun programme)
- [x] Auditer toutes les autres pages pour identifier les problèmes

### Corrections Paramètres visuels
- [x] Créer PreferencesProvider qui charge les préférences au démarrage
- [x] Appliquer dynamiquement la police choisie (Inter, Poppins, Roboto, etc.) via CSS variable
- [x] Appliquer dynamiquement le thème couleur (sidebar, brand colors) via CSS variables
- [x] Appliquer l'effet Glassmorphism si activé
- [x] Charger les Google Fonts nécessaires dynamiquement
- [x] Intégrer le PreferencesProvider dans App.tsx

### Corrections Migration
- [x] Créer la page Migration avec import CSV (prospects, stagiaires)
- [x] Ajouter l'export CSV des données (prospects, stagiaires, sessions)
- [x] Créer les procédures tRPC d'import/export

### Corrections Pédagogie
- [x] Vérifier que la création de programme fonctionne (OK avec sélecteur session)
- [x] Vérifier le backend (procédures tRPC pédagogie) — corrigé getProgrammesBySession pour sessionId=0
- [x] Corriger les problèmes identifiés (ajout sélecteur session dans formulaire)

## Phase 38 — Bug : page Utilisateurs vide
- [x] Diagnostiquer pourquoi la page Utilisateurs est vide (c'était un PlaceholderPage)
- [x] Créer la vraie page Utilisateurs avec gestion des comptes, rôles, KPI, recherche
- [x] Remplacer le PlaceholderPage par le composant Utilisateurs dans App.tsx

## Phase 39 — CAHIER DES CHARGES CORRECTIF

### BLOC 1 — Onglet Organisme
- [ ] Corriger la sauvegarde (bouton Enregistrer → persistance en BDD + message confirmation) — PRIORITAIRE
- [ ] Ajouter champ NDA (Numéro Déclaration d'Activité) obligatoire
- [ ] Ajouter champ Numéro d'agrément préfectoral
- [ ] Ajouter champs Certification Qualiopi (organisme certificateur, date certification, date validité)
- [ ] Ajouter upload logo entreprise (PNG/JPG) avec affichage sur documents
- [ ] Ajouter upload tampon/cachet (PNG fond transparent)
- [ ] Ajouter upload signature dirigeant
- [ ] Injection automatique de toutes les infos organisme dans les documents générés

### BLOC 2 — Dashboard
- [ ] Supprimer KPI "Stagiaires par financement"
- [ ] Ajouter graphique évolutif des sessions (créées, planifiées, en cours, clôturées)
- [ ] Ajouter sélecteur de période global (Journalier / Hebdomadaire / Mensuel) avec flèches navigation
- [ ] Tous KPI recalculés selon la période sélectionnée
- [ ] KPI cliquables → navigation directe vers la page correspondante
- [ ] Corriger camembert "Prospects par statut" → mise à jour dynamique temps réel
- [ ] Corriger "Activités récentes" → rediriger vers dernière action (pas fiche générique)
- [ ] Remplacer "Accès rapide" par "Rendez-vous prévus" (semaine en cours)

### BLOC 3 — Module Prospect
- [ ] Ajouter sources manquantes : Appel téléphonique, Passage spontané, Recommandation client, Partenaire
- [ ] Corriger IA : recalcul dynamique basé sur données réelles (formation, objectif, infos saisies)
- [ ] Si IA non fonctionnelle → la désactiver temporairement
- [ ] Corriger sauvegarde modifications prospect (téléphone, statut, infos générales)
- [ ] Synchronisation statut prospect ↔ session (annulation inscription → recalcul statut prospect)
- [ ] Mise à jour KPI en temps réel à chaque changement de statut
- [ ] Persistance données IA (autosave ou alerte avant quitter page)

### BLOC 4 — Relances prospect adaptatives
- [ ] Créer système de relance documents manquants (cocher les docs manquants → email auto)
- [ ] Créer relance financement (CPF, OPCO, devis)
- [ ] Créer relance mise à jour dossier
- [ ] Personnalisation automatique des emails (nom, prénom, formation, session, organisme)
- [ ] Suivi des relances dans fiche prospect (nombre, date, type, statut répondu/non)
- [ ] Impact dashboard (KPI relances du jour, activités récentes)
- [ ] Prévoir structure automatisation J+3, J+7

### BLOC 5 — Gestion utilisateurs & droits d'accès
- [ ] Création d'utilisateurs (nom, prénom, email, téléphone, rôle, mot de passe initial)
- [ ] Modification profil administrateur (infos, email, mot de passe, nom affiché)
- [ ] Gestion des rôles paramétrables (admin, responsable péda, commercial, assistant, lecture seule)
- [ ] Restriction fine des permissions par module (lecture/création/modification/suppression)
- [ ] Journal d'activité (traçabilité des actions utilisateurs)
- [ ] Sécurité login (réinitialisation mdp, déconnexion auto après inactivité)

## PROMPTCORRECTIF — Bloc 1 : Onglet Organisme

- [x] Sauvegarde fonctionnelle : connecter la page Organisme à tRPC (organisme.get + organisme.update)
- [x] Message de confirmation "Modifications enregistrées avec succès"
- [x] Champs administratifs : NDA, agrément préfectoral (nouveaux champs en DB)
- [x] Certification Qualiopi : organisme certificateur, date certification, date validité, numéro certificat
- [x] Identité visuelle : upload logo (PNG/JPG) avec sauvegarde S3
- [x] Identité visuelle : upload tampon (PNG fond transparent)
- [x] Identité visuelle : upload signature dirigeant
- [x] Structure en 3 sections : A. Infos admin, B. Certification, C. Identité visuelle
- [ ] Injection automatique dans les documents PDF générés

## PROMPTCORRECTIF — Bloc 2 : Dashboard

- [x] Supprimer KPI "Stagiaires par financement"
- [x] Ajouter graphique évolutif des sessions (hebdomadaire)
- [x] Sélecteur de période global (Journalier / Hebdomadaire / Mensuel) avec flèches navigation
- [x] KPI cliquables → navigation directe vers pages filtrées
- [x] Correction activités récentes → redirection vers dernière action
- [x] Correction camembert prospects par statut → dynamique temps réel
- [x] Remplacer "Accès rapide" par "Rendez-vous prévus" (semaine en cours)

## PROMPTCORRECTIF — Bloc 3 : Module Prospect

- [x] Ajouter sources manquantes : Appel téléphonique, Passage spontané, Recommandation client, Partenaire
- [x] Correction analyse IA : recalcul dynamique basé sur statut, relances, source
- [x] Correction sauvegarde modifications prospect (statut, notes via tRPC)
- [x] Synchronisation statut Prospect ↔ Dashboard (invalidation KPI en temps réel)
- [x] Mise à jour KPI en temps réel après changement statut (invalidation dashboard)

## PROMPTCORRECTIF — Bloc 4 : IA Copilote + Relances

- [x] Persistance données IA : historique déjà persisté en DB (addIaConversation)
- [x] Relances adaptatives : formulaire avec type, motif (documents manquants, financement, etc.), résultat
- [x] Personnalisation auto des mails (nom, prénom, formation, session, organisme) via DossierSendPanel
- [x] Suivi relances dans fiche prospect : onglet Historique avec CRUD complet (table relance_history)

## PROMPTCORRECTIF — Bloc 5 : Gestion Utilisateurs & Droits

- [x] Améliorer la page Utilisateurs (modification profil admin, gestion rôles)
- [x] Journal d'activité (table activity_log, onglet dédié avec historique)

## Corrections Onglet Prospect — Nouvelles demandes

### 4.5 Suppression documents inutiles
- [x] Supprimer définitivement le document "Certificat PSC1" des listes de documents
- [x] Supprimer définitivement le document "Casier judiciaire" des listes de documents
- [x] Supprimer définitivement le document "Certificat médical" des listes de documents

### 4.3 Champs prospect modifiables et sauvegardables
- [x] Rendre tous les champs prospect modifiables (téléphone, email, ville, source, commercial, formation, priorité, notes)
- [x] Sauvegarder les modifications via tRPC (bouton Modifier/Sauvegarder)
- [x] Possibilité d'ajouter de nouveaux champs personnalisés

### 5.1 Types de relance améliorés
- [x] Relance "Documents manquants" avec cases à cocher pour chaque document
- [x] Relance "Financement"
- [x] Relance "Mise à jour dossier / rappel"

### 5.2 Mail dynamique
- [x] Si documents cochés : le mail doit lister uniquement les documents sélectionnés (aperçu dynamique)

### 5.3 Historisation des relances
- [x] Chaque relance enregistrée en base (table relance_history)
- [x] Mise à jour de la date de dernière relance
- [x] Visible dans l'historique du prospect (onglet Relances)

### Onglet Rendez-vous
- [x] Ajouter un onglet "Rendez-vous prévu" dans la fiche prospect
- [x] Formulaire : Date, Heure, Type (Présentiel/Téléphonique/Visio), Notes
- [x] Envoi par email directement au prospect (bouton Email par RDV)
- [x] Onglet calendrier pour noter rapidement les RDV (formulaire rapide)
- [x] Synchronisation avec les KPI du dashboard (invalidation)

## Notifications automatiques de rappel RDV

- [x] Créer une table `rdv_notifications` pour tracker les rappels envoyés (éviter doublons)
- [x] Créer une procédure tRPC `prospects.listNotifications` + `processReminders` + `scheduleRdvReminder`
- [x] Créer un endpoint `/api/cron/rappel-rdv` + interval interne toutes les 15 min
- [x] Template email de rappel : date, heure, type RDV, nom prospect, formation
- [ ] Indicateur visuel dans l'onglet RDV (abandonné pour cette itération)
- [ ] Configuration avancée des rappels (à faire ultérieurement)
- [x] Tests vitest passés (87 tests, 0 erreur)

## Refonte Fiche Prospect — Cases Relance + Documents

### Suppressions
- [x] Supprimer l'onglet "Relances" actuel (RelanceHistoryTab)
- [x] Supprimer l'onglet "Envoyer dossier" (DossierSendPanel)

### Case 1 : Relance manuelle
- [x] Cases à cocher : Pièce d'identité R/V, Justificatif de domicile -3 mois, Permis R/V, Photo+signature fond blanc, Financement
- [x] Mail dynamique qui s'adapte aux cases cochées
- [x] Bouton envoyer la relance par email
- [x] Historique des relances sur le côté (date, type, documents relancés)

### Case 2 : Envoyer documents d'inscription
- [x] Mêmes cases à cocher (Pièce d'identité, Justificatif, Permis, Photo/signature)
- [x] Possibilité d'insérer le flyer de la session
- [x] Aperçu du mail dynamique avec liste des documents demandés
- [x] Bouton d'envoi des documents d'inscription par email

### Dashboard — KPI Rendez-vous
- [x] Synchroniser les RDV pris sur la fiche prospect avec le widget "Rendez-vous prévus" du dashboard
- [x] Section dédiée "RDV Prospects" dans le dashboard avec nom, date, heure, type

## Bug fix — Widget Rendez-vous prévus

- [x] Supprimer les sessions de formation du widget "Rendez-vous prévus"
- [x] N'afficher que les RDV pris via la fiche prospect (relance_history motif rdv_prevu)
- [x] Afficher : nom prospect, date, heure, type de RDV

## Bug fix — Login, Adresses, Sidebar

### Login / Utilisateurs
- [x] Ajouter colonne password_hash à la table users
- [x] Installer bcrypt pour hashage sécurisé des mots de passe
- [x] Créer routes auth locales : POST /api/auth/login, POST /api/auth/register
- [x] Refaire la page Login avec email + mot de passe (sans Manus OAuth)
- [x] Ajouter formulaire création utilisateur dans page Utilisateurs (admin)
- [x] Permettre modification complète d'un utilisateur (nom, email, mot de passe, rôle, poste)
- [x] Créer un compte admin par défaut si aucun utilisateur n'existe

### Adresses complètes
- [x] Ajouter champ "adresse" (numéro + rue) en plus de code postal et ville
- [x] Appliquer partout : prospects, stagiaires, formulaires de saisie
- [x] Format : Adresse (ligne 1) puis Code postal + Ville (ligne 2)

### Bug sidebar double
- [x] Corriger le bug sidebar qui s'affiche deux fois sur la page Facturation (suppression du CRMLayout wrapper en doublon)

## Dashboard Mobile Premium + Bug Sélecteur Période

- [x] Header fond bleu plein, texte centré "iTTi CRM", zones tactiles 44px
- [x] Sélecteur période : boutons pill 44px min, onglet actif bleu
- [x] KPI cards : border-radius 20px, ombre douce, barre de progression fine
- [x] Graphique donut centré, légende alignée
- [x] CTA bouton flottant "+ Nouveau" bas droite (FAB mobile)
- [x] Bottom nav icône active en bleu
- [x] Bug fix : sélecteur période déclenche re-render KPI + graphiques avec données filtrées

## Mobile Stagiaires + Corrections RDV

- [ ] Stagiaires mobile : cartes verticales (< 768px), tableau conservé sur desktop (≥ 1024px)
- [ ] RDV : clic sur un nom navigue vers la fiche prospect via ID
- [ ] RDV : re-fetch automatique après création d'un rendez-vous

## Stagiaires Mobile + RDV Corrections

- [x] Stagiaires : cartes verticales mobile (< 768px), tableau desktop inchangé
- [x] RDV : clic navigue vers page Prospects (même logique que les autres items)
- [x] RDV : invalidate rendezVousSemaine + recentActivity après création

## Normalisation session.type

- [x] Auditer valeurs actuelles de session.type en base
- [x] Mettre à jour le schema Drizzle avec enum (initiale/continue/mobilite)
- [x] Migration safe des anciennes valeurs (16 sessions → initiale)
- [x] Validation TypeScript 0 erreur

## Formulaire session — typeSession select

- [x] Remplacer champ libre typeFormation par select enum (initiale/continue/mobilite) dans formulaire session

## Badge typeSession sur cartes Session

- [x] Badge coloré typeSession sur chaque carte session (initiale=bleu, continue=vert, mobilite=violet)

## Champs structurels session initiale

- [x] Ajout creneau ENUM (jour/soir/weekend/repassage) sur inscriptions_sessions (DEFAULT 'jour')
- [x] Ajout statutExamenTheorique ENUM (en_attente/reussi/echoue) sur stagiaires (DEFAULT 'en_attente')
- [x] Migration SQL exécutée, 0 donnée supprimée, 96 tests passés

## UI Session — Affichage conditionnel par typeSession

- [x] SessionSlideOver : bloc inscrits conditionnel selon typeSession
- [x] Initiale : onglets Jour/Soir/Week-end/Repassage + CMA/Payé/Reste/Examen théorique
- [x] Continue : onglets Taxi/VTC + Payé/Numéro carte pro
- [x] Mobilité : onglet Taxi unique + Payé/Numéro carte pro
- [x] Backend sessions.getById enrichi avec montantPaye par stagiaire
- [x] 0 erreur TypeScript, 96 tests passés

## SessionPage plein écran

- [ ] Créer SessionPage.tsx — page dédiée /sessions/:id (plein écran, toutes colonnes visibles)
- [ ] Ajouter route /sessions/:id dans App.tsx
- [ ] Liens depuis la liste Sessions vers SessionPage (clic sur une session)

## Auth email + password (parallèle Manus Auth)

- [x] Colonne passwordHash dans la table users (drizzle/schema.ts + migration)
- [x] Procédure tRPC auth.loginEmail (vérif email + bcrypt + JWT cookie)
- [x] Page Login : formulaire email/password en plus du bouton Manus Auth

## Session 3 - Champs FCO dans modal et filtre Type FCO

- [x] Ajouter champs FCO dans modal "Modifier la fiche" (StagiaireSlideOver) : dateNaissance, lieuNaissance, numCarteProf, prefectureDelivrance, typeFormationFCO, dateAttestationFCO
- [x] Ajouter typeFormationFCO et dateAttestationFCO dans l'interface Stagiaire et toUIStagiaire
- [x] Ajouter filtre "Type FCO" (Tous/Taxi/VTC/Mobilité) dans la page Stagiaires (desktop select + mobile chips)

## Anti-gaspillage — Architecture CMA par inscription

- [x] Supprimer l'onglet CMA de la fiche stagiaire (StagiaireSlideOver) — géré dans page Inscriptions
- [x] Renommer section "FCO / Mobilité" → "Informations personnelles" dans formulaire Modifier la fiche
- [x] Onglet Sessions : colonnes Total/Payé/Reste lues depuis inscription (plus depuis stagiaire global)
- [x] Onglet Sessions : colonne CMA lue depuis inscription.statutCMA (plus depuis stagiaire.statutCMA)
- [x] Ajouter colonnes CMA détaillées dans inscriptions_sessions (numeroCMA, datePaiementCMA, dateEnvoiCMA, dateValidationCMA)
- [x] Enrichir slide-over Modifier inscription (page Inscriptions) avec champs CMA progressifs (N°, dates paiement/envoi/validation)
- [x] Statuts CMA alignés : Non initié → En cours → Payé traitement → Envoyé CMA → Validé CMA
- [x] listAllInscriptions : lire statutCMA et champs CMA depuis inscriptions_sessions (plus depuis stagiaires)
- [x] Migration DB : ALTER TABLE inscriptions_sessions ADD COLUMN numeroCMA/datePaiementCMA/dateEnvoiCMA/dateValidationCMA

## Refonte fiche stagiaire — Annuaire épuré (4 onglets)

- [x] Ajouter resultatExamen dans inscriptions_sessions (schema + migration)
- [x] Réécrire StagiaireSlideOver : onglet Stagiaire (identité + contact, lecture + modif basique)
- [x] Réécrire StagiaireSlideOver : onglet Sessions (tableau avec sélecteur résultat inline)
- [x] Réécrire StagiaireSlideOver : onglet RDV (conservé)
- [x] Réécrire StagiaireSlideOver : onglet Observations (champ notes libre)
- [x] Supprimer onglets Documents, champs personnalisés, règlement intérieur, bouton Inscrire session
- [x] Ajouter procédure sessions.updateResultatExamen dans routers.ts
- [ ] Ajouter saisie resultatExamen dans SessionSlideOver (par stagiaire inscrit)

## Bug — Création prospect : adresse/CP non sauvegardés

- [x] Corriger le formulaire de création prospect : adresse et code postal non enregistrés (seule la ville l'est)

## Bug — Conversion prospect→stagiaire

- [x] Bug nom+prénom fusionnés : champ Nom n'utilise plus stagiaire.name en fallback
- [x] Champs FCO (carte pro, préfecture, naissance) masqués si formation ≠ FCO/Mobilité dans StagiaireSlideOver onglet Stagiaire

## Bug — Nom/Prénom vides dans fiche stagiaire

- [x] Nom et Prénom affichent "—" quand le stagiaire a été créé avec name complet sans séparation → fallback intelligent depuis name + nom/prenom passés dans setSelectedStagiaire

## Feature — Recherche prospects dans modal Nouvelle inscription

- [x] La recherche dans "Nouvelle inscription" inclut maintenant les prospects en plus des stagiaires
- [x] Si un prospect est trouvé, ses données sont pré-remplies et un profil stagiaire est créé automatiquement à l'inscription

## Feature — Mise à jour statut prospect lors de conversion en stagiaire

- [x] Quand un prospect est trouvé et inscrit via NouvelleInscriptionSlideOver, mettre son statut à "Inscrit" automatiquement

## Feature — Recherche par nom/prénom dans Nouvelle inscription

- [x] Ajouter champ "Nom ou Prénom" dans la recherche du modal Nouvelle inscription (en plus tél/email)

## Bug — Adresse prospect non transmise lors conversion→stagiaire

- [x] Adresse, codePostal, ville du prospect récupérés et transmis lors de la conversion prospect→stagiaire

## Feature — Connexion Sessions ↔ Fiche stagiaire

- [ ] SessionSlideOver : ajouter sélecteur Présence (Inscrit/Présent/Absent) par ligne stagiaire
- [ ] SessionSlideOver : ajouter sélecteur Résultat examen (—/Réussi/Échoué) par ligne stagiaire
- [ ] SessionSlideOver : remplacer icône désinscrit par bouton "Annuler" → statut "Annulé" dans inscriptions_sessions
- [ ] StagiaireSlideOver onglet Sessions : afficher colonnes Statut + Résultat depuis inscriptions_sessions
- [ ] Page Stagiaires tableau : supprimer colonnes Formule, Financement, CMA, Paiement, Inscrit le

## Phase 40 — Statuts d'inscription et résultats d'examen

- [x] SessionSlideOver : ajouter colonne "Présence" avec sélecteur (Inscrit/Présent/Absent) par ligne stagiaire
- [x] SessionSlideOver : ajouter colonne "Résultat" avec sélecteur (—/Réussi/Échoué/Absent) par ligne stagiaire
- [x] SessionSlideOver : remplacer bouton Trash2 par bouton "Annuler" qui met statutPresence="Annulé" via annulerInscription
- [x] SessionSlideOver : modale confirmation "Annuler cette inscription ?" (conserve l'historique)
- [x] StagiaireSlideOver : onglet Sessions affiche déjà Statut + Résultat avec badges colorés
- [x] StagiaireSlideOver : ajout badge "Annulé" dans PRESENCE_CFG
- [x] Page Stagiaires : suppression colonnes Formule, Financement, CMA, Paiement, Inscrit le
- [x] Page Stagiaires : tableau simplifié avec uniquement Stagiaire, Contact, Formation, Actions

## Phase 41 — Corrections page Stagiaires

- [x] Supprimer le filtre Financement (desktop select + mobile chips)
- [x] Corriger la colonne Formation : afficher typeFormation (ex: "Taxi initial") et non sessionTitre (ex: "AVRIL 2026")
- [x] Cards mobiles : supprimer badges Financement, CMA, Formule — afficher uniquement le type de formation
- [x] Tableau desktop : sous-titre sessionTitre affiché en gris sous le typeFormation

## Phase 42 — Audit cohérence Stagiaires ↔ Sessions

- [x] Backend : listInscriptionsBySession filtre statut=annule par défaut (includeAnnule=false), mais getById sessions passe includeAnnule=true pour afficher l'historique
- [x] Backend : enrichissement stagiaires.list retourne resultatExamen et inscriptionStatut de la dernière inscription
- [x] Frontend Stagiaires.tsx : supprimer état filterFinancement et variable financementsDisponibles (inutilisés)
- [x] Frontend Stagiaires.tsx : KPI "Examens réussis" basé sur resultatExamen (inscription) au lieu de statutExamenTheorique (stagiaire)
- [x] Frontend Stagiaires.tsx : filtres "Examen réussi/échoué" basés sur resultatExamen
- [x] Frontend SessionSlideOver : nbInscrits exclut les inscriptions annulées (taux remplissage correct)
- [x] Frontend SessionSlideOver : lignes annulées grisées (opacity 0.5) dans tableau desktop et cards mobiles
- [x] Frontend StagiaireSlideOver : lignes annulées grisées (opacity 0.55) dans l'onglet Sessions

## Phase 43 — Raz complet architecture formations

- [x] shared/formations.ts : 8 formations officielles + règles durée + département
- [x] DB migration : formationSuivie + departement dans inscriptions_sessions
- [x] DB migration : departement dans prospects et stagiaires
- [x] DB normalisation : unifier les valeurs formation existantes
- [x] SessionFormModal : titre libre + suggestion + durée auto
- [x] StagiaireFormModal / NouvelleInscriptionSlideOver : formationSuivie + département + durée auto
- [x] ProspectFormModal : formation normalisée + département
- [x] Affichages Stagiaires.tsx : colonne formation depuis formationSuivie, filtres 8 formations
- [x] Affichages Sessions : badges formations depuis inscriptions
- [x] StagiaireSlideOver : onglet Sessions avec formationSuivie
- [x] SessionSlideOver : colonne formation depuis formationSuivie, filtre FORMATIONS_ALL
- [x] Filtres et KPI synchronisés

## Phase 44 — Refonte complète SessionSlideOver + Panneaux + Documents

- [x] Migration DB : genre, lieuNaissance, adresse, ville, situationPro, numeroCarte, prefectureDelivrance, dateFinValiditeCarte dans stagiaires
- [x] Migration DB : dateFinValiditeAttestation, numeroDossierCPF, dateEntreeFormation, dateSortieFormation, notifEntreeCPF, notifSortieCPF, commentaireFinancement, commentaireCMA, numeroCMA, datePaiementCMA dans inscriptions_sessions
- [x] Migration DB : table notes_cma
- [x] Migration DB : table paiements_inscriptions
- [x] shared/financement.ts : 7 types officiels CPF/ALMA/France Travail/CB/Virement/Espèces/Chèque
- [x] SessionSlideOver : tableau adaptatif selon typeSession (Préparation / FCO / Mobilité)
- [x] Panneau Financement : slide-over complet avec versements, CPF, email, documents
- [x] Panneau CMA : slide-over complet avec notes, email (Préparation uniquement)
- [x] Onglet Documents dans StagiaireSlideOver : checklist dossier + génération situation financière PDF
- [x] Feuilles émargement : composant EmargementPanel par formule + par semaine
- [ ] Modèles emails personnalisables dans Paramètres
- [ ] DOC_TYPE_INFO : refonte par type de session avec nommage officiel
- [ ] Feuilles émargement Préparation : séparation Initiaux/Passerelles dernière semaine
- [ ] Correction pagination PDF : suppression pages blanches sur tous les templates
- [ ] Synchronisation page Inscriptions : accès panneaux Financement et CMA

## Phase 45 — Documents contextuels par stagiaire dans SessionSlideOver

- [x] shared/documentsParSession.ts : logique de documents par type de session (Préparation / FCO / Mobilité) et par étape (avant / pendant / après)
- [x] Backend : procédure generateForStagiaire (génération individuelle PDF pour un stagiaire spécifique)
- [x] DocumentsStagiairePanel : slide-over individuel par stagiaire avec liste de documents générables
- [x] Colonne "Documents" dans le tableau SessionSlideOver (bouton par ligne de stagiaire)
- [x] Génération individuelle PDF par stagiaire depuis le tableau (convention, attestation, bulletin, etc.)
- [x] Indicateur visuel d'étape (avant formation / en cours / terminé) dans le panneau

## Phase 46 — Refonte feuilles d'émargement (champs vierges + grandes cases signature)

- [x] Feuilles émargement Préparation : supprimer dates/semaine/horaires/durée dans le header (laisser vierge à remplir au stylo)
- [x] Feuilles émargement FCO/Mobilité : supprimer dates/semaine/horaires/durée dans le header (laisser vierge)
- [x] Cases de signature matin/après-midi : agrandir pour permettre une vraie signature (hauteur 44px par demi-journée)
- [x] Garder uniquement : nom du stagiaire, nom de la formation, nom de l'organisme dans le header

## Phase 47 — Feuilles d'émargement en A4 Paysage

- [x] Annulé — format portrait conservé (décision utilisateur)

## Phase 48 — Refonte tableau candidats SessionSlideOver

- [ ] Style cohérent avec Stagiaires.tsx : avatar initiales dégradé, hover bg-muted/40, px-4 py-3, ombre conteneur
- [ ] Mises à jour optimistes : présence, créneau, CMA, résultat examen (onMutate + rollback onError)
- [ ] Colonnes rationalisées : colonnes secondaires (Observation, Dossier, Priorité) masquables
- [ ] Contrôles inline harmonisés : sélects avec apparence cohérente
- [ ] Séparateur de lignes via border-b Tailwind (pas borderTop inline)

## Phase 48 — Refonte tableau SessionSlideOver + Synchronisation fiche stagiaire

- [ ] SessionSlideOver : style cohérent avec Stagiaires.tsx (avatar initiales dégradé, hover, px-4 py-3, ombre)
- [ ] SessionSlideOver : mises à jour optimistes sur présence, créneau, CMA, résultat
- [ ] SessionSlideOver : colonnes rationalisées (secondaires masquables)
- [ ] Fiche stagiaire : historique de toutes les sessions (formation, financement, paiements, résultat) sans CMA
- [ ] Backend : procédure getById stagiaire enrichie avec toutes les inscriptions/sessions

## Phase 48 — Refonte tableau candidats SessionSlideOver + Synchronisation fiche stagiaire

- [x] Audit complet du tableau (incohérences visuelles, mises à jour non instantanées)
- [x] Tableau SessionSlideOver : avatar avec initiales + dégradé, hover bg-muted/40, border-b Tailwind, padding px-4 py-3
- [x] Conteneur tableau : bg-card, ombre douce, border cohérent avec Stagiaires.tsx
- [x] Mises à jour optimistes sur presenceMutation et updateCreneauMutation
- [x] Colonne Observation masquée (info déjà dans Priorité)
- [x] Backend getSessions enrichi : financement, montantTotal, montantPaye, paiements par session
- [x] Fiche Stagiaire : colonnes Financement, Total, Payé, Reste dans historique sessions
- [x] Fiche Stagiaire : Résultat en lecture seule (badge, pas de sélecteur)
- [x] Fiche Stagiaire : hover sur lignes sessions, thead cohérent

## Phase 49 — Trois améliorations SessionSlideOver

- [x] Bouton "Tout régler" dans FinancementPanel : dialog de confirmation + création paiement solde
- [x] Alerte sidebar : procédure sessions.alertes (impayés + dossiers sans financement)
- [x] Badge rouge dynamique sur l'item Sessions dans CRMLayout (rafraîchissement auto 5 min)
- [x] Export Excel (.xlsx) du tableau candidats : colonnes adaptées par type de session
- [x] Bouton Excel (vert) + bouton CSV (gris) dans la barre d'actions du SessionSlideOver

## Phase 50 — Audit et correction tableau candidats SessionSlideOver

- [ ] Supprimer le scroll horizontal : réduire le nombre de colonnes visibles par défaut
- [ ] Harmoniser le style des lignes : avatar, hover, padding cohérent
- [ ] Colonne Nom non coupée : min-width correct
- [ ] Affichage "Non payé" en rouge uniquement si montant total > 0 et reste > 0
- [ ] Colonnes secondaires masquables (Dossier, Priorité, Observation)

## Phases 51-60 — Refactoring UX complet (10 phases)

- [ ] P1 : Analyse — lister fichiers concernés
- [ ] P2 : Supprimer page Inscriptions de la navigation (conserver table)
- [ ] P3 : Refactoring sidebar — 8 items + section Avancé repliable
- [ ] P4 : Uniformiser <select> natifs → shadcn/ui Select (Stagiaires, filtres)
- [ ] P5 : SessionSlideOver — tooltip dossier, barre progression, toggle vue compacte/détaillée
- [ ] P6 : Validation Zod côté client dans NouvelleInscriptionSlideOver
- [x] P7 : AlertDialog confirmation sur suppressions et annulations (ConfirmDialog dans Prospects, Partenaires, Stagiaires)
- [x] P8 : DatePicker français jj/mm/aaaa en remplacement des input type=date (SessionFormModal, FinancementPanel, CMAPanel)
- [x] P9 : Accessibilité — aria-label sur boutons icônes CRMLayout, SessionSlideOver, Stagiaires
- [x] P10 : Performance — lazy loading React.lazy/Suspense sur 14 pages secondaires

## Phase 51 — Refonte tableau SessionPage : tout tenir sur 1 écran

- [x] Réduire les colonnes visibles à l'essentiel : Stagiaire · Formation · Créneau · Financement · Paiement · Présence · Résultat · ⋯
- [x] Supprimer les colonnes CMA, Théorique, Dossier, Zone, Carte pro, Attestation FCO du tableau principal
- [x] Boutons d'action regroupés dans un menu ⋯ (DropdownMenu) par ligne : Présent/Absent, Financement, CMA, Documents, Fiche, Annuler
- [x] Réduire le padding des cellules (px-4→px-3, py-3→py-2.5)
- [x] Tableau compact : 8 colonnes max, tient sur 1 écran sans scroll horizontal

## Phase 52 — Bug critique : synchronisation financement + statut CMA dans menu ⋯

- [x] Analyser le schéma DB et les helpers pour localiser les bugs de data flow
- [x] Vérifier que montant_total et montant_paye sont bien dans inscriptions_sessions
- [x] Corriger le calcul reste_du = montant_total - montant_paye (pré-calculé côté serveur)
- [x] Corriger la procédure tRPC de création inscription (stocker montant_total/montant_paye)
- [x] Corriger la procédure tRPC sessions.getById (lire depuis inscription, pas depuis paiements globaux)
- [x] Invalider la query sessions.getById après addPaiement et deletePaiement dans FinancementPanel
- [x] Afficher le statut CMA avec point coloré dans le menu ⋯ (Validé/En cours/En attente/Non initié/Refusé)

## Phase 53 — Statuts CMA réels (6 statuts)

- [x] Mettre à jour les 6 statuts CMA dans le menu ⋯ : Non initié, En attente, En cours, Validé CMA, Payé traitement, Dossier complexe
- [x] CMAPanel déjà aligné avec les 6 statuts réels (aucune modification nécessaire)
- [x] Schéma DB : varchar(64) accepte tous les statuts sans migration

## Phase 54 — Menu ⋯ : supprimer Documents, ajouter Relance

- [x] Supprimer l'option "Documents" du menu ⋯ dans SessionSlideOver (obsolète)
- [x] Ajouter l'option "Relance" dans le menu ⋯ (icône Bell orange)
- [x] Modal Relance : 2 choix — Relance CMA (documents manquants) / Relance financement (paiement) avec toast de confirmation

## Phase 55 — Correction erreur Phase 54 : onglet Documents fiche stagiaire

- [x] Remettre l'option "Documents" dans le menu ⋯ du tableau de session (elle était utile)
- [x] Supprimer l'onglet "Documents" de la fiche stagiaire (StagiaireSlideOver) — 4 onglets restants : Stagiaire · Sessions · RDV · Observations

## Phase 56 — Relance email réelle + historique en base

- [x] Table relances_stagiaires créée en base (id, stagiaireId, inscriptionId, type, sujet, corps, envoyeA, auteur, statut, erreurMessage, createdAt)
- [x] Helper DB : insertRelanceStagiaire, listRelancesByStagiaire
- [x] Router tRPC relancesStagiaires : envoyer (envoi SMTP + historique), listRelances
- [x] Modal Relance connectée à la mutation réelle (données pré-remplies : montant, CMA, email)
- [x] Avertissement si le stagiaire n'a pas d'email
- [x] Onglet "Relances" dans la fiche stagiaire avec historique complet
- [x] Badges statut (Envoyé / Erreur) + date + auteur + destinataire

## Phase 57 — Refonte module CMA

- [x] DB : migrer anciens statuts (Non initié, En cours, Validé CMA, Payé traitement, Dossier complexe) vers les clés snake_case
- [x] DB : supprimer colonnes numeroCMA, dateEnvoiCMA, dateValidationCMA (stagiaires + inscriptions_sessions)
- [x] CMAPanel : 6 statuts uniquement (non_initie, en_attente, paye_traitement, a_corriger, valide_cma, refuse)
- [x] CMAPanel : supprimer Date validation CMA, Date envoi dossier CMA, Numéro de carte pro
- [x] Tableau session : remplacer avatar (initiales) par pastille CMA colorée + tooltip "CMA : [statut]"
- [x] Menu ⋯ : conserver l'indicateur CMA coloré (point + texte statut) avec les 6 nouveaux statuts
- [x] Nettoyage global : tous les fichiers mis à jour (routers.ts, db.ts, SessionSlideOver, StagiaireFormModal, Inscriptions, Stagiaires, iaAssistant.ts)
