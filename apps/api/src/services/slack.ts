import env from '../config/env';

export interface SlackWebhookPayload {
  text: string;
  blocks?: any[];
}

class SlackService {
  /**
   * Mirror a Discord Slash Command interaction to a Slack Webhook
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
    const webhookUrl = env.SLACK_WEBHOOK_URL;
    
    // Construct rich Slack Blocks payload
    const priorityEmoji: Record<string, string> = {
      LOW: '🟢',
      MEDIUM: '🟡',
      HIGH: '🟠',
      CRITICAL: '🚨',
    };

    const emoji = priorityEmoji[aiAnalysis?.priority || 'LOW'] || 'ℹ️';
    
    const blocks = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `🛸 Nebula Mirror: /${interaction.commandName}`,
          emoji: true,
        },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*User:* \`${interaction.userUsername}\`` },
          { type: 'mrkdwn', text: `*Server:* \`${interaction.guildName}\`` },
        ],
      },
    ];

    if (aiAnalysis) {
      blocks.push(
        {
          type: 'section',
          fields: [
            { type: 'mrkdwn', text: `*Priority:* ${emoji} ${aiAnalysis.priority}` },
            { type: 'mrkdwn', text: `*Category:* \`${aiAnalysis.category.toUpperCase()}\`` },
          ],
        } as any,
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*AI Analysis Summary:*\n>${aiAnalysis.summary}`,
          },
        } as any
      );
    } else {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Status:* Processed successfully without AI analysis.`,
        },
      } as any);
    }

    const payload: SlackWebhookPayload = {
      text: `🛸 Nebula Alert: /${interaction.commandName} executed in ${interaction.guildName} by ${interaction.userUsername}`,
      blocks,
    };

    // 1. Simulation/Mock Mode
    if (!webhookUrl || webhookUrl.includes('your/webhook/url') || webhookUrl.startsWith('mock_')) {
      console.log('📬 [Slack Mirror Mock] Message dispatched successfully:');
      console.log(JSON.stringify(payload, null, 2));
      
      // Simulate a small network delay
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { success: true, response: 'ok (simulated)' };
    }

    // 2. Real Webhook Request Mode
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(`Slack webhook returned status ${response.status}: ${responseText}`);
      }

      return { success: true, response: responseText || 'ok' };
    } catch (err: any) {
      console.error('❌ [Slack Service Error] Failed to send webhook:', err.message || err);
      throw err; // Throw to trigger retries in the background queue
    }
  }
}

export const slackService = new SlackService();
export default slackService;
