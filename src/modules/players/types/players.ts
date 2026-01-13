import { UUID } from '../../../types/db';

export type Player = {
  id: UUID;
  name: string;
  userId: UUID;
  playerOrder: number;
  archivedAt: string | null;
};
