<?php
// backend/api/upload.php

require_once 'config.php';

// Check API Key for security (simple check)
$headers = getallheaders();
if (!isset($headers['X-API-Key']) || $headers['X-API-Key'] !== API_KEY) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

if (!isset($_FILES['image'])) {
    http_response_code(400);
    echo json_encode(['error' => 'No image uploaded']);
    exit();
}

$file = $_FILES['image'];
$fileName = $file['name'];
$fileTmpName = $file['tmp_name'];
$fileSize = $file['size'];
$fileError = $file['error'];

// Basic validation
$allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
$fileExt = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

if (!in_array($fileExt, $allowedExtensions)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid file type. Only JPG, JPEG, PNG, and WebP are allowed.']);
    exit();
}

if ($fileError !== 0) {
    http_response_code(500);
    echo json_encode(['error' => 'Upload error occurred']);
    exit();
}

if ($fileSize > 5000000) { // 5MB limit
    http_response_code(400);
    echo json_encode(['error' => 'File too large. Max 5MB.']);
    exit();
}

// Generate new unique filename
$newFileName = uniqid('recipe_', true) . "." . $fileExt;
$destination = UPLOAD_DIR . $newFileName;

// Ensure upload directory exists
if (!file_exists(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0777, true);
}

if (move_uploaded_file($fileTmpName, $destination)) {
    echo json_encode(['message' => 'Upload successful', 'path' => 'uploads/recipes/' . $newFileName]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to move uploaded file']);
}
?>