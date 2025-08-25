const io = require('socket.io-client');
const readline = require('readline');

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Connect to the server
const socket = io('http://localhost:5000', {
  auth: {
    token: 'test_user_123' // Replace with your user ID
  }
});

socket.on('connect', () => {
  console.log('Connected to server');
  
  // Join a session after connecting
  rl.question('Enter session ID to join: ', (sessionId) => {
    socket.emit('join_session', { sessionId });
  });
});

socket.on('session_joined', (data) => {
  console.log('Joined session:', data.sessionId);
  
  // Start listening for messages
  rl.question('Enter message to send (or "quit" to exit): ', (message) => {
    if (message.toLowerCase() === 'quit') {
      rl.close();
      socket.disconnect();
      process.exit(0);
    }
    
    socket.emit('send_message', {
      sessionId: data.sessionId,
      content: message
    });
    
    // Wait for next message
    waitForNextMessage(data.sessionId);
  });
});

socket.on('new_message', (message) => {
  console.log(`\nNew message from ${message.senderType} (${message.senderId}): ${message.content}`);
  
  // If we were waiting for a message, prompt again
  if (rl && !rl.closed) {
    rl.prompt();
  }
});

socket.on('error', (error) => {
  console.error('Socket error:', error);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
  if (rl && !rl.closed) {
    rl.close();
  }
});

function waitForNextMessage(sessionId) {
  if (rl && !rl.closed) {
    rl.question('Enter message to send (or "quit" to exit): ', (message) => {
      if (message.toLowerCase() === 'quit') {
        rl.close();
        socket.disconnect();
        process.exit(0);
      }
      
      socket.emit('send_message', {
        sessionId: sessionId,
        content: message
      });
      
      // Wait for next message
      waitForNextMessage(sessionId);
    });
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nDisconnecting...');
  socket.disconnect();
  if (rl && !rl.closed) {
    rl.close();
  }
  process.exit(0);
});
