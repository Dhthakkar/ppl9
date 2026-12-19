import React from 'react';
import { X, ExternalLink, Edit3, Trophy, Flame } from 'lucide-react';
import { Match, Team } from '../types';
import { TeamShield } from './TeamShield';

interface Props {
  match: Match;
  team1: Team;
  team2: Team;
  onClose: () => void;
  onEditAdmin: () => void;
}

export const ScorecardModal: React.FC<Props> = ({ match, team1, team2, onClose, onEditAdmin }) => {
  const winnerTeam = match.winner === team1.id ? team1 : match.winner === team2.id ? team2 : null;
  const rr1 = match.t1Runs !== null && match.t1Overs ? (match.t1Runs / match.t1Overs).toFixed(2) : '—';
  const rr2 = match.t2Runs !== null && match.t2Overs ? (match.t2Runs / match.t2Overs).toFixed(2) : '—';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-2xl glass-card rounded-2xl border border-white/15 shadow-2xl overflow-hidden my-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
              <span>Match {match.no} · Group {match.group}</span>
              <span>•</span>
              <span>{match.date}</span>
              <span>•</span>
              <span>15 Overs Day–Night</span>
            </div>
            <h3 className="text-lg font-black text-white mt-0.5">{team1.name} vs {team2.name}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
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
              <span>Live Update: {match.note}</span>
            </div>
          )}

          {/* Match Highlights & Boundaries */}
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

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <a
              href="https://cricheroes.com/cricket-ground-detail/753800/ahmedabad/eve's-garden"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-black transition"
            >
              <span>Full Ball-by-Ball on CricHeroes</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onEditAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-bold transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Committee Score Update</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
