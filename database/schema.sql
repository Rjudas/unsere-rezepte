-- Database Schema for Recipe PWA
SET
    SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";

SET
    time_zone = "+00:00";

-- --------------------------------------------------------
--
-- Table structure for table `recipes`
--
CREATE TABLE `recipes` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `name` varchar(255) NOT NULL,
    `category` enum ('Frühstück', 'Mittag', 'Abendessen') DEFAULT NULL,
    `portions` int(11) DEFAULT NULL,
    `prep_time` int(11) DEFAULT NULL COMMENT 'Preparation time in minutes',
    `image_path` varchar(500) DEFAULT NULL,
    `instructions` TEXT DEFAULT NULL,
    `calories` int(11) DEFAULT NULL,
    `protein` decimal(5, 2) DEFAULT NULL,
    `fat` decimal(5, 2) DEFAULT NULL,
    `carbs` decimal(5, 2) DEFAULT NULL,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- --------------------------------------------------------
--
-- Table structure for table `tags`
--
CREATE TABLE `tags` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `name` varchar(100) NOT NULL UNIQUE,
    PRIMARY KEY (`id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- --------------------------------------------------------
--
-- Table structure for table `recipe_tags`
--
CREATE TABLE `recipe_tags` (
    `recipe_id` int(11) NOT NULL,
    `tag_id` int(11) NOT NULL,
    PRIMARY KEY (`recipe_id`, `tag_id`),
    CONSTRAINT `fk_recipe_tags_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_recipe_tags_tag` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- --------------------------------------------------------
--
-- Table structure for table `ingredients`
--
CREATE TABLE `ingredients` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `recipe_id` int(11) NOT NULL,
    `amount` decimal(10, 2) DEFAULT NULL,
    `unit` varchar(50) DEFAULT NULL,
    `ingredient` varchar(255) NOT NULL,
    `sort_order` int(11) DEFAULT 0,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_ingredients_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
