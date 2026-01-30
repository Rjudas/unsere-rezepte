<?php
// router.php

// 1. Static Files: If the file exists, serve it directly
if (file_exists($_SERVER['SCRIPT_FILENAME'])) {
    return false;
}

// 2. API Routing: If it's an API request, route it to backend/api/index.php
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (strpos($path, '/backend/api/') === 0) {
    // We need to set the SCRIPT_FILENAME to the index.php script
    // but include it so it executes in this context
    chdir(__DIR__ . '/backend/api');
    require 'index.php';
    return;
}

// 3. Optional: Fallback for SPA (Single Page Application) logic if we were serving frontend
// But here, we only serve backend & uploads. Frontend runs on Vite (port 5173).
http_response_code(404);
echo "404 Not Found";
?>