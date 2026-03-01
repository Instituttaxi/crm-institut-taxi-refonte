CREATE TABLE `prospect_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dossierId` int NOT NULL,
	`prospectId` int NOT NULL,
	`documentType` varchar(200) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`mimeType` varchar(100),
	`fileSize` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prospect_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prospect_dossier_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prospectId` int NOT NULL,
	`token` varchar(64) NOT NULL,
	`formation` varchar(100),
	`documentsRequis` json,
	`message` text,
	`flyerUrl` text,
	`expiresAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prospect_dossier_links_id` PRIMARY KEY(`id`),
	CONSTRAINT `prospect_dossier_links_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
ALTER TABLE `prospect_documents` ADD CONSTRAINT `prospect_documents_dossierId_prospect_dossier_links_id_fk` FOREIGN KEY (`dossierId`) REFERENCES `prospect_dossier_links`(`id`) ON DELETE cascade ON UPDATE no action;