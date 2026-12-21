import React, { useState } from 'react';
import { X, Trophy, Flame, ListOrdered, Activity } from 'lucide-react';
import { Match, Team } from '../types';
import { TeamShield } from './TeamShield';

interface Props {
  match: Match;
  team1: Team;
  team2: Team;
  onClose: () => void;
}

export const ScorecardModal: React.FC<Props> = ({ match, team1, team2, onClose }) => {
  const [activeTab, setActiveTab] = useState<'scorecard' | 'commentary'>('scorecard');
  const winnerTeam = match.winner === team1.id ? team1 : match.winner === team2.id ? team2 : null;
  const rr1 = match.t1Runs !== null && match.t1Overs ? (match.t1Runs / match.t1Overs).toFixed(2) : '—';
  const rr2 = match.t2Runs !== null && match.t2Overs ? (match.t2Runs / match.t2Overs).toFixed(2) : '—';

  const hasDetailedScorecard = Boolean(
    (match.innings1Batting && match.innings1Batting.length > 0) ||
    (match.innings2Batting && match.innings2Batting.length > 0)
  );
  const hasBallByBall = Boolean(match.ballByBall && match.ballByBall.length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-3xl glass-card rounded-2xl border border-white/15 shadow-2xl overflow-hidden my-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
              <span>Match {match.no} · Group {match.group}</span>
              <span>•</span>
              <span>{match.date}</span>
              <span>•</span>
              <span>15 Overs Day–Night · Eve's Garden</span>
            </div>
            <h3 className="text-lg font-black text-white mt-0.5">{team1.name} vs {team2.name}</h3>
          </div>
          <button onClick={onClose} aria-label="Close scorecard" className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Native Tabs: Scorecard vs Ball-by-Ball */}
        <div className="px-5 pt-3 border-b border-white/10 flex gap-2 text-xs">
          <button
            onClick={() => setActiveTab('scorecard')}
            className={`px-4 py-2 rounded-t-xl font-extrabold inline-flex items-center gap-1.5 border-b-2 transition ${
              activeTab === 'scorecard'
                ? 'border-amber-400 text-amber-300 bg-white/5'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Full Scorecard</span>
          </button>
          <button
            onClick={() => setActiveTab('commentary')}
            className={`px-4 py-2 rounded-t-xl font-extrabold inline-flex items-center gap-1.5 border-b-2 transition ${
              activeTab === 'commentary'
                ? 'border-amber-400 text-amber-300 bg-white/5'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Ball-by-Ball Commentary</span>
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs max-h-[70vh] overflow-y-auto">
          {/* Innings Summary */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className={`rounded-xl p-4 border ${match.winner === team1.id ? 'bg-amber-500/10 border-amber-400/40' : 'bg-navy-950/75 border-white/10'}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <TeamShield team={team1} size={34} />
                  <div>
                    <div className="font-black text-white text-sm">{team1.name}</div>
                    <div className="text-[11px] text-slate-400">1st Innings · RR {rr1}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-white">
                    {match.t1Runs !== null ? `${match.t1Runs}/${match.t1Wkts}` : 'Yet to bat'}
                  </div>
                  <div className="text-[11px] text-slate-400">{match.t1Overs !== null ? `(${match.t1Overs} ov)` : ''}</div>
                </div>
              </div>
            </div>

            <div className={`rounded-xl p-4 border ${match.winner === team2.id ? 'bg-amber-500/10 border-amber-400/40' : 'bg-navy-950/75 border-white/10'}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <TeamShield team={team2} size={34} />
                  <div>
                    <div className="font-black text-white text-sm">{team2.name}</div>
                    <div className="text-[11px] text-slate-400">2nd Innings · RR {rr2}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-white">
                    {match.t2Runs !== null ? `${match.t2Runs}/${match.t2Wkts}` : 'Yet to bat'}
                  </div>
                  <div className="text-[11px] text-slate-400">{match.t2Overs !== null ? `(${match.t2Overs} ov)` : ''}</div>
                </div>
              </div>
            </div>
          </div>

          {winnerTeam && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-2.5 flex items-center gap-2 text-emerald-300 font-extrabold">
              <Trophy className="w-4 h-4" />
              <span>Result: {winnerTeam.name} won the match (+2 Points)</span>
            </div>
          )}
          {match.note && !winnerTeam && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-2.5 flex items-center gap-2 text-amber-300 font-extrabold">
              <Flame className="w-4 h-4" />
              <span>Match Status: {match.note}</span>
            </div>
          )}

          {activeTab === 'scorecard' ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Top Batter</div>
                  <div className="font-black text-white mt-0.5">{match.topBatter?.name || 'TBA'}</div>
                  <div className="text-amber-300 font-bold">{match.topBatter ? `${match.topBatter.runs} (${match.topBatter.balls}b)` : '—'}</div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Top Bowler</div>
                  <div className="font-black text-white mt-0.5">{match.topBowler?.name || 'TBA'}</div>
                  <div className="text-purple-300 font-bold">{match.topBowler ? `${match.topBowler.wkts}/${match.topBowler.runs}` : '—'}</div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Match Fours (4s)</div>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">{match.fours}</div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Match Sixes (6s)</div>
                  <div className="text-xl font-black text-amber-400 mt-0.5">{match.sixes}</div>
                </div>
              </div>

              {hasDetailedScorecard ? (
                <div className="space-y-4">
                  {match.innings1Batting && match.innings1Batting.length > 0 && (
                    <div className="rounded-xl bg-navy-950/75 border border-white/10 overflow-hidden">
                      <div className="px-3.5 py-2 bg-navy-900/90 font-black text-amber-300">{team1.name} · Batting</div>
                      <table className="w-full text-xs">
                        <thead className="text-[10px] uppercase text-slate-400 border-b border-white/10">
                          <tr>
                            <th className="py-2 px-3 text-left">Batter</th>
                            <th className="py-2 px-2 text-right">R</th>
                            <th className="py-2 px-2 text-right">B</th>
                            <th className="py-2 px-2 text-right">4s</th>
                            <th className="py-2 px-2 text-right">6s</th>
                            <th className="py-2 px-3 text-right">SR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {match.innings1Batting.map((b) => (
                            <tr key={b.name}>
                              <td className="py-2 px-3">
                                <div className="font-bold text-white">{b.name}</div>
                                <div className="text-[10px] text-slate-400">{b.dismissal}</div>
                              </td>
                              <td className="py-2 px-2 text-right font-black text-white">{b.runs}</td>
                              <td className="py-2 px-2 text-right text-slate-300">{b.balls}</td>
                              <td className="py-2 px-2 text-right text-emerald-400">{b.fours}</td>
                              <td className="py-2 px-2 text-right text-amber-400">{b.sixes}</td>
                              <td className="py-2 px-3 text-right font-mono text-slate-300">
                                {b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-navy-950/75 border border-dashed border-white/15 p-4 text-slate-300">
                  Full player-by-player batting & bowling tables will appear natively right here once official match data sync is completed.
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2">
              {hasBallByBall ? (
                match.ballByBall!.map((ball, idx) => (
                  <div key={`${ball.over}-${idx}`} className="rounded-xl bg-navy-950/75 border border-white/10 p-3 flex items-start gap-3">
                    <span className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-mono font-black shrink-0">
                      {ball.over}
                    </span>
                    <div className="flex-1">
                      <div className="font-bold text-white">
                        {ball.bowler} to {ball.batter} · <span className="text-emerald-400">{ball.runs}</span>
                      </div>
                      <div className="text-slate-300 mt-0.5">{ball.commentary}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl bg-navy-950/75 border border-dashed border-white/15 p-5 text-center text-slate-300 space-y-1">
                  <div className="font-black text-white">Native Ball-by-Ball Commentary Ready</div>
                  <div>Over-by-over ball commentary for {team1.name} vs {team2.name} will display directly on this page once match capture is synced.</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
