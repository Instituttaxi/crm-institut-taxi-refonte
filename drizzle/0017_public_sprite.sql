CREATE TABLE `rdv_stagiaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stagiaireId` int NOT NULL,
	`date` varchar(20) NOT NULL,
	`heure` varchar(10),
	`type` varchar(64) NOT NULL DEFAULT 'telephone',
	`notes` text,
	`statut` varchar(32) NOT NULL DEFAULT 'prevu',
	`auteur` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rdv_stagiaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `rdv_stagiaires` ADD CONSTRAINT `rdv_stagiaires_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE cascade ON UPDATE no action;