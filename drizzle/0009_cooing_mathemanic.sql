CREATE TABLE `parametres_notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cle` varchar(128) NOT NULL,
	`libelle` varchar(256) NOT NULL,
	`categorie` enum('relance_prospect','rappel_rdv','suivi_stagiaire','alerte_session','general') NOT NULL,
	`actif` boolean NOT NULL DEFAULT true,
	`valeur` varchar(256) NOT NULL,
	`unite` enum('minutes','heures','jours') NOT NULL DEFAULT 'jours',
	`canalEmail` boolean NOT NULL DEFAULT true,
	`canalSms` boolean NOT NULL DEFAULT false,
	`canalApp` boolean NOT NULL DEFAULT true,
	`description` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parametres_notifications_id` PRIMARY KEY(`id`),
	CONSTRAINT `parametres_notifications_cle_unique` UNIQUE(`cle`)
);
--> statement-breakpoint
CREATE TABLE `rendez_vous` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prospectId` int NOT NULL,
	`dateRdv` timestamp NOT NULL,
	`objet` varchar(256) NOT NULL,
	`notes` text,
	`statut` enum('planifie','confirme','effectue','annule','reporte') NOT NULL DEFAULT 'planifie',
	`rappelAvant` enum('15min','30min','1h','2h','24h','48h') DEFAULT '1h',
	`rappelEnvoye` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rendez_vous_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `rendez_vous` ADD CONSTRAINT `rendez_vous_prospectId_prospects_id_fk` FOREIGN KEY (`prospectId`) REFERENCES `prospects`(`id`) ON DELETE cascade ON UPDATE no action;