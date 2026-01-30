-- Seed Data for Recipe PWA

-- Default Tags
INSERT INTO `tags` (`name`) VALUES 
('ToGo'),
('Vegetarisch'),
('Vegan'),
('Glutenfrei'),
('Schnell (< 30min)'),
('Meal Prep');

-- Example Recipe: Pfannkuchen
INSERT INTO `recipes` (`name`, `category`, `portions`, `prep_time`, `calories`, `protein`, `fat`, `carbs`) VALUES
('Klassische Pfannkuchen', 'Frühstück', 4, 20, 350, 10.5, 12.0, 45.0);

SET @recipe_id = LAST_INSERT_ID();

INSERT INTO `ingredients` (`recipe_id`, `amount`, `unit`, `ingredient`, `sort_order`) VALUES
(@recipe_id, 200, 'g', 'Mehl', 1),
(@recipe_id, 300, 'ml', 'Milch', 2),
(@recipe_id, 2, 'Stück', 'Eier', 3),
(@recipe_id, 1, 'Prise', 'Salz', 4),
(@recipe_id, 50, 'g', 'Butter (zum Braten)', 5);

INSERT INTO `recipe_tags` (`recipe_id`, `tag_id`) 
SELECT @recipe_id, id FROM tags WHERE name IN ('Vegetarisch', 'Schnell (< 30min)');
