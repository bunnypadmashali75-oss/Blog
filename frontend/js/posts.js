const postsContainer = document.getElementById('postsContainer');
const recentPostsContainer = document.getElementById('recentPosts');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('postSearch');
const singlePostSection = document.getElementById('postDetail');
const createForm = document.getElementById('createPostForm');
const editForm = document.getElementById('editPostForm');
const postTitleInput = document.getElementById('postTitle');
const postCategoryInput = document.getElementById('postCategory');
const postImageInput = document.getElementById('postImage');
const postContentInput = document.getElementById('postContent');

const renderPostCard = (post) => {
  const authorName = post.author?.name || 'Unknown';
  return `
    <article class="post-card">
      <img src="${post.image}" alt="${post.title}" />
      <div class="post-card-body">
        <div class="post-meta">
          <span>${post.category}</span>
          <small>${formatDate(post.createdAt)}</small>
        </div>
        <h3><a href="post.html?id=${post._id}">${post.title}</a></h3>
        <p>${post.content.slice(0, 120)}...</p>
        <div class="post-footer">
          <span>${authorName}</span>
          <span>${readingTime(post.content)}</span>
        </div>
      </div>
    </article>
  `;
};

const renderRecentPost = (post) => {
  return `
    <div class="recent-item">
      <a href="post.html?id=${post._id}">${post.title}</a>
      <small>${formatDate(post.createdAt)}</small>
    </div>
  `;
};

const loadPosts = async () => {
  const posts = await fetchData(`${API_BASE_URL}/api/posts`);
  const categories = [...new Set(posts.map((post) => post.category))];

  if (categoryFilter) {
    categoryFilter.innerHTML = '<option value="">All Categories</option>' + categories.map((cat) => `<option value="${cat}">${cat}</option>`).join('');
  }

  const filteredPosts = posts.filter((post) => {
    const query = searchInput?.value.toLowerCase() || '';
    return post.title.toLowerCase().includes(query) || post.category.toLowerCase().includes(query);
  });

  if (postsContainer) {
    postsContainer.innerHTML = filteredPosts.length ? filteredPosts.map(renderPostCard).join('') : '<p class="empty-state">No posts found yet. Create the first story!</p>';
  }

  if (recentPostsContainer) {
    recentPostsContainer.innerHTML = posts.slice(0, 4).map(renderRecentPost).join('');
  }
};

const submitCreatePost = async (event) => {
  event.preventDefault();
  if (!protectedPage()) return;

  try {
    const response = await fetchData(`${API_BASE_URL}/api/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({
        title: postTitleInput.value,
        category: postCategoryInput.value,
        image: postImageInput.value,
        content: postContentInput.value,
      }),
    });
    showToast('Post created successfully');
    window.location.href = 'dashboard.html';
  } catch (error) {
    showToast(error.message, 'error');
  }
};

const loadSinglePost = async () => {
  const postId = getQueryParam('id');
  if (!postId) return;

  const post = await fetchData(`${API_BASE_URL}/api/posts/${postId}`);
  if (!singlePostSection) return;

  singlePostSection.innerHTML = `
    <div class="single-post-card">
      <img src="${post.image}" alt="${post.title}" />
      <div class="single-post-body">
        <div class="post-meta"><span>${post.category}</span><small>${formatDate(post.createdAt)}</small></div>
        <h1>${post.title}</h1>
        <div class="post-author">by ${post.author?.name || 'Author'}</div>
        <p>${post.content}</p>
        <div class="post-actions">
          <button class="btn-secondary">Like</button>
          <button class="btn-primary" onclick="navigator.share && navigator.share({ title: '${post.title}', url: window.location.href })">Share</button>
        </div>
      </div>
    </div>
  `;
};

const loadPostForEdit = async () => {
  const postId = getQueryParam('id');
  if (!postId) return;

  const post = await fetchData(`${API_BASE_URL}/api/posts/${postId}`);
  postTitleInput.value = post.title;
  postCategoryInput.value = post.category;
  postImageInput.value = post.image;
  postContentInput.value = post.content;
};

const submitEditPost = async (event) => {
  event.preventDefault();
  if (!protectedPage()) return;
  const postId = getQueryParam('id');
  if (!postId) return;

  try {
    await fetchData(`${API_BASE_URL}/api/posts/${postId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({
        title: postTitleInput.value,
        category: postCategoryInput.value,
        image: postImageInput.value,
        content: postContentInput.value,
      }),
    });
    showToast('Post updated successfully');
    window.location.href = 'dashboard.html';
  } catch (error) {
    showToast(error.message, 'error');
  }
};

if (createForm) {
  createForm.addEventListener('submit', submitCreatePost);
}

if (editForm) {
  loadPostForEdit();
  editForm.addEventListener('submit', submitEditPost);
}

if (categoryFilter) {
  categoryFilter.addEventListener('change', loadPosts);
}
if (searchInput) {
  searchInput.addEventListener('input', loadPosts);
}

window.addEventListener('DOMContentLoaded', () => {
  loadPosts();
  if (singlePostSection) loadSinglePost();
});
