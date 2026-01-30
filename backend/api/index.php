<?php
// backend/api/index.php

require_once 'config.php';

// Get the request URI
// Remove script name from URI to get the path
$request_uri = $_SERVER['REQUEST_URI'];
$script_name = $_SERVER['SCRIPT_NAME'];
$path = str_replace(dirname($script_name), '', $request_uri);
$path = trim($path, '/');

// Parse the path to get the resource
$segments = explode('/', $path);
$resource = $segments[0] ?? '';
$id = $segments[1] ?? null;
$subResource = $segments[2] ?? null;

// Routing Logic
switch ($resource) {
    case 'recipes':
        require_once 'recipes.php';
        handleRecipesRequest($id, $subResource);
        break;

    case 'tags':
        require_once 'tags.php';
        handleTagsRequest();
        break;

    case 'categories':
        // Simple endpoint for categories (hardcoded enum values)
        echo json_encode(['Frühstück', 'Mittag', 'Abendessen']);
        break;

    case '':
        echo json_encode(['message' => 'Welcome to Recipe API']);
        break;

    default:
        http_response_code(404);
        echo json_encode(['error' => 'Endpoint not found']);
        break;
}
?>