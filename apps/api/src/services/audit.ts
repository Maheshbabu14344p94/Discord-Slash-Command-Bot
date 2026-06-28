import prisma from '../config/db';

export async function logAudit(
  userId: string | null | undefined,
  userEmail: string | null | undefined,
  action: string,
  resource: string,
  oldValue?: string | null,
  newValue?: string | null,
  ipAddress?: string | null
) {
  try {
    const log = await prisma.auditLog.create({
      data: {
        userId: userId || null,
        userEmail: userEmail || null,
        action,
        resource,
        oldValue: oldValue || null,
        newValue: newValue || null,
        ipAddress: ipAddress || '127.0.0.1',
      },
    });
    console.log(`🕵️‍♂️ [Audit Log] ${action} on ${resource} recorded.`);
    return log;
  } catch (err) {
    console.error('❌ [Audit Service Error] Failed to write audit log:', err);
    return null;
  }
}

export default logAudit;
