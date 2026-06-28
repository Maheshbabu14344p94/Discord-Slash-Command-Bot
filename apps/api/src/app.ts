import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import router from './routes/api';
import verifyDiscordSignature from './middleware/verifyDiscord';
import { handleInteractions } from './controllers/discord';
import errorHandler from './middleware/errorHandler';

const app = express();

// 1. Enable Security Headers (Helmet) & CORS
app.use(helmet({
  contentSecurityPolicy: false, // Turn off for API server to avoid restricting dev environment
}));
app.use(cors({
  origin: '*', // Allow all origins in local development
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Nebula-Simulation'],
}));

// 2. Body Parser with rawBody capture (CRITICAL for Discord Signature Verification)
app.use(
  express.json({
    verify: (req: any, res, buf) => {
      req.rawBody = buf;
    },
  })
);

// 3. Mount public Discord Interaction Webhook at root level (POST /interactions)
app.post('/interactions', verifyDiscordSignature, handleInteractions);

// 4. Mount versioned REST API routes under /api/v1/
app.use('/api/v1', router);

// 5. Root status check
app.get('/health', (req, res) => {
  res.json({ success: true, status: 'HEALTHY', timestamp: new Date() });
});

// 6. Global JSON Error Handler
app.use(errorHandler);

export default app;
