import type {
  users as DbUser,
  roles as DbRole,
  players as DbPlayer,
  matches as DbMatch,
  seasons as DbSeason,
  match_details as DbMatchDetails,
  match_overtimes as DbMatchOvertimes
} from '@prisma/client';

// Re-export with nicer names
export type UserRow = DbUser;
export type RoleRow = DbRole;
export type PlayerRow = DbPlayer;
export type MatchRow = DbMatch;
export type SeasonRow = DbSeason;
export type MatchDetailsRow = DbMatchDetails;
export type MatchOvertimesRow = DbMatchOvertimes;

export type UUID = string;
