ALTER TABLE `inscriptions_sessions` ADD `parcours` enum('initiale','passerelle','repassage') DEFAULT 'initiale';--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `categorie` enum('taxi','vtc') DEFAULT 'taxi';--> statement-breakpoint
ALTER TABLE `inscriptions_sessions` ADD `zone` varchar(8);