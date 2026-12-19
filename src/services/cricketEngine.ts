import { GroupCode, Match, Pledge, StandingRow, Team } from '../types';

export function formatINR(num: number): string {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

export function oversToDecimal(ov: number): number {
  const whole = Math.floor(ov);
  const balls = Math.round((ov - whole) * 10);
  return whole + balls / 6;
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

export function computeLeaderboards(matches: Match[]) {
  const batters: Record<string, number> = {};
  const bowlers: Record<string, number> = {};
  let totalFours = 0;
  let totalSixes = 0;
  matches.forEach((m) => {
    totalFours += m.fours || 0;
    totalSixes += m.sixes || 0;
    if (m.topBatter?.name) batters[m.topBatter.name] = (batters[m.topBatter.name] || 0) + m.topBatter.runs;
    if (m.topBowler?.name) bowlers[m.topBowler.name] = (bowlers[m.topBowler.name] || 0) + m.topBowler.wkts;
  });
  const topBat = Object.entries(batters).sort((a, b) => b[1] - a[1])[0] || ['Naresh Anada', 58];
  const topBowl = Object.entries(bowlers).sort((a, b) => b[1] - a[1])[0] || ['Parth Acharya', 3];
  return { topBat, topBowl, totalFours, totalSixes };
}
