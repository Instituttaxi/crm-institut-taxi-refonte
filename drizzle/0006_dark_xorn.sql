ALTER TABLE `organisme_settings` ADD `agrementPrefectoral` varchar(100);--> statement-breakpoint
ALTER TABLE `organisme_settings` ADD `organismeCertificateur` varchar(255);--> statement-breakpoint
ALTER TABLE `organisme_settings` ADD `dateCertification` varchar(20);--> statement-breakpoint
ALTER TABLE `organisme_settings` ADD `dateValiditeCertification` varchar(20);--> statement-breakpoint
ALTER TABLE `organisme_settings` ADD `numeroCertificat` varchar(100);--> statement-breakpoint
ALTER TABLE `organisme_settings` ADD `qualiopiActif` boolean DEFAULT false;