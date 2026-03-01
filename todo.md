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

## Phase 12 — Paramètres Organisme

- [ ] Table `organisme_settings` en DB (logo_url, tampon_url, signature_url, siret, nda, raison_sociale, adresse, telephone, email, referent_handicap, mentions_legales)
- [ ] Upload logo / tampon / signature vers S3
- [ ] Page Paramètres Organisme avec formulaire complet
- [ ] Helper `getOrganismeSettings()` utilisé dans la génération PDF

## Phase 13 — Bloc Documents

- [ ] Table `documents` en DB (type, stagiaire_id, session_id, statut, url_s3, signé, archivé, trace)
- [ ] Contrat modulaire PDF : injection type formation + type financement
- [x] Feuille d'émargement PDF par session (générée depuis SessionSlideOver, upload S3, ouverture PDF)
- [ ] Attestation de fin de formation PDF
- [ ] Attestation d'entrée en formation PDF
- [ ] Gestion doublons : modal "Remplacer / Annuler / Télécharger existant"
- [ ] Marquage : imprimé / signé / archivé
- [ ] Export ZIP par session
- [ ] Page Documents complète avec liste filtrée

## Phase 14 — Bloc Pédagogie

- [ ] Renommer "Pédagogie" en "Bloc Pédagogie" dans la sidebar
- [x] Tables : `programmes`, `sous_fiches_stagiaires`, `questions_qcm` en DB
- [x] Programme pédagogique par type de formation (créé manuellement, lié à une session)
- [ ] Sous-fiche pédagogique par stagiaire/session (test positionnement, évaluations, accessibilité)
- [x] QCM saisissable : créer/éditer questions par blocs avec module et difficulté
- [ ] Score automatique QCM + décision d'adaptation
- [ ] Bouton accès direct sous-fiche depuis fiche stagiaire
- [x] Page Pédagogie avec sélecteur de session et score Qualiopi estimé

## Phase 15 — Bloc Conformité Qualiopi

- [x] Score Qualiopi estimé dans la page Pédagogie (5 indicateurs clés, barre de progression)
- [ ] Score conformité par session (documentaire + pédagogique + clôture)
- [ ] Affichage : Conforme / Partiellement conforme / Non conforme
- [ ] Mise à jour automatique du score
- [ ] Vue conformité dans la page Sessions

## Phase 16 — Catalogue de formations

- [x] Schéma Drizzle : table formations_catalogue (nom, type, dureeHeures, prixHT, description, prerequis, modalite, actif)
- [x] Migration DB (pnpm db:push)
- [x] Helpers DB : CRUD formations catalogue
- [x] Procédures tRPC : formations.list, formations.create, formations.update, formations.delete
- [x] Page Formations : catalogue avec cards, filtres par type, prix affichés
- [x] Formulaire création/édition formation (modal)
- [x] Pré-remplissage tarif dans StagiaireFormModal (sélection formation → montant auto, modifiable)
- [x] Pré-remplissage tarif dans FactureFormModal (sélection formation → montant auto, modifiable)
- [x] Pré-remplissage dans ProspectFormModal (sélection formation depuis catalogue)
- [ ] Tests vitest pour les procédures formations

## Bug — Double sidebar sur Facturation

- [x] Corriger le double sidebar/layout sur la page Facturation (layout imbriqué)

## Phase 17 — Annuaire Partenaires

- [x] Schéma Drizzle : table partenaires (categorie enum 8 types, nom, contact, telephone, email, adresse, ville, codePostal, siteWeb, specialite, tarifs, horaires, notes, recommande, actif)
- [x] Migration DB (pnpm db:push)
- [x] Helpers DB : CRUD partenaires avec filtres (categorie, search, actifOnly)
- [x] Procédures tRPC : partenaires.list, create, update, delete, getById
- [x] Page Partenaires : annuaire avec cards par catégorie (comptable, assurance, médecin, préfecture, auto-école, banque, avocat, autre)
- [x] Filtres par catégorie et recherche textuelle
- [x] Formulaire création/édition partenaire (modal avec sélecteur catégorie visuel)
- [x] Cards détaillées avec copie rapide téléphone/email, lien site web, marquage recommandé
- [x] KPI : total, recommandés, nombre de catégories
- [x] Vue groupée par catégorie
- [x] Tests vitest pour les procédures partenaires (8 tests passés)

