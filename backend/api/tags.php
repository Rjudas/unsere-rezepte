<?php
// backend/api/tags.php

function handleTagsRequest()
{
    $method = $_SERVER['REQUEST_METHOD'];
    $pdo = getDBConnection();

    switch ($method) {
        case 'GET':
            getTags($pdo);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
}

function getTags($pdo)
{
    $stmt = $pdo->query("SELECT * FROM tags ORDER BY name ASC");
    $tags = $stmt->fetchAll();
    echo json_encode($tags);
}
?>