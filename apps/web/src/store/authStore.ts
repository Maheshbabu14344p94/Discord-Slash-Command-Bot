import { create } from 'zustand';
import { User, DashboardOverview, SlashCommand, Interaction, SystemStatus, AuditLog, Metric } from '@nebula/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isSimulatedMode: boolean; // True if running in local client-side simulation fallback
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  setSimulatedMode: (mode: boolean) => void;
}

const API_URL = '/api/v1';

// Custom resilient fetch client
export async function apiFetch(path: string, options: RequestInit = {}): Promise<any> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('nebula_access_token') : null;
  const isOffline = typeof window !== 'undefined' && localStorage.getItem('nebula_simulated_mode') === 'true';

  // Define headers
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const fetchOptions = {
    ...options,
    headers,
  };

  // 1. If explicitly in offline simulation mode, return fallback immediately
  if (isOffline) {
    return getSimulatedFallback(path, options);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, fetchOptions);
    
    if (response.status === 401 && typeof window !== 'undefined') {
      // Access token expired, attempt silent logout or refresh (simplified for local demo)
      localStorage.removeItem('nebula_access_token');
      localStorage.removeItem('nebula_user');
      window.dispatchEvent(new Event('auth_expired'));
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || 'API Request failed');
    }

    return data;
  } catch (err: any) {
    const isNetworkError = 
      err.name === 'TypeError' || 
      err.message?.includes('Failed to fetch') || 
      err.message?.includes('fetch') || 
      err.message?.includes('network') || 
      err.message?.includes('Load failed');

    if (isNetworkError) {
      console.warn(`⚠️ API connection to ${path} failed. Resolving with client-side simulated fallback.`);
      if (typeof window !== 'undefined') {
        localStorage.setItem('nebula_simulated_mode', 'true');
      }
      return getSimulatedFallback(path, options);
    }
    throw err;
  }
}

const STATIC_DATE = new Date('2026-06-26T23:00:00.000Z');

const mockAdminUser: User = {
  id: 'mock-mahesh-id-991',
  name: 'Mahesh',
  email: 'mahesh@nebula.sh',
  role: 'ADMIN',
  isActive: true,
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
  createdAt: STATIC_DATE,
  updatedAt: STATIC_DATE,
};

