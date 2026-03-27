const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const toggleForm = document.getElementById('toggleForm');
const toggleMessage = document.getElementById('toggleMessage');
const formTitle = document.getElementById('formTitle');
const formSubtitle = document.getElementById('formSubtitle');

const successToast = document.getElementById('successToast');
const toastMessage = document.getElementById('toastMessage');
const toast = (typeof bootstrap !== 'undefined' && bootstrap.Toast && successToast)
    ? new bootstrap.Toast(successToast, { delay: 3000 })
    : null;

let isLogin = true;

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showToast(message, type) {
    toastMessage.textContent = message;
    successToast.className = 'toast align-items-center border-0 text-bg-' + (type || 'success');
    if (toast) {
        toast.show();
        return;
    }

    // Fallback display when Bootstrap JS is unavailable
    successToast.style.display = 'block';
    successToast.classList.add('show');
    setTimeout(function () {
        successToast.classList.remove('show');
        successToast.style.display = 'none';
    }, 3000);
}

function clearFormValidation(form) {
    form.querySelectorAll('.is-invalid').forEach(function (el) {
        el.classList.remove('is-invalid');
    });
}

function setButtonLoading(button, isLoading) {
    var text = button.querySelector('.btn-text');
    var spinner = button.querySelector('.spinner-border');
    if (isLoading) {
        text.classList.add('d-none');
        spinner.classList.remove('d-none');
        button.disabled = true;
    } else {
        text.classList.remove('d-none');
        spinner.classList.add('d-none');
        button.disabled = false;
    }
}

function handleLoginAttemptFeedback(message) {
    var alertBox = document.getElementById('loginAlert');
    var alertText = document.getElementById('loginAlertText');
    
    // Parse attempt messages for special styling
    if (message.includes('attempt')) {
        alertBox.className = 'alert alert-warning alert-dismissible fade show position-relative';
        alertText.innerHTML = '<i class="bi bi-exclamation-triangle-fill me-2"></i>' + message;
        // Shake animation for attempt warnings
        alertBox.style.animation = 'shake 0.5s';
        setTimeout(() => { alertBox.style.animation = ''; }, 500);
    } else if (message.includes('locked')) {
        alertBox.className = 'alert alert-danger alert-dismissible fade show position-relative';
        alertText.innerHTML = '<i class="bi bi-lock-fill me-2"></i><strong>Account Locked</strong><br>' + message;
        // Pulsing red for lockout
        alertBox.style.animation = 'pulse 1s infinite';
    } else {
        alertBox.className = 'alert alert-danger alert-dismissible fade show';
        alertText.textContent = message;
    }
    
    alertBox.classList.remove('d-none');
}

function showLoginAlert(message) {
    handleLoginAttemptFeedback(message);
}

function hideLoginAlert() {
    var alertBox = document.getElementById('loginAlert');
    if (alertBox) {
        alertBox.classList.add('d-none');
    }
}

toggleForm.addEventListener('click', function (e) {
    e.preventDefault();
    isLogin = !isLogin;

    if (isLogin) {
        registerForm.classList.add('d-none');
        loginForm.classList.remove('d-none');
        formTitle.textContent = 'Welcome Back';
        formSubtitle.textContent = 'Sign in to your account';
        toggleMessage.textContent = "Don't have an account?";
        toggleForm.textContent = 'Sign Up';
    } else {
        loginForm.classList.add('d-none');
        registerForm.classList.remove('d-none');
        formTitle.textContent = 'Create Account';
        formSubtitle.textContent = 'Register a new account';
        toggleMessage.textContent = 'Already have an account?';
        toggleForm.textContent = 'Sign In';
    }

    clearFormValidation(loginForm);
    clearFormValidation(registerForm);
    hideLoginAlert();
});

document.querySelectorAll('.toggle-password').forEach(function (btn) {
    btn.addEventListener('click', function () {
        var targetId = this.getAttribute('data-target');
        var input = document.getElementById(targetId);
        var icon = this.querySelector('i');

        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('bi-eye-fill');
            icon.classList.add('bi-eye-slash-fill');
        } else {
            input.type = 'password';
            icon.classList.remove('bi-eye-slash-fill');
            icon.classList.add('bi-eye-fill');
        }
    });
});

var regPassword = document.getElementById('regPassword');
var strengthBar = document.getElementById('strengthBar');
var strengthText = document.getElementById('strengthText');

