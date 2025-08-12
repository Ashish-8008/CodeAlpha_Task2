const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { sequelize, User, Post, Comment, Follow, Like } = require('./models');
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const userRoutes = require('./routes/users');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 3000;

async function init() {
  await sequelize.sync(); // sync models
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

init();
