import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../db';

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.session.userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  next();
}

/**
 * Role-based guard. Example:
 *   requireRole("admin")
 *   requireRole("admin", "user")
 */
export function requireRole(...allowedRoles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }

    // Fetch user's role_id
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { role_id: true, archived_at: true }
    });

    if (!user || user.archived_at) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }

    if (user.role_id == null) {
      return res.status(403).json({ ok: false, error: 'Forbidden' });
    }

    const role = await prisma.roles.findUnique({
      where: { id: user.role_id },
      select: { role: true }
    });

    if (!role || !allowedRoles.includes(role.role)) {
      return res.status(403).json({ ok: false, error: 'Forbidden' });
    }

    next();
  };
}
