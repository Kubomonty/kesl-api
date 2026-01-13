import bcrypt from 'bcryptjs';
import { prisma } from '../../db';

/**
 * Returns a minimal user payload if username+password are valid, else null.
 * - login is based on users.username
 * - archived users cannot login
 * - users.password must be a bcrypt hash
 */
export async function verifyLogin(username: string, password: string) {
  // Normalize: trim; optionally lower-case if your usernames are case-insensitive
  const usr = username.trim().toLocaleLowerCase();

  if (!usr) return null;

  const user = await prisma.users.findFirst({
    where: {
      username: usr,
      archived_at: null
    },
    select: {
      id: true,
      username: true,
      user_email: true,
      team_name: true,
      role_id: true,
      password: true,
      archived_at: true
    }
  });

  if (!user || !user.username || !user.password) return null;

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return null;

  return {
    id: user.id,
    username: user.username,
    email: user.user_email,
    teamName: user.team_name,
    roleId: user.role_id
  };
}

export async function getMe(userId: string) {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      user_email: true,
      team_name: true,
      role_id: true,
      archived_at: true
    }
  });

  if (!user || user.archived_at) return null;

  const role =
    user.role_id == null
      ? null
      : await prisma.roles.findUnique({
          where: { id: user.role_id },
          select: { role: true }
        });

  return {
    id: user.id,
    username: user.username,
    email: user.user_email,
    teamName: user.team_name,
    roleId: user.role_id,
    role: role?.role ?? null
  };
}
