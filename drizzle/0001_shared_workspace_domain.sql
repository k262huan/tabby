CREATE TABLE `expenseSplits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`expenseId` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`amountCents` int unsigned NOT NULL,
	`percentageBasisPoints` int unsigned,
	CONSTRAINT `expenseSplits_id` PRIMARY KEY(`id`),
	CONSTRAINT `expense_splits_expense_user_uq` UNIQUE(`expenseId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` varchar(36) NOT NULL,
	`groupId` varchar(36) NOT NULL,
	`createdBy` int NOT NULL,
	`payerId` int NOT NULL,
	`description` varchar(240) NOT NULL,
	`amountCents` int unsigned NOT NULL,
	`currency` char(3) NOT NULL,
	`expenseDate` date NOT NULL,
	`category` varchar(32) NOT NULL DEFAULT 'other',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `groupInvitations` (
	`id` varchar(36) NOT NULL,
	`groupId` varchar(36) NOT NULL,
	`createdBy` int NOT NULL,
	`tokenHash` char(64) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`revokedAt` timestamp,
	`acceptedBy` int,
	`acceptedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `groupInvitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `groupInvitations_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `groupMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`role` enum('owner','admin','member') NOT NULL DEFAULT 'member',
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`leftAt` timestamp,
	CONSTRAINT `groupMembers_id` PRIMARY KEY(`id`),
	CONSTRAINT `group_members_group_user_uq` UNIQUE(`groupId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `groups` (
	`id` varchar(36) NOT NULL,
	`createdBy` int NOT NULL,
	`name` varchar(80) NOT NULL,
	`emoji` varchar(32) NOT NULL DEFAULT '👥',
	`type` varchar(32) NOT NULL DEFAULT 'Other',
	`format` enum('temporary','ongoing') NOT NULL DEFAULT 'ongoing',
	`description` varchar(1000),
	`currency` char(3) NOT NULL DEFAULT 'CAD',
	`archivedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`kind` enum('group_invitation','payment_confirmation','payment_confirmed','payment_rejected','payment_cancelled') NOT NULL,
	`title` varchar(160) NOT NULL,
	`body` varchar(500) NOT NULL,
	`referenceType` varchar(32),
	`referenceId` varchar(36),
	`dedupeKey` char(64) NOT NULL,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`),
	CONSTRAINT `notifications_dedupeKey_unique` UNIQUE(`dedupeKey`)
);
--> statement-breakpoint
CREATE TABLE `settlementAllocations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchId` varchar(36) NOT NULL,
	`groupId` varchar(36) NOT NULL,
	`amountCents` int unsigned NOT NULL,
	CONSTRAINT `settlementAllocations_id` PRIMARY KEY(`id`),
	CONSTRAINT `settlement_allocations_batch_group_uq` UNIQUE(`batchId`,`groupId`)
);
--> statement-breakpoint
CREATE TABLE `settlementBatches` (
	`id` varchar(36) NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int NOT NULL,
	`currency` char(3) NOT NULL,
	`totalCents` int unsigned NOT NULL,
	`status` enum('pending','confirmed','rejected','cancelled') NOT NULL DEFAULT 'pending',
	`paymentMethod` varchar(80),
	`note` text,
	`decisionReason` text,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`confirmedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settlementBatches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settlementStatusHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchId` varchar(36) NOT NULL,
	`actorId` int NOT NULL,
	`previousStatus` enum('pending','confirmed','rejected','cancelled'),
	`newStatus` enum('pending','confirmed','rejected','cancelled') NOT NULL,
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `settlementStatusHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `preferredCurrency` char(3) DEFAULT 'CAD' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` varchar(2048);--> statement-breakpoint
ALTER TABLE `expenseSplits` ADD CONSTRAINT `expenseSplits_expenseId_expenses_id_fk` FOREIGN KEY (`expenseId`) REFERENCES `expenses`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `expenseSplits` ADD CONSTRAINT `expenseSplits_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_groupId_groups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_payerId_users_id_fk` FOREIGN KEY (`payerId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groupInvitations` ADD CONSTRAINT `groupInvitations_groupId_groups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groupInvitations` ADD CONSTRAINT `groupInvitations_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groupInvitations` ADD CONSTRAINT `groupInvitations_acceptedBy_users_id_fk` FOREIGN KEY (`acceptedBy`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groupMembers` ADD CONSTRAINT `groupMembers_groupId_groups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groupMembers` ADD CONSTRAINT `groupMembers_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groups` ADD CONSTRAINT `groups_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `settlementAllocations` ADD CONSTRAINT `settlementAllocations_batchId_settlementBatches_id_fk` FOREIGN KEY (`batchId`) REFERENCES `settlementBatches`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `settlementAllocations` ADD CONSTRAINT `settlementAllocations_groupId_groups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `settlementBatches` ADD CONSTRAINT `settlementBatches_senderId_users_id_fk` FOREIGN KEY (`senderId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `settlementBatches` ADD CONSTRAINT `settlementBatches_recipientId_users_id_fk` FOREIGN KEY (`recipientId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `settlementStatusHistory` ADD CONSTRAINT `settlementStatusHistory_batchId_settlementBatches_id_fk` FOREIGN KEY (`batchId`) REFERENCES `settlementBatches`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `settlementStatusHistory` ADD CONSTRAINT `settlementStatusHistory_actorId_users_id_fk` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `expense_splits_user_idx` ON `expenseSplits` (`userId`);--> statement-breakpoint
CREATE INDEX `expenses_group_date_idx` ON `expenses` (`groupId`,`expenseDate`);--> statement-breakpoint
CREATE INDEX `expenses_payer_idx` ON `expenses` (`payerId`);--> statement-breakpoint
CREATE INDEX `group_invitations_group_idx` ON `groupInvitations` (`groupId`);--> statement-breakpoint
CREATE INDEX `group_invitations_expiry_idx` ON `groupInvitations` (`expiresAt`);--> statement-breakpoint
CREATE INDEX `group_members_user_idx` ON `groupMembers` (`userId`);--> statement-breakpoint
CREATE INDEX `groups_created_by_idx` ON `groups` (`createdBy`);--> statement-breakpoint
CREATE INDEX `notifications_user_read_created_idx` ON `notifications` (`userId`,`readAt`,`createdAt`);--> statement-breakpoint
CREATE INDEX `settlement_allocations_group_idx` ON `settlementAllocations` (`groupId`);--> statement-breakpoint
CREATE INDEX `settlement_batches_sender_status_idx` ON `settlementBatches` (`senderId`,`status`);--> statement-breakpoint
CREATE INDEX `settlement_batches_recipient_status_idx` ON `settlementBatches` (`recipientId`,`status`);--> statement-breakpoint
CREATE INDEX `settlement_status_batch_idx` ON `settlementStatusHistory` (`batchId`);