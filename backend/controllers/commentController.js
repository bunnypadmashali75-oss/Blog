const Comment = require('../models/Comment');

// Load comments for a specific post
const getCommentsByPost = async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId })
    .populate('author', 'name avatar')
    .sort({ createdAt: -1 });
  res.json(comments);
};

const createComment = async (req, res) => {
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ message: 'Comment cannot be empty' });
  }

  const newComment = await Comment.create({
    content,
    author: req.user._id,
    post: req.params.postId,
  });

  const populatedComment = await newComment.populate('author', 'name avatar');
  res.status(201).json(populatedComment);
};

const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    return res.status(404).json({ message: 'Comment not found' });
  }

  if (comment.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to delete this comment' });
  }

  await comment.remove();
  res.json({ message: 'Comment removed' });
};

module.exports = { getCommentsByPost, createComment, deleteComment };
