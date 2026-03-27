<?php
header('Content-Type: application/json');
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$token       = trim($data['token'] ?? '');
$newPassword = $data['newPassword'] ?? '';

// Validation
if ($token === '' || strlen($newPassword) < 8) {
    echo json_encode(['success' => false, 'message' => 'Token required and password must be at least 8 characters.']);
    exit;
}

// Look up token in database
$stmt = $pdo->prepare('SELECT id, reset_token_expires FROM users WHERE reset_token = :token LIMIT 1');
$stmt->execute([':token' => $token]);
$user = $stmt->fetch();

if (!$user) {
    echo json_encode(['success' => false, 'message' => 'Invalid reset token.']);
    exit;
}

// Check expiration
if (strtotime($user['reset_token_expires']) < time()) {
    // Clear expired token
    $pdo->prepare('UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE id = :id')
        ->execute([':id' => $user['id']]);
    echo json_encode(['success' => false, 'message' => 'Reset token has expired. Please request a new one.']);
    exit;
}

// Update password and clear token
$hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
$stmt = $pdo->prepare('UPDATE users SET password = :password, reset_token = NULL, reset_token_expires = NULL, login_attempts = 0, lock_until = NULL WHERE id = :id');
$stmt->execute([
    ':password' => $hashedPassword,
    ':id'       => $user['id']
]);

echo json_encode(['success' => true, 'message' => 'Password reset successfully! You can now sign in with your new password.']);