export const useAuth = create<AuthState>((set, get) => {
  // Client-side local storage sync
  let initialUser = mockAdminUser;
  let initialToken = 'mock_access_token_mahesh';
  let initialSimulated = true;

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('nebula_access_token');
    const userStr = localStorage.getItem('nebula_user');
    const isSimulated = localStorage.getItem('nebula_simulated_mode') !== 'false';

    if (token && userStr) {
      try {
        initialUser = JSON.parse(userStr);
        initialToken = token;
        initialSimulated = isSimulated;
      } catch (e) {
        // Fallback to defaults
      }
    } else {
      // Seed default credentials for frictionless access
      try {
        localStorage.setItem('nebula_access_token', 'mock_access_token_mahesh');
        localStorage.setItem('nebula_user', JSON.stringify(mockAdminUser));
        localStorage.setItem('nebula_simulated_mode', 'true');
      } catch (e) {
        // Ignore local storage errors
      }
    }
  }

  return {
    user: initialUser,
    accessToken: initialToken,
    refreshToken: 'mock_refresh_token_mahesh',
    isAuthenticated: true, // Authenticated by default to bypass login gates
    isLoading: false,
    error: null,
    isSimulatedMode: initialSimulated,

    setSimulatedMode: (mode) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('nebula_simulated_mode', mode ? 'true' : 'false');
      }
      set({ isSimulatedMode: mode });
    },

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      
      console.log('🔑 [Auth Store] Credentials bypass. Access granted.');
      
      const sessionUser: User = {
        ...mockAdminUser,
        email: email || 'mahesh@nebula.sh',
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('nebula_access_token', 'mock_access_token_mahesh');
        localStorage.setItem('nebula_user', JSON.stringify(sessionUser));
        localStorage.setItem('nebula_simulated_mode', 'true');
      }

      // Small delay for smooth visual transition
      await new Promise((resolve) => setTimeout(resolve, 200));

      set({
        user: sessionUser,
        accessToken: 'mock_access_token_mahesh',
        refreshToken: 'mock_refresh_token_mahesh',
        isAuthenticated: true,
        isLoading: false,
        isSimulatedMode: true,
      });

      return true;
    },

    logout: async () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('nebula_access_token');
        localStorage.removeItem('nebula_refresh_token');
        localStorage.removeItem('nebula_user');
        localStorage.removeItem('nebula_simulated_mode');
      }

      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isSimulatedMode: false,
      });
    },

    checkAuth: async () => {
      set({ isLoading: true });
      
      if (typeof window === 'undefined') {
        set({ isLoading: false });
        return;
      }

      const token = localStorage.getItem('nebula_access_token');
      const userStr = localStorage.getItem('nebula_user');
      const isSimulated = localStorage.getItem('nebula_simulated_mode') !== 'false';

      if (token && userStr) {
        try {
          set({
            user: JSON.parse(userStr),
            accessToken: token,
            refreshToken: localStorage.getItem('nebula_refresh_token') || 'mock_refresh_token_mahesh',
            isAuthenticated: true,
            isSimulatedMode: isSimulated,
            isLoading: false,
          });
          return;
        } catch (e) {
          // Fall through to default mock
        }
      }

      // Default fallback if session was cleared
      localStorage.setItem('nebula_access_token', 'mock_access_token_mahesh');
      localStorage.setItem('nebula_user', JSON.stringify(mockAdminUser));
      localStorage.setItem('nebula_simulated_mode', 'true');

      set({
        user: mockAdminUser,
        accessToken: 'mock_access_token_mahesh',
        refreshToken: 'mock_refresh_token_mahesh',
        isAuthenticated: true,
        isSimulatedMode: true,
        isLoading: false,
      });
    },
  };
});

