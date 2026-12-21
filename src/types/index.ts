export type Lang = 'en' | 'gu';
export type ViewId = 'home' | 'matches' | 'standings' | 'teams' | 'stats' | 'history' | 'seva' | 'committee';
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

export interface CommitteeMember {
  name: string;
  role: string;
}

export interface BattingLine {
  name: string;
  dismissal: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
}

export interface BowlingLine {
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
}

export interface BallEvent {
  over: string;
  bowler: string;
  batter: string;
  runs: string;
  commentary: string;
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
  topBatter?: { name: string; runs: number; balls: number } | null;
  topBowler?: { name: string; wkts: number; runs: number } | null;
  playerOfTheMatch?: string | null;
  note?: string;
  innings1Extras?: string;
  innings2Extras?: string;
  innings1Fow?: string[];
  innings2Fow?: string[];
  innings1Batting?: BattingLine[];
  innings1Bowling?: BowlingLine[];
  innings2Batting?: BattingLine[];
  innings2Bowling?: BowlingLine[];
  ballByBall?: BallEvent[];
}

export interface PastMatch {
  id: string;
  no: number;
  stage: string;
  date: string;
  ground: string;
  team1: string;
  team2: string;
  t1Score: string;
  t2Score: string;
  t1Runs: number | null;
  t1Wkts: number | null;
  t1Overs: number | null;
  t2Runs: number | null;
  t2Wkts: number | null;
  t2Overs: number | null;
  winner: string | null;
  result: string;
  fours: number;
  sixes: number;
  topBatter?: { name: string; runs: number; balls: number } | null;
  topBowler?: { name: string; wkts: number; runs: number } | null;
  playerOfTheMatch?: string | null;
  innings1Extras?: string;
  innings2Extras?: string;
  innings1Fow?: string[];
  innings2Fow?: string[];
  innings1Batting?: BattingLine[];
  innings1Bowling?: BowlingLine[];
  innings2Batting?: BattingLine[];
  innings2Bowling?: BowlingLine[];
  ballByBall?: BallEvent[];
}

export interface PastSeasonBatter {
  name: string;
  team: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  innings: number;
}

export interface PastSeasonBowler {
  name: string;
  team: string;
  wickets: number;
  runs: number;
  overs: string;
  econ: number;
}

export interface PastTournament {
  id: string;
  seasonNumber: number;
  name: string;
  shortLabel: string;
  year: string;
  city: string;
  dates: string;
  totalTeams: number;
  totalMatches: number;
  views: number;
  champion: string | null;
  runnerUp: string | null;
  totalFours: number;
  totalSixes: number;
  teams: string[];
  matches: PastMatch[];
  topBatters: PastSeasonBatter[];
  topBowlers: PastSeasonBowler[];
}

export interface PlayerSeasonBreakdown {
  season: number;
  label: string;
  team: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  wickets: number;
  runsConceded: number;
}

export interface PlayerCareerStat {
  id: string;
  name: string;
  teams: string[];
  seasons: number[];
  matches: number;
  innings: number;
  runs: number;
  balls: number;
  hs: number;
  avg: number;
  sr: number;
  fifties: number;
  fours: number;
  sixes: number;
  overs: string;
  runsConceded: number;
  wickets: number;
  econ: number;
  bestBowling: string;
  bySeason: PlayerSeasonBreakdown[];
}

export type PledgeTargetType = 'player' | 'team' | 'match' | 'tournament';

export interface Pledge {
  id: string;
  donor: string;
  relation: string;
  targetType: PledgeTargetType;
  targetName: string;
  trigger: string;
  amount: number;
  hits: number;
  isSample: boolean;
  time: string;
}

export type DonationEntryType = 'overall' | 'daily' | 'weekly' | 'line-item' | 'excel' | 'photo';

export interface DonationUpload {
  id: string;
  type: DonationEntryType;
  fileName: string;
  uploadedAt: string;
  donorOrLabel: string;
  rowCount?: number;
  amount: number;
  previewDataUrl?: string;
  notes?: string;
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
