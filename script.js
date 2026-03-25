// ===== DOM Elements =====
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const toggleForm = document.getElementById('toggleForm');
const toggleMessage = document.getElementById('toggleMessage');
const formTitle = document.getElementById('formTitle');
const formSubtitle = document.getElementById('formSubtitle');

// Toast
const successToast = document.getElementById('successToast');
const toastMessage = document.getElementById('toastMessage');
const toast = new bootstrap.Toast(successToast, { delay: 3000 });

// ===== Toggle Between Login & Register =====
let isLogin = true;

toggleForm.addEventListener('click', function (e) {
    e.preventDefault();
    isLogin = !isLogin;

    if (isLogin) {
        registerForm.classList.add('d-none');
        loginForm.classList.remove('d-none');
        loginForm.classList.add('form-fade-in');
        formTitle.textContent = 'Welcome Back';
        formSubtitle.textContent = 'Sign in to your account';
        toggleMessage.textContent = "Don't have an account?";
        toggleForm.textContent = 'Sign Up';
    } else {
        loginForm.classList.add('d-none');
        registerForm.classList.remove('d-none');
        registerForm.classList.add('form-fade-in');
        formTitle.textContent = 'Create Account';
        formSubtitle.textContent = 'Register a new account';
        toggleMessage.textContent = 'Already have an account?';
        toggleForm.textContent = 'Sign In';
    }

    // Clear previous validations
    clearValidation(loginForm);
    clearValidation(registerForm);
});

// ===== Toggle Password Visibility =====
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

// ===== Password Strength Meter =====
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

// ===== Email Validation Helper =====
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ===== Clear Validation State =====
function clearValidation(form) {
    form.querySelectorAll('.form-control').forEach(function (input) {
        input.classList.remove('is-invalid');
    });
    form.querySelectorAll('.invalid-feedback').forEach(function (el) {
        el.style.display = 'none';
    });
}

// ===== Show Field Error =====
function showError(inputId, errorId, message) {
    var input = document.getElementById(inputId);
    var error = document.getElementById(errorId);
    input.classList.add('is-invalid');
    if (error) {
        error.textContent = message;
        error.style.display = 'block';
    }
}

// ===== Show Toast =====
function showToast(message, isSuccess) {
    toastMessage.textContent = message;
    successToast.className = 'toast align-items-center border-0 ' +
        (isSuccess ? 'text-bg-success' : 'text-bg-danger');
    toast.show();
}

// ===== Simulate Button Loading =====
function setLoading(btn, loading) {
    var text = btn.querySelector('.btn-text');
    var spinner = btn.querySelector('.spinner-border');
    if (loading) {
        text.classList.add('d-none');
        spinner.classList.remove('d-none');
        btn.disabled = true;
    } else {
        text.classList.remove('d-none');
        spinner.classList.add('d-none');
        btn.disabled = false;
    }
}

// ===== LOGIN FORM SUBMIT =====
loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearValidation(loginForm);
    // Hide previous login alert
    var loginAlert = document.getElementById('loginAlert');
    loginAlert.classList.add('d-none');

    var email = document.getElementById('loginEmail').value.trim();
    var password = document.getElementById('loginPassword').value;
    var valid = true;

    if (!email || !isValidEmail(email)) {
        showError('loginEmail', 'loginEmailError', 'Please enter a valid email address.');
        valid = false;
    }

    if (!password) {
        showError('loginPassword', 'loginPasswordError', 'Password is required.');
        valid = false;
    }

    if (!valid) return;

    var submitBtn = loginForm.querySelector('.btn-submit');
    setLoading(submitBtn, true);

    fetch('login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
    })
    .then(function (res) { return res.json(); })
    .then(function (data) {
        setLoading(submitBtn, false);
        if (data.success) {
            showToast(data.message, true);
            loginForm.reset();
            // Redirect to homepage
            setTimeout(function () {
                window.location.href = data.redirect;
            }, 1000);
        } else {
            // Show inline error alert
            var loginAlert = document.getElementById('loginAlert');
            var loginAlertText = document.getElementById('loginAlertText');
            loginAlertText.textContent = data.message;
            loginAlert.classList.remove('d-none');
            showToast(data.message, false);
        }
    })
    .catch(function () {
        setLoading(submitBtn, false);
        showToast('Something went wrong. Please try again.', false);
    });
});

// ===== REGISTER FORM SUBMIT =====
registerForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearValidation(registerForm);

    var name = document.getElementById('regName').value.trim();
    var email = document.getElementById('regEmail').value.trim();
    var password = document.getElementById('regPassword').value;
    var confirmPassword = document.getElementById('regConfirmPassword').value;
    var agreeTerms = document.getElementById('agreeTerms').checked;
    var valid = true;

    if (!name) {
        showError('regName', 'regNameError', 'Please enter your full name.');
        valid = false;
    }

    if (!email || !isValidEmail(email)) {
        showError('regEmail', 'regEmailError', 'Please enter a valid email address.');
        valid = false;
    }

    if (!password || password.length < 8) {
        showError('regPassword', 'regPasswordError', 'Password must be at least 8 characters.');
        valid = false;
    }

    if (password !== confirmPassword) {
        showError('regConfirmPassword', 'regConfirmError', 'Passwords do not match.');
        valid = false;
    }

    if (!agreeTerms) {
        document.getElementById('agreeTerms').classList.add('is-invalid');
        valid = false;
    }

    if (!valid) return;

    var submitBtn = registerForm.querySelector('.btn-submit');
    setLoading(submitBtn, true);

    fetch('register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: name,
            email: email,
            password: password,
            confirmPassword: confirmPassword
        })
    })
    .then(function (res) { return res.json(); })
    .then(function (data) {
        setLoading(submitBtn, false);
        if (data.success) {
            showToast(data.message, true);
            registerForm.reset();
            strengthBar.style.width = '0%';
            strengthText.textContent = '';

            // Auto-switch to login form
            setTimeout(function () {
                toggleForm.click();
            }, 1500);
        } else {
            showToast(data.message, false);
        }
    })
    .catch(function () {
        setLoading(submitBtn, false);
        showToast('Something went wrong. Please try again.', false);
    });
});
