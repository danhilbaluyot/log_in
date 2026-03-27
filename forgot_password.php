<?php
session_start();
header('Content-Type: application/json');
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

// Check if user exists
$stmt = $pdo->prepare('SELECT id, full_name FROM users WHERE email = :email LIMIT 1');
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

if (!$user) {
    // Return generic message to prevent email enumeration
    echo json_encode(['success' => true, 'message' => 'If that email exists, a reset link has been generated.']);
    exit;
}

// Generate a secure token (64 hex chars)
$token = bin2hex(random_bytes(32));
$expires = date('Y-m-d H:i:s', time() + 3600); // 1 hour from now

// Store token in database
$stmt = $pdo->prepare('UPDATE users SET reset_token = :token, reset_token_expires = :expires WHERE id = :id');
$stmt->execute([
    ':token'   => $token,
    ':expires' => $expires,
    ':id'      => $user['id']
]);

// In production, email this link. For demo, return it directly.
echo json_encode([
    'success'   => true,
    'message'   => 'Password reset link generated (valid for 1 hour).',
    'resetToken' => $token
]);
