CREATE TABLE `relances_stagiaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stagiaireId` int NOT NULL,
	`inscriptionId` int,
	`type` varchar(32) NOT NULL,
	`sujet` varchar(256) NOT NULL,
	`corps` text NOT NULL,
	`envoyeA` varchar(320) NOT NULL,
	`auteur` varchar(128),
	`statut` varchar(32) NOT NULL DEFAULT 'envoye',
	`erreurMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `relances_stagiaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `relances_stagiaires` ADD CONSTRAINT `relances_stagiaires_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE cascade ON UPDATE no action;