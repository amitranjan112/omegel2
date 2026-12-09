const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    bio: { type: String, default: 'New User' },
    role: { type: String, default: 'user' }
});

const postSchema = new mongoose.Schema({
    username: String,
    caption: String,
    image: String,
    created_at: { type: Date, default: Date.now }
});

const messageSchema = new mongoose.Schema({
    sender: String,
    text: String,
    created_at: { type: Date, default: Date.now }
});

module.exports = {
    User: mongoose.model('User', userSchema),
    Post: mongoose.model('Post', postSchema),
    Message: mongoose.model('Message', messageSchema)
};
