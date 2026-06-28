import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clear existing data
  await prisma.notification.deleteMany({});
  await prisma.aIAnalysis.deleteMany({});
  await prisma.interaction.deleteMany({});
  await prisma.slashCommand.deleteMany({});
  await prisma.discordServer.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.metric.deleteMany({});

  console.log('🧹 Cleaned existing database tables.');

  // 2. Create Default Admin (Mahesh)
  const passwordHash = await bcrypt.hash('password123', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'Mahesh',
      email: 'mahesh@nebula.sh',
      passwordHash,
      role: 'ADMIN',
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
    },
  });
  console.log(`👤 Created Admin User: ${admin.name} (${admin.email})`);

  // 3. Create Discord Servers
  const servers = [
    {
      guildId: '987654321012345678',
      guildName: 'Engineering Hub',
      guildIcon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80',
      ownerId: '123456789012345678',
      defaultChannel: '#general',
      notificationChannel: '#nebula-alerts',
    },
    {
      guildId: '876543210123456789',
      guildName: 'Design Syndicate',
      guildIcon: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=150&h=150&q=80',
      ownerId: '234567890123456789',
      defaultChannel: '#design-chat',
      notificationChannel: '#design-alerts',
    },
    {
      guildId: '765432101234567890',
      guildName: 'Community Mainframe',
      guildIcon: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&w=150&h=150&q=80',
      ownerId: '345678901234567890',
      defaultChannel: '#lounge',
      notificationChannel: '#bot-logs',
    },
  ];

  const dbServers = [];
  for (const s of servers) {
    const dbServer = await prisma.discordServer.create({ data: s });
    dbServers.push(dbServer);
  }
  console.log(`📡 Seeded ${dbServers.length} Discord Servers.`);

  // 4. Create Slash Commands for each server
  const commandTemplates = [
    { commandName: 'report', enabled: true, cooldown: 15, allowedRoles: '', aiEnabled: true, mirrorEnabled: true, responseType: 'DEFERRED' },
    { commandName: 'status', enabled: true, cooldown: 5, allowedRoles: '', aiEnabled: false, mirrorEnabled: true, responseType: 'IMMEDIATE' },
    { commandName: 'stats', enabled: true, cooldown: 30, allowedRoles: 'Admin,Developer', aiEnabled: true, mirrorEnabled: true, responseType: 'DEFERRED' },
    { commandName: 'help', enabled: true, cooldown: 3, allowedRoles: '', aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE' },
    { commandName: 'settings', enabled: false, cooldown: 10, allowedRoles: 'Admin', aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE' },
    { commandName: 'ping', enabled: true, cooldown: 1, allowedRoles: '', aiEnabled: false, mirrorEnabled: false, responseType: 'IMMEDIATE' },
  ];

  for (const server of dbServers) {
    for (const cmd of commandTemplates) {
      await prisma.slashCommand.create({
        data: {
          serverId: server.guildId,
          ...cmd,
        },
      });
    }
  }
  console.log('🛠 Seeded default Slash Commands configuration for all servers.');

  // 5. Seed Metrics for the past 14 days
  console.log('📈 Seeding historical metrics...');
  const today = new Date();
  for (let i = 14; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    // Generate natural-looking fluctuating metrics
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseMultiplier = isWeekend ? 0.4 : 1.0;

    const commands = Math.floor((400 + Math.random() * 300) * baseMultiplier);
    const errors = Math.floor((5 + Math.random() * 15) * (commands / 500));
    const success = commands - errors;
    const latency = Math.floor(110 + Math.random() * 70); // 110-180ms avg
    const aiRequests = Math.floor((120 + Math.random() * 80) * baseMultiplier);
    const mirrorRequests = Math.floor(commands * 0.85); // 85% mirrored

    await prisma.metric.create({
      data: {
        date: dateStr,
        commands,
        errors,
        success,
        latency,
        aiRequests,
        mirrorRequests,
      },
    });
  }
  console.log('📈 Historical metrics seeded successfully.');

  // 6. Seed Detailed Interactions (Logs)
  console.log('📝 Seeding historical slash command interactions...');
  
  const mockUsers = [
    { userId: '101', username: 'alice_dev', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80' },
    { userId: '102', username: 'bob_ops', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80' },
    { userId: '103', username: 'charlie_support', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=80&h=80&q=80' },
    { userId: '104', username: 'danielle_marketing', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&h=80&q=80' },
    { userId: '105', username: 'evan_security', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80' },
  ];

  const reports = [
    { text: 'Auth server is throwing 500 errors on login endpoints', category: 'auth', priority: 'CRITICAL', summary: 'Authentication service down due to 500 response on login' },
    { text: 'Billing gateway is rejecting credit cards with error code 402', category: 'billing', priority: 'HIGH', summary: 'Credit card checkout failing with Stripe error 402' },
    { text: 'Memcached cache hits dropped below 15% on server cluster 3', category: 'database', priority: 'MEDIUM', summary: 'Cache hit rate drop on Memcached cluster' },
    { text: 'Spam bots are bypassing captcha in #general channel', category: 'moderation', priority: 'HIGH', summary: 'Spam bots infiltrating Discord channels' },
    { text: 'CSS layout issues on the pricing tables in safari browser', category: 'ui', priority: 'LOW', summary: 'Pricing page layout broken in Safari browser' },
    { text: 'Database read replicas lagging behind master by 12 seconds', category: 'database', priority: 'HIGH', summary: 'Postgres read-replica replication lag exceeded threshold' },
    { text: 'Weekly newsletter email job failed halfway through execution', category: 'general', priority: 'MEDIUM', summary: 'Email delivery worker crashed during job' },
    { text: 'API rate limits triggered unexpectedly for internal webhook service', category: 'performance', priority: 'HIGH', summary: 'Internal API rate limiting triggering false alarms' },
  ];

  // Generate 50 interactions over the past week
  for (let i = 0; i < 40; i++) {
    const randomServer = dbServers[Math.floor(Math.random() * dbServers.length)];
    const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];
    const randomHoursAgo = Math.floor(Math.random() * 168) + 1; // within last 7 days
    const createdAt = new Date();
    createdAt.setHours(createdAt.getHours() - randomHoursAgo);

    // Pick command
    const commandRoll = Math.random();
    let commandName = 'ping';
    let options: Record<string, any> = {};
    let responseText = 'Pong! Latency: 42ms';
    let status = 'SUCCESS';
    let latency = Math.floor(20 + Math.random() * 40);

    if (commandRoll < 0.4) {
      // 40% chance of /report
      commandName = 'report';
      const randomReport = reports[Math.floor(Math.random() * reports.length)];
      options = { issue: randomReport.text, severity: randomReport.priority.toLowerCase() };
      responseText = `🚨 Report submitted successfully. Reference ID: ${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      status = Math.random() > 0.05 ? 'SUCCESS' : 'FAILED';
      latency = Math.floor(120 + Math.random() * 200); // AI commands take longer
    } else if (commandRoll < 0.6) {
      // 20% chance of /status
      commandName = 'status';
      options = { service: 'api' };
      responseText = '🟢 All services operational. API: 99.98%, Database: 100%, Queues: Healthy.';
      latency = Math.floor(40 + Math.random() * 50);
    } else if (commandRoll < 0.8) {
      // 20% /stats
      commandName = 'stats';
      options = { duration: '24h' };
      responseText = '📊 Today: 12,482 commands processed, Success rate: 99.94%, Average Latency: 142ms.';
      latency = Math.floor(90 + Math.random() * 120);
    } else if (commandRoll < 0.9) {
      // 10% /help
      commandName = 'help';
      responseText = 'ℹ️ Nebula Command Center v1.0.0. Use /report to file bugs, /status to view systems, /stats for analytics.';
      latency = Math.floor(15 + Math.random() * 20);
    }

    const interactionId = `int_${Math.random().toString(36).substring(2, 15)}`;

    const interaction = await prisma.interaction.create({
      data: {
        interactionId,
        guildId: randomServer.guildId,
        channelId: `chan_${Math.random().toString(36).substring(2, 10)}`,
        userId: randomUser.userId,
        userUsername: randomUser.username,
        userAvatar: randomUser.avatar,
        commandName,
        commandOptions: JSON.stringify(options),
        response: responseText,
        status,
        latency,
        signatureVerified: true,
        duplicate: false,
        createdAt,
        updatedAt: createdAt,
      },
    });

    // If it is /report or /stats, add AI analysis
    if (commandName === 'report' && status === 'SUCCESS') {
      const matchedReport = reports.find(r => r.text === options.issue) || reports[0];
      await prisma.aIAnalysis.create({
        data: {
          interactionId: interaction.interactionId,
          summary: matchedReport.summary,
          category: matchedReport.category,
          priority: matchedReport.priority,
          confidence: parseFloat((0.85 + Math.random() * 0.14).toFixed(2)),
          tokensUsed: Math.floor(180 + Math.random() * 60),
          processingTime: Math.floor(800 + Math.random() * 500), // ms
          createdAt,
        },
      });

      // Mirror it to Slack/Discord notifications
      const webhookStatus = Math.random() > 0.08 ? 'SENT' : 'FAILED';
      await prisma.notification.create({
        data: {
          interactionId: interaction.interactionId,
          provider: 'SLACK',
          status: webhookStatus,
          retryCount: webhookStatus === 'FAILED' ? 5 : 0,
          webhookUrl: 'https://slack-mirror.nebula.sh/webhook-placeholder',
          response: webhookStatus === 'SENT' ? 'ok' : '500 Internal Server Error',
          sentAt: webhookStatus === 'SENT' ? createdAt : null,
          createdAt,
        },
      });

      if (Math.random() > 0.5) {
        await prisma.notification.create({
          data: {
            interactionId: interaction.interactionId,
            provider: 'DISCORD',
            status: 'SENT',
            retryCount: 0,
            webhookUrl: 'https://discord.com/api/webhooks/123456789012345678/mock_webhook_token_value',
            response: '{"id": "12345"}',
            sentAt: createdAt,
            createdAt,
          },
        });
      }
    }
  }
  
  console.log('📝 Loaded 40 mock Interactions with AI Analysis and Notification logs.');

  // 7. Seed Audit Logs
  console.log('🕵️‍♂️ Seeding Audit Logs...');
  const auditLogs = [
    { action: 'LOGIN', resource: 'Auth', oldValue: null, newValue: 'User mahesh@nebula.sh logged in successfully' },
    { action: 'SERVER_CONNECT', resource: 'DiscordServer', oldValue: null, newValue: 'Connected Discord server Engineering Hub (987654321012345678)' },
    { action: 'SERVER_CONNECT', resource: 'DiscordServer', oldValue: null, newValue: 'Connected Discord server Design Syndicate (876543210123456789)' },
    { action: 'COMMAND_UPDATE', resource: 'SlashCommand', oldValue: 'cooldown: 0', newValue: 'cooldown: 15 for /report' },
    { action: 'AI_ENABLED', resource: 'SlashCommand', oldValue: 'aiEnabled: false', newValue: 'aiEnabled: true for /report' },
    { action: 'WEBHOOK_UPDATE', resource: 'DiscordServer', oldValue: 'notification_channel: null', newValue: 'notification_channel: #nebula-alerts for Engineering Hub' },
    { action: 'COMMAND_TOGGLE', resource: 'SlashCommand', oldValue: 'enabled: true', newValue: 'enabled: false for /settings' },
  ];

  for (let i = 0; i < auditLogs.length; i++) {
    const log = auditLogs[i];
    const logDate = new Date();
    logDate.setHours(logDate.getHours() - (auditLogs.length - i) * 3); // spread out in past day
    
    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        userEmail: admin.email,
        action: log.action,
        resource: log.resource,
        oldValue: log.oldValue,
        newValue: log.newValue,
        ipAddress: '127.0.0.1',
        createdAt: logDate,
      },
    });
  }
  console.log('🕵️‍♂️ Seeding Audit Logs complete.');

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
