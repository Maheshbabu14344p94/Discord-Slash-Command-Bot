const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const API_BASE = 'http://127.0.0.1:3001/api/v1';
const INTERACTION_URL = 'http://127.0.0.1:3001/interactions';

async function runTest() {
  console.log('🛸 ====================================================');
  console.log('🌌 Nebula Command Center - End-to-End Flow Diagnostic');
  console.log('🛸 ====================================================');

  let accessToken = null;
  let testInteractionId = `int_test_${Math.random().toString(36).substring(2, 10)}`;

  // --------------------------------------------------------
  // Step 1: Verify Seeded User in Database
  // --------------------------------------------------------
  console.log('\nStep 1: Checking SQLite Database for Admin (Mahesh)...');
  try {
    const user = await prisma.user.findUnique({
      where: { email: 'mahesh@nebula.sh' },
    });

    if (user) {
      console.log(`🟢 Success: Found seeded admin: "${user.name}" (${user.email}) [Role: ${user.role}]`);
    } else {
      console.log('❌ Failure: Seeded admin "mahesh@nebula.sh" not found. Run "npm run prisma:seed" first.');
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Database connection failed:', err.message || err);
    process.exit(1);
  }

  // --------------------------------------------------------
  // Step 2: Test Authentication REST API
  // --------------------------------------------------------
  console.log('\nStep 2: Authenticating via REST API (/auth/login)...');
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'mahesh@nebula.sh',
        password: 'password123',
      }),
    });

    const body = await response.json();
    if (response.ok && body.success) {
      accessToken = body.data.accessToken;
      console.log('🟢 Success: JWT Access Token generated successfully.');
      console.log(`   User profile: ${body.data.user.name} (${body.data.user.email})`);
    } else {
      console.log('❌ Failure: Auth API rejected credentials:', body);
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Auth API request failed:', err.message || err);
    process.exit(1);
  }

  // --------------------------------------------------------
  // Step 3: Test Protected API Endpoint (Slash Commands List)
  // --------------------------------------------------------
  console.log('\nStep 3: Accessing Protected Endpoint (/commands) using JWT...');
  try {
    const response = await fetch(`${API_BASE}/commands`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    const body = await response.json();
    if (response.ok && body.success) {
      console.log(`🟢 Success: Retrieved ${body.data.length} registered slash commands configurations.`);
      body.data.forEach((cmd) => {
        console.log(`   - /${cmd.commandName} [Cooldown: ${cmd.cooldown}s | AI: ${cmd.aiEnabled ? 'ON' : 'OFF'} | Webhooks: ${cmd.mirrorEnabled ? 'ON' : 'OFF'}]`);
      });
    } else {
      console.log('❌ Failure: Protected API access rejected:', body);
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Protected API request failed:', err.message || err);
    process.exit(1);
  }

  // --------------------------------------------------------
  // Step 4: Simulate Discord Slash Command Interaction
  // --------------------------------------------------------
  console.log('\nStep 4: Simulating Discord Slash Command (/report) webhook...');
  try {
    const payload = {
      type: 2, // APPLICATION_COMMAND
      id: testInteractionId,
      guild_id: '987654321012345678', // Engineering Hub
      channel_id: '123456',
      user: {
        id: '101',
        username: 'diagnostic_worker',
        avatar: 'avatar_hash',
      },
      data: {
        name: 'report',
        options: [
          { name: 'issue', value: 'Database read replica lag exceeded 15 seconds' },
          { name: 'severity', value: 'critical' },
        ],
      },
    };

    const response = await fetch(INTERACTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Nebula-Simulation': 'true', // bypass signature check for diagnostic
      },
      body: JSON.stringify(payload),
    });

    const body = await response.json();
    if (response.ok) {
      console.log('🟢 Success: Webhook endpoint responded instantly.');
      console.log(`   Discord Acknowledgment Type: ${body.type} (Deferred ACK)`);
    } else {
      console.log('❌ Failure: Webhook endpoint rejected interaction:', body);
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Webhook interaction request failed:', err.message || err);
    process.exit(1);
  }

  // --------------------------------------------------------
  // Step 5: Verify Background Queue Processing (AI + Webhooks)
  // --------------------------------------------------------
  console.log('\nStep 5: Waiting 1.5 seconds for background workers to process queues...');
  await new Promise((resolve) => setTimeout(resolve, 1500));

  console.log('🔍 Checking database for background job logs...');
  try {
    // Check if interaction log was saved
    const interaction = await prisma.interaction.findUnique({
      where: { interactionId: testInteractionId },
      include: {
        aiAnalysis: true,
        notifications: true,
      },
    });

    if (!interaction) {
      console.log('❌ Failure: Simulated interaction was not written to database.');
      process.exit(1);
    }

    console.log('🟢 Success: Interaction log successfully written to database.');
    console.log(`   Final Status: ${interaction.status} | Latency: ${interaction.latency}ms`);

    // Verify AI analysis results
    if (interaction.aiAnalysis) {
      console.log('🟢 Success: Gemini AI (local fallback) completed analysis.');
      console.log(`   - Distilled Summary: "${interaction.aiAnalysis.summary}"`);
      console.log(`   - AI Classification: Category: [${interaction.aiAnalysis.category.toUpperCase()}] | Priority: [${interaction.aiAnalysis.priority}]`);
      console.log(`   - Cognitive Confidence: ${Math.round(interaction.aiAnalysis.confidence * 100)}%`);
    } else {
      console.log('❌ Failure: AI Analysis record was not created.');
      process.exit(1);
    }

    // Verify Slack/Discord webhook mirrors
    if (interaction.notifications && interaction.notifications.length > 0) {
      console.log(`🟢 Success: Dispatched ${interaction.notifications.length} notification mirrors.`);
      interaction.notifications.forEach((n) => {
        console.log(`   - Provider: [${n.provider}] -> Status: [${n.status}] (Attempts: ${n.retryCount})`);
      });
    } else {
      console.log('❌ Failure: Webhook notification mirrors were not dispatched/logged.');
      process.exit(1);
    }

  } catch (err) {
    console.error('❌ Database query verification failed:', err.message || err);
    process.exit(1);
  }

  console.log('\n🛸 ====================================================');
  console.log('✅ Diagnostic Complete: All system flows passed successfully!');
  console.log('🛸 ====================================================');
  process.exit(0);
}

runTest();
