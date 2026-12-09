require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const app = require('./src/app');

const server = http.createServer(app);
const io = new Server(server);

const MONGO_URI = process.env.MONGODB_URI;
const PORT = process.env.PORT || 3000;

app.locals.io = io;
require('./src/routes')(app, io);
require('./src/socket')(io);

async function start() {
    server.listen(PORT, () => {
        console.log(`Server chal raha hai port ${PORT} par`);
    });

    if (!MONGO_URI) {
        console.error('MONGODB_URI is not configured');
        return;
    }

    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Online Database Connected!');
    } catch (err) {
        console.error('MongoDB Connection Error:', err);
    }
}

if (require.main === module) {
    start();
}

module.exports = { app, server, io, start };
