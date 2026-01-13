import type { UUID } from './db';
import { RoleType } from './roles';

export type PublicUser = {
  id: UUID;
  username: string;
  email: string;
  teamName: string | null;
  roleId: number;
  role: RoleType;
};

export type SessionUser = {
  userId: UUID;
};
