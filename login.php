<?php
session_start();
header('Content-Type: application/json');
require_once 'db.php';
require_once 'auth_jwt.php';

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$email    = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

// ===== Validation =====
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
    exit;
}

// ===== Look up user =====
$stmt = $pdo->prepare('SELECT id, full_name, email, password, role, login_attempts, lock_until FROM users WHERE email = :email LIMIT 1');
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

// ===== LOGIN ATTEMPT LIMITER =====
$MAX_ATTEMPTS = 5;
$LOCK_MINUTES = 15;

if ($user && $user['lock_until'] !== null) {
    $lockUntil = strtotime($user['lock_until']);
    if ($lockUntil > time()) {
        $remaining = ceil(($lockUntil - time()) / 60);
        echo json_encode([
            'success' => false,
            'message' => "Account locked due to too many failed attempts. Try again in {$remaining} minute(s)."
        ]);
        exit;
    }
    // Lock expired — reset attempts
    $resetStmt = $pdo->prepare('UPDATE users SET login_attempts = 0, lock_until = NULL WHERE id = :id');
    $resetStmt->execute([':id' => $user['id']]);
    $user['login_attempts'] = 0;
    $user['lock_until'] = null;
}

if (!$user || !password_verify($password, $user['password'])) {
    // Record failed attempt
    if ($user) {
        $newAttempts = $user['login_attempts'] + 1;
        $lockUntil   = null;
        if ($newAttempts >= $MAX_ATTEMPTS) {
            $lockUntil = date('Y-m-d H:i:s', time() + ($LOCK_MINUTES * 60));
        }
        $stmt = $pdo->prepare('UPDATE users SET login_attempts = :attempts, lock_until = :lock WHERE id = :id');
        $stmt->execute([
            ':attempts' => $newAttempts,
            ':lock'     => $lockUntil,
            ':id'       => $user['id']
        ]);
        $attemptsLeft = $MAX_ATTEMPTS - $newAttempts;
        if ($attemptsLeft > 0) {
            echo json_encode(['success' => false, 'message' => "Invalid email or password. {$attemptsLeft} attempt(s) remaining."]);
        } else {
            echo json_encode(['success' => false, 'message' => "Account locked for {$LOCK_MINUTES} minutes due to too many failed attempts."]);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
    }
    exit;
}

// ===== Successful login — reset attempts =====
$resetStmt = $pdo->prepare('UPDATE users SET login_attempts = 0, lock_until = NULL WHERE id = :id');
$resetStmt->execute([':id' => $user['id']]);

// ===== Set session =====
$_SESSION['user_id']   = $user['id'];
$_SESSION['user_name'] = $user['full_name'];
$_SESSION['user_email'] = $user['email'];
$_SESSION['user_role']  = $user['role'];

$token = generate_jwt([
    'id' => (int)$user['id'],
    'email' => $user['email'],
    'role' => $user['role']
]);

echo json_encode([
    'success' => true,
    'message' => 'Welcome back, ' . $user['full_name'] . '!',
    'role'    => $user['role'],
    'token'   => $token,
    'redirect' => 'homepage.php'
]);
