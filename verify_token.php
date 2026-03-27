<?php
header('Content-Type: application/json');
require_once 'auth_jwt.php';

$token = get_bearer_token();
if (!$token) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Missing bearer token']);
    exit;
}

$payload = verify_jwt($token);
if ($payload === false) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid or expired token']);
    exit;
}

echo json_encode(['success' => true, 'message' => 'Token is valid', 'user' => $payload]);
