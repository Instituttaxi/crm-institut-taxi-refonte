ALTER TABLE `inscriptions_sessions` ADD `statut` enum('actif','annule') DEFAULT 'actif' NOT NULL;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `montantTotal` decimal(10,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `montantPaye` decimal(10,2) DEFAULT '0';