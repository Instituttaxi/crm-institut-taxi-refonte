ALTER TABLE `inscriptions_sessions` MODIFY COLUMN `statutCMA` varchar(64) DEFAULT 'non_initie';--> statement-breakpoint
ALTER TABLE `stagiaires` MODIFY COLUMN `statutCMA` varchar(64) NOT NULL DEFAULT 'non_initie';--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `numeroCMA`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `dateEnvoiCMA`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `dateValidationCMA`;--> statement-breakpoint
ALTER TABLE `stagiaires` DROP COLUMN `numeroCMA`;--> statement-breakpoint
ALTER TABLE `stagiaires` DROP COLUMN `dateEnvoiCMA`;--> statement-breakpoint
ALTER TABLE `stagiaires` DROP COLUMN `dateValidationCMA`;