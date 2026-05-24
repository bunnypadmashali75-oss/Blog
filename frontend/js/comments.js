const commentsList = document.getElementById('commentsList');
const commentForm = document.getElementById('commentForm');
const commentInput = document.getElementById('commentContent');

const renderComment = (comment) => {
  const currentUserId = getUserId();
  const isOwner = comment.author && (comment.author._id === currentUserId || comment.author === currentUserId);
  return `
    <div class="comment-card" data-id="${comment._id}">
      <div class="comment-header">
        <div>
          <strong>${comment.author?.name || 'Guest'}</strong>
          <small>${formatDate(comment.createdAt)}</small>
        </div>
        ${isOwner ? `<button class="delete-comment btn-link" data-id="${comment._id}">Delete</button>` : ''}
      </div>
      <p>${comment.content}</p>
    </div>
  `;
};

const loadComments = async () => {
  const postId = getQueryParam('id');
  if (!postId || !commentsList) return;
  const comments = await fetchData(`${API_BASE_URL}/api/comments/${postId}`);
  commentsList.innerHTML = comments.length ? comments.map(renderComment).join('') : '<p class="empty-state">No comments yet. Be the first to share your thoughts.</p>';
};

const handleCommentDeletion = async (event) => {
  if (!event.target.matches('.delete-comment')) return;
  const commentId = event.target.dataset.id;

  try {
    await fetchData(`${API_BASE_URL}/api/comments/${commentId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    showToast('Comment deleted');
    loadComments();
  } catch (error) {
    showToast(error.message, 'error');
  }
};

const submitComment = async (event) => {
  event.preventDefault();
  if (!protectedPage()) return;
  const postId = getQueryParam('id');
  if (!postId) return;

  try {
    const comment = await fetchData(`${API_BASE_URL}/api/comments/${postId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ content: commentInput.value }),
    });
    commentInput.value = '';
    showToast('Comment posted');
    loadComments();
  } catch (error) {
    showToast(error.message, 'error');
  }
};

if (commentForm) {
  commentForm.addEventListener('submit', submitComment);
}

if (commentsList) {
  commentsList.addEventListener('click', handleCommentDeletion);
}

window.addEventListener('DOMContentLoaded', () => {
  loadComments();
});
