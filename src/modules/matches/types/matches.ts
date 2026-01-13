import { UUID } from '../../../types/db';

export type Match = {
  id: UUID;
  matchDate: string;
  location: string;
  status: string;

  guestTeamId: UUID;
  homeTeamId: UUID;

  guestCaptainId: UUID;
  homeCaptainId: UUID;

  seasonId: UUID | null;
};
