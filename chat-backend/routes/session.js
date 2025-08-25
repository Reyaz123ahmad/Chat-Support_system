const express = require('express');
const Session = require('../models/Session');
const logger = require('../config/logger');

const router = express.Router();

// Start a new chat session
router.post('/start', async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Assign an available agent
    const agentId = await Session.assignAgent();
    
    if (!agentId) {
      return res.status(503).json({ 
        error: 'No agents available at the moment. Please try again later.' 
      });
    }
    
    // Create a new session
    const session = new Session({
      userId,
      agentId
    });
    
    await session.save();
    
    logger.info(`New session started: ${session._id} for user: ${userId} with agent: ${agentId}`);
    
    res.status(201).json({
      sessionId: session._id,
      agentId: session.agentId
    });
  } catch (error) {
    logger.error(`Error starting session: ${error.message}`);
    res.status(500).json({ error: 'Failed to start session' });
  }
});

// End a session
router.post('/:sessionId/end', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await Session.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    if (session.userId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to end this session' });
    }
    
    session.status = 'closed';
    session.endedAt = new Date();
    await session.save();
    
    logger.info(`Session ended: ${sessionId}`);
    
    res.json({ message: 'Session ended successfully' });
  } catch (error) {
    logger.error(`Error ending session: ${error.message}`);
    res.status(500).json({ error: 'Failed to end session' });
  }
});

module.exports = router;
