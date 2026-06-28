import { Router } from 'express';

// Middlewares
import { authenticateJWT } from '../middleware/auth';
import { verifyDiscordSignature } from '../middleware/verifyDiscord';

// Controllers
import * as authController from '../controllers/auth';
import * as discordController from '../controllers/discord';
import * as commandsController from '../controllers/commands';
import * as analyticsController from '../controllers/analytics';
import * as monitoringController from '../controllers/monitoring';
import * as auditController from '../controllers/audit';

const router = Router();

// ==========================================================
// 1. Authentication Endpoints
// ==========================================================
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.post('/auth/refresh', authController.refresh);
router.get('/auth/me', authenticateJWT, authController.me);

// ==========================================================
// 2. Discord Webhook & Server Setup Endpoints
// ==========================================================
// Public webhook interactions from Discord - requires Ed25519 signature verification
router.post('/interactions', verifyDiscordSignature, discordController.handleInteractions);

// OAuth & Bot configuration
router.get('/discord/install', discordController.installBot);
router.post('/discord/connect', discordController.connectServer);
router.get('/discord/servers', authenticateJWT, discordController.listServers);

// ==========================================================
// 3. Slash Command Configurations (Admin Protected)
// ==========================================================
router.get('/commands', authenticateJWT, commandsController.listCommands);
router.patch('/commands/:id', authenticateJWT, commandsController.updateCommand);

// ==========================================================
// 4. Analytics & Metrics Endpoints (Admin Protected)
// ==========================================================
router.get('/analytics/dashboard', authenticateJWT, analyticsController.getOverview);
router.get('/analytics/charts', authenticateJWT, analyticsController.getChartsData);
router.get('/analytics/heatmap', authenticateJWT, analyticsController.getHeatmapData);
router.get('/analytics/logs', authenticateJWT, analyticsController.getRecentLogs);

// ==========================================================
// 5. System Health Monitoring (Admin Protected)
// ==========================================================
router.get('/monitoring', authenticateJWT, monitoringController.getSystemStatus);

// ==========================================================
// 6. Administrative Audit Logs (Admin Protected)
// ==========================================================
router.get('/audit', authenticateJWT, auditController.getAuditLogs);

export default router;
