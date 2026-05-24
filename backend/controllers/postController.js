const Post = require('../models/Post');

// Retrieve all blog posts sorted by newest first
const getAllPosts = async (req, res) => {
  const posts = await Post.find()
    .populate('author', 'name avatar')
    .sort({ createdAt: -1 });
  res.json(posts);
};

const getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', 'name avatar');
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  res.json(post);
};

const createPost = async (req, res) => {
  const { title, content, image, category } = req.body;
  if (!title || !content || !category) {
    return res.status(400).json({ message: 'Please complete all fields' });
  }

  const newPost = await Post.create({
    title,
    content,
    image: image || '',
    category,
    author: req.user._id,
  });

  res.status(201).json(newPost);
};

const updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  if (post.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to edit this post' });
  }

  post.title = req.body.title || post.title;
  post.content = req.body.content || post.content;
  post.category = req.body.category || post.category;
  post.image = req.body.image || post.image;
  const updatedPost = await post.save();

  res.json(updatedPost);
};

const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  if (post.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to delete this post' });
  }

  await post.remove();
  res.json({ message: 'Post deleted successfully' });
};

module.exports = { getAllPosts, getPostById, createPost, updatePost, deletePost };
