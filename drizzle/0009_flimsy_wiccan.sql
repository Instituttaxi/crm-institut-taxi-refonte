CREATE TABLE `rdv_notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`relanceId` int NOT NULL,
	`prospectId` int NOT NULL,
	`type` varchar(32) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'pending',
	`scheduledFor` timestamp NOT NULL,
	`sentAt` timestamp,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rdv_notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `rdv_notifications` ADD CONSTRAINT `rdv_notifications_relanceId_relance_history_id_fk` FOREIGN KEY (`relanceId`) REFERENCES `relance_history`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `rdv_notifications` ADD CONSTRAINT `rdv_notifications_prospectId_prospects_id_fk` FOREIGN KEY (`prospectId`) REFERENCES `prospects`(`id`) ON DELETE cascade ON UPDATE no action;