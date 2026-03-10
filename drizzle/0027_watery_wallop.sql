CREATE TABLE `document_numerotation` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prefix` varchar(16) NOT NULL,
	`annee` int NOT NULL,
	`compteur` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `document_numerotation_id` PRIMARY KEY(`id`)
);
