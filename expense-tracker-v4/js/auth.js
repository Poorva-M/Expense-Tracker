// ================================
// auth.js — User auth via localStorage
// ================================

const Auth = (() => {
  const USERS_KEY = 'et_users';
  const SESSION_KEY = 'et_session';

  function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  }

  function setSession(user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function register(name, username, password) {
    if (!name || !username || !password) return { ok: false, msg: 'All fields are required.' };
    if (username.length < 3) return { ok: false, msg: 'Username must be at least 3 characters.' };
    if (password.length < 4) return { ok: false, msg: 'Password must be at least 4 characters.' };

    const users = getUsers();
    if (users[username.toLowerCase()]) return { ok: false, msg: 'Username already taken.' };

    users[username.toLowerCase()] = { name, username: username.toLowerCase(), password };
    saveUsers(users);
    return { ok: true };
  }

  function login(username, password) {
    if (!username || !password) return { ok: false, msg: 'Please fill in all fields.' };

    const users = getUsers();
    const user = users[username.toLowerCase()];

    if (!user) return { ok: false, msg: 'No account found with that username.' };
    if (user.password !== password) return { ok: false, msg: 'Incorrect password.' };

    setSession(user);
    return { ok: true, user };
  }

  function logout() {
    clearSession();
  }

  function currentUser() {
    return getSession();
  }

  function requireAuth() {
    const user = currentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    return user;
  }

  function requireGuest() {
    const user = currentUser();
    if (user) {
      window.location.href = 'dashboard.html';
    }
  }

  return { register, login, logout, currentUser, requireAuth, requireGuest };
})();

// ================================
// Login page tab switching
// ================================
function switchTab(tab) {
  const tabLogin = document.getElementById('tab-login');
  const tabReg   = document.getElementById('tab-register');
  const formLogin = document.getElementById('form-login');
  const formReg  = document.getElementById('form-register');
  if (!tabLogin) return;
  tabLogin.classList.toggle('active', tab === 'login');
  tabReg.classList.toggle('active', tab === 'register');
  formLogin.classList.toggle('hidden', tab !== 'login');
  formReg.classList.toggle('hidden', tab !== 'register');
}

// ================================
// Login page handlers
// ================================
function handleLogin() {
  const username = document.getElementById('login-user').value.trim();
  const password = document.getElementById('login-pass').value;
  const errorEl  = document.getElementById('login-error');

  const result = Auth.login(username, password);
  if (!result.ok) {
    errorEl.textContent = result.msg;
    return;
  }
  errorEl.textContent = '';
  window.location.href = 'dashboard.html';
}

function handleRegister() {
  const name     = document.getElementById('reg-name').value.trim();
  const username = document.getElementById('reg-user').value.trim();
  const password = document.getElementById('reg-pass').value;
  const errorEl  = document.getElementById('reg-error');

  const result = Auth.register(name, username, password);
  if (!result.ok) {
    errorEl.textContent = result.msg;
    return;
  }

  Auth.login(username, password);
  window.location.href = 'dashboard.html';
}

function handleLogout() {
  Auth.logout();
  window.location.href = 'index.html';
}

// ================================
// Page-level guards (run on load)
// ================================
(function () {
  const page = window.location.pathname;
  if (page.includes('dashboard')) {
    Auth.requireAuth();
  } else if (page.includes('login')) {
    Auth.requireGuest();
  } else if (page.endsWith('/') || page === '' || page.includes('index')) {
    // Landing pages — allow all
  }
})();
