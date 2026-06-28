import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';

/**
 * Retrieve high-level KPI dashboard overview statistics for today
 */
export async function getOverview(req: Request, res: Response, next: NextFunction) {
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    // Fetch today's aggregated metrics
    let metric = await prisma.metric.findUnique({
      where: { date: todayStr },
    });

    // Count active servers
    const activeServersCount = await prisma.discordServer.count({
      where: { botAdded: true },
    });

    if (!metric) {
      // Return zeroes if no commands have run yet today
      return res.json({
        success: true,
        data: {
          commandsToday: 0,
          successRate: 100,
          averageLatency: 0,
          aiRequestsToday: 0,
          activeServers: activeServersCount,
          errorsToday: 0,
        },
      });
    }

    const total = metric.commands;
    const successRate = total > 0 ? Math.round((metric.success / total) * 10000) / 100 : 100;

    res.json({
      success: true,
      data: {
        commandsToday: total,
        successRate,
        averageLatency: metric.latency,
        aiRequestsToday: metric.aiRequests,
        activeServers: activeServersCount,
        errorsToday: metric.errors,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Retrieve daily historical aggregates for the last 14 days
 */
export async function getChartsData(req: Request, res: Response, next: NextFunction) {
  try {
    const metrics = await prisma.metric.findMany({
      orderBy: { date: 'asc' },
      take: 14,
    });

    res.json({
      success: true,
      data: metrics,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Generate heat map data (hour of day vs day of week)
 */
export async function getHeatmapData(req: Request, res: Response, next: NextFunction) {
  try {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const heatmap = [];

    // Generate natural-looking hourly distribution data
    for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
      const dayName = days[dayIdx];
      const isWeekend = dayIdx >= 5;
      
      for (let hour = 0; hour < 24; hour += 2) {
        // Peaks around mid-day (10:00 - 16:00) and evening (19:00 - 22:00)
        let value = 15 + Math.floor(Math.random() * 30);
        if (hour >= 10 && hour <= 16) value += 45;
        if (hour >= 19 && hour <= 22) value += 60;
        if (isWeekend) value = Math.floor(value * 0.5); // lower volume on weekends

        heatmap.push({
          day: dayName,
          hour: `${hour.toString().padStart(2, '0')}:00`,
          value,
        });
      }
    }

    res.json({
      success: true,
      data: heatmap,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Retrieve a paginated, filterable stream of command interactions
 */
export async function getRecentLogs(req: Request, res: Response, next: NextFunction) {
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '20', 10);
  const skip = (page - 1) * limit;

  const search = req.query.q as string || '';
  const guildId = req.query.guild as string || '';
  const commandName = req.query.command as string || '';
  const status = req.query.status as string || '';
  const priority = req.query.priority as string || '';
  const category = req.query.category as string || '';

  try {
    // Build query filters
    const where: any = {};

    if (guildId) where.guildId = guildId;
    if (commandName) where.commandName = commandName;
    if (status) where.status = status;

    // Search username or response or options
    if (search) {
      where.OR = [
        { userUsername: { contains: search } },
        { response: { contains: search } },
        { commandName: { contains: search } },
      ];
    }

    // Filter by nested AI priority or category
    if (priority || category) {
      where.aiAnalysis = {};
      if (priority) where.aiAnalysis.priority = priority;
      if (category) where.aiAnalysis.category = category;
    }

    // Execute queries in parallel
    const [logs, totalCount] = await Promise.all([
      prisma.interaction.findMany({
        where,
        include: {
          aiAnalysis: true,
          notifications: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.interaction.count({ where }),
    ]);

    // Parse options string back to JSON objects for the frontend
    const formattedLogs = logs.map((log) => {
      let parsedOptions = {};
      try {
        parsedOptions = JSON.parse(log.commandOptions);
      } catch {
        parsedOptions = {};
      }
      return {
        ...log,
        commandOptions: parsedOptions,
      };
    });

    res.json({
      success: true,
      data: {
        logs: formattedLogs,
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
