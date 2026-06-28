import dotenv from 'dotenv';
import path from 'path';

// Load .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const env = {
  PORT: parseInt(process.env.PORT || '3001', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'nebula_local_jwt_secret_dev_382910398',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'nebula_local_refresh_secret_dev_382910398',
  JWT_ACCESS_EXPIRY: '15m',
  JWT_REFRESH_EXPIRY: '7d',

  // Discord Credentials
  DISCORD_PUBLIC_KEY: process.env.DISCORD_PUBLIC_KEY || '',
  DISCORD_BOT_TOKEN: process.env.DISCORD_BOT_TOKEN || '',
  DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID || '',
  DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET || '',
  DISCORD_REDIRECT_URI: process.env.DISCORD_REDIRECT_URI || 'http://localhost:3000/api/auth/callback/discord',

  // Webhook Mirrors
  SLACK_WEBHOOK_URL: process.env.SLACK_WEBHOOK_URL || '',
  DISCORD_WEBHOOK_URL: process.env.DISCORD_WEBHOOK_URL || '',

  // AI API
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',

  // Redis
  REDIS_URL: process.env.REDIS_URL || '',
};
export type EnvType = typeof env;
export default env;
