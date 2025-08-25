# Chat Support System

A full-stack real-time chat support system built with React (Vite) frontend and Node.js backend with Socket.IO for real-time communication.

## Features

- Real-time Messaging: Instant message delivery using Socket.IO
- Agent Assignment: Automatic agent assignment with limit of 2 users per agent
- Session Management: Start and end chat sessions
- Message History: View complete chat history for each session
- Backend Health Monitoring: Real-time backend connection status
- Responsive Design: Works on desktop and mobile devices
- Professional UI: Modern, clean interface with intuitive user experience

## Tech Stack

### Frontend
- React 18 with Vite
- Socket.IO Client
- Axios for API calls
- CSS3 with modern styling

### Backend
- Node.js with Express
- Socket.IO for real-time communication
- MongoDB with Mongoose for data storage
- Winston for logging
- JWT-based authentication

## Project Structure


chat-support-system/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── sockets/
│   ├── logs/
│   ├── .env
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── .env
│   ├── package.json
│   └── vite.config.js
└── README.md


## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   bash
   cd backend
   

2. Install dependencies:
   bash
   npm install
   

3. Create a .env file in the backend directory:
   env
   PORT=5000
   DATABASE_URL=
   FRONTEND_URL=http://localhost:3000
   NODE_ENV=development
   

4. Start the backend server:
   bash
   # For development with auto-restart
   npm run dev
   
   # For production
   npm start
   

### Frontend Setup

1. Navigate to the frontend directory:
   bash
   cd frontend
   

2. Install dependencies:
   bash
   npm install
   

3. Create a .env file in the frontend directory:
   env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   

4. Start the development server:
   bash
   npm run dev
   

5. Open your browser and navigate to http://localhost:3000

## API Endpoints

### Health Check
- GET /api/health - Check if the server is running

### Session Management
- POST /api/session/start - Start a new chat session
- POST /api/session/:sessionId/end - End a chat session

### Message History
- GET /api/messages/:sessionId - Get message history for a session

## Socket Events

### Client to Server
- join_session - Join a specific session room
- send_message - Send a message in a session

### Server to Client
- session_joined - Confirmation of joining a session
- new_message - Receive a new message
- error - Error notifications

## Environment Variables

### Backend (.env)
- PORT - Server port (default: 5000)
- MONGODB_URI - MongoDB connection string
- FRONTEND_URL - Frontend URL for CORS
- NODE_ENV - Environment mode

### Frontend (.env)
- VITE_API_BASE_URL - Backend API base URL
- VITE_SOCKET_URL - Socket.IO server URL

## Usage

1. Open the application in your browser
2. The system will automatically generate a user ID for you
3. Click "Start Chat Session" to begin a new chat
4. You'll be connected to an available support agent
5. Type messages in the input field and press Enter or click Send
6. View your conversation history in the chat window
7. Click "End Session" when you're done chatting

## Testing

### Backend API Testing
Use the provided Postman collection to test the backend APIs:

1. Import the collection into Postman
2. Set environment variables in Postman:
   - baseUrl: http://localhost:5000
   - userId: Any user ID (e.g., test_user_123)
   - sessionId: Will be set automatically after creating a session

### Socket Testing
Use the provided test client to test Socket.IO functionality:

1. Navigate to the backend directory
2. Run the test client:
   bash
   node socket-test.js
   
3. Follow the prompts to join a session and send messages

## Logging

The backend uses Winston for logging. Logs are stored in:
- backend/logs/app.log - General application logs
- backend/logs/error.log - Error logs

## Troubleshooting

### Common Issues

1. *Backend connection fails*
   - Ensure MongoDB is running
   - Check that the backend server is running on port 5000

2. *Frontend cannot connect to backend*
   - Verify the API_BASE_URL in frontend/.env is correct
   - Check that the backend server is running

3. *Socket connection issues*
   - Ensure the SOCKET_URL in frontend/.env is correct
   - Check that the backend supports WebSocket connections

## License

This project is licensed under the ISC License.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

