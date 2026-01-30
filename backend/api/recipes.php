<?php
// backend/api/recipes.php

function handleRecipesRequest($id = null, $subResource = null)
{
    $method = $_SERVER['REQUEST_METHOD'];
    $pdo = getDBConnection();

    // Handle image upload sub-resource
    if ($subResource === 'image' && $method === 'POST') {
        uploadRecipeImage($pdo, $id);
        return;
    }

    switch ($method) {
        case 'GET':
            if ($id) {
                getRecipe($pdo, $id);
            } else {
                getRecipes($pdo);
            }
            break;

        case 'POST':
            createRecipe($pdo);
            break;

        case 'PUT':
            if ($id) {
                updateRecipe($pdo, $id);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Recipe ID required for update']);
            }
            break;

        case 'DELETE':
            if ($id) {
                deleteRecipe($pdo, $id);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Recipe ID required for deletion']);
            }
            break;

        default:
            http_response_code(405); // Method Not Allowed
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
}

function getRecipes($pdo)
{
    // Optional filters
    $sql = "SELECT r.*, GROUP_CONCAT(t.name) as tags 
            FROM recipes r 
            LEFT JOIN recipe_tags rt ON r.id = rt.recipe_id 
            LEFT JOIN tags t ON rt.tag_id = t.id 
            GROUP BY r.id 
            ORDER BY r.created_at DESC";

    // Simplification for MVP: Add WHERE clauses if query params present
    // ...

    $stmt = $pdo->query($sql);
    $recipes = $stmt->fetchAll();

    // Process tags string to array
    foreach ($recipes as &$recipe) {
        if ($recipe['tags']) {
            $recipe['tags'] = explode(',', $recipe['tags']);
        } else {
            $recipe['tags'] = [];
        }
    }

    echo json_encode($recipes);
}

function getRecipe($pdo, $id)
{
    // 1. Get Recipe Details
    $stmt = $pdo->prepare("SELECT * FROM recipes WHERE id = ?");
    $stmt->execute([$id]);
    $recipe = $stmt->fetch();

    if (!$recipe) {
        http_response_code(404);
        echo json_encode(['error' => 'Recipe not found']);
        return;
    }

    // 2. Get Ingredients
    $stmtIngredients = $pdo->prepare("SELECT * FROM ingredients WHERE recipe_id = ? ORDER BY sort_order ASC");
    $stmtIngredients->execute([$id]);
    $recipe['ingredients'] = $stmtIngredients->fetchAll();

    // 3. Get Tags
    $stmtTags = $pdo->prepare("SELECT t.* FROM tags t JOIN recipe_tags rt ON t.id = rt.tag_id WHERE rt.recipe_id = ?");
    $stmtTags->execute([$id]);
    $recipe['tags'] = $stmtTags->fetchAll();

    echo json_encode($recipe);
}

function createRecipe($pdo)
{
    // TODO: Add Auth Check

    $data = json_decode(file_get_contents('php://input'), true);

    // Basic Validation
    if (empty($data['name'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Name is required']);
        return;
    }

    try {
        $pdo->beginTransaction();

        // Insert Recipe
        $sql = "INSERT INTO recipes (name, category, portions, prep_time, image_path, instructions, calories, protein, fat, carbs) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['name'],
            $data['category'] ?? null,
            $data['portions'] ?? null,
            $data['prep_time'] ?? null,
            $data['image_path'] ?? null,
            $data['instructions'] ?? null,
            $data['calories'] ?? null,
            $data['protein'] ?? null,
            $data['fat'] ?? null,
            $data['carbs'] ?? null
        ]);

        $recipeId = $pdo->lastInsertId();

        // Insert Ingredients
        if (!empty($data['ingredients'])) {
            $sqlIng = "INSERT INTO ingredients (recipe_id, amount, unit, ingredient, sort_order) VALUES (?, ?, ?, ?, ?)";
            $stmtIng = $pdo->prepare($sqlIng);
            foreach ($data['ingredients'] as $index => $ing) {
                $stmtIng->execute([
                    $recipeId,
                    $ing['amount'] ?? null,
                    $ing['unit'] ?? null,
                    $ing['ingredient'],
                    $index + 1
                ]);
            }
        }

        // Insert Tags
        if (!empty($data['tags'])) {
            $sqlTag = "INSERT INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)";
            $stmtTag = $pdo->prepare($sqlTag);
            foreach ($data['tags'] as $tagId) {
                $stmtTag->execute([$recipeId, $tagId]);
            }
        }

        $pdo->commit();

        http_response_code(201);
        echo json_encode(['id' => $recipeId, 'message' => 'Recipe created']);

    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Failed to create recipe: ' . $e->getMessage()]);
    }
}

function updateRecipe($pdo, $id)
{
    // TODO: Add Auth Check

    $data = json_decode(file_get_contents('php://input'), true);

    try {
        $pdo->beginTransaction();

        // Update Recipe Fields
        $sql = "UPDATE recipes SET name = ?, category = ?, portions = ?, prep_time = ?, image_path = ?, instructions = ?,
                calories = ?, protein = ?, fat = ?, carbs = ? WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['name'],
            $data['category'] ?? null,
            $data['portions'] ?? null,
            $data['prep_time'] ?? null,
            $data['image_path'] ?? null,
            $data['instructions'] ?? null,
            $data['calories'] ?? null,
            $data['protein'] ?? null,
            $data['fat'] ?? null,
            $data['carbs'] ?? null,
            $id
        ]);

        // Replace Ingredients (Delete all and re-insert for simplicity)
        $pdo->prepare("DELETE FROM ingredients WHERE recipe_id = ?")->execute([$id]);

        if (!empty($data['ingredients'])) {
            $sqlIng = "INSERT INTO ingredients (recipe_id, amount, unit, ingredient, sort_order) VALUES (?, ?, ?, ?, ?)";
            $stmtIng = $pdo->prepare($sqlIng);
            foreach ($data['ingredients'] as $index => $ing) {
                $stmtIng->execute([
                    $id,
                    $ing['amount'] ?? null,
                    $ing['unit'] ?? null,
                    $ing['ingredient'],
                    $index + 1
                ]);
            }
        }

        // Replace Tags
        $pdo->prepare("DELETE FROM recipe_tags WHERE recipe_id = ?")->execute([$id]);

        if (!empty($data['tags'])) {
            $sqlTag = "INSERT INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)";
            $stmtTag = $pdo->prepare($sqlTag);
            foreach ($data['tags'] as $tagId) {
                $stmtTag->execute([$id, $tagId]);
            }
        }

        $pdo->commit();
        echo json_encode(['message' => 'Recipe updated']);

    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update recipe: ' . $e->getMessage()]);
    }
}

