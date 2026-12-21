import React, { useState } from 'react';
import { ArrowLeft, Trophy, Calendar, MapPin, Users, Flame, Shield, Award, Eye } from 'lucide-react';
import { Lang, PastMatch, PastTournament } from '../types';
import { PAST_TOURNAMENTS } from '../data/pastTournaments';

interface Props {
  lang: Lang;
  selectedSeasonId: string | null;
  onSelectSeason: (id: string | null) => void;
  onOpenPastScorecard: (match: PastMatch, seasonLabel: string) => void;
  onSelectPlayer: (playerName: string) => void;
}

export const PastTournamentsView: React.FC<Props> = ({
  lang,
  selectedSeasonId,
  onSelectSeason,
  onOpenPastScorecard,
  onSelectPlayer,
}) => {
  const [subTab, setSubTab] = useState<'matches' | 'stats' | 'teams'>('matches');
  const activeSeason: PastTournament | null =
    PAST_TOURNAMENTS.find((s) => s.id === selectedSeasonId) || null;

  if (!activeSeason) {
    return (
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-extrabold">
              <Trophy className="w-3.5 h-3.5" />
              <span>{lang === 'gu' ? 'PPL ઇતિહાસ · સીઝન ૨ થી ૮' : 'PPL Heritage Archive · Seasons 02–08'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-2">
              {lang === 'gu' ? 'પાછલી ટુર્નામેન્ટ્સ અને સીઝન આર્કાઈવ' : 'Previous PPL Tournaments & Seasons'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {lang === 'gu'
                ? 'કોઈપણ પાછલી સીઝન પર ક્લિક કરો અને તેની બધી મેચો, પૂર્ણ સ્કોરકાર્ડ, ટીમો અને ટોપ ખેલાડીઓના આંકડા જુઓ.'
                : 'Click any past Parker Premier League season to explore all its matches, full scorecards, teams, and season leaderboards.'}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PAST_TOURNAMENTS.map((s) => {
            const orange = s.topBatters[0];
            const purple = s.topBowlers[0];
            return (
              <button
                key={s.id}
                onClick={() => {
                  onSelectSeason(s.id);
                  setSubTab('matches');
                }}
                className="text-left glass-card rounded-2xl p-5 border border-white/10 hover:border-amber-400/55 transition group space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-black">
                      {s.shortLabel}
                    </span>
                    <h2 className="text-base font-black text-white mt-2 group-hover:text-amber-300 transition">
                      {s.name}
                    </h2>
                  </div>
                  <span className="text-2xl font-black text-white/15 group-hover:text-amber-400/35">
                    0{s.seasonNumber}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" /> {s.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" /> {s.dates}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-navy-950/75 border border-white/10 py-2">
                    <div className="font-black text-white">{s.totalTeams}</div>
                    <div className="text-[10px] text-slate-400">Teams</div>
                  </div>
                  <div className="rounded-xl bg-navy-950/75 border border-white/10 py-2">
                    <div className="font-black text-white">{s.totalMatches}</div>
                    <div className="text-[10px] text-slate-400">Matches</div>
                  </div>
                  <div className="rounded-xl bg-navy-950/75 border border-white/10 py-2">
                    <div className="font-black text-emerald-400">
                      {s.views > 0 ? `${(s.views / 1000).toFixed(1)}k` : `${s.matches.length}`}
                    </div>
                    <div className="text-[10px] text-slate-400">{s.views > 0 ? 'Views' : 'Logged'}</div>
                  </div>
                </div>

                {s.champion && (
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3 py-2 flex items-center gap-2 text-xs text-emerald-300 font-extrabold">
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Champion: {s.champion}</span>
                  </div>
                )}

                {(orange || purple) && (
                  <div className="pt-2 border-t border-white/10 space-y-1 text-[11px]">
                    {orange && (
                      <div className="flex justify-between text-slate-300">
                        <span className="text-orange-300 font-bold">Top Runs:</span>
                        <span className="font-bold text-white truncate ml-2">
                          {orange.name} ({orange.runs})
                        </span>
                      </div>
                    )}
                    {purple && (
                      <div className="flex justify-between text-slate-300">
                        <span className="text-purple-300 font-bold">Top Wkts:</span>
                        <span className="font-bold text-white truncate ml-2">
                          {purple.name} ({purple.wickets})
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="text-xs font-extrabold text-amber-400 pt-1">
                  {lang === 'gu' ? 'મેચો અને સ્ટેટ્સ જુઓ →' : 'Explore Matches & Stats →'}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // DETAIL VIEW FOR A SELECTED PAST TOURNAMENT
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onSelectSeason(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-extrabold text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'gu' ? 'બધી પાછલી સીઝન પર પાછા જાઓ' : 'Back to All Seasons'}</span>
        </button>

        <div className="flex gap-1.5 text-xs">
          {(
            [
              { id: 'matches', label: lang === 'gu' ? `મેચો (${activeSeason.matches.length})` : `Matches (${activeSeason.matches.length})` },
              { id: 'stats', label: lang === 'gu' ? 'સીઝન સ્ટેટ્સ' : 'Season Stats' },
              { id: 'teams', label: lang === 'gu' ? `ટીમો (${activeSeason.teams.length})` : `Teams (${activeSeason.teams.length})` },
            ] as const
          ).map((tb) => (
            <button
              key={tb.id}
              onClick={() => setSubTab(tb.id)}
              className={`px-3.5 py-2 rounded-xl font-extrabold transition ${
                subTab === tb.id ? 'bg-amber-500 text-navy-950' : 'bg-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>
      </div>

      {/* Season Hero Header */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-400/35 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-black">
              {activeSeason.shortLabel}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1.5">{activeSeason.name}</h1>
            <div className="flex flex-wrap gap-3 text-xs text-slate-300 mt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" /> {activeSeason.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" /> {activeSeason.dates}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-amber-400" /> {activeSeason.totalTeams} Teams · {activeSeason.totalMatches} Matches
              </span>
              {activeSeason.views > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-emerald-400" /> {activeSeason.views.toLocaleString('en-IN')} Views
                </span>
              )}
            </div>
          </div>

          {activeSeason.champion && (
            <div className="rounded-2xl bg-gradient-to-br from-amber-500/25 to-emerald-500/15 border border-amber-400/50 px-5 py-3 text-right">
              <div className="text-[10px] font-black uppercase text-amber-300">Tournament Champion</div>
              <div className="text-lg font-black text-white">{activeSeason.champion}</div>
              {activeSeason.runnerUp && (
                <div className="text-[11px] text-slate-300">Runner-up: {activeSeason.runnerUp}</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MATCHES SUB-TAB */}
      {subTab === 'matches' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeSeason.matches.map((m) => {
            const hasFullSc = Boolean(m.innings1Batting && m.innings1Batting.length > 0);
            return (
              <div
                key={m.id}
                className="glass-card rounded-2xl p-4 border border-white/10 hover:border-amber-400/45 transition space-y-3"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-extrabold text-amber-400">
                    {m.stage} · Match #{m.no}
                  </span>
                  <span className="text-slate-400 font-bold">{m.date}</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-bold truncate ${
                        m.winner === m.team1 ? 'text-amber-300' : 'text-white'
                      }`}
                    >
                      {m.team1}
                    </span>
                    <span className="font-black text-white shrink-0">
                      {m.t1Score} {m.t1Overs ? `(${m.t1Overs})` : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-bold truncate ${
                        m.winner === m.team2 ? 'text-amber-300' : 'text-white'
                      }`}
                    >
                      {m.team2}
                    </span>
                    <span className="font-black text-white shrink-0">
                      {m.t2Score} {m.t2Overs ? `(${m.t2Overs})` : ''}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-emerald-300 font-bold truncate">{m.result}</span>
                  <button
                    onClick={() => onOpenPastScorecard(m, activeSeason.shortLabel)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-extrabold shrink-0"
                  >
                    {hasFullSc ? 'Full Scorecard →' : 'Summary →'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SEASON STATS SUB-TAB */}
      {subTab === 'stats' && (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Top Batters */}
          <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
            <div className="px-4 py-3 bg-navy-900/90 border-b border-white/10 flex items-center gap-2 font-black text-orange-300 text-sm">
              <Flame className="w-4 h-4" />
              <span>{activeSeason.shortLabel} · Top Run Scorers</span>
            </div>
            {activeSeason.topBatters.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-navy-950/60 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="py-2 px-3 text-left">#</th>
                      <th className="py-2 px-3 text-left">Player</th>
                      <th className="py-2 px-2 text-right">Inn</th>
                      <th className="py-2 px-2 text-right">Runs</th>
                      <th className="py-2 px-2 text-right">4s/6s</th>
                      <th className="py-2 px-3 text-right">SR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {activeSeason.topBatters.map((b, idx) => (
                      <tr key={b.name} className="hover:bg-white/5">
                        <td className="py-2 px-3 font-black text-amber-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <button
                            onClick={() => onSelectPlayer(b.name)}
                            className="font-bold text-white hover:text-amber-300 text-left underline decoration-white/20"
                          >
                            {b.name}
                          </button>
                          <div className="text-[10px] text-slate-400">{b.team}</div>
                        </td>
                        <td className="py-2 px-2 text-right text-slate-300">{b.innings}</td>
                        <td className="py-2 px-2 text-right font-black text-orange-300">{b.runs}</td>
                        <td className="py-2 px-2 text-right text-slate-300">
                          {b.fours}/{b.sixes}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-300">
                          {b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-5 text-xs text-slate-400">
                Match results archived; detailed player-by-player tables available for scorecards captured.
              </div>
            )}
          </div>

          {/* Top Bowlers */}
          <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
            <div className="px-4 py-3 bg-navy-900/90 border-b border-white/10 flex items-center gap-2 font-black text-purple-300 text-sm">
              <Shield className="w-4 h-4" />
              <span>{activeSeason.shortLabel} · Top Wicket Takers</span>
            </div>
            {activeSeason.topBowlers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-navy-950/60 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="py-2 px-3 text-left">#</th>
                      <th className="py-2 px-3 text-left">Bowler</th>
                      <th className="py-2 px-2 text-right">Overs</th>
                      <th className="py-2 px-2 text-right">Runs</th>
                      <th className="py-2 px-2 text-right">Wkts</th>
                      <th className="py-2 px-3 text-right">Econ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {activeSeason.topBowlers.map((bw, idx) => (
                      <tr key={bw.name} className="hover:bg-white/5">
                        <td className="py-2 px-3 font-black text-amber-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <button
                            onClick={() => onSelectPlayer(bw.name)}
                            className="font-bold text-white hover:text-amber-300 text-left underline decoration-white/20"
                          >
                            {bw.name}
                          </button>
                          <div className="text-[10px] text-slate-400">{bw.team}</div>
                        </td>
                        <td className="py-2 px-2 text-right text-slate-300">{bw.overs}</td>
                        <td className="py-2 px-2 text-right text-slate-300">{bw.runs}</td>
                        <td className="py-2 px-2 text-right font-black text-purple-300">{bw.wickets}</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-300">{bw.econ.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-5 text-xs text-slate-400">
                Match results archived; detailed bowling tables available for scorecards captured.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TEAMS SUB-TAB */}
      {subTab === 'teams' && (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
          {activeSeason.teams.map((tm, idx) => (
            <div
              key={`${tm}-${idx}`}
              className="rounded-xl bg-navy-950/75 border border-white/10 p-4 flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 font-black flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div className="font-black text-white">{tm}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
