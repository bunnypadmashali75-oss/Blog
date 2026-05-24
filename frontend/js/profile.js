const profilePanel = document.getElementById('profilePanel');
const profilePosts = document.getElementById('profilePosts');

const loadProfile = async () => {
  protectedPage();

  const profile = await fetchData(`${API_BASE_URL}/api/auth/profile`, {
    headers: authHeaders(),
  });

  const posts = await fetchData(`${API_BASE_URL}/api/posts`);
  const userPosts = posts.filter((post) => post.author?._id === profile._id || post.author === profile._id);

  profilePanel.innerHTML = `
    <div class="profile-card">
      <img src="${profile.avatar}" alt="${profile.name}" />
      <h2>${profile.name}</h2>
      <p>${profile.bio}</p>
      <span class="profile-meta">Member since ${formatDate(profile.createdAt)}</span>
    </div>
  `;

  profilePosts.innerHTML = userPosts.length
    ? userPosts.map((post) => `
      <div class="profile-post-item">
        <a href="post.html?id=${post._id}">${post.title}</a>
        <small>${formatDate(post.createdAt)}</small>
      </div>
    `).join('')
    : '<p class="empty-state">No posts yet. Start writing from Create Post.</p>';
};

window.addEventListener('DOMContentLoaded', () => {
  if (profilePanel) loadProfile();
});
