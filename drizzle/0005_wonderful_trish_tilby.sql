CREATE TABLE `document_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(256) NOT NULL,
	`slug` varchar(128) NOT NULL,
	`bloc` enum('inscription','intermediaire','final') NOT NULL,
	`description` text,
	`contenuHtml` text NOT NULL,
	`champsDynamiques` json,
	`mentionsQualiopi` text,
	`isSystem` boolean NOT NULL DEFAULT true,
	`actif` boolean NOT NULL DEFAULT true,
	`ordre` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `document_templates_id` PRIMARY KEY(`id`),
	CONSTRAINT `document_templates_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `documents` MODIFY COLUMN `type` enum('convention','emargement','attestation','contrat','bulletin_inscription','convocation','reglement_interieur','programme','livret_accueil','evaluation','attestation_assiduite','attestation_competences','certificat_realisation','questionnaire_satisfaction','bilan_pedagogique','autre') NOT NULL;--> statement-breakpoint
ALTER TABLE `documents` ADD `templateId` int;--> statement-breakpoint
ALTER TABLE `documents` ADD `bloc` enum('inscription','intermediaire','final') DEFAULT 'inscription' NOT NULL;--> statement-breakpoint
ALTER TABLE `documents` ADD CONSTRAINT `documents_templateId_document_templates_id_fk` FOREIGN KEY (`templateId`) REFERENCES `document_templates`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `documents` ADD CONSTRAINT `documents_stagiaireId_stagiaires_id_fk` FOREIGN KEY (`stagiaireId`) REFERENCES `stagiaires`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `documents` ADD CONSTRAINT `documents_sessionId_sessions_id_fk` FOREIGN KEY (`sessionId`) REFERENCES `sessions`(`id`) ON DELETE set null ON UPDATE no action;