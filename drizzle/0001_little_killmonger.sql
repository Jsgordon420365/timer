CREATE TABLE `timers` (
	`id` varchar(64) NOT NULL,
	`type` enum('stopwatch','countdown') NOT NULL,
	`startedAt` timestamp NOT NULL,
	`startValue` int NOT NULL,
	`elapsedMs` int NOT NULL DEFAULT 0,
	`isPaused` boolean NOT NULL DEFAULT false,
	`pausedAt` timestamp,
	`isMuted` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `timers_id` PRIMARY KEY(`id`)
);
