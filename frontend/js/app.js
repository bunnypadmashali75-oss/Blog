const API_BASE_URL = 'https://your-render-backend.onrender.com'; // Update with your deployed backend URL

// Local storage helpers for auth state
const getToken = () => localStorage.getItem('blogToken');
const setToken = (token) => localStorage.setItem('blogToken', token);
const getUserId = () => localStorage.getItem('blogUserId');
const setUserId = (id) => localStorage.setItem('blogUserId', id);
const removeToken = () => localStorage.removeItem('blogToken');
const clearAuth = () => {
  removeToken();
  localStorage.removeItem('blogUserId');
};

const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const showToast = (message, type = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
};

const showLoader = () => {
  const loader = document.querySelector('.loader-overlay');
  if (loader) loader.classList.add('visible');
};

const hideLoader = () => {
  const loader = document.querySelector('.loader-overlay');
  if (loader) loader.classList.remove('visible');
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const readingTime = (content) => {
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
};

const getQueryParam = (name) => {
  return new URLSearchParams(window.location.search).get(name);
};

const redirectToLogin = () => {
  window.location.href = 'login.html';
};

const onLogout = () => {
  clearAuth();
  showToast('Logged out successfully', 'success');
  window.location.href = 'login.html';
};

const protectedPage = () => {
  const token = getToken();
  if (!token) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
};

const renderNav = () => {
  const navPlaceholder = document.querySelector('.nav-placeholder');
  if (!navPlaceholder) return;

  const token = getToken();
  navPlaceholder.innerHTML = `
    <header class="site-header">
      <a href="index.html" class="brand">BlogFlow</a>
      <nav class="nav-links">
        <a href="index.html">Home</a>
        <a href="create-post.html">Create</a>
        <a href="dashboard.html">Dashboard</a>
        <a href="profile.html">Profile</a>
      </nav>
      <div class="nav-actions">
        ${token ? '<button id="logoutBtn" class="btn-secondary">Logout</button>' : '<a href="login.html" class="btn-primary">Login</a>'}
      </div>
    </header>
  `;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', onLogout);
};

const fetchData = async (url, options = {}) => {
  try {
    showLoader();
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch');
    }
    return data;
  } finally {
    hideLoader();
  }
};

window.addEventListener('DOMContentLoaded', () => {
  renderNav();
});
