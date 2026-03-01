CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('convention','emargement','attestation','contrat','autre') NOT NULL,
	`stagiaireId` int,
	`sessionId` int,
	`titre` varchar(255) NOT NULL,
	`pdfUrl` text,
	`statut` enum('brouillon','genere','signe','archive') NOT NULL DEFAULT 'brouillon',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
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
CREATE TABLE `programmes_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`titre` varchar(255) NOT NULL,
	`objectifs` text,
	`contenu` text,
	`dureeHeures` int,
	`typeFormation` enum('taxi','vtc','passerelle','autre') NOT NULL DEFAULT 'taxi',
	`referenceReglementaire` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `programmes_sessions_id` PRIMARY KEY(`id`)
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
