<?php
session_start();

// Redirect to login if not authenticated
if (!isset($_SESSION['user_id'])) {
    header('Location: index.html');
    exit;
}

require_once 'db.php';

$userName  = htmlspecialchars($_SESSION['user_name'], ENT_QUOTES, 'UTF-8');
$userEmail = htmlspecialchars($_SESSION['user_email'], ENT_QUOTES, 'UTF-8');
$userRole  = htmlspecialchars($_SESSION['user_role'] ?? 'User', ENT_QUOTES, 'UTF-8');
$isAdmin   = ($userRole === 'Admin');

// Fetch all members (visible to all logged-in users)
$stmt = $pdo->query('SELECT full_name, email, role, created_at FROM users ORDER BY created_at DESC');
$members = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home — MyApp</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
            min-height: 100vh;
            color: #fff;
        }

        /* ===== Navbar ===== */
        .navbar-custom {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .navbar-brand {
            font-weight: 700;
            font-size: 1.3rem;
            color: #fff !important;
        }

        .navbar-brand i {
            background: linear-gradient(135deg, #667eea, #764ba2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .nav-link {
            color: rgba(255,255,255,0.7) !important;
            transition: color 0.3s;
        }

        .nav-link:hover, .nav-link.active {
            color: #fff !important;
        }

        .user-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.12);
            border-radius: 50px;
            padding: 5px 15px 5px 5px;
        }

        .user-avatar {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea, #764ba2);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 0.85rem;
        }

        .btn-logout {
            background: rgba(255, 107, 107, 0.15);
            border: 1px solid rgba(255, 107, 107, 0.3);
            color: #ff6b6b;
            border-radius: 8px;
            transition: all 0.3s;
        }

        .btn-logout:hover {
            background: rgba(255, 107, 107, 0.25);
            color: #ff6b6b;
        }

        /* ===== Hero Section ===== */
        .hero {
            padding: 60px 0 30px;
            text-align: center;
        }

        .hero h1 {
            font-size: 2.2rem;
            font-weight: 700;
            margin-bottom: 8px;
        }

        .hero h1 span {
            background: linear-gradient(135deg, #667eea, #764ba2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .hero p {
            color: rgba(255,255,255,0.55);
            font-size: 1rem;
        }

        /* ===== Members Table ===== */
        .members-section {
            max-width: 700px;
            margin: 0 auto;
        }

        .section-title {
            font-weight: 700;
            font-size: 1.3rem;
            margin-bottom: 20px;
        }

        .member-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            overflow: hidden;
        }

        .member-item {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 16px 20px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.06);
            transition: background 0.2s;
        }

        .member-item:last-child {
            border-bottom: none;
        }

        .member-item:hover {
            background: rgba(255, 255, 255, 0.04);
        }

        .member-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea, #764ba2);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 0.9rem;
            flex-shrink: 0;
        }

        .member-info {
            flex: 1;
            min-width: 0;
        }

        .member-name {
            font-weight: 600;
            font-size: 0.95rem;
        }

        .member-email {
            color: rgba(255,255,255,0.45);
            font-size: 0.82rem;
        }

        .member-date {
            color: rgba(255,255,255,0.35);
            font-size: 0.78rem;
            flex-shrink: 0;
        }

        footer {
            color: rgba(255,255,255,0.3);
            font-size: 0.85rem;
        }
    </style>
