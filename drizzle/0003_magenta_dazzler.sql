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
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `factures_id` PRIMARY KEY(`id`),
	CONSTRAINT `factures_numero_unique` UNIQUE(`numero`)
);
--> statement-breakpoint
ALTER TABLE `factures` ADD CONSTRAINT `factures_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE set null ON UPDATE no action;