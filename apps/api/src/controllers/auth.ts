import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import env from '../config/env';
import logAudit from '../services/audit';

export async function login(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body;

  console.log(`🔑 [Login Controller] Request received for email: "${email}"`);

  if (!email || !password) {
    console.log('❌ [Login Controller] Missing email or password');
    return res.status(400).json({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'Email and password are required.' },
    });
  }

  try {
    console.log('🔍 [Login Controller] Querying database for user...');
    const user = await prisma.user.findUnique({ where: { email } });
    console.log(`👤 [Login Controller] User query complete. Found: ${user ? 'YES' : 'NO'}`);

    if (!user || !user.isActive) {
      console.log('❌ [Login Controller] User not found or inactive');
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
      });
    }

    console.log('🔒 [Login Controller] Comparing passwords...');
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    console.log(`🔐 [Login Controller] Password match: ${isMatch ? 'YES' : 'NO'}`);
    
    if (!isMatch) {
      console.log('❌ [Login Controller] Password mismatch');
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
      });
    }

    // Generate tokens
    console.log('🪙 [Login Controller] Generating JWT tokens...');
    const tokenPayload = { id: user.id, email: user.email, role: user.role, name: user.name };
    const accessToken = jwt.sign(tokenPayload, env.JWT_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRY as any });
    const refreshToken = jwt.sign({ id: user.id }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRY as any });

    // Store refresh token in database
    console.log('💾 [Login Controller] Creating session in database...');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });

    // Update last login
    console.log('📅 [Login Controller] Updating user lastLogin timestamp...');
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Write audit log
    console.log('🕵️‍♂️ [Login Controller] Writing audit log...');
    await logAudit(user.id, user.email, 'LOGIN', 'Auth', null, 'Successful login', req.ip);

    console.log('✅ [Login Controller] Login process completed successfully.');


    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'Refresh token is required to log out.' },
    });
  }

  try {
    // Delete session from DB
    const session = await prisma.session.delete({
      where: { refreshToken },
    }).catch(() => null); // Ignore if already deleted

    if (session) {
      const user = await prisma.user.findUnique({ where: { id: session.userId } });
      await logAudit(
        user?.id || null,
        user?.email || null,
        'LOGOUT',
        'Auth',
        null,
        'Successful logout',
        req.ip
      );
    }

    res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'Refresh token is required.' },
    });
  }

  try {
    const session = await prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      return res.status(401).json({
        success: false,
        error: { code: 'SESSION_EXPIRED', message: 'Refresh token is invalid or expired.' },
      });
    }

    // Generate new access token
    const tokenPayload = {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
      name: session.user.name,
    };
    const accessToken = jwt.sign(tokenPayload, env.JWT_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRY as any });

    res.json({
      success: true,
      data: { accessToken },
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req: any, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        isActive: true,
        lastLogin: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User profile not found.' },
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
}
