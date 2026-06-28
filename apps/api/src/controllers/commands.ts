import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import logAudit from '../services/audit';
import socketService from '../websocket/socket';
import { AuthenticatedRequest } from '../middleware/auth';

/**
 * List all registered slash commands, grouped by server
 */
export async function listCommands(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const commands = await prisma.slashCommand.findMany({
      orderBy: { commandName: 'asc' },
    });

    res.json({
      success: true,
      data: commands,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Update a specific slash command configuration
 */
export async function updateCommand(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const { id } = req.params;
  const { enabled, cooldown, allowedRoles, aiEnabled, mirrorEnabled, responseType } = req.body;

  try {
    const existingCommand = await prisma.slashCommand.findUnique({
      where: { id },
    });

    if (!existingCommand) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Slash command configuration not found.' },
      });
    }

    // Capture old values for audit logging
    const changes: string[] = [];
    if (enabled !== undefined && enabled !== existingCommand.enabled) {
      changes.push(`enabled: ${existingCommand.enabled} -> ${enabled}`);
    }
    if (cooldown !== undefined && cooldown !== existingCommand.cooldown) {
      changes.push(`cooldown: ${existingCommand.cooldown}s -> ${cooldown}s`);
    }
    if (aiEnabled !== undefined && aiEnabled !== existingCommand.aiEnabled) {
      changes.push(`aiEnabled: ${existingCommand.aiEnabled} -> ${aiEnabled}`);
    }
    if (mirrorEnabled !== undefined && mirrorEnabled !== existingCommand.mirrorEnabled) {
      changes.push(`mirrorEnabled: ${existingCommand.mirrorEnabled} -> ${mirrorEnabled}`);
    }
    if (allowedRoles !== undefined && allowedRoles !== existingCommand.allowedRoles) {
      changes.push(`allowedRoles: "${existingCommand.allowedRoles}" -> "${allowedRoles}"`);
    }
    if (responseType !== undefined && responseType !== existingCommand.responseType) {
      changes.push(`responseType: "${existingCommand.responseType}" -> "${responseType}"`);
    }

    // Perform update
    const updatedCommand = await prisma.slashCommand.update({
      where: { id },
      data: {
        enabled: enabled !== undefined ? enabled : existingCommand.enabled,
        cooldown: cooldown !== undefined ? cooldown : existingCommand.cooldown,
        aiEnabled: aiEnabled !== undefined ? aiEnabled : existingCommand.aiEnabled,
        mirrorEnabled: mirrorEnabled !== undefined ? mirrorEnabled : existingCommand.mirrorEnabled,
        allowedRoles: allowedRoles !== undefined ? allowedRoles : existingCommand.allowedRoles,
        responseType: responseType !== undefined ? responseType : existingCommand.responseType,
      },
    });

    // Write audit log if changes were made
    if (changes.length > 0) {
      await logAudit(
        req.user?.id,
        req.user?.email,
        'COMMAND_UPDATE',
        'SlashCommand',
        changes.join(', '),
        `Updated /${updatedCommand.commandName} settings.`,
        req.ip
      );

      // Emit command configuration change via WebSockets
      socketService.broadcastEvent('command.changed', updatedCommand);
    }

    res.json({
      success: true,
      message: `Command /${updatedCommand.commandName} updated successfully.`,
      data: updatedCommand,
    });
  } catch (err) {
    next(err);
  }
}
