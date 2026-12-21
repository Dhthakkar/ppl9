import React from 'react';
import { X, Trophy, Award, Flame, Shield } from 'lucide-react';
import { PlayerCareerStat } from '../types';

interface Props {
  player: PlayerCareerStat;
  onClose: () => void;
}

export const PlayerProfileModal: React.FC<Props> = ({ player, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl glass-card rounded-2xl border border-amber-400/30 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-navy-900 via-navy-950 to-amber-950/40 border-b border-white/10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-navy-950 font-black text-xl flex items-center justify-center shadow-lg shrink-0">
              {player.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || '')
                .join('')}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                <Trophy className="w-3 h-3" />
                <span>PPL Career Profile · {player.seasons.length} Season{player.seasons.length > 1 ? 's' : ''}</span>
              </div>
              <h3 className="text-xl font-black text-white mt-0.5">{player.name}</h3>
              <div className="text-xs text-slate-300 mt-0.5 flex flex-wrap gap-1.5">
                {player.teams.map((tm) => (
                  <span key={tm} className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-slate-200">
                    {tm}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close player profile"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
          {/* Batting Career */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-black text-orange-300 uppercase tracking-wider text-[11px]">
              <Flame className="w-3.5 h-3.5" />
              <span>Batting Career (PPL Seasons 02–09)</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[
                { label: 'Matches', val: player.matches },
                { label: 'Innings', val: player.innings },
                { label: 'Runs', val: player.runs, hi: true },
                { label: 'Highest', val: player.hs },
                { label: 'Average', val: player.avg.toFixed(1) },
                { label: 'Strike Rate', val: player.sr.toFixed(1) },
                { label: '50s', val: player.fifties },
                { label: 'Fours (4s)', val: player.fours },
                { label: 'Sixes (6s)', val: player.sixes },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-xl p-2.5 border text-center ${
                    stat.hi
                      ? 'bg-orange-500/15 border-orange-400/40'
                      : 'bg-navy-950/75 border-white/10'
                  }`}
                >
                  <div className={`text-lg font-black ${stat.hi ? 'text-orange-300' : 'text-white'}`}>
                    {stat.val}
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Bowling Career */}
          {(player.wickets > 0 || player.overs !== '0.0') && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-black text-purple-300 uppercase tracking-wider text-[11px]">
                <Shield className="w-3.5 h-3.5" />
                <span>Bowling Career</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { label: 'Overs', val: player.overs },
                  { label: 'Wickets', val: player.wickets, hi: true },
                  { label: 'Runs', val: player.runsConceded },
                  { label: 'Economy', val: player.econ.toFixed(2) },
                  { label: 'Best', val: player.bestBowling },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`rounded-xl p-2.5 border text-center ${
                      stat.hi
                        ? 'bg-purple-500/15 border-purple-400/40'
                        : 'bg-navy-950/75 border-white/10'
                    }`}
                  >
                    <div className={`text-lg font-black ${stat.hi ? 'text-purple-300' : 'text-white'}`}>
                      {stat.val}
                    </div>
                    <div className="text-[10px] text-slate-400 font-bold">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Season-by-Season Breakdown */}
          {player.bySeason.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-black text-amber-300 uppercase tracking-wider text-[11px]">
                <Award className="w-3.5 h-3.5" />
                <span>Season-by-Season Breakdown</span>
              </div>
              <div className="rounded-xl bg-navy-950/75 border border-white/10 overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-navy-900/90 text-[10px] uppercase text-slate-400 border-b border-white/10">
                    <tr>
                      <th className="py-2 px-3 text-left">Season</th>
                      <th className="py-2 px-2 text-left">Team</th>
                      <th className="py-2 px-2 text-right">Runs</th>
                      <th className="py-2 px-2 text-right">4s/6s</th>
                      <th className="py-2 px-3 text-right">Wkts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {player.bySeason.map((s) => (
                      <tr key={s.season}>
                        <td className="py-2 px-3 font-black text-amber-300">{s.label}</td>
                        <td className="py-2 px-2 text-slate-200 font-semibold">{s.team}</td>
                        <td className="py-2 px-2 text-right font-black text-white">
                          {s.runs} <span className="text-slate-400 font-normal">({s.balls}b)</span>
                        </td>
                        <td className="py-2 px-2 text-right text-slate-300">
                          <span className="text-emerald-400">{s.fours}</span> /{' '}
                          <span className="text-amber-400">{s.sixes}</span>
                        </td>
                        <td className="py-2 px-3 text-right font-black text-purple-300">{s.wickets}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
