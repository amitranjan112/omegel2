const multer = require('multer');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { User, Post } = require('./models');
const authStore = require('./auth-store');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = function registerRoutes(app, io) {
    app.post('/api/register', async (req, res) => {
        try {
            const { username, password, bio } = req.body;

            if (!username || !password) {
                return res.status(400).json({ error: 'Username aur password zaroori hain!' });
            }

            const hashed = await bcrypt.hash(password, 10);
            const userData = {
                username,
                password: hashed,
                bio: bio || 'New User',
                role: 'user'
            };

            const newUser = mongoose.connection.readyState === 1
                ? await User.create(userData)
                : await authStore.createUser(userData);

            res.json({
                success: true,
                username: newUser.username,
                bio: newUser.bio,
                role: newUser.role
            });
        } catch (err) {
            res.status(400).json({ error: 'Username pehle se maujood hai ya koi error aaya!' });
        }
    });

    app.post('/api/login', async (req, res) => {
        try {
            const { username, password } = req.body;
            const user = mongoose.connection.readyState === 1
                ? await User.findOne({ username })
                : await authStore.findUser(username);

            if (!user || !(await bcrypt.compare(password, user.password))) {
                return res.status(401).json({ error: 'Galat username ya password!' });
            }

            res.json({
                success: true,
                username: user.username,
                bio: user.bio,
                role: user.role
            });
        } catch (err) {
            res.status(500).json({ error: 'Login failed!' });
        }
    });

    app.post('/api/dev-login', (req, res) => {
        const secretKey = req.body.secretKey;
        const configuredKey = process.env.DEV_MASTER_KEY || 'DEV_MASTER_2026';

        if (secretKey === configuredKey) {
            res.json({
                success: true,
                username: 'Developer_Admin',
                bio: 'System Root Access',
                role: 'developer'
            });
        } else {
            res.status(403).json({ error: 'Invalid Developer Key!' });
        }
    });

    app.post('/api/posts', upload.single('photo'), async (req, res) => {
        try {
            const { username, caption } = req.body;
            if (!username || (!caption && !req.file)) {
                return res.status(400).json({ error: 'Photo or caption required!' });
            }

            const base64Image = req.file
                ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
                : undefined;
            const newPost = await Post.create({ username, caption, image: base64Image });

            io.emit('new_post', newPost);
            res.json(newPost);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.get('/api/posts', async (req, res) => {
        try {
            const posts = await Post.find().sort({ _id: 1 });
            res.json(posts || []);
        } catch (err) {
            res.json([]);
        }
    });

    app.delete('/api/posts/:id', async (req, res) => {
        try {
            await Post.findByIdAndDelete(req.params.id);
            io.emit('delete_post', req.params.id);
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.get('/api/dev/users', async (req, res) => {
        try {
            const users = mongoose.connection.readyState === 1
                ? await User.find({}, 'username bio role')
                : await authStore.listUsers();
            res.json(users || []);
        } catch (err) {
            res.json([]);
        }
    });
};
