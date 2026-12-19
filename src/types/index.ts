export type Lang = 'en' | 'gu';
export type ViewId = 'home' | 'matches' | 'standings' | 'teams' | 'stats' | 'seva' | 'committee';
export type GroupCode = 'A' | 'B' | 'C' | 'D';

export interface Player {
  name: string;
  role: string;
  price: number;
}

export interface Team {
  id: string;
  name: string;
  short: string;
  group: GroupCode;
  colors: [string, string];
  motto: string;
  players: Player[];
}

export interface VeteranPlayer {
  name: string;
  age: number;
  city: string;
}

export interface Match {
  id: string;
  no: number;
  stage: 'League' | 'QF' | 'SF' | 'Final';
  group: GroupCode;
  date: string;
  team1: string;
  team2: string;
  status: 'upcoming' | 'live' | 'completed';
  t1Runs: number | null;
  t1Wkts: number | null;
  t1Overs: number | null;
  t2Runs: number | null;
  t2Wkts: number | null;
  t2Overs: number | null;
  winner: string | null;
  fours: number;
  sixes: number;
  topBatter?: { name: string; runs: number; balls: number };
  topBowler?: { name: string; wkts: number; runs: number };
  note?: string;
}

export interface Pledge {
  id: string;
  donor: string;
  relation: string;
  targetType: 'player' | 'team' | 'match';
  targetName: string;
  trigger: string;
  amount: number;
  hits: number;
  isSample: boolean;
  time: string;
}

export interface StandingRow {
  team: Team;
  m: number;
  w: number;
  l: number;
  pts: number;
  nrr: number;
}

export interface UserSession {
  mode: 'guest' | 'phone' | 'email';
  name: string;
  contact: string;
}
