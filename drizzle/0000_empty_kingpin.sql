CREATE TABLE `creneaux_pratiques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`planningPratiqueId` int NOT NULL,
	`heureDebut` varchar(8) NOT NULL,
	`heureFin` varchar(8) NOT NULL,
	`stagiaireId` int,
	`stagiaireNom` varchar(256),
	`stagiairePrenom` varchar(256),
	`intitule` enum('vtc','taxi','taxi_vtc') NOT NULL DEFAULT 'vtc',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `creneaux_pratiques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `creneaux_theoriques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`planningId` int NOT NULL,
	`date` varchar(32) NOT NULL,
	`jour` varchar(16) NOT NULL,
	`module` varchar(128) NOT NULL,
	`formateur` varchar(128) NOT NULL,
	`formationType` enum('taxi_vtc','taxi','vtc','passerelle') NOT NULL DEFAULT 'taxi_vtc',
	`colonne` enum('principale','secondaire') NOT NULL DEFAULT 'principale',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `creneaux_theoriques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('convention','emargement','attestation','contrat','autre') NOT NULL,
	`stagiaireId` int,
	`sessionId` int,
	`titre` varchar(255) NOT NULL,
	`pdfUrl` text,
	`statut` enum('brouillon','genere','signe','archive') NOT NULL DEFAULT 'brouillon',
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `factures` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero` varchar(32) NOT NULL,
	`type` enum('devis','facture') NOT NULL DEFAULT 'facture',
	`statut` varchar(32) NOT NULL DEFAULT 'Brouillon',
	`stagiaireId` int,
	`nomClient` varchar(256) NOT NULL,
	`emailClient` varchar(320),
	`adresseClient` text,
	`lignes` json NOT NULL,
	`remise` decimal(5,2) DEFAULT '0',
	`totalHT` decimal(10,2) NOT NULL,
	`totalTVA` decimal(10,2) NOT NULL,
	`totalTTC` decimal(10,2) NOT NULL,
	`dateEmission` varchar(32) NOT NULL,
	`dateEcheance` varchar(32),
	`notes` text,
	`pdfUrl` text,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `factures_id` PRIMARY KEY(`id`),
	CONSTRAINT `factures_numero_unique` UNIQUE(`numero`)
);
--> statement-breakpoint
CREATE TABLE `formateurs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(128) NOT NULL,
	`telephone` varchar(32),
	`email` varchar(320),
	`specialite` varchar(256),
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `formateurs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `formations_catalogue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(256) NOT NULL,
	`type` enum('taxi_initial','vtc_initial','passerelle_vtc','passerelle_taxi','recyclage','autre') NOT NULL,
	`dureeHeures` int NOT NULL DEFAULT 0,
	`prixHT` decimal(10,2) NOT NULL DEFAULT '0.00',
	`description` text,
	`prerequis` text,
	`modalite` enum('presentiel','distanciel','hybride') DEFAULT 'presentiel',
	`objectifs` text,
	`certificationVisee` varchar(256),
	`actif` boolean NOT NULL DEFAULT true,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `formations_catalogue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inscriptions_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`stagiaireId` int NOT NULL,
	`present` boolean NOT NULL DEFAULT false,
	`statutPresence` varchar(64) NOT NULL DEFAULT 'Inscrit',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inscriptions_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organisme_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(255),
	`siret` varchar(20),
	`nda` varchar(50),
	`adresse` text,
	`codePostal` varchar(10),
	`ville` varchar(100),
	`telephone` varchar(20),
	`email` varchar(255),
	`siteWeb` varchar(255),
	`logoUrl` text,
	`tamponsUrl` text,
	`signatureUrl` text,
	`tvaIntracommunautaire` varchar(30),
	`iban` varchar(50),
	`bic` varchar(20),
	`mentionsLegales` text,
	`certifications` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organisme_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `paiements_stagiaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stagiaireId` int NOT NULL,
	`date` varchar(32) NOT NULL,
	`montant` decimal(10,2) NOT NULL,
	`mode` varchar(64) NOT NULL,
	`ref` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `paiements_stagiaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `partenaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`categorie` enum('cabinet_comptable','assurance','medecin','prefecture','auto_ecole','banque','avocat','autre') NOT NULL,
	`nom` varchar(256) NOT NULL,
	`contact` varchar(256),
	`telephone` varchar(32),
	`email` varchar(320),
	`adresse` text,
	`codePostal` varchar(10),
	`ville` varchar(128),
	`siteWeb` varchar(512),
	`specialite` varchar(256),
	`tarifs` text,
	`horaires` varchar(256),
	`notes` text,
	`recommande` boolean NOT NULL DEFAULT false,
	`actif` boolean NOT NULL DEFAULT true,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `partenaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `plannings_pratiques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titre` varchar(256) NOT NULL,
	`lieu` varchar(256),
	`adresse` text,
	`formateurNom` varchar(128),
	`formateurTelephone` varchar(32),
	`dureeCreneauMinutes` int NOT NULL DEFAULT 60,
	`dates` json NOT NULL,
	`notes` text,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `plannings_pratiques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `plannings_theoriques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titre` varchar(256) NOT NULL,
	`formule` enum('jour','soir','weekend') NOT NULL,
	`dateDebut` varchar(32) NOT NULL,
	`dateFin` varchar(32) NOT NULL,
	`heureDebut` varchar(8) NOT NULL,
	`heureFin` varchar(8) NOT NULL,
	`notes` text,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `plannings_theoriques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `preferences_utilisateur` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`police` varchar(64) DEFAULT 'Inter',
	`theme` varchar(64) DEFAULT 'navy',
	`glassEffect` boolean DEFAULT false,
	`darkMode` boolean DEFAULT false,
	`kpiStyle` varchar(64) DEFAULT 'arrondi',
	`kpiColor1` varchar(64) DEFAULT 'oklch(0.40 0.15 240)',
	`kpiColor2` varchar(64) DEFAULT 'oklch(0.40 0.15 145)',
	`kpiColor3` varchar(64) DEFAULT 'oklch(0.50 0.17 70)',
	`kpiColor4` varchar(64) DEFAULT 'oklch(0.40 0.12 270)',
	`notifRelanceActif` boolean DEFAULT true,
	`notifRdvActif` boolean DEFAULT true,
	`delaiRelanceJours` int DEFAULT 3,
	`rappelRdvMinutes` int DEFAULT 60,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `preferences_utilisateur_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `programmes_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`titre` varchar(255) NOT NULL,
	`objectifs` text,
	`contenu` text,
	`dureeHeures` int,
	`typeFormation` enum('taxi','vtc','passerelle','autre') NOT NULL DEFAULT 'taxi',
	`referenceReglementaire` text,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `programmes_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prospects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(128) NOT NULL,
	`prenom` varchar(128),
	`phone` varchar(32) NOT NULL,
	`email` varchar(320),
	`ville` varchar(128),
	`source` varchar(64) NOT NULL,
	`commercial` varchar(128),
	`formation` varchar(128),
	`statut` varchar(64) NOT NULL DEFAULT 'Nouveau',
	`priorite` enum('haute','moyenne','basse') NOT NULL DEFAULT 'moyenne',
	`relance` varchar(32) DEFAULT 'J+1',
	`nbRelances` int NOT NULL DEFAULT 0,
	`nbRepositionnements` int NOT NULL DEFAULT 0,
	`notes` text,
	`customFields` json,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `prospects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `questions_qcm` (
	`id` int AUTO_INCREMENT NOT NULL,
	`programmeId` int,
	`module` varchar(255),
	`question` text NOT NULL,
	`choixA` text NOT NULL,
	`choixB` text NOT NULL,
	`choixC` text,
	`choixD` text,
	`bonneReponse` enum('A','B','C','D') NOT NULL,
	`explication` text,
	`difficulte` enum('facile','moyen','difficile') DEFAULT 'moyen',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `questions_qcm_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titre` varchar(256) NOT NULL,
	`typeFormation` varchar(128) NOT NULL,
	`dateDebut` varchar(32) NOT NULL,
	`dateFin` varchar(32) NOT NULL,
	`heureDebut` varchar(8) DEFAULT '08:00',
	`heureFin` varchar(8) DEFAULT '17:00',
	`lieu` varchar(256),
	`formateur` varchar(128),
	`capaciteMax` int NOT NULL DEFAULT 12,
	`statut` varchar(64) NOT NULL DEFAULT 'Planifiée',
	`notes` text,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sms_config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provider` enum('twilio','vonage','ovh','free_mobile') NOT NULL DEFAULT 'twilio',
	`apiKey` varchar(512) NOT NULL DEFAULT '',
	`apiSecret` varchar(512) NOT NULL DEFAULT '',
	`senderNumber` varchar(32) NOT NULL DEFAULT '',
	`actif` boolean NOT NULL DEFAULT false,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sms_config_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `smtp_config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`host` varchar(256) NOT NULL DEFAULT '',
	`port` int NOT NULL DEFAULT 587,
	`secure` boolean NOT NULL DEFAULT true,
	`user` varchar(256) NOT NULL DEFAULT '',
	`pass` varchar(512) NOT NULL DEFAULT '',
	`fromEmail` varchar(320) NOT NULL DEFAULT '',
	`fromName` varchar(256) NOT NULL DEFAULT '',
	`actif` boolean NOT NULL DEFAULT false,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `smtp_config_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sous_fiches_stagiaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stagiaireId` int NOT NULL,
	`sessionId` int,
	`type` enum('positionnement','evaluation_mi','evaluation_fin','satisfaction') NOT NULL,
	`score` int,
	`nbBonnesReponses` int,
	`nbQuestions` int,
	`reponses` text,
	`commentaire` text,
	`passedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sous_fiches_stagiaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stagiaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(128) NOT NULL,
	`prenom` varchar(128),
	`phone` varchar(32) NOT NULL,
	`email` varchar(320),
	`ville` varchar(128),
	`formation` varchar(128),
	`financement` varchar(64) NOT NULL DEFAULT '—',
	`montantTotal` decimal(10,2) DEFAULT '0',
	`statutCMA` varchar(64) NOT NULL DEFAULT 'Non initié',
	`numeroCMA` varchar(64),
	`datePaiementCMA` varchar(32),
	`dateEnvoiCMA` varchar(32),
	`dateValidationCMA` varchar(32),
	`notes` text,
	`customFields` json,
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stagiaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	`avatar` text,
	`phone` varchar(32),
	`poste` varchar(128),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
--> statement-breakpoint
ALTER TABLE `creneaux_pratiques` ADD CONSTRAINT `creneaux_pratiques_planningPratiqueId_plannings_pratiques_id_fk` FOREIGN KEY (`planningPratiqueId`) REFERENCES `plannings_pratiques`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `creneaux_pratiques` ADD CONSTRAINT `creneaux_pratiques_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `creneaux_theoriques` ADD CONSTRAINT `creneaux_theoriques_planningId_plannings_theoriques_id_fk` FOREIGN KEY (`planningId`) REFERENCES `plannings_theoriques`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `factures` ADD CONSTRAINT `factures_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD CONSTRAINT `inscriptions_sessions_sessionId_sessions_id_fk` FOREIGN KEY (`sessionId`) REFERENCES `sessions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD CONSTRAINT `inscriptions_sessions_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `paiements_stagiaires` ADD CONSTRAINT `paiements_stagiaires_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `preferences_utilisateur` ADD CONSTRAINT `preferences_utilisateur_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;