import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';

/**
 * Retrieve a paginated, filterable stream of administrative audit logs
 */
export async function getAuditLogs(req: Request, res: Response, next: NextFunction) {
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '20', 10);
  const skip = (page - 1) * limit;

  const search = req.query.q as string || '';
  const action = req.query.action as string || '';
  const resource = req.query.resource as string || '';

  try {
    const where: any = {};

    if (action) where.action = action;
    if (resource) where.resource = resource;

    if (search) {
      where.OR = [
        { userEmail: { contains: search } },
        { action: { contains: search } },
        { resource: { contains: search } },
        { newValue: { contains: search } },
      ];
    }

    // Execute paginated queries in parallel
    const [logs, totalCount] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
}
