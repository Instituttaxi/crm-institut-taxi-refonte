CREATE TABLE `preferences_utilisateur` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`police` varchar(64) DEFAULT 'Inter',
	`theme` varchar(64) DEFAULT 'navy',
	`glassEffect` boolean DEFAULT false,
	`darkMode` boolean DEFAULT false,
	`kpiStyle` varchar(32) DEFAULT 'arrondi',
	`kpiColor1` varchar(64) DEFAULT 'oklch(0.40 0.15 240)',
	`kpiColor2` varchar(64) DEFAULT 'oklch(0.40 0.15 145)',
	`kpiColor3` varchar(64) DEFAULT 'oklch(0.50 0.17 70)',
	`kpiColor4` varchar(64) DEFAULT 'oklch(0.40 0.12 270)',
	`notifRelanceActif` boolean DEFAULT true,
	`notifRdvActif` boolean DEFAULT true,
	`delaiRelanceJours` int DEFAULT 3,
	`rappelRdvMinutes` int DEFAULT 60,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `preferences_utilisateur_id` PRIMARY KEY(`id`)
);
