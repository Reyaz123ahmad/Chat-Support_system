const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const authMiddleware = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const loggingMiddleware = require('./middleware/logging');
const sessionRoutes = require('./routes/session');
const messageRoutes = require('./routes/message');
const healthRoutes = require('./routes/health');
const socketAuth = require('./sockets/auth');
const chatHandlers = require('./sockets/chatHandlers');
const logger = require('./config/logger');

const app = express();
const server = http.createServer(app);

// Dynamic CORS for Socket.IO
const io = socketIo(server, {
  cors: {
    origin: function (origin, callback) {
      if (!origin || origin.startsWith('http://localhost')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by Socket.IO CORS'));
      }
    },
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Connect to MongoDB
connectDB.connect();

// Dynamic CORS for Express
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by Express CORS'));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));

app.use(express.json());
app.use(loggingMiddleware);

// Routes
app.use('/api', healthRoutes);
app.use('/api/session', authMiddleware, sessionRoutes);
app.use('/api/messages', authMiddleware, messageRoutes);

// Socket.IO authentication
io.use(socketAuth);

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id}`);

  socket.on('join_session', (data) => {
    chatHandlers.joinSession(socket, data);
  });

  socket.on('send_message', (data) => {
    chatHandlers.sendMessage(io, socket, data);
  });

  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.id}`);
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
