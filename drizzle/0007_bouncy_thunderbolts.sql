CREATE TABLE `relance_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prospectId` int NOT NULL,
	`type` varchar(64) NOT NULL,
	`motif` varchar(200),
	`notes` text,
	`resultat` varchar(64),
	`auteur` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `relance_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `relance_history` ADD CONSTRAINT `relance_history_prospectId_prospects_id_fk` FOREIGN KEY (`prospectId`) REFERENCES `prospects`(`id`) ON DELETE cascade ON UPDATE no action;