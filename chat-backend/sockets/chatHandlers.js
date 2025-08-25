const Message = require('../models/Message');
const Session = require('../models/Session');
const logger = require('../config/logger');

const joinSession = async (socket, data) => {
  try {
    const { sessionId } = data;
    
    // Verify user has access to this session
    const session = await Session.findById(sessionId);
    
    if (!session) {
      socket.emit('error', { message: 'Session not found' });
      return;
    }
    
    if (session.userId !== socket.userId && session.agentId !== socket.userId) {
      socket.emit('error', { message: 'Not authorized to join this session' });
      return;
    }
    
    // Join the session room
    socket.join(sessionId);
    logger.info(`User ${socket.userId} joined session: ${sessionId}`);
    
    socket.emit('session_joined', { sessionId });
  } catch (error) {
    logger.error(`Error joining session: ${error.message}`);
    socket.emit('error', { message: 'Failed to join session' });
  }
};

const sendMessage = async (io, socket, data) => {
  try {
    const { sessionId, content } = data;
    
    // Verify user has access to this session
    const session = await Session.findById(sessionId);
    
    if (!session) {
      socket.emit('error', { message: 'Session not found' });
      return;
    }
    
    if (session.userId !== socket.userId && session.agentId !== socket.userId) {
      socket.emit('error', { message: 'Not authorized to send messages in this session' });
      return;
    }
    
    // Determine sender type
    const senderType = session.userId === socket.userId ? 'user' : 'agent';
    
    // Save message to database
    const message = new Message({
      sessionId,
      senderId: socket.userId,
      senderType,
      content
    });
    
    await message.save();
    
    logger.info(`Message sent in session ${sessionId} by ${senderType}: ${socket.userId}`);
    
    // Emit message to all users in the session room
    io.to(sessionId).emit('new_message', {
      sessionId,
      senderId: socket.userId,
      senderType,
      content,
      timestamp: message.timestamp
    });
  } catch (error) {
    logger.error(`Error sending message: ${error.message}`);
    socket.emit('error', { message: 'Failed to send message' });
  }
};

module.exports = {
  joinSession,
  sendMessage
};