function deleteRecipe($pdo, $id)
{
    // TODO: Add Auth Check

    try {
        // Cascade delete is configured in DB, so just deleting recipe is enough
        $stmt = $pdo->prepare("DELETE FROM recipes WHERE id = ?");
        $stmt->execute([$id]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(['message' => 'Recipe deleted']);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Recipe not found']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete recipe: ' . $e->getMessage()]);
    }
}

function uploadRecipeImage($pdo, $id)
{
    // Validate recipe exists
    $stmt = $pdo->prepare("SELECT id FROM recipes WHERE id = ?");
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Recipe not found']);
        return;
    }

    // Validate file upload
    if (!isset($_FILES['image'])) {
        http_response_code(400);
        echo json_encode(['error' => 'No image uploaded']);
        return;
    }

    $file = $_FILES['image'];
    $fileName = $file['name'];
    $fileTmpName = $file['tmp_name'];
    $fileSize = $file['size'];
    $fileError = $file['error'];

    // Validate file type
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    $fileExt = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

    if (!in_array($fileExt, $allowedExtensions)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid file type. Only JPG, JPEG, PNG, and WebP are allowed.']);
        return;
    }

    if ($fileError !== 0) {
        http_response_code(500);
        echo json_encode(['error' => 'Upload error occurred']);
        return;
    }

    if ($fileSize > 5000000) { // 5MB limit
        http_response_code(400);
        echo json_encode(['error' => 'File too large. Max 5MB.']);
        return;
    }

    // Generate new unique filename
    $newFileName = uniqid('recipe_', true) . "." . $fileExt;
    $destination = UPLOAD_DIR . $newFileName;

    // Ensure upload directory exists
    if (!file_exists(UPLOAD_DIR)) {
        mkdir(UPLOAD_DIR, 0777, true);
    }

    // Move uploaded file
    if (move_uploaded_file($fileTmpName, $destination)) {
        // Update recipe with new image path
        $imagePath = 'uploads/recipes/' . $newFileName;
        $stmt = $pdo->prepare("UPDATE recipes SET image_path = ? WHERE id = ?");
        $stmt->execute([$imagePath, $id]);

        echo json_encode(['message' => 'Upload successful', 'path' => $imagePath]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to move uploaded file']);
    }
}
?>