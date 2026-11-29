ALTER TABLE `expenses` ADD `deletedAt` timestamp;--> statement-breakpoint
ALTER TABLE `expenses` ADD `deletedBy` int;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_deletedBy_users_id_fk` FOREIGN KEY (`deletedBy`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;