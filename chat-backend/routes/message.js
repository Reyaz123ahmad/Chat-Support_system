const express = require('express');
const Message = require('../models/Message');
const Session = require('../models/Session');
const logger = require('../config/logger');

const router = express.Router();

// Get message history for a session
router.get('/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;
    
    // Verify user has access to this session
    const session = await Session.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    if (session.userId !== userId && session.agentId !== userId) {
      return res.status(403).json({ error: 'Not authorized to access this session' });
    }
    
    // Get messages for this session
    const messages = await Message.find({ sessionId })
      .sort({ timestamp: 1 });
    
    res.json(messages);
  } catch (error) {
    logger.error(`Error fetching messages: ${error.message}`);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

module.exports = router;
