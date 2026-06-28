import env from '../config/env';

export interface DiscordEmbed {
  title: string;
  description: string;
  color: number; // Decimal color code
  fields?: Array<{ name: string; value: string; inline?: boolean }>;
  timestamp?: string;
  footer?: { text: string };
}

class DiscordService {
  /**
   * Generates the URL to install the Discord Bot to a guild
   */
  public getBotInstallationUrl(): string {
    const clientId = env.DISCORD_CLIENT_ID || '123456789012345678';
    
    // Request permissions: Send Messages, Embed Links, Read Messages, Use Slash Commands
    const permissions = '2147483648'; // 0x80000000 (USE_APPLICATION_COMMANDS) | 0x800 (SEND_MESSAGES) | 0x4000 (EMBED_LINKS)
    const redirectUri = encodeURIComponent(env.DISCORD_REDIRECT_URI);
    
    return `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&scope=bot%20applications.commands&redirect_uri=${redirectUri}&response_type=code`;
  }

  /**
   * Exchanges OAuth authorization code for token and server details
   */
  public async exchangeCode(code: string): Promise<{ guildId: string; guildName: string; guildIcon?: string }> {
    // 1. Simulation/Mock Mode
    if (!env.DISCORD_CLIENT_SECRET || env.DISCORD_CLIENT_SECRET.startsWith('mock_')) {
      console.log(`📡 [Discord OAuth Mock] Exchanging code: ${code}`);
      await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate delay
      
      const mockGuilds = [
        { id: '111222333444555666', name: 'Alpha Ops Guild', icon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80' },
        { id: '222333444555666777', name: 'Beta Sector Devs', icon: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=150&h=150&q=80' },
      ];
      const selected = mockGuilds[Math.floor(Math.random() * mockGuilds.length)];
      return {
        guildId: selected.id,
        guildName: selected.name,
        guildIcon: selected.icon,
      };
    }

    // 2. Real API Request Mode
    try {
      const params = new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: env.DISCORD_REDIRECT_URI,
      });

      const response = await fetch('https://discord.com/api/v10/oauth2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(`Discord OAuth exchange failed: ${JSON.stringify(data)}`);
      }

      // Extract guild info from the bot payload in response
      const guild = (data as any).guild;
      if (!guild) {
        throw new Error('OAuth did not contain guild information (make sure bot scope is checked).');
      }

      return {
        guildId: guild.id,
        guildName: guild.name,
        guildIcon: guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png` : undefined,
      };
    } catch (err: any) {
      console.error('❌ [Discord Service Error] OAuth exchange failed:', err.message || err);
      throw err;
    }
  }

  /**
   * Mirrors command events to a Discord channel via webhook
   */
  public async mirrorInteraction(
    interaction: {
      commandName: string;
      userUsername: string;
      guildName: string;
    },
    aiAnalysis?: {
      summary: string;
      category: string;
      priority: string;
      confidence: number;
    } | null
  ): Promise<{ success: boolean; response: string }> {
    const webhookUrl = env.DISCORD_WEBHOOK_URL;
    
    // Priority color matching (hex decimal values)
    const priorityColors: Record<string, number> = {
      LOW: 1049413,      // #10B981 Success Emerald
      MEDIUM: 16096779,   // #F59E0B Warning Gold
      HIGH: 16729860,     // #EF4444 Error Crimson
      CRITICAL: 16711680, // Pure Red
    };

    const color = priorityColors[aiAnalysis?.priority || 'LOW'] || 8142573; // #7C3AED Primary Purple

    const embed: DiscordEmbed = {
      title: `🚨 Nebula Command Mirror: /${interaction.commandName}`,
      description: aiAnalysis 
        ? `**AI Summary:**\n${aiAnalysis.summary}` 
        : `Command executed successfully.`,
      color,
      fields: [
        { name: 'User', value: `\`${interaction.userUsername}\``, inline: true },
        { name: 'Server', value: `\`${interaction.guildName}\``, inline: true },
      ],
      timestamp: new Date().toISOString(),
      footer: { text: 'Nebula Command Center Automation' },
    };

    if (aiAnalysis) {
      embed.fields?.push(
        { name: 'Priority', value: `\`${aiAnalysis.priority}\``, inline: true },
        { name: 'Category', value: `\`${aiAnalysis.category.toUpperCase()}\``, inline: true },
        { name: 'Confidence', value: `\`${Math.round(aiAnalysis.confidence * 100)}%\``, inline: true }
      );
    }

    const payload = {
      embeds: [embed],
    };

    // 1. Simulation/Mock Mode
    if (!webhookUrl || webhookUrl.includes('webhooks/your/webhook') || webhookUrl.startsWith('mock_')) {
      console.log('📬 [Discord Webhook Mock] Message dispatched successfully:');
      console.log(JSON.stringify(payload, null, 2));
      
      await new Promise((resolve) => setTimeout(resolve, 200));
      return { success: true, response: 'ok (simulated)' };
    }

    // 2. Real Webhook Request Mode
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Discord webhook returned status ${response.status}: ${text}`);
      }

      return { success: true, response: 'ok' };
    } catch (err: any) {
      console.error('❌ [Discord Webhook Error] Failed to send webhook:', err.message || err);
      throw err; // Trigger queue retry
    }
  }
}

export const discordService = new DiscordService();
export default discordService;