## Phase 18 — Partager partenaires aux candidats

- [x] Fonction PDF serveur : générer un document "Annuaire partenaires" avec les partenaires sélectionnés
- [x] Procédure tRPC : partenaires.generatePdf (prend une liste d'IDs, retourne URL PDF)
- [x] Sélection multiple sur la page Partenaires (checkboxes sur les cards, mode sélection)
- [x] Bouton "Partager aux candidats" avec export PDF (sélection ou tous)
- [x] Design PDF professionnel (entête organisme, partenaires groupés par catégorie, bandes couleur, recommandés)
- [x] Tests vitest passés (58 tests, 10 fichiers)

## Phase 19 — Système d'archivage complet

- [x] Ajouter colonne archivedAt (timestamp nullable) sur les tables : sessions, factures, stagiaires, prospects, partenaires, formations, programmes
- [x] Migration DB (pnpm db:push)
- [x] Helpers DB : archiveEntity, restoreEntity, deletePermanently, listArchived (génériques pour toutes les entités)
- [x] Procédures tRPC : archives.list, archives.archive, archives.restore, archives.deletePermanently
- [x] Exclure les éléments archivés des listes principales (isNull archivedAt sur toutes les requêtes)
- [x] Remplacer bouton Supprimer par Archiver (icône Archive ambre) dans : Prospects, Stagiaires, Sessions, Facturation, Formations, Partenaires
- [x] Page Archives complète avec : KPI par type, filtres, recherche, tableau avec sélection
- [x] Restauration depuis les archives (bouton vert, remet archivedAt à null)
- [x] Suppression définitive avec modal de confirmation renforcée (saisie "SUPPRIMER")
- [x] Suppression en lot depuis les archives (sélection multiple + confirmation)
- [x] Tests vitest pour les procédures d'archivage (5 tests, 63 tests total)

## Phase 20 — Envoi PDF partenaires par email

- [x] Procédure tRPC : partenaires.sendByEmail (génère le PDF + envoie par email au stagiaire sélectionné)
- [x] Service d'envoi d'email côté serveur (nodemailer, Ethereal en dev, SMTP configurable en prod)
- [x] Modal de sélection du stagiaire destinataire (liste avec recherche, avatar, indicateur email)
- [x] Bouton "Envoyer par email" dans la page Partenaires (bleu marine, à côté du bouton PDF)
- [x] Confirmation d'envoi avec toast succès/erreur + nom et email du stagiaire
- [x] Tests vitest passés (63 tests, 11 fichiers)

## Phase 21 — Page Plannings (théorique + pratique)

- [ ] Table formateurs en DB (nom, telephone, email, actif)
- [ ] Table plannings_theoriques en DB (titre, formule jour/soir/weekend, dateDebut, dateFin, heureDebut, heureFin)
- [ ] Table creneaux_theoriques en DB (planningId, date, jour, module, sousModule, formateur, formationType TAXI/VTC/PASSERELLE, colonne)
- [ ] Table plannings_pratiques en DB (titre, lieu, adresse, formateurId, dates samedis)
- [ ] Table creneaux_pratiques en DB (planningPratiqueId,- [x] Tables DB : formateurs, plannings_theoriques, creneaux_theoriques, plannings_pratiques, creneaux_pratiques
- [x] Migration DB (pnpm db:push)
- [x] Helpers DB : CRUD formateurs, plannings théoriques, créneaux théoriques, plannings pratiques, créneaux pratiques
- [x] Procédures tRPC : formateurs, planningsTheoriques, planningsPratiques (list/create/update/delete/getById/generatePdf)
- [x] Page Plannings : onglets Théorique / Pratique
- [x] Vue théorique : grille semaine (lundi-vendredi) avec modules, formateurs, couleurs par type de formation
- [x] Formulaire création planning théorique (formule jour/soir/weekend, dates, heures, créneaux par jour)
- [x] Vue pratique : créneaux horaires par samedi avec stagiaires assignés, lieu et formateur
- [x] Formulaire création planning pratique (dates samedis, lieu, formateur, créneaux avec stagiaires)
- [x] Export PDF planning théorique (format paysage, semaines groupées, couleurs par type)
- [x] Export PDF planning pratique (format paysage, créneaux + cases signature par date)
- [x] Tests vitest pour les procédures plannings (5 tests, 68 tests total)
## Phase 22 — Envoi plannings par email aux stagiaires

- [x] Procédure tRPC : planningsTheoriques.sendByEmail (génère PDF + envoie aux stagiaires sélectionnés)
- [x] Procédure tRPC : planningsPratiques.sendByEmail (génère PDF + envoie aux stagiaires sélectionnés)
- [x] Modal sélection stagiaires destinataires (multi-sélection avec recherche, tout sélectionner)
- [x] Bouton "Envoyer par email" dans la vue détail planning théorique
- [x] Bouton "Envoyer par email" dans la vue détail planning pratique
- [x] Email HTML professionnel avec PDF en pièce jointe (template dédié théorique/pratique)
- [x] Envoi groupé à plusieurs stagiaires en une fois (boucle séquentielle)
- [x] Toast confirmation envoi avec nombre de destinataires + avertissement sans email

## Phase 23 — Rendez-vous prospects, alertes/notifications et page Paramètres

- [x] Table rendez_vous en DB (prospectId, dateRdv, objet, notes, statut, rappelAvant)
- [x] Table parametres_notifications en DB (cle, libelle, categorie, actif, valeur, unite, canaux email/sms/app)
- [x] Migration DB (pnpm db:push)
- [x] Helpers DB : CRUD rendez-vous, stats RDV (today/overdue/upcoming), CRUD paramètres notifications
- [x] Procédures tRPC : rdv.list, create, update, delete, stats, today, overdue, upcoming
- [x] Procédures tRPC : parametres.list, upsert (avec auto-seed des défauts)
- [x] Onglet RDV dans le ProspectSlideOver : formulaire prise de RDV + liste des RDV du prospect
- [x] Affichage des prochains RDV dans la fiche prospect (onglet dédié)
- [x] KPI alertes sur le Dashboard : RDV du jour, RDV en retard, RDV à venir (7j)
- [ ] Notifications/alertes visuelles (badge cloche dans le header) — à implémenter ultérieurement
- [x] Page Paramètres dans la sidebar : 3 onglets (Apparence, Dashboard, Notifications)
- [x] Paramètres : délai relance prospects configurable
- [x] Paramètres : délai relance prospects sans réponse configurable
- [x] Paramètres : rappel avant RDV configurable
- [x] Paramètres : notifications email/SMS/app activables/désactivables par type
- [x] Tests vitest passés (68 tests, 12 fichiers)

## Phase 24 — Personnalisation CRM et Dashboard

- [x] Table preferences_utilisateur en DB (police, theme, glassEffect, darkMode, kpiStyle, kpiColors x4, notifRelance, notifRdv, delaiRelance, rappelRdv)
- [x] Migration DB (pnpm db:push)
- [x] Helpers DB : getPreferences, updatePreferences (avec auto-seed)
- [x] Procédures tRPC : preferences.get, preferences.update
- [x] Page Paramètres avec 3 onglets : Apparence, Dashboard, Notifications/Alertes
- [x] Section Apparence : choix police (Inter, Poppins, Roboto, Montserrat, Raleway, Nunito), thème (navy, emerald, violet, rose, amber, slate), glass effect, dark mode
- [x] Section Dashboard : 5 styles KPI (arrondi, compact, compteur, minimal, gradient) avec aperçu live, couleurs x4
- [x] Section Notifications : paramétrage relances, rappels RDV, délais, canaux email/SMS/app
- [x] Contexte React PreferencesProvider pour appliquer les préférences en temps réel
- [x] Application CSS variables dynamiques (police Google Fonts, couleurs thème, glass effect, dark mode)
- [x] Dashboard avec 5 styles KPI personnalisables + alertes RDV (jour, retard, à venir 7j)
- [x] Tests vitest passés (68 tests, 12 fichiers)
