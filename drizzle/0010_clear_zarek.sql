CREATE TABLE `preferences_utilisateur` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`police` varchar(64) NOT NULL DEFAULT 'Inter',
	`theme` varchar(64) NOT NULL DEFAULT 'navy',
	`glassEffect` boolean NOT NULL DEFAULT true,
	`darkMode` boolean NOT NULL DEFAULT false,
	`kpiStyle` varchar(32) NOT NULL DEFAULT 'arrondi',
	`kpiColor1` varchar(64) NOT NULL DEFAULT 'oklch(0.40 0.15 240)',
	`kpiColor2` varchar(64) NOT NULL DEFAULT 'oklch(0.40 0.15 145)',
	`kpiColor3` varchar(64) NOT NULL DEFAULT 'oklch(0.50 0.17 70)',
	`kpiColor4` varchar(64) NOT NULL DEFAULT 'oklch(0.40 0.12 270)',
	`notifRelanceActif` boolean NOT NULL DEFAULT true,
	`notifRdvActif` boolean NOT NULL DEFAULT true,
	`delaiRelanceJours` int NOT NULL DEFAULT 3,
	`rappelRdvMinutes` int NOT NULL DEFAULT 60,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `preferences_utilisateur_id` PRIMARY KEY(`id`)
);
