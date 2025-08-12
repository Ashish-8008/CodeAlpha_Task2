const express = require('express');
const router = express.Router();
const { Post, User, Comment, Like } = require('../models');
const { authMiddleware } = require('./auth_middleware');

// create post
router.post('/', authMiddleware, async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'content required' });
  const post = await Post.create({ content, UserId: req.user.id });
  return res.json(post);
});

// get feed (all posts with author, comments, likes count)
router.get('/', async (req, res) => {
  const posts = await Post.findAll({
    include: [
      { model: User, attributes: ['id','username'] },
      { model: Comment, include: [{ model: User, attributes: ['id','username'] }] },
      { model: User, as: 'Likers', attributes: ['id','username'] }
    ],
    order: [['createdAt', 'DESC']]
  });
  const mapped = posts.map(p => ({
    id: p.id, content: p.content, createdAt: p.createdAt,
    author: p.User ? { id: p.User.id, username: p.User.username } : null,
    comments: p.Comments ? p.Comments.map(c => ({ id: c.id, content: c.content, author: c.User ? c.User.username : null })) : [],
    likes: p.Likers ? p.Likers.length : 0
  }));
  res.json(mapped);
});

// comment on post
router.post('/:id/comments', authMiddleware, async (req, res) => {
  const post = await Post.findByPk(req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });
  const comment = await Comment.create({ content: req.body.content, PostId: post.id, UserId: req.user.id });
  return res.json(comment);
});

// like/unlike a post (toggle)
router.post('/:id/like', authMiddleware, async (req, res) => {
  const post = await Post.findByPk(req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });
  const existing = await Like.findOne({ where: { UserId: req.user.id, PostId: post.id }});
  if (existing) {
    await existing.destroy();
    return res.json({ liked: false });
  } else {
    await Like.create({ UserId: req.user.id, PostId: post.id });
    return res.json({ liked: true });
  }
});

module.exports = router;
