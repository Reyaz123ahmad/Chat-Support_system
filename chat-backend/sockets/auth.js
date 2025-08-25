const logger = require('../config/logger');

const socketAuth = (socket, next) => {
  // Simple authentication for sockets
  const token = socket.handshake.auth.token;
  
  if (!token) {
    logger.warn('Socket connection rejected: No token provided');
    return next(new Error('Authentication error'));
  }
  
  // For demo, just attach the token as userId
  socket.userId = token;
  next();
};

module.exports = socketAuth;