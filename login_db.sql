-- =============================================
-- Database: login_db
-- Import this file into phpMyAdmin
-- =============================================

CREATE DATABASE IF NOT EXISTS `login_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `login_db`;

-- =============================================
-- Table: users
-- =============================================
CREATE TABLE IF NOT EXISTS `users` (
    `id`                    INT AUTO_INCREMENT PRIMARY KEY,
    `full_name`             VARCHAR(100)  NOT NULL,
    `email`                 VARCHAR(150)  NOT NULL UNIQUE,
    `password`              VARCHAR(255)  NOT NULL,
    `role`                  ENUM('User','Admin') NOT NULL DEFAULT 'User',
    `login_attempts`        INT           NOT NULL DEFAULT 0,
    `lock_until`            DATETIME      NULL DEFAULT NULL,
    `reset_token`           VARCHAR(255)  NULL DEFAULT NULL,
    `reset_token_expires`   DATETIME      NULL DEFAULT NULL,
    `created_at`            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Backfill columns for existing installs
-- =============================================
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `role` ENUM('User','Admin') NOT NULL DEFAULT 'User';
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `login_attempts` INT NOT NULL DEFAULT 0;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `lock_until` DATETIME NULL DEFAULT NULL;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `reset_token` VARCHAR(255) NULL DEFAULT NULL;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `reset_token_expires` DATETIME NULL DEFAULT NULL;

-- =============================================
-- Seed: default admin account (password: Admin@123)
-- =============================================
INSERT INTO `users` (`full_name`, `email`, `password`, `role`)
VALUES ('Admin User', 'admin@myapp.com',
        '$2y$10$6rJ9QFlFZHWewja6ezx9N.27t61fdd1J//g6BwJMHpXwYXbS67iPa',
        'Admin')
ON DUPLICATE KEY UPDATE `password` = VALUES(`password`);
