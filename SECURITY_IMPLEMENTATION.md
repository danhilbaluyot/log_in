# Security Implementation Report

## Task 1: Login Attempt Limiter
Description:
The login endpoint now tracks failed attempts per account using the `login_attempts` and `lock_until` columns in the database. After 5 failed attempts, the account is locked for 15 minutes. During lock time, login returns a clear message showing remaining lock duration in minutes. On successful login, the counter and lock status are reset to prevent permanent lockout.

Code Snippet:
- `login.php`: checks lock state, increments attempts, sets lock timestamp, and resets on success.
- `login_db.sql`: adds `login_attempts` and `lock_until` columns.

Suggested Screenshots:
- Failed login with remaining attempts message.
- Account locked message after 5th failed attempt.
- Successful login after lock expiry.

## Task 2: JWT Authentication
Description:
The system now generates a JWT token at successful login and returns it in the login response. A reusable JWT utility was implemented with `HS256`, expiration (`exp`), and signature verification using HMAC SHA-256. A protected endpoint validates bearer tokens and returns decoded user data only if token is valid and not expired. This satisfies token generation and verification requirements.

Code Snippet:
- `auth_jwt.php`: `generate_jwt()`, `verify_jwt()`, and bearer token parsing.
- `login.php`: includes token in successful login response.
- `verify_token.php`: validates incoming bearer token.

Suggested Screenshots:
- Login response including `token`.
- Token verification success in `verify_token.php`.
- Invalid/expired token response.

## Task 3: Role-Based Access Control (RBAC)
Description:
Each user has a role (`User` or `Admin`) stored in the `users` table. The role is saved in session on login and used in UI and API authorization checks. The homepage displays role badges and admin-only sections (Admin Panel) conditionally. A separate admin API endpoint rejects non-admin users with HTTP 403.

Code Snippet:
- `register.php`: assigns default role `User`.
- `homepage.php`: conditional admin menu/panel rendering.
- `admin_api.php`: allows access only when JWT role is `Admin`.

Suggested Screenshots:
- User account view (no Admin Panel).
- Admin account view (Admin Panel visible).
- 403 forbidden response when User calls admin endpoint.

## Task 4: Secure Password Reset
Description:
The forgot-password flow is now token-based and expires after 1 hour. The system creates a cryptographically secure reset token, stores token + expiry in DB, and then validates token before password update. After successful reset, token fields are cleared and login lock counters are reset. This prevents token reuse and supports secure account recovery.

Code Snippet:
- `forgot_password.php`: generates and stores secure reset token.
- `reset_password.php`: validates token + expiry and updates password.
- `index.html` + `script.js`: forgot-password modal and reset UI flow.

Suggested Screenshots:
- Forgot password modal opened from login page.
- Token generated message.
- Successful reset message and login using new password.

## Task 5: Test All Security Features
Manual Test Checklist:
1. Attempt wrong password 5 times and confirm lock message appears.
2. Wait for lock expiry or use DB reset, then confirm login works.
3. Login successfully and confirm JWT token is returned.
4. Call `verify_token.php` with bearer token and confirm valid response.
5. Call `admin_api.php` as User and confirm forbidden response.
6. Call `admin_api.php` as Admin and confirm user list response.
7. Trigger forgot-password flow and reset password using token.
8. Verify old password fails and new password succeeds.

## Database Migration Note
If your database already exists, run `login_db.sql` again so `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` adds all new security fields.

## Submission Checklist (Rubric)
- [x] Login attempt limiter implemented
- [x] JWT generation and verification implemented
- [x] RBAC (Admin/User) implemented
- [x] Secure password reset with expiring token implemented
- [x] Testing checklist documented
- [x] Documentation with explanations + code pointers prepared
