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
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `prospects_id` PRIMARY KEY(`id`)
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
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stagiaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `paiements_stagiaires` ADD CONSTRAINT `paiements_stagiaires_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE cascade ON UPDATE no action;