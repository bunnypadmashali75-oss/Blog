const dashboardUser = document.getElementById('dashboardUser');
const dashboardStats = document.getElementById('dashboardStats');
const userPostsGrid = document.getElementById('userPosts');

const loadDashboard = async () => {
  protectedPage();

  const profile = await fetchData(`${API_BASE_URL}/api/auth/profile`, {
    headers: authHeaders(),
  });

  const posts = await fetchData(`${API_BASE_URL}/api/posts`);
  const userPosts = posts.filter((post) => post.author?._id === profile._id || post.author === profile._id);

  dashboardUser.innerHTML = `
    <div class="hero-panel">
      <h2>Welcome back, ${profile.name}</h2>
      <p>${profile.bio}</p>
    </div>
  `;

  dashboardStats.innerHTML = `
    <div class="stat-card">
      <h3>${userPosts.length}</h3>
      <p>My Posts</p>
    </div>
    <div class="stat-card">
      <h3>${Math.max(1, userPosts.reduce((sum, post) => sum + Math.ceil(post.content.split(/\s+/).length / 200), 0))}</h3>
      <p>Total Reading Time</p>
    </div>
  `;

  userPostsGrid.innerHTML = userPosts.length
    ? userPosts.map((post) => `
      <article class="post-card small-card">
        <img src="${post.image}" alt="${post.title}" />
        <div class="post-card-body">
          <span class="category-chip">${post.category}</span>
          <h3><a href="post.html?id=${post._id}">${post.title}</a></h3>
          <div class="dashboard-actions">
            <a href="edit-post.html?id=${post._id}" class="btn-secondary">Edit</a>
            <button class="btn-link delete-post" data-id="${post._id}">Delete</button>
          </div>
        </div>
      </article>
    `).join('')
    : '<p class="empty-state">You have not published any posts yet.</p>';
};

const handleDeletePost = async (event) => {
  if (!event.target.matches('.delete-post')) return;
  const id = event.target.dataset.id;
  try {
    await fetchData(`${API_BASE_URL}/api/posts/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    showToast('Post deleted');
    loadDashboard();
  } catch (error) {
    showToast(error.message, 'error');
  }
};

if (userPostsGrid) {
  userPostsGrid.addEventListener('click', handleDeletePost);
}

window.addEventListener('DOMContentLoaded', () => {
  if (dashboardUser) loadDashboard();
});
