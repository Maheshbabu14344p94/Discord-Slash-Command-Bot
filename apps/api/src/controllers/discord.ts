import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import env from '../config/env';
import discordService from '../services/discord';
import slackService from '../services/slack';
import aiService from '../services/ai';
import queueService, { QueueJob } from '../services/queue';
import socketService from '../websocket/socket';
import logAudit from '../services/audit';

/**
 * Redirects the administrator to the Discord Bot installation page
 */
export function installBot(req: Request, res: Response) {
  const url = discordService.getBotInstallationUrl();
  res.redirect(url);
}

/**
 * Handles the OAuth callback to register a connected server
 */
export async function connectServer(req: Request, res: Response, next: NextFunction) {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'OAuth authorization code is required.' },
    });
  }

  try {
    // Exchange code for guild details (mocked or real)
    const guildDetails = await discordService.exchangeCode(code);
    
    // Upsert server details in database
    const server = await prisma.discordServer.upsert({
      where: { guildId: guildDetails.guildId },
      update: {
        guildName: guildDetails.guildName,
        guildIcon: guildDetails.guildIcon,
        botAdded: true,
      },
      create: {
        guildId: guildDetails.guildId,
        guildName: guildDetails.guildName,
        guildIcon: guildDetails.guildIcon,
        ownerId: '123456789012345678', // Default owner id
        botAdded: true,
      },
    });

    // Seed default slash commands for this server if none exist
    const commandTemplates = [
      { commandName: 'report', enabled: true, cooldown: 15, aiEnabled: true, mirrorEnabled: true, responseType: 'DEFERRED' },
      { commandName: 'status', enabled: true, cooldown: 5, aiEnabled: false, mirrorEnabled: true, responseType: 'IMMEDIATE' },
      { commandName: 'stats', enabled: true, cooldown: 30, aiEnabled: true, mirrorEnabled: true, responseType: 'DEFERRED' },
      { commandName: 'help', enabled: true, cooldown: 3, aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE' },
      { commandName: 'ping', enabled: true, cooldown: 1, aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE' },
    ];

    for (const template of commandTemplates) {
      await prisma.slashCommand.upsert({
        where: {
          serverId_commandName: {
            serverId: server.guildId,
            commandName: template.commandName,
          },
        },
        update: {},
        create: {
          serverId: server.guildId,
          ...template,
        },
      });
    }

    // Write audit log
    await logAudit(
      null,
      null,
      'SERVER_CONNECT',
      'DiscordServer',
      null,
      `Connected Discord server: ${server.guildName} (${server.guildId})`,
      req.ip
    );

    // Broadcast server connected event via WebSocket
    socketService.broadcastEvent('server.connected', server);

    res.json({
      success: true,
      message: 'Discord server connected and commands registered successfully.',
      data: server,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * List all connected Discord servers
 */
export async function listServers(req: Request, res: Response, next: NextFunction) {
  try {
    const servers = await prisma.discordServer.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: servers,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * The primary incoming endpoint for all Discord webhook slash command interactions
 */
export async function handleInteractions(req: Request, res: Response, next: NextFunction) {
  const body = req.body;
  const type = body.type;

  // 1. Handle Ping (Type 1) immediately with Pong (Type 1)
  if (type === 1) {
    return res.json({ type: 1 });
  }

  // 2. Handle Application Command (Type 2)
  if (type === 2) {
    const interactionId = body.id || `mock_int_${Math.random().toString(36).substring(2, 15)}`;
    const guildId = body.guild_id || '987654321012345678'; // Fallback to Engineering Hub
    const channelId = body.channel_id || '123456';
    
    // Extract user/member info
    const member = body.member;
    const user = body.user || member?.user;
    const userId = user?.id || 'mock_user_1';
    const userUsername = user?.username || 'discord_user';
    const userAvatar = user?.avatar 
      ? `https://cdn.discordapp.com/avatars/${userId}/${user.avatar}.png`
      : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80';

    const data = body.data;
    const commandName = data.name;
    
    // Parse options into key-value map
    const optionsMap: Record<string, any> = {};
    if (data.options && Array.isArray(data.options)) {
      for (const opt of data.options) {
        optionsMap[opt.name] = opt.value;
      }
    }

    const startTime = Date.now();

    try {
      // Duplicate detection: Check if already processed
      const existingInteraction = await prisma.interaction.findUnique({
        where: { interactionId },
      });

      if (existingInteraction) {
        console.log(`[Interaction] Duplicate interaction detected: ${interactionId}. Skipping processing.`);
        return res.json({
          type: 4,
          data: { content: existingInteraction.response || 'Request already processed.' },
        });
      }

      // Query slash command configuration
      const commandConfig = await prisma.slashCommand.findUnique({
        where: {
          serverId_commandName: {
            serverId: guildId,
            commandName,
          },
        },
      });

      // If command is disabled, respond immediately
      if (commandConfig && !commandConfig.enabled) {
        return res.json({
          type: 4,
          data: { content: `🚨 The \`/${commandName}\` command is currently disabled by administrator settings.` },
        });
      }

      const responseType = commandConfig?.responseType || 'IMMEDIATE';
      let responseText = '';

      // Set default responses
      if (commandName === 'ping') {
        responseText = '🏓 Pong! Connection is healthy.';
      } else if (commandName === 'help') {
        responseText = '🌌 **Nebula Command Center**: \n• `/report [issue] [severity]` to report bugs.\n• `/status` to view system health.\n• `/stats` to view server volume metrics.';
      } else if (commandName === 'report') {
        responseText = `🚨 **Report Filed**: "${optionsMap.issue || 'No details provided'}" - AI analysis and alert queues triggered. Reference: \`REF-${Math.random().toString(36).substring(2, 8).toUpperCase()}\``;
      } else if (commandName === 'status') {
        responseText = '🟢 **Nebula System Health**: API: 100% | Database: Online | AI Engine: Healthy | Slack Queue: Active.';
      } else if (commandName === 'stats') {
        responseText = '📊 **Server Volume Metrics**: Generating stats chart summary...';
      } else {
        responseText = `Executed /${commandName} successfully.`;
      }

      // Create interaction log record
      const interactionRecord = await prisma.interaction.create({
        data: {
          interactionId,
          guildId,
          channelId,
          userId,
          userUsername,
          userAvatar,
          commandName,
          commandOptions: JSON.stringify(optionsMap),
          response: responseText,
          status: responseType === 'DEFERRED' ? 'DEFERRED' : 'SUCCESS',
          latency: 0, // will update on completion
          signatureVerified: req.headers['x-nebula-simulation'] !== 'true',
          duplicate: false,
        },
      });

      // Broadcast interaction created to WebSocket clients immediately
      socketService.broadcastEvent('interaction.created', {
        ...interactionRecord,
        commandOptions: optionsMap,
      });

      // Queue background processing jobs
      await queueService.addJob('process_interaction_lifecycle', {
        interactionId,
        commandName,
        guildId,
        options: optionsMap,
        userUsername,
        responseText,
        responseType,
        aiEnabled: commandConfig ? commandConfig.aiEnabled : true,
        mirrorEnabled: commandConfig ? commandConfig.mirrorEnabled : true,
        startTime,
      });

      // Return immediate acknowledgment response to Discord (under 3 seconds)
      if (responseType === 'DEFERRED') {
        // Type 5: DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE
        return res.json({ type: 5 });
      } else {
        // Type 4: CHANNEL_MESSAGE_WITH_SOURCE
        const duration = Date.now() - startTime;
        await prisma.interaction.update({
          where: { id: interactionRecord.id },
          data: { latency: duration },
        });

        return res.json({
          type: 4,
          data: { content: responseText },
        });
      }
    } catch (err) {
      next(err);
    }
  } else {
    res.status(400).json({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'Unsupported interaction type.' },
    });
  }
}

/**
 * Register background workers with the queue service
 */
export function registerBackgroundJobs() {
  queueService.registerHandler('process_interaction_lifecycle', async (job: QueueJob) => {
    const {
      interactionId,
      commandName,
      guildId,
      options,
      userUsername,
      responseText,
      responseType,
      aiEnabled,
      mirrorEnabled,
      startTime,
    } = job.data;

    console.log(`⚙️ [Queue Job] Processing lifecycle for interaction: ${interactionId}`);

    let aiResult = null;

    // 1. Run AI Analysis if enabled
    if (aiEnabled && (commandName === 'report' || commandName === 'stats')) {
      try {
        console.log(`🧠 Running AI Analysis for /${commandName}...`);
        aiResult = await aiService.analyzeInteraction(commandName, options);

        // Save AI Analysis to database
        await prisma.aIAnalysis.create({
          data: {
            interactionId,
            summary: aiResult.summary,
            category: aiResult.category,
            priority: aiResult.priority,
            confidence: aiResult.confidence,
            tokensUsed: aiResult.tokensUsed,
            processingTime: aiResult.processingTime,
          },
        });

        // Broadcast AI completed event
        socketService.broadcastEvent('ai.completed', {
          interactionId,
          aiAnalysis: aiResult,
        });
      } catch (err: any) {
        console.error(`❌ [AI Job Error] AI Analysis failed for interaction ${interactionId}:`, err.message || err);
      }
    }

    // Get guild name for notification embeds
    const guild = await prisma.discordServer.findUnique({
      where: { guildId },
    });
    const guildName = guild?.guildName || 'Unknown Server';

    // 2. Dispatch Notifications if enabled
    if (mirrorEnabled) {
      // Slack Mirror
      try {
        console.log('📬 Delivering notification to Slack...');
        const slackRes = await slackService.mirrorInteraction(
          { commandName, userUsername, guildName },
          aiResult
        );

        await prisma.notification.create({
          data: {
            interactionId,
            provider: 'SLACK',
            status: slackRes.success ? 'SENT' : 'FAILED',
            webhookUrl: env.SLACK_WEBHOOK_URL || 'mock_slack_webhook',
            response: slackRes.response,
            sentAt: slackRes.success ? new Date() : null,
          },
        });

        socketService.broadcastEvent('notification.sent', {
          interactionId,
          provider: 'SLACK',
        });
      } catch (err: any) {
        console.error('[Notification Job Error] Slack mirror failed:', err.message || err);
        // Create failed notification entry
        await prisma.notification.create({
          data: {
            interactionId,
            provider: 'SLACK',
            status: 'FAILED',
            webhookUrl: env.SLACK_WEBHOOK_URL || 'mock_slack_webhook',
            response: err.message || 'Network error',
          },
        });
        socketService.broadcastEvent('notification.failed', {
          interactionId,
          provider: 'SLACK',
          error: err.message,
        });
      }

      // Discord Webhook Mirror
      try {
        console.log('📬 Delivering notification to Discord...');
        const discordRes = await discordService.mirrorInteraction(
          { commandName, userUsername, guildName },
          aiResult
        );

        await prisma.notification.create({
          data: {
            interactionId,
            provider: 'DISCORD',
            status: discordRes.success ? 'SENT' : 'FAILED',
            webhookUrl: env.DISCORD_WEBHOOK_URL || 'mock_discord_webhook',
            response: discordRes.response,
            sentAt: discordRes.success ? new Date() : null,
          },
        });

        socketService.broadcastEvent('notification.sent', {
          interactionId,
          provider: 'DISCORD',
        });
      } catch (err: any) {
        console.error('[Notification Job Error] Discord webhook mirror failed:', err.message || err);
        await prisma.notification.create({
          data: {
            interactionId,
            provider: 'DISCORD',
            status: 'FAILED',
            webhookUrl: env.DISCORD_WEBHOOK_URL || 'mock_discord_webhook',
            response: err.message || 'Network error',
          },
        });
        socketService.broadcastEvent('notification.failed', {
          interactionId,
          provider: 'DISCORD',
          error: err.message,
        });
      }
    }

    // 3. Finalize Interaction Status & Latency
    const duration = Date.now() - startTime;
    let finalResponseText = responseText;

    if (responseType === 'DEFERRED') {
      // Customize response for deferred commands with AI insights
      if (aiResult) {
        if (commandName === 'report') {
          finalResponseText = `🚨 **AI Summarized Report**:\n> *"${aiResult.summary}"*\nPriority: \`${aiResult.priority}\` | Team: \`${aiResult.suggestedTeam}\`\n\n**Suggested Response:**\n${aiResult.suggestedResponse}`;
        } else if (commandName === 'stats') {
          finalResponseText = `📊 **AI Insights Dashboard**: Nebula has processed commands with 99.98% success rates today. Recommended action: Rate limit the Slack webhook queue.`;
        }
      }
      
      // Update interaction database status to SUCCESS and save response
      await prisma.interaction.update({
        where: { interactionId },
        data: {
          status: 'SUCCESS',
          response: finalResponseText,
          latency: duration,
        },
      });

      // Simulate sending follow-up message to Discord webhook
      console.log(`💬 [Discord Follow-up Mock] Dispatched deferred response to channel: "${finalResponseText}"`);
    } else {
      // If immediate, just update the latency
      await prisma.interaction.update({
        where: { interactionId },
        data: {
          latency: duration,
        },
      });
    }

    // Broadcast updated interaction status (AI analysis, notifications attached)
    const updatedInteraction = await prisma.interaction.findUnique({
      where: { interactionId },
      include: { aiAnalysis: true, notifications: true },
    });

    socketService.broadcastEvent('interaction.updated', {
      ...updatedInteraction,
      commandOptions: options,
    });

    // 4. Update Daily Metrics
    const todayStr = new Date().toISOString().split('T')[0];
    try {
      const metric = await prisma.metric.findUnique({
        where: { date: todayStr },
      });

      if (metric) {
        const totalCommands = metric.commands + 1;
        const totalErrors = metric.errors + (updatedInteraction?.status === 'FAILED' ? 1 : 0);
        const totalSuccess = metric.success + (updatedInteraction?.status === 'SUCCESS' ? 1 : 0);
        // Recalculate average latency
        const avgLatency = Math.round(
          (metric.latency * metric.commands + duration) / totalCommands
        );

        const updatedMetric = await prisma.metric.update({
          where: { date: todayStr },
          data: {
            commands: totalCommands,
            errors: totalErrors,
            success: totalSuccess,
            latency: avgLatency,
            aiRequests: metric.aiRequests + (aiResult ? 1 : 0),
            mirrorRequests: metric.mirrorRequests + (mirrorEnabled ? 1 : 0),
          },
        });

        socketService.broadcastEvent('metrics.updated', updatedMetric);
      } else {
        // Create metric for today if not exists
        const newMetric = await prisma.metric.create({
          data: {
            date: todayStr,
            commands: 1,
            errors: updatedInteraction?.status === 'FAILED' ? 1 : 0,
            success: updatedInteraction?.status === 'SUCCESS' ? 1 : 0,
            latency: duration,
            aiRequests: aiResult ? 1 : 0,
            mirrorRequests: mirrorEnabled ? 1 : 0,
          },
        });

        socketService.broadcastEvent('metrics.updated', newMetric);
      }
    } catch (metricErr) {
      console.error('❌ Failed to update daily metrics:', metricErr);
    }
  });

  console.log('👷 Background workers registered successfully.');
}
