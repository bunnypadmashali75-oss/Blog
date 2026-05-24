const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

const loginUser = async (event) => {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  try {
    const user = await fetchData(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    setToken(user.token);
    setUserId(user._id);
    showToast('Welcome back, ' + user.name);
    window.location.href = 'dashboard.html';
  } catch (error) {
    showToast(error.message, 'error');
  }
};

const registerUser = async (event) => {
  event.preventDefault();
  const name = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim();
  const password = document.getElementById('registerPassword').value.trim();

  try {
    const user = await fetchData(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    setToken(user.token);
    setUserId(user._id);
    showToast('Account created, welcome ' + user.name);
    window.location.href = 'dashboard.html';
  } catch (error) {
    showToast(error.message, 'error');
  }
};

if (loginForm) {
  loginForm.addEventListener('submit', loginUser);
}

if (registerForm) {
  registerForm.addEventListener('submit', registerUser);
}
