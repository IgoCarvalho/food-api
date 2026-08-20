DROP TABLE `auth_links`;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `avatar_url` text;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `cover_image_url` text;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `phone` text;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `address` text;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `cuisine_type` text;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `delivery_fee` integer;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `minimum_order` integer;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `delivery_time_minutes` integer;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `active` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `restaurants` ADD `opening_hours` text;--> statement-breakpoint
CREATE UNIQUE INDEX `restaurants_managerId_unique` ON `restaurants` (`manager_id`);