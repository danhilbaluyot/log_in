<?php
session_start();
header('Content-Type: application/json');
require_once 'db.php';

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$name            = trim($data['name'] ?? '');
$email           = trim($data['email'] ?? '');
$password        = $data['password'] ?? '';
$confirmPassword = $data['confirmPassword'] ?? '';

// ===== Validation =====
$errors = [];

if ($name === '') {
    $errors[] = 'Full name is required.';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please enter a valid email address.';
}

if (strlen($password) < 8) {
    $errors[] = 'Password must be at least 8 characters.';
}

if ($password !== $confirmPassword) {
    $errors[] = 'Passwords do not match.';
}

if (!empty($errors)) {
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

// ===== Check if email already exists =====
$stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
$stmt->execute([':email' => $email]);

if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'An account with this email already exists.']);
    exit;
}

// ===== Insert new user (password hashed, default role = User) =====
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare('INSERT INTO users (full_name, email, password, role) VALUES (:name, :email, :password, :role)');
$stmt->execute([
    ':name'     => $name,
    ':email'    => $email,
    ':password' => $hashedPassword,
    ':role'     => 'User',
]);

echo json_encode(['success' => true, 'message' => 'Account created successfully! You can now sign in.']);
