CREATE TABLE `ia_conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`role` enum('user','assistant','system') NOT NULL,
	`content` text NOT NULL,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ia_conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ia_memory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`categorie` enum('process','tarif','template','preference','contact','autre') NOT NULL DEFAULT 'autre',
	`cle` varchar(256) NOT NULL,
	`contenu` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ia_memory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `ia_conversations` ADD CONSTRAINT `ia_conversations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;