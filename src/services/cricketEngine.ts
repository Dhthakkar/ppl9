import { GroupCode, Match, Pledge, StandingRow, Team } from '../types';

export function formatINR(num: number): string {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

export function oversToDecimal(ov: number): number {
  const whole = Math.floor(ov);
  const balls = Math.round((ov - whole) * 10);
  return whole + balls / 6;
}

export function parseOversStringToBalls(ovStr: string): number {
  const num = parseFloat(ovStr || '0');
  if (Number.isNaN(num)) return 0;
  const whole = Math.floor(num);
  const rem = Math.round((num - whole) * 10);
  return whole * 6 + rem;
}

export function computeStandings(teams: Team[], matches: Match[]): Record<GroupCode, StandingRow[]> {
  const acc: Record<string, StandingRow & { rf: number; of: number; ra: number; oa: number }> = {};
  teams.forEach((team) => {
    acc[team.id] = { team, m: 0, w: 0, l: 0, pts: 0, nrr: 0, rf: 0, of: 0, ra: 0, oa: 0 };
  });

  matches
    .filter((m) => m.stage === 'League' && m.status === 'completed' && m.winner)
    .forEach((m) => {
      const s1 = acc[m.team1];
      const s2 = acc[m.team2];
      if (!s1 || !s2) return;
      s1.m++;
      s2.m++;
      if (m.winner === m.team1) {
        s1.w++;
        s1.pts += 2;
        s2.l++;
      } else if (m.winner === m.team2) {
        s2.w++;
        s2.pts += 2;
        s1.l++;
      }
      const o1 = oversToDecimal(m.t1Overs || 15);
      const o2 = oversToDecimal(m.t2Overs || 15);
      s1.rf += m.t1Runs || 0;
      s1.of += o1;
      s1.ra += m.t2Runs || 0;
      s1.oa += o2;
      s2.rf += m.t2Runs || 0;
      s2.of += o2;
      s2.ra += m.t1Runs || 0;
      s2.oa += o1;
    });

  const groups: Record<GroupCode, StandingRow[]> = { A: [], B: [], C: [], D: [] };
  Object.values(acc).forEach((s) => {
    const rateFor = s.of > 0 ? s.rf / s.of : 0;
    const rateAgainst = s.oa > 0 ? s.ra / s.oa : 0;
    s.nrr = Number((rateFor - rateAgainst).toFixed(3));
    groups[s.team.group].push({ team: s.team, m: s.m, w: s.w, l: s.l, pts: s.pts, nrr: s.nrr });
  });

  (['A', 'B', 'C', 'D'] as GroupCode[]).forEach((g) => {
    groups[g].sort((a, b) => b.pts - a.pts || b.nrr - a.nrr || a.team.name.localeCompare(b.team.name));
  });

  return groups;
}

export function computeSevaTotal(pledges: Pledge[]): number {
  return pledges.reduce((sum, p) => sum + Number(p.amount) * Number(p.hits), 0);
}

export interface SeasonBatterRow {
  name: string;
  team: string;
  innings: number;
  runs: number;
  balls: number;
  hs: number;
  fours: number;
  sixes: number;
  sr: number;
}

export interface SeasonBowlerRow {
  name: string;
  team: string;
  innings: number;
  overs: string;
  balls: number;
  runs: number;
  wickets: number;
  best: string;
  bestWkts: number;
  bestRuns: number;
  econ: number;
}

export function computeLeaderboards(matches: Match[], teamMap?: Record<string, Team>) {
  const batMap: Record<string, SeasonBatterRow> = {};
  const bowlMap: Record<string, SeasonBowlerRow> = {};
  let totalFours = 0;
  let totalSixes = 0;
  let totalRuns = 0;
  let totalWickets = 0;

  const teamName = (id: string) => teamMap?.[id]?.name || id.replace(/-/g, ' ');

  matches
    .filter((m) => m.status === 'completed')
    .forEach((m) => {
      totalFours += m.fours || 0;
      totalSixes += m.sixes || 0;
      totalRuns += (m.t1Runs || 0) + (m.t2Runs || 0);
      totalWickets += (m.t1Wkts || 0) + (m.t2Wkts || 0);

      const processBat = (lines: Match['innings1Batting'], tId: string) => {
        (lines || []).forEach((b) => {
          const key = b.name.toLowerCase().trim();
          if (!batMap[key]) {
            batMap[key] = {
              name: b.name,
              team: teamName(tId),
              innings: 0,
              runs: 0,
              balls: 0,
              hs: 0,
              fours: 0,
              sixes: 0,
              sr: 0,
            };
          }
          const rec = batMap[key];
          rec.innings += 1;
          rec.runs += b.runs;
          rec.balls += b.balls;
          rec.hs = Math.max(rec.hs, b.runs);
          rec.fours += b.fours;
          rec.sixes += b.sixes;
          rec.sr = rec.balls > 0 ? Number(((rec.runs / rec.balls) * 100).toFixed(1)) : 0;
        });
      };

      const processBowl = (lines: Match['innings1Bowling'], tId: string) => {
        (lines || []).forEach((bw) => {
          const key = bw.name.toLowerCase().trim();
          if (!bowlMap[key]) {
            bowlMap[key] = {
              name: bw.name,
              team: teamName(tId),
              innings: 0,
              overs: '0.0',
              balls: 0,
              runs: 0,
              wickets: 0,
              best: '0/0',
              bestWkts: -1,
              bestRuns: 999,
              econ: 0,
            };
          }
          const rec = bowlMap[key];
          rec.innings += 1;
          rec.balls += parseOversStringToBalls(bw.overs);
          rec.runs += bw.runs;
          rec.wickets += bw.wickets;
          if (bw.wickets > rec.bestWkts || (bw.wickets === rec.bestWkts && bw.runs < rec.bestRuns)) {
            rec.bestWkts = bw.wickets;
            rec.bestRuns = bw.runs;
            rec.best = `${bw.wickets}/${bw.runs}`;
          }
          rec.overs = `${Math.floor(rec.balls / 6)}.${rec.balls % 6}`;
          rec.econ = rec.balls > 0 ? Number((rec.runs / (rec.balls / 6)).toFixed(2)) : 0;
        });
      };

      processBat(m.innings1Batting, m.team1);
      processBat(m.innings2Batting, m.team2);
      processBowl(m.innings1Bowling, m.team2);
      processBowl(m.innings2Bowling, m.team1);
    });

  const orangeCapList = Object.values(batMap).sort((a, b) => b.runs - a.runs || b.sr - a.sr);
  const purpleCapList = Object.values(bowlMap).sort((a, b) => b.wickets - a.wickets || a.econ - b.econ);
  const sixesList = [...orangeCapList].filter((b) => b.sixes > 0).sort((a, b) => b.sixes - a.sixes || b.runs - a.runs);
  const foursList = [...orangeCapList].filter((b) => b.fours > 0).sort((a, b) => b.fours - a.fours || b.runs - a.runs);

  const topBat: [string, number] = orangeCapList[0] ? [orangeCapList[0].name, orangeCapList[0].runs] : ['TBA', 0];
  const topBowl: [string, number] = purpleCapList[0] ? [purpleCapList[0].name, purpleCapList[0].wickets] : ['TBA', 0];

  return {
    topBat,
    topBowl,
    totalFours,
    totalSixes,
    totalRuns,
    totalWickets,
    orangeCapList,
    purpleCapList,
    sixesList,
    foursList,
  };
}