</head>
<body>

    <!-- ===== Navbar ===== -->
    <nav class="navbar navbar-expand-lg navbar-custom sticky-top">
        <div class="container">
            <a class="navbar-brand" href="#">
                <i class="bi bi-shield-lock-fill me-2"></i>MyApp
            </a>

            <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent">
                <i class="bi bi-list text-white fs-4"></i>
            </button>

            <div class="collapse navbar-collapse" id="navbarContent">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <a class="nav-link active" href="#"><i class="bi bi-house-fill me-1"></i>Home</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="#members"><i class="bi bi-people-fill me-1"></i>Members</a>
                    </li>
                    <?php if ($isAdmin): ?>
                    <li class="nav-item">
                        <a class="nav-link" href="#admin-panel"><i class="bi bi-shield-fill-check me-1"></i>Admin Panel</a>
                    </li>
                    <?php endif; ?>
                    <li class="nav-item">
                        <a class="nav-link" href="#"><i class="bi bi-gear-fill me-1"></i>Settings</a>
                    </li>
                </ul>
                <div class="d-flex align-items-center gap-3">
                    <div class="user-badge">
                        <div class="user-avatar"><?= strtoupper(mb_substr($userName, 0, 1)) ?></div>
                        <span class="text-white small"><?= $userName ?></span>
                        <span class="badge <?= $isAdmin ? 'bg-danger' : 'bg-primary' ?>" style="font-size:0.7rem;"><?= $userRole ?></span>
                    </div>
                    <a href="logout.php" class="btn btn-sm btn-logout">
                        <i class="bi bi-box-arrow-right me-1"></i>Logout
                    </a>
                </div>
            </div>
        </div>
    </nav>

    <!-- ===== Hero ===== -->
    <section class="hero">
        <div class="container">
            <h1>Welcome, <span><?= $userName ?></span>!</h1>
            <p>You're signed in and ready to go.</p>
        </div>
    </section>

    <!-- ===== Members ===== -->
    <section class="pb-5" id="members">
        <div class="container">
            <div class="members-section">
                <h3 class="section-title"><i class="bi bi-people-fill me-2" style="color:#667eea;"></i>Members</h3>
                <div class="member-card">
                    <?php if (empty($members)): ?>
                        <div class="member-item justify-content-center">
                            <span style="color:rgba(255,255,255,0.4);">No members yet.</span>
                        </div>
                    <?php else: ?>
                        <?php foreach ($members as $member): ?>
                            <div class="member-item">
                                <div class="member-avatar">
                                    <?= strtoupper(mb_substr(htmlspecialchars($member['full_name'], ENT_QUOTES, 'UTF-8'), 0, 1)) ?>
                                </div>
                                <div class="member-info">
                                    <div class="member-name">
                                        <?= htmlspecialchars($member['full_name'], ENT_QUOTES, 'UTF-8') ?>
                                        <span class="badge <?= $member['role'] === 'Admin' ? 'bg-danger' : 'bg-secondary' ?>" style="font-size:0.65rem; margin-left:6px;"><?= htmlspecialchars($member['role'], ENT_QUOTES, 'UTF-8') ?></span>
                                    </div>
                                    <div class="member-email"><?= htmlspecialchars($member['email'], ENT_QUOTES, 'UTF-8') ?></div>
                                </div>
                                <div class="member-date">Joined <?= date('M Y', strtotime($member['created_at'])) ?></div>
                            </div>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </section>

    <!-- ===== Admin Panel (Admin only) ===== -->
    <?php if ($isAdmin): ?>
    <section class="pb-5" id="admin-panel">
        <div class="container">
            <div class="members-section">
                <h3 class="section-title"><i class="bi bi-shield-fill-check me-2" style="color:#ff6b6b;"></i>Admin Panel</h3>
                <div class="member-card" style="border-color: rgba(255,107,107,0.2);">
                    <div class="member-item" style="flex-direction:column; align-items:flex-start; gap:10px;">
                        <p style="color:rgba(255,255,255,0.7); margin:0; font-size:0.9rem;">
                            <i class="bi bi-info-circle me-1"></i>
                            You have <strong style="color:#ff6b6b;">Admin</strong> privileges. You can manage users and access restricted areas.
                        </p>
                        <div class="d-flex gap-3 flex-wrap">
                            <div style="background:rgba(102,126,234,0.1); border:1px solid rgba(102,126,234,0.2); border-radius:12px; padding:15px 20px; text-align:center;">
                                <div style="font-size:1.5rem; font-weight:700; color:#667eea;"><?= count($members) ?></div>
                                <div style="font-size:0.8rem; color:rgba(255,255,255,0.5);">Total Users</div>
                            </div>
                            <div style="background:rgba(255,107,107,0.1); border:1px solid rgba(255,107,107,0.2); border-radius:12px; padding:15px 20px; text-align:center;">
                                <div style="font-size:1.5rem; font-weight:700; color:#ff6b6b;"><?= count(array_filter($members, fn($m) => $m['role'] === 'Admin')) ?></div>
                                <div style="font-size:0.8rem; color:rgba(255,255,255,0.5);">Admins</div>
                            </div>
                            <div style="background:rgba(46,204,113,0.1); border:1px solid rgba(46,204,113,0.2); border-radius:12px; padding:15px 20px; text-align:center;">
                                <div style="font-size:1.5rem; font-weight:700; color:#2ecc71;"><?= count(array_filter($members, fn($m) => $m['role'] === 'User')) ?></div>
                                <div style="font-size:0.8rem; color:rgba(255,255,255,0.5);">Regular Users</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    <?php endif; ?>

    <!-- ===== Footer ===== -->
    <footer class="text-center py-4">
        <div class="container">
            <p>&copy; <?= date('Y') ?> MyApp. All rights reserved.</p>
        </div>
    </footer>

    <!-- Bootstrap 5 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
