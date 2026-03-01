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
ALTER TABLE `creneaux_pratiques` ADD CONSTRAINT `creneaux_pratiques_planningPratiqueId_plannings_pratiques_id_fk` FOREIGN KEY (`planningPratiqueId`) REFERENCES `plannings_pratiques`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `creneaux_pratiques` ADD CONSTRAINT `creneaux_pratiques_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `creneaux_theoriques` ADD CONSTRAINT `creneaux_theoriques_planningId_plannings_theoriques_id_fk` FOREIGN KEY (`planningId`) REFERENCES `plannings_theoriques`(`id`) ON DELETE cascade ON UPDATE no action;