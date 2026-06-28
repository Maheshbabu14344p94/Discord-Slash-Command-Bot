export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'ADMIN' | 'DEVELOPER' | 'VIEWER';
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSession {
  id: string;
  userId: string;
  refreshToken: string;
  expiresAt: Date;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface DiscordServer {
  id: string;
  guildId: string;
  guildName: string;
  guildIcon?: string;
  ownerId: string;
  botAdded: boolean;
  defaultChannel?: string;
  notificationChannel?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SlashCommand {
  id: string;
  serverId: string;
  commandName: string;
  enabled: boolean;
  cooldown: number; // in seconds
  allowedRoles: string[]; // empty means everyone
  aiEnabled: boolean;
  mirrorEnabled: boolean;
  responseType: 'IMMEDIATE' | 'DEFERRED';
  createdAt: Date;
  updatedAt: Date;
}

export type InteractionStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'DEFERRED';

export interface Interaction {
  id: string;
  interactionId: string;
  guildId: string;
  channelId: string;
  userId: string;
  userUsername: string;
  userAvatar?: string;
  commandName: string;
  commandOptions: Record<string, any>;
  response?: string;
  status: InteractionStatus;
  latency: number; // in ms
  signatureVerified: boolean;
  duplicate: boolean;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  aiAnalysis?: AIAnalysis | null;
  notifications?: NotificationMirror[];
}

export interface AIAnalysis {
  id: string;
  interactionId: string;
  summary: string;
  category: string; // e.g., 'bug', 'billing', 'auth', 'general'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  confidence: number; // 0 to 1
  tokensUsed?: number;
  processingTime?: number; // in ms
  createdAt: Date;
}

export interface NotificationMirror {
  id: string;
  interactionId: string;
  provider: 'SLACK' | 'DISCORD';
  status: 'SENT' | 'FAILED' | 'RETRYING';
  retryCount: number;
  webhookUrl: string;
  response?: string;
  sentAt?: Date;
  createdAt: Date;
}

export interface AuditLog {
  id: string;
  userId?: string | null;
  userEmail?: string | null;
  action: string; // e.g., 'LOGIN', 'LOGOUT', 'COMMAND_UPDATE', 'SERVER_CONNECT'
  resource: string; // e.g., 'SlashCommand', 'DiscordServer', 'Auth'
  oldValue?: string | null;
  newValue?: string | null;
  ipAddress?: string | null;
  createdAt: Date;
}

export interface Metric {
  id: string;
  date: string; // YYYY-MM-DD
  commands: number;
  errors: number;
  success: number;
  latency: number; // average in ms
  aiRequests: number;
  mirrorRequests: number;
}

export interface SystemStatus {
  cpuUsage: number;
  memoryUsage: {
    total: number; // MB
    used: number; // MB
    free: number; // MB
    percentage: number;
  };
  activeConnections: number;
  databaseStatus: 'ONLINE' | 'OFFLINE';
  discordApiStatus: 'ONLINE' | 'OFFLINE';
  geminiApiStatus: 'ONLINE' | 'OFFLINE';
  slackWebhookStatus: 'ONLINE' | 'OFFLINE';
  queueHealth: 'HEALTHY' | 'UNHEALTHY';
  timestamp: Date;
}

export interface DashboardOverview {
  commandsToday: number;
  successRate: number;
  averageLatency: number;
  aiRequestsToday: number;
  activeServers: number;
  errorsToday: number;
}
