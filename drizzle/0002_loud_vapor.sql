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
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD CONSTRAINT `inscriptions_sessions_sessionId_sessions_id_fk` FOREIGN KEY (`sessionId`) REFERENCES `sessions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD CONSTRAINT `inscriptions_sessions_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE cascade ON UPDATE no action;