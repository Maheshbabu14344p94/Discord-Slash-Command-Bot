import http from 'http';
import app from './app';
import env from './config/env';
import socketService from './websocket/socket';
import { registerBackgroundJobs } from './controllers/discord';

// Initialize HTTP server
const server = http.createServer(app);

// Initialize WebSocket server (Socket.IO)
socketService.initialize(server);

// Register background job consumers (BullMQ / In-Memory Queue)
registerBackgroundJobs();

// Start server
const PORT = env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`🌌 Nebula Command Center API Server Initialized`);
  console.log(`🔌 Port: ${PORT}`);
  console.log(`🚀 Environment: ${env.NODE_ENV}`);
  console.log(`📡 WebSocket server active and listening`);
  console.log(`=============================================`);
});

// Handle graceful shutdowns
const gracefulShutdown = () => {
  console.log('🛑 Server shutting down...');
  server.close(() => {
    console.log('💤 HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
