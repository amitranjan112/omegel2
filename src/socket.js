const { Message } = require('./models');

module.exports = function registerSocketHandlers(io) {
    io.on('connection', async (socket) => {
        try {
            const messages = await Message.find().sort({ _id: 1 }).limit(50);
            socket.emit('chat_history', messages || []);
        } catch (err) {
            socket.emit('chat_history', []);
        }

        socket.on('send_message', async (data) => {
            try {
                await Message.create({ sender: data.sender, text: data.text });
                io.emit('receive_message', data);
            } catch (err) {
                console.error(err);
            }
        });

        socket.on('webrtc_offer', (data) => socket.broadcast.emit('webrtc_offer', data));
        socket.on('webrtc_answer', (data) => socket.broadcast.emit('webrtc_answer', data));
        socket.on('webrtc_ice', (data) => socket.broadcast.emit('webrtc_ice', data));
        socket.on('end_call', () => socket.broadcast.emit('end_call'));
    });
};
