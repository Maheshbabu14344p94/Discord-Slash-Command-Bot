import { Request, Response, NextFunction } from 'express';
import nacl from 'tweetnacl';
import env from '../config/env';

// Add rawBody field to Request interface
export interface DiscordWebhookRequest extends Request {
  rawBody?: Buffer;
}

export function verifyDiscordSignature(
  req: DiscordWebhookRequest,
  res: Response,
  next: NextFunction
) {
  // Support simulation mode bypass
  if (req.headers['x-nebula-simulation'] === 'true') {
    return next();
  }

  const signature = req.headers['x-signature-ed25519'] as string;
  const timestamp = req.headers['x-signature-timestamp'] as string;
  const rawBody = req.rawBody;

  if (!signature || !timestamp || !rawBody) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'SIGNATURE_MISSING',
        message: 'Required Discord interaction signature headers are missing.',
      },
    });
  }

  const publicKey = env.DISCORD_PUBLIC_KEY;
  if (!publicKey) {
    console.warn('[Warning] DISCORD_PUBLIC_KEY is not configured. Rejecting webhook signature.');
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_CONFIG_ERROR',
        message: 'Server is not configured for Discord webhook signature verification.',
      },
    });
  }

  try {
    const isVerified = nacl.sign.detached.verify(
      Buffer.concat([Buffer.from(timestamp), rawBody]),
      Buffer.from(signature, 'hex'),
      Buffer.from(publicKey, 'hex')
    );

    if (!isVerified) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'SIGNATURE_INVALID',
          message: 'Discord interaction signature is invalid.',
        },
      });
    }

    // Replay protection: reject requests older than 5 minutes (300 seconds)
    const now = Math.floor(Date.now() / 1000);
    const requestTime = parseInt(timestamp, 10);
    if (isNaN(requestTime) || Math.abs(now - requestTime) > 300) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'REPLAY_EXPIRED',
          message: 'Interaction signature timestamp has expired (replay protection).',
        },
      });
    }

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'VERIFICATION_FAILED',
        message: 'An error occurred while verifying the cryptographic signature.',
      },
    });
  }
}
export default verifyDiscordSignature;
