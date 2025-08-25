const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  agentId: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  endedAt: {
    type: Date,
    default: null
  }
});

// Static method to assign an available agent
sessionSchema.statics.assignAgent = async function () {
  // Get active session counts per agent
  const agentSessionCounts = await this.aggregate([
    { $match: { status: 'active', agentId: { $ne: null } } },
    { $group: { _id: '$agentId', count: { $sum: 1 } } }
  ]);

  // Debug log to see aggregation result
  console.log('Agent session counts:', agentSessionCounts);

  // Hardcoded list of agents with max session limits
  const agents = [
    { id: 'agent1', maxSessions: 2 },
    { id: 'agent2', maxSessions: 2 },
    { id: 'agent3', maxSessions: 2 }
  ];

  // Loop through agents and find one with available slots
  for (const agent of agents) {
    const agentCount = agentSessionCounts.find(a => a._id === agent.id);
    const currentSessions = agentCount ? agentCount.count : 0;

    console.log(`Agent ${agent.id} has ${currentSessions} active sessions`);

    if (currentSessions < agent.maxSessions) {
      console.log(`Assigning agent: ${agent.id}`);
      return agent.id;
    }
  }

  console.log('No available agents found');
  return null; 
};

module.exports = mongoose.model('Session', sessionSchema);
