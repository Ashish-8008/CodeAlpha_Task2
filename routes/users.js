const express = require('express');
const router = express.Router();
const { User, Follow, Post } = require('../models');
const { authMiddleware } = require('./auth_middleware');

// get profile
router.get('/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id, { attributes: ['id','username','bio'] });
  if (!user) return res.status(404).json({ error: 'user not found' });
  const posts = await Post.findAll({ where: { UserId: user.id }, order: [['createdAt','DESC']] });
  res.json({ user, posts });
});

// follow/unfollow toggle
router.post('/:id/follow', authMiddleware, async (req, res) => {
  const target = await User.findByPk(req.params.id);
  if (!target) return res.status(404).json({ error: 'user not found' });
  if (target.id === req.user.id) return res.status(400).json({ error: 'cannot follow yourself' });
  const existing = await Follow.findOne({ where: { followerId: req.user.id, followingId: target.id }});
  if (existing) {
    await existing.destroy();
    return res.json({ following: false });
  } else {
    await Follow.create({ followerId: req.user.id, followingId: target.id });
    return res.json({ following: true });
  }
});

module.exports = router;