regPassword.addEventListener('input', function () {
    var value = this.value;
    var score = 0;

    if (value.length >= 8) score++;
    if (value.length >= 12) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    var percentage = (score / 5) * 100;
    strengthBar.style.width = percentage + '%';

    if (score <= 1) {
        strengthBar.className = 'progress-bar bg-danger';
        strengthText.textContent = value.length > 0 ? 'Weak' : '';
        strengthText.className = 'text-danger';
    } else if (score <= 3) {
        strengthBar.className = 'progress-bar bg-warning';
        strengthText.textContent = 'Medium';
        strengthText.className = 'text-warning';
    } else {
        strengthBar.className = 'progress-bar bg-success';
        strengthText.textContent = 'Strong';
        strengthText.className = 'text-success';
    }
});

loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearFormValidation(loginForm);
    hideLoginAlert();

    var emailInput = document.getElementById('loginEmail');
    var passInput = document.getElementById('loginPassword');
    var email = emailInput.value.trim();
    var password = passInput.value;
    var valid = true;

    if (!isValidEmail(email)) {
        emailInput.classList.add('is-invalid');
        valid = false;
    }
    if (!password) {
        passInput.classList.add('is-invalid');
        valid = false;
    }
    if (!valid) return;

    var loginBtn = loginForm.querySelector('.btn-submit');
    setButtonLoading(loginBtn, true);

    try {
        var response = await fetch('login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, password: password })
        });

        var data = await response.json();
        if (data.success) {
            if (data.token) {
                localStorage.setItem('jwtToken', data.token);
            }
            showToast(data.message, 'success');
            setTimeout(function () {
                window.location.href = data.redirect || 'homepage.php';
            }, 800);
        } else {
            // Enhanced login attempt feedback
            handleLoginAttemptFeedback(data.message || 'Invalid email or password.');
        }
    } catch (err) {
        showLoginAlert('Network error. Please try again.');
    } finally {
        setButtonLoading(loginBtn, false);
    }
});

registerForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearFormValidation(registerForm);

    var nameInput = document.getElementById('regName');
    var emailInput = document.getElementById('regEmail');
    var passInput = document.getElementById('regPassword');
    var confirmInput = document.getElementById('regConfirmPassword');
    var termsInput = document.getElementById('agreeTerms');

    var name = nameInput.value.trim();
    var email = emailInput.value.trim();
    var password = passInput.value;
    var confirmPassword = confirmInput.value;
    var valid = true;

    if (!name) {
        nameInput.classList.add('is-invalid');
        valid = false;
    }
    if (!isValidEmail(email)) {
        emailInput.classList.add('is-invalid');
        valid = false;
    }
    if (password.length < 8) {
        passInput.classList.add('is-invalid');
        valid = false;
    }
    if (password !== confirmPassword) {
        confirmInput.classList.add('is-invalid');
        valid = false;
    }
    if (!termsInput.checked) {
        termsInput.classList.add('is-invalid');
        valid = false;
    }
    if (!valid) return;

    var registerBtn = registerForm.querySelector('.btn-submit');
    setButtonLoading(registerBtn, true);

    try {
        var response = await fetch('register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: name,
                email: email,
                password: password,
                confirmPassword: confirmPassword
            })
        });

        var data = await response.json();
        if (data.success) {
            showToast(data.message, 'success');
            registerForm.reset();
            strengthBar.style.width = '0%';
            strengthText.textContent = '';
            setTimeout(function () {
                toggleForm.click();
            }, 1200);
        } else {
            showToast(data.message || 'Registration failed.', 'danger');
        }
    } catch (err) {
        showToast('Network error. Please try again.', 'danger');
    } finally {
        setButtonLoading(registerBtn, false);
    }
});

var forgotLink = document.querySelector('.forgot-link');
var forgotModalEl = document.getElementById('forgotPasswordModal');

function hasBootstrapModal() {
    return typeof bootstrap !== 'undefined' && bootstrap.Modal;
}

