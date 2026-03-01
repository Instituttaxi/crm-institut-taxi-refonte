CREATE TABLE `sms_config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provider` enum('twilio','vonage','ovh','free_mobile','autre') DEFAULT 'twilio',
	`apiKey` varchar(512),
	`apiSecret` varchar(512),
	`senderNumber` varchar(20),
	`actif` boolean DEFAULT false,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sms_config_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `smtp_config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`host` varchar(255),
	`port` int DEFAULT 587,
	`secure` boolean DEFAULT false,
	`user` varchar(255),
	`pass` varchar(512),
	`fromEmail` varchar(320),
	`fromName` varchar(128),
	`actif` boolean DEFAULT false,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `smtp_config_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `avatar` text;--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `poste` varchar(128);