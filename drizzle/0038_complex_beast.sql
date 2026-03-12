ALTER TABLE `inscriptions_sessions` ADD `statutFinancement` enum('en_attente','valide','refuse') DEFAULT 'en_attente' NOT NULL;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `statutCMA` varchar(64) DEFAULT 'Non initié';--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `statutDossier` enum('incomplet','complet','en_cours') DEFAULT 'incomplet' NOT NULL;