DROP TABLE `document_numerotation`;--> statement-breakpoint
ALTER TABLE `creneaux_pratiques` DROP FOREIGN KEY `creneaux_pratiques_inscriptionSessionId_inscriptions_sessions_id_fk`;
--> statement-breakpoint
ALTER TABLE `documents` DROP FOREIGN KEY `documents_inscriptionSessionId_inscriptions_sessions_id_fk`;
--> statement-breakpoint
ALTER TABLE `factures` DROP FOREIGN KEY `factures_inscriptionSessionId_inscriptions_sessions_id_fk`;
--> statement-breakpoint
ALTER TABLE `paiements_stagiaires` DROP FOREIGN KEY `paiements_stagiaires_inscriptionSessionId_inscriptions_sessions_id_fk`;
--> statement-breakpoint
ALTER TABLE `sous_fiches_stagiaires` DROP FOREIGN KEY `sous_fiches_stagiaires_inscriptionSessionId_inscriptions_sessions_id_fk`;
--> statement-breakpoint
ALTER TABLE `creneaux_pratiques` DROP COLUMN `inscriptionSessionId`;--> statement-breakpoint
ALTER TABLE `documents` DROP COLUMN `inscriptionSessionId`;--> statement-breakpoint
ALTER TABLE `factures` DROP COLUMN `inscriptionSessionId`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `typeCandidat`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `formation`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `zoneTaxi`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `formuleInscription`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `financement`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `statutInscription`;--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` DROP COLUMN `dateInscription`;--> statement-breakpoint
ALTER TABLE `paiements_stagiaires` DROP COLUMN `inscriptionSessionId`;--> statement-breakpoint
ALTER TABLE `sous_fiches_stagiaires` DROP COLUMN `inscriptionSessionId`;