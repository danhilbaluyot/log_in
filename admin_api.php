<?php
header('Content-Type: application/json');
require_once 'auth_jwt.php';
require_once 'db.php';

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

if (($payload['role'] ?? '') !== 'Admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Forbidden: Admin role required']);
    exit;
}

$stmt = $pdo->query('SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC');
$users = $stmt->fetchAll();

echo json_encode(['success' => true, 'message' => 'Admin data access granted', 'users' => $users]);
