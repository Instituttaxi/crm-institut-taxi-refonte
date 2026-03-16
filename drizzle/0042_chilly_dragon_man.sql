CREATE TABLE `modeles_emails` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(256) NOT NULL,
	`categorie` enum('financement','cma','convocation','relance','autre') NOT NULL DEFAULT 'autre',
	`objet` varchar(512) NOT NULL,
	`corps` text NOT NULL,
	`variables` json,
	`isSystem` boolean NOT NULL DEFAULT false,
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `modeles_emails_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notes_cma` (
	`id` int AUTO_INCREMENT NOT NULL,
	`inscriptionId` int NOT NULL,
	`auteur` varchar(128),
	`contenu` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notes_cma_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `paiements_inscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`inscriptionId` int NOT NULL,
	`date` varchar(32) NOT NULL,
	`montant` decimal(10,2) NOT NULL,
	`mode` varchar(64) NOT NULL,
	`ref` varchar(128),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `paiements_inscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `numeroDossierCPF` varchar(64);--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `dateEntreeFormation` varchar(32);--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `dateSortieFormation` varchar(32);--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `notifEntreeCPF` varchar(32);--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `notifSortieCPF` varchar(32);--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `commentaireFinancement` text;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `commentaireCMA` text;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `dateFinValiditeAttestation` varchar(32);--> statement-breakpoint
ALTER TABLE `stagiaires` ADD `genre` enum('M','F');--> statement-breakpoint
ALTER TABLE `stagiaires` ADD `situationPro` varchar(128);--> statement-breakpoint
ALTER TABLE `stagiaires` ADD `dateFinValiditeCarte` varchar(32);--> statement-breakpoint
ALTER TABLE `notes_cma` ADD CONSTRAINT `notes_cma_inscriptionId_inscriptions_sessions_id_fk` FOREIGN KEY (`inscriptionId`) REFERENCES `inscriptions_sessions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `paiements_inscriptions` ADD CONSTRAINT `paiements_inscriptions_inscriptionId_inscriptions_sessions_id_fk` FOREIGN KEY (`inscriptionId`) REFERENCES `inscriptions_sessions`(`id`) ON DELETE cascade ON UPDATE no action;