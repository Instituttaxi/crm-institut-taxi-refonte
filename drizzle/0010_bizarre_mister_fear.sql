ALTER TABLE `prospects` ADD `adresse` text;--> statement-breakpoint
ALTER TABLE `prospects` ADD `codePostal` varchar(10);--> statement-breakpoint
ALTER TABLE `stagiaires` ADD `adresse` text;--> statement-breakpoint
ALTER TABLE `stagiaires` ADD `codePostal` varchar(10);--> statement-breakpoint
ALTER TABLE `users` ADD `passwordHash` varchar(255);