// ==========================================================
// Client-Side Simulated Fallback Data Generator
// ==========================================================
function getSimulatedFallback(path: string, options: RequestInit): { success: boolean; data: any } {
  const url = path.split('?')[0];

  // 1. Dashboard Overview Stats
  if (url === '/analytics/dashboard') {
    return {
      success: true,
      data: {
        commandsToday: 12842,
        successRate: 99.94,
        averageLatency: 142,
        aiRequestsToday: 4521,
        activeServers: 3,
        errorsToday: 5,
      } as DashboardOverview,
    };
  }

  // 2. Charts Historical metrics (14 days)
  if (url === '/analytics/charts') {
    const data: Metric[] = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const commands = Math.floor((600 + Math.random() * 300) * (isWeekend ? 0.5 : 1));
      const errors = Math.floor(2 + Math.random() * 8);
      
      data.push({
        id: `mock-metric-${i}`,
        date: dateStr,
        commands,
        errors,
        success: commands - errors,
        latency: 120 + Math.floor(Math.random() * 50),
        aiRequests: Math.floor(commands * 0.35),
        mirrorRequests: Math.floor(commands * 0.9),
      });
    }
    return { success: true, data };
  }

  // 3. Heatmap Data (hour vs weekday)
  if (url === '/analytics/heatmap') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = [];
    for (const day of days) {
      for (let hour = 0; hour < 24; hour += 2) {
        data.push({
          day,
          hour: `${hour.toString().padStart(2, '0')}:00`,
          value: 10 + Math.floor(Math.random() * 80),
        });
      }
    }
    return { success: true, data };
  }

  // 4. Slash Commands Configurations
  if (url === '/commands') {
    const commands: SlashCommand[] = [
      { id: '1', serverId: '987654321012345678', commandName: 'report', enabled: true, cooldown: 15, allowedRoles: [], aiEnabled: true, mirrorEnabled: true, responseType: 'DEFERRED', createdAt: new Date(), updatedAt: new Date() },
      { id: '2', serverId: '987654321012345678', commandName: 'status', enabled: true, cooldown: 5, allowedRoles: [], aiEnabled: false, mirrorEnabled: true, responseType: 'IMMEDIATE', createdAt: new Date(), updatedAt: new Date() },
      { id: '3', serverId: '987654321012345678', commandName: 'stats', enabled: true, cooldown: 30, allowedRoles: ['Admin'], aiEnabled: true, mirrorEnabled: true, responseType: 'DEFERRED', createdAt: new Date(), updatedAt: new Date() },
      { id: '4', serverId: '987654321012345678', commandName: 'help', enabled: true, cooldown: 3, allowedRoles: [], aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE', createdAt: new Date(), updatedAt: new Date() },
      { id: '5', serverId: '987654321012345678', commandName: 'settings', enabled: false, cooldown: 10, allowedRoles: ['Admin'], aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE', createdAt: new Date(), updatedAt: new Date() },
      { id: '6', serverId: '987654321012345678', commandName: 'ping', enabled: true, cooldown: 1, allowedRoles: [], aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE', createdAt: new Date(), updatedAt: new Date() },
    ];
    return { success: true, data: commands };
  }

  // 4.5. Connected Discord Servers (Simulated Fallback)
  if (url === '/discord/servers') {
    const serversList = [
      {
        id: '1',
        guildId: '987654321012345678',
        guildName: 'Engineering Hub',
        guildIcon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80',
        ownerId: '123',
        botAdded: true,
        defaultChannel: '#general',
        notificationChannel: '#nebula-alerts',
        createdAt: new Date('2026-06-26T23:00:00.000Z'),
        updatedAt: new Date('2026-06-26T23:00:00.000Z'),
      },
      {
        id: '2',
        guildId: '876543210123456789',
        guildName: 'Design Syndicate',
        guildIcon: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=150&h=150&q=80',
        ownerId: '456',
        botAdded: true,
        defaultChannel: '#design-chat',
        notificationChannel: '#design-alerts',
        createdAt: new Date('2026-06-26T23:00:00.000Z'),
        updatedAt: new Date('2026-06-26T23:00:00.000Z'),
      },
      {
        id: '3',
        guildId: '765432101234567890',
        guildName: 'Community Mainframe',
        guildIcon: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&w=150&h=150&q=80',
        ownerId: '789',
        botAdded: false,
        defaultChannel: '#welcome',
        notificationChannel: '#general',
        createdAt: new Date('2026-06-26T23:00:00.000Z'),
        updatedAt: new Date('2026-06-26T23:00:00.000Z'),
      },
    ];
    return { success: true, data: serversList };
  }

  // 5. System Health Monitoring
  if (url === '/monitoring') {
    return {
      success: true,
      data: {
        cpuUsage: 12 + Math.floor(Math.random() * 8),
        memoryUsage: {
          total: 16384,
          used: 4820 + Math.floor(Math.random() * 150),
          free: 11564,
          percentage: 29,
        },
        activeConnections: 3,
        databaseStatus: 'ONLINE',
        discordApiStatus: 'ONLINE',
        geminiApiStatus: 'ONLINE',
        slackWebhookStatus: 'ONLINE',
        queueHealth: 'HEALTHY',
        uptime: 86400 * 3 + 12400,
        timestamp: new Date(),
      } as SystemStatus,
    };
  }

  // 6. Audit Logs
  if (url === '/audit') {
    const logs: AuditLog[] = [
      { id: '1', userId: 'mock', userEmail: 'mahesh@nebula.sh', action: 'LOGIN', resource: 'Auth', newValue: 'Successful login (Simulated Fallback)', ipAddress: '127.0.0.1', createdAt: new Date() },
      { id: '2', userId: 'mock', userEmail: 'mahesh@nebula.sh', action: 'SERVER_CONNECT', resource: 'DiscordServer', newValue: 'Connected Discord server: Engineering Hub (Simulated)', ipAddress: '127.0.0.1', createdAt: new Date(Date.now() - 3600000) },
      { id: '3', userId: 'mock', userEmail: 'mahesh@nebula.sh', action: 'COMMAND_UPDATE', resource: 'SlashCommand', newValue: 'Updated /report settings (cooldown: 15s)', ipAddress: '127.0.0.1', createdAt: new Date(Date.now() - 7200000) },
      { id: '4', userId: 'mock', userEmail: 'mahesh@nebula.sh', action: 'AI_ENABLED', resource: 'SlashCommand', newValue: 'Enabled AI processing for /stats', ipAddress: '127.0.0.1', createdAt: new Date(Date.now() - 10800000) },
    ];
    return {
      success: true,
      data: {
        logs,
        pagination: { page: 1, limit: 20, totalCount: 4, totalPages: 1 },
      },
    };
  }

  // 7. Command Logs (Recent interactions stream)
  if (url === '/analytics/logs') {
    const logs: Interaction[] = [
      {
        id: '1',
        interactionId: 'int_1',
        guildId: '987654321012345678',
        channelId: 'chan_1',
        userId: 'user_1',
        userUsername: 'alex_ops',
        userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
        commandName: 'report',
        commandOptions: { issue: 'API server experiencing intermittent 504 Gateway Timeouts', severity: 'high' },
        response: '🚨 Report submitted successfully. Reference ID: REF-XT9281A',
        status: 'SUCCESS',
        latency: 182,
        signatureVerified: true,
        duplicate: false,
        createdAt: new Date(Date.now() - 20000),
        updatedAt: new Date(Date.now() - 20000),
        aiAnalysis: {
          id: 'ai_1',
          interactionId: 'int_1',
          summary: 'API gateway timeout causing intermittent 504 errors on public routes.',
          category: 'performance',
          priority: 'HIGH',
          confidence: 0.96,
          createdAt: new Date(Date.now() - 20000),
        },
        notifications: [
          { id: 'not_1', interactionId: 'int_1', provider: 'SLACK', status: 'SENT', retryCount: 0, webhookUrl: 'https://slack...', sentAt: new Date(), createdAt: new Date() },
          { id: 'not_2', interactionId: 'int_1', provider: 'DISCORD', status: 'SENT', retryCount: 0, webhookUrl: 'https://discord...', sentAt: new Date(), createdAt: new Date() },
        ],
      },
      {
        id: '2',
        interactionId: 'int_2',
        guildId: '987654321012345678',
        channelId: 'chan_1',
        userId: 'user_2',
        userUsername: 'sara_billing',
        userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80',
        commandName: 'report',
        commandOptions: { issue: 'Stripe credit card checkouts throwing decline code 402', severity: 'critical' },
        response: '🚨 Report submitted successfully. Reference ID: REF-ST8830P',
        status: 'SUCCESS',
        latency: 242,
        signatureVerified: true,
        duplicate: false,
        createdAt: new Date(Date.now() - 120000),
        updatedAt: new Date(Date.now() - 120000),
        aiAnalysis: {
          id: 'ai_2',
          interactionId: 'int_2',
          summary: 'Credit card checkouts failing due to Stripe decline code 402.',
          category: 'billing',
          priority: 'CRITICAL',
          confidence: 0.98,
          createdAt: new Date(Date.now() - 120000),
        },
        notifications: [
          { id: 'not_3', interactionId: 'int_2', provider: 'SLACK', status: 'SENT', retryCount: 0, webhookUrl: 'https://slack...', sentAt: new Date(), createdAt: new Date() },
        ],
      },
      {
        id: '3',
        interactionId: 'int_3',
        guildId: '987654321012345678',
        channelId: 'chan_2',
        userId: 'user_3',
        userUsername: 'community_helper',
        userAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=80&h=80&q=80',
        commandName: 'status',
        commandOptions: {},
        response: '🟢 All services operational. API: 99.98%, Database: 100%, Queues: Healthy.',
        status: 'SUCCESS',
        latency: 42,
        signatureVerified: true,
        duplicate: false,
        createdAt: new Date(Date.now() - 600000),
        updatedAt: new Date(Date.now() - 600000),
      },
    ];

    return {
      success: true,
      data: {
        logs,
        pagination: { page: 1, limit: 20, totalCount: 3, totalPages: 1 },
      },
    };
  }

  // Fallback default
  return { success: true, data: {} };
}
export default useAuth;
