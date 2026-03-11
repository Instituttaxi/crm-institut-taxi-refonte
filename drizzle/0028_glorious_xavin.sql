ALTER TABLE `creneaux_pratiques` ADD `inscriptionSessionId` int;--> statement-breakpoint
ALTER TABLE `documents` ADD `inscriptionSessionId` int;--> statement-breakpoint
ALTER TABLE `factures` ADD `inscriptionSessionId` int;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `typeCandidat` enum('FORMATION','PASSERELLE','REPASSAGE') DEFAULT 'FORMATION' NOT NULL;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `formation` enum('TAXI','PASSERELLE_TAXI','VTC','PASSERELLE_VTC','FCO_TAXI','FCO_VTC','MOBILITE') DEFAULT 'TAXI' NOT NULL;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `zoneTaxi` varchar(10);--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `formuleInscription` enum('JOUR','SOIR','WEEKEND') DEFAULT 'JOUR' NOT NULL;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `financement` varchar(64);--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `statutInscription` enum('EN_ATTENTE','CONFIRMEE','TERMINEE','ANNULEE') DEFAULT 'EN_ATTENTE' NOT NULL;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `dateInscription` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `paiements_stagiaires` ADD `inscriptionSessionId` int;--> statement-breakpoint
ALTER TABLE `sous_fiches_stagiaires` ADD `inscriptionSessionId` int;--> statement-breakpoint
ALTER TABLE `creneaux_pratiques` ADD CONSTRAINT `creneaux_pratiques_inscriptionSessionId_inscriptions_sessions_id_fk` FOREIGN KEY (`inscriptionSessionId`) REFERENCES `inscriptions_sessions`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `documents` ADD CONSTRAINT `documents_inscriptionSessionId_inscriptions_sessions_id_fk` FOREIGN KEY (`inscriptionSessionId`) REFERENCES `inscriptions_sessions`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `factures` ADD CONSTRAINT `factures_inscriptionSessionId_inscriptions_sessions_id_fk` FOREIGN KEY (`inscriptionSessionId`) REFERENCES `inscriptions_sessions`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `paiements_stagiaires` ADD CONSTRAINT `paiements_stagiaires_inscriptionSessionId_inscriptions_sessions_id_fk` FOREIGN KEY (`inscriptionSessionId`) REFERENCES `inscriptions_sessions`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sous_fiches_stagiaires` ADD CONSTRAINT `sous_fiches_stagiaires_inscriptionSessionId_inscriptions_sessions_id_fk` FOREIGN KEY (`inscriptionSessionId`) REFERENCES `inscriptions_sessions`(`id`) ON DELETE set null ON UPDATE no action;