import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

class SocketService {
  private io: SocketIOServer | null = null;
  private connectedClientsCount = 0;

  /**
   * Initialize Socket.IO server and attach it to the HTTP server
   */
  public initialize(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*', // Allow all origins for local development flexibility
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket) => {
      this.connectedClientsCount++;
      console.log(`🔌 [WebSocket] Client connected. Total clients: ${this.connectedClientsCount}`);

      // Allow clients to subscribe to specific channels if needed (optional)
      socket.on('subscribe', (room: string) => {
        socket.join(room);
        console.log(`🔌 [WebSocket] Client joined room: ${room}`);
      });

      socket.on('disconnect', () => {
        this.connectedClientsCount = Math.max(0, this.connectedClientsCount - 1);
        console.log(`🔌 [WebSocket] Client disconnected. Total clients: ${this.connectedClientsCount}`);
      });
    });
  }

  /**
   * Get the count of currently connected WebSocket clients
   */
  public getConnectedClientsCount(): number {
    return this.connectedClientsCount;
  }

  /**
   * Broadcast an event to all connected clients (or a specific room)
   */
  public broadcastEvent(event: string, data: any, room?: string) {
    if (!this.io) {
      console.warn('[WebSocket Warning] Attempted to broadcast before Socket.IO initialization.');
      return;
    }

    if (room) {
      this.io.to(room).emit(event, data);
    } else {
      this.io.emit(event, data);
    }

    console.log(`📡 [WebSocket Broadcast] Emitted event '${event}'`);
  }
}

export const socketService = new SocketService();
export default socketService;