function showForgotModal() {
    if (!forgotModalEl) return;

    if (hasBootstrapModal()) {
        var modal = new bootstrap.Modal(forgotModalEl);
        modal.show();
        return;
    }

    // Fallback when Bootstrap JS is unavailable (e.g., blocked CDN on localhost)
    forgotModalEl.classList.add('show');
    forgotModalEl.style.display = 'block';
    forgotModalEl.removeAttribute('aria-hidden');
    forgotModalEl.setAttribute('aria-modal', 'true');
    document.body.classList.add('modal-open');

    if (!document.getElementById('forgotPasswordBackdrop')) {
        var backdrop = document.createElement('div');
        backdrop.id = 'forgotPasswordBackdrop';
        backdrop.className = 'modal-backdrop fade show';
        backdrop.addEventListener('click', hideForgotModal);
        document.body.appendChild(backdrop);
    }
}

function hideForgotModal() {
    if (!forgotModalEl) return;

    if (hasBootstrapModal()) {
        var modal = bootstrap.Modal.getInstance(forgotModalEl);
        if (modal) {
            modal.hide();
        }
        return;
    }

    forgotModalEl.classList.remove('show');
    forgotModalEl.style.display = 'none';
    forgotModalEl.setAttribute('aria-hidden', 'true');
    forgotModalEl.removeAttribute('aria-modal');
    document.body.classList.remove('modal-open');

    var backdrop = document.getElementById('forgotPasswordBackdrop');
    if (backdrop) {
        backdrop.remove();
    }
}

if (forgotLink) {
    forgotLink.addEventListener('click', function (e) {
        e.preventDefault();
        document.getElementById('forgotPasswordForm').reset();
        document.getElementById('resetPasswordForm').reset();
        document.getElementById('forgotResult').className = 'd-none mt-3';
        document.getElementById('resetResult').className = 'd-none mt-2';
        document.getElementById('resetStep2').classList.add('d-none');
        showForgotModal();
    });
}

if (forgotModalEl) {
    forgotModalEl.querySelectorAll('[data-bs-dismiss="modal"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            hideForgotModal();
        });
    });
}

var forgotForm = document.getElementById('forgotPasswordForm');
if (forgotForm) {
    forgotForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var email = document.getElementById('forgotEmail').value.trim();
        var resultDiv = document.getElementById('forgotResult');

        if (!isValidEmail(email)) {
            resultDiv.className = 'alert alert-danger py-2 mt-3';
            resultDiv.textContent = 'Please enter a valid email.';
            return;
        }

        try {
            var response = await fetch('forgot_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email })
            });
            var data = await response.json();

            if (data.success && data.resetToken) {
                resultDiv.className = 'alert alert-success py-2 mt-3';
                resultDiv.innerHTML = 'Reset token generated. Copy this token:<br><small class="text-break"><code>' + data.resetToken + '</code></small>';
                document.getElementById('resetTokenInput').value = data.resetToken;
                document.getElementById('resetStep2').classList.remove('d-none');
            } else {
                resultDiv.className = 'alert alert-info py-2 mt-3';
                resultDiv.textContent = data.message || 'If your email exists, reset instructions were generated.';
            }
        } catch (err) {
            resultDiv.className = 'alert alert-danger py-2 mt-3';
            resultDiv.textContent = 'Network error. Please try again.';
        }
    });
}

var resetForm = document.getElementById('resetPasswordForm');
if (resetForm) {
    resetForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        var token = document.getElementById('resetTokenInput').value.trim();
        var newPassword = document.getElementById('newPassword').value;
        var confirmNew = document.getElementById('confirmNewPassword').value;
        var resultDiv = document.getElementById('resetResult');

        if (newPassword.length < 8) {
            resultDiv.className = 'alert alert-danger py-2 mt-2';
            resultDiv.textContent = 'Password must be at least 8 characters.';
            return;
        }

        if (newPassword !== confirmNew) {
            resultDiv.className = 'alert alert-danger py-2 mt-2';
            resultDiv.textContent = 'Passwords do not match.';
            return;
        }

        try {
            var response = await fetch('reset_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: token, newPassword: newPassword })
            });
            var data = await response.json();

            if (data.success) {
                resultDiv.className = 'alert alert-success py-2 mt-2';
                resultDiv.textContent = data.message;
                setTimeout(function () {
                    hideForgotModal();
                }, 1000);
            } else {
                resultDiv.className = 'alert alert-danger py-2 mt-2';
                resultDiv.textContent = data.message || 'Failed to reset password.';
            }
        } catch (err) {
            resultDiv.className = 'alert alert-danger py-2 mt-2';
            resultDiv.textContent = 'Network error. Please try again.';
        }
    });
}
