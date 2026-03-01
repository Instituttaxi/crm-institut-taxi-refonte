CREATE TABLE `formations_catalogue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(256) NOT NULL,
	`type` enum('taxi_initial','vtc_initial','passerelle_vtc','passerelle_taxi','recyclage','autre') NOT NULL,
	`dureeHeures` int NOT NULL DEFAULT 0,
	`prixHT` decimal(10,2) NOT NULL DEFAULT '0.00',
	`description` text,
	`prerequis` text,
	`modalite` enum('presentiel','distanciel','hybride') DEFAULT 'presentiel',
	`objectifs` text,
	`certificationVisee` varchar(256),
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `formations_catalogue_id` PRIMARY KEY(`id`)
);
