const logger = require('../config/logger');

const authMiddleware = (req, res, next) => {
  // Fake authentication - in real app, verify JWT
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    logger.warn('Authentication failed: No token provided');
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }
  
  // For demo purposes, just check if token exists
  // In a real application, you would verify JWT here
  req.user = { id: authHeader };
  next();
};

module.exports = authMiddleware;