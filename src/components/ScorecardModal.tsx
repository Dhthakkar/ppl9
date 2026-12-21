import React, { useState } from 'react';
import { X, Trophy, Flame, ListOrdered, Activity, Award } from 'lucide-react';
import { BattingLine, BowlingLine, BallEvent, Match, PastMatch, Team } from '../types';
import { TeamShield } from './TeamShield';

interface Props {
  match?: Match;
  team1?: Team;
  team2?: Team;
  pastMatch?: PastMatch;
  seasonLabel?: string;
  onSelectPlayer?: (playerName: string) => void;
  onClose: () => void;
}

export const ScorecardModal: React.FC<Props> = ({
  match,
  team1,
  team2,
  pastMatch,
  seasonLabel,
  onSelectPlayer,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'scorecard' | 'commentary'>('scorecard');
  const [activeInnings, setActiveInnings] = useState<1 | 2>(1);

  const isPast = Boolean(pastMatch);
  const title1 = isPast ? pastMatch!.team1 : team1?.name || 'Team 1';
  const title2 = isPast ? pastMatch!.team2 : team2?.name || 'Team 2';
  const matchNo = isPast ? pastMatch!.no : match!.no;
  const stageOrGroup = isPast ? pastMatch!.stage : `Group ${match!.group}`;
  const dateStr = isPast ? pastMatch!.date : match!.date;
  const venueStr = isPast ? pastMatch!.ground : "Eve's Garden, Ahmedabad";

  const t1Runs = isPast ? pastMatch!.t1Runs : match!.t1Runs;
  const t1Wkts = isPast ? pastMatch!.t1Wkts : match!.t1Wkts;
  const t1Overs = isPast ? pastMatch!.t1Overs : match!.t1Overs;
  const t2Runs = isPast ? pastMatch!.t2Runs : match!.t2Runs;
  const t2Wkts = isPast ? pastMatch!.t2Wkts : match!.t2Wkts;
  const t2Overs = isPast ? pastMatch!.t2Overs : match!.t2Overs;

  const t1ScoreDisplay = isPast
    ? pastMatch!.t1Score
    : t1Runs !== null
    ? `${t1Runs}/${t1Wkts}`
    : 'Yet to bat';
  const t2ScoreDisplay = isPast
    ? pastMatch!.t2Score
    : t2Runs !== null
    ? `${t2Runs}/${t2Wkts}`
    : 'Yet to bat';

  const rr1 = t1Runs !== null && t1Overs ? (t1Runs / t1Overs).toFixed(2) : '—';
  const rr2 = t2Runs !== null && t2Overs ? (t2Runs / t2Overs).toFixed(2) : '—';

  const isT1Winner = isPast
    ? pastMatch!.winner === pastMatch!.team1
    : Boolean(team1 && match?.winner === team1.id);
  const isT2Winner = isPast
    ? pastMatch!.winner === pastMatch!.team2
    : Boolean(team2 && match?.winner === team2.id);

  const resultBanner = isPast
    ? pastMatch!.result
    : match?.note ||
      (isT1Winner ? `${title1} won the match` : isT2Winner ? `${title2} won the match` : null);

  const pom = isPast ? pastMatch!.playerOfTheMatch : match?.playerOfTheMatch;
  const topBatter = isPast ? pastMatch!.topBatter : match?.topBatter;
  const topBowler = isPast ? pastMatch!.topBowler : match?.topBowler;
  const fours = isPast ? pastMatch!.fours : match!.fours;
  const sixes = isPast ? pastMatch!.sixes : match!.sixes;

  const inn1Bat: BattingLine[] = (isPast ? pastMatch!.innings1Batting : match?.innings1Batting) || [];
  const inn1Bowl: BowlingLine[] = (isPast ? pastMatch!.innings1Bowling : match?.innings1Bowling) || [];
  const inn2Bat: BattingLine[] = (isPast ? pastMatch!.innings2Batting : match?.innings2Batting) || [];
  const inn2Bowl: BowlingLine[] = (isPast ? pastMatch!.innings2Bowling : match?.innings2Bowling) || [];
  const inn1Extras = isPast ? pastMatch!.innings1Extras : match?.innings1Extras;
  const inn2Extras = isPast ? pastMatch!.innings2Extras : match?.innings2Extras;
  const inn1Fow = (isPast ? pastMatch!.innings1Fow : match?.innings1Fow) || [];
  const inn2Fow = (isPast ? pastMatch!.innings2Fow : match?.innings2Fow) || [];
  const ballByBall: BallEvent[] = (isPast ? pastMatch!.ballByBall : match?.ballByBall) || [];

  const hasDetailedScorecard = inn1Bat.length > 0 || inn2Bat.length > 0;
  const currentBat = activeInnings === 1 ? inn1Bat : inn2Bat;
  const currentBowl = activeInnings === 1 ? inn1Bowl : inn2Bowl;
  const currentExtras = activeInnings === 1 ? inn1Extras : inn2Extras;
  const currentFow = activeInnings === 1 ? inn1Fow : inn2Fow;
  const battingTeamLabel = activeInnings === 1 ? title1 : title2;
  const bowlingTeamLabel = activeInnings === 1 ? title2 : title1;

  const renderPlayerBtn = (name: string) =>
    onSelectPlayer ? (
      <button
        type="button"
        onClick={() => onSelectPlayer(name)}
        className="font-bold text-white hover:text-amber-300 text-left underline decoration-white/20 hover:decoration-amber-400 transition"
      >
        {name}
      </button>
    ) : (
      <span className="font-bold text-white">{name}</span>
    );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2.5 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl glass-card rounded-2xl border border-white/15 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-2 bg-navy-900/70">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
              {seasonLabel && (
                <>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">{seasonLabel}</span>
                  <span>•</span>
                </>
              )}
              <span>
                Match {matchNo} · {stageOrGroup}
              </span>
              <span>•</span>
              <span>{dateStr}</span>
              <span>•</span>
              <span>{venueStr}</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white mt-1">
              {title1} vs {title2}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close scorecard"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Native Tabs: Full Scorecard vs Commentary */}
        <div className="px-4 sm:px-5 pt-2.5 border-b border-white/10 flex gap-2 text-xs">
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
            <span>Key Moments & Commentary</span>
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
          {/* Innings Summary Cards */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div
              className={`rounded-xl p-3.5 border ${
                isT1Winner ? 'bg-amber-500/10 border-amber-400/40' : 'bg-navy-950/75 border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {team1 && <TeamShield team={team1} size={32} />}
                  <div className="min-w-0">
                    <div className="font-black text-white text-sm truncate">{title1}</div>
                    <div className="text-[11px] text-slate-400">1st Innings · RR {rr1}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xl font-black text-white">{t1ScoreDisplay}</div>
                  <div className="text-[11px] text-slate-400">{t1Overs !== null ? `(${t1Overs} ov)` : ''}</div>
                </div>
              </div>
            </div>

            <div
              className={`rounded-xl p-3.5 border ${
                isT2Winner ? 'bg-amber-500/10 border-amber-400/40' : 'bg-navy-950/75 border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {team2 && <TeamShield team={team2} size={32} />}
                  <div className="min-w-0">
                    <div className="font-black text-white text-sm truncate">{title2}</div>
                    <div className="text-[11px] text-slate-400">2nd Innings · RR {rr2}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xl font-black text-white">{t2ScoreDisplay}</div>
                  <div className="text-[11px] text-slate-400">{t2Overs !== null ? `(${t2Overs} ov)` : ''}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Result & Player of the Match Banners */}
          <div className="flex flex-wrap gap-2">
            {resultBanner && (
              <div className="flex-1 min-w-[220px] rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3.5 py-2 flex items-center gap-2 text-emerald-300 font-extrabold">
                <Trophy className="w-4 h-4 shrink-0" />
                <span>{resultBanner}</span>
              </div>
            )}
            {pom && (
              <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2 flex items-center gap-2 text-amber-300 font-extrabold">
                <Award className="w-4 h-4 shrink-0" />
                <span>POTM: {renderPlayerBtn(pom)}</span>
              </div>
            )}
          </div>

          {activeTab === 'scorecard' ? (
            <>
              {/* Quick Highlights Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Top Batter</div>
                  <div className="mt-0.5 truncate">
                    {topBatter ? renderPlayerBtn(topBatter.name) : <span className="font-black text-white">TBA</span>}
                  </div>
                  <div className="text-amber-300 font-bold">
                    {topBatter ? `${topBatter.runs} (${topBatter.balls}b)` : '—'}
                  </div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Top Bowler</div>
                  <div className="mt-0.5 truncate">
                    {topBowler ? renderPlayerBtn(topBowler.name) : <span className="font-black text-white">TBA</span>}
                  </div>
                  <div className="text-purple-300 font-bold">
                    {topBowler ? `${topBowler.wkts}/${topBowler.runs}` : '—'}
                  </div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Match Fours (4s)</div>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">{fours}</div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Match Sixes (6s)</div>
                  <div className="text-xl font-black text-amber-400 mt-0.5">{sixes}</div>
                </div>
              </div>

              {hasDetailedScorecard ? (
                <div className="space-y-4">
                  {/* Innings Switcher */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setActiveInnings(1)}
                      className={`py-2 px-3 rounded-xl font-black text-xs border transition ${
                        activeInnings === 1
                          ? 'bg-amber-500 text-navy-950 border-amber-400'
                          : 'bg-navy-950/75 text-slate-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      1st Inn · {title1} ({t1ScoreDisplay})
                    </button>
                    <button
                      onClick={() => setActiveInnings(2)}
                      className={`py-2 px-3 rounded-xl font-black text-xs border transition ${
                        activeInnings === 2
                          ? 'bg-amber-500 text-navy-950 border-amber-400'
                          : 'bg-navy-950/75 text-slate-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      2nd Inn · {title2} ({t2ScoreDisplay})
                    </button>
                  </div>

                  {/* Batting Table */}
                  {currentBat.length > 0 && (
                    <div className="rounded-xl bg-navy-950/75 border border-white/10 overflow-hidden">
                      <div className="px-3.5 py-2 bg-navy-900/90 font-black text-amber-300 flex items-center justify-between">
                        <span>{battingTeamLabel} · Batting</span>
                        {currentExtras && (
                          <span className="text-[10px] text-slate-300 font-semibold">Extras: {currentExtras}</span>
                        )}
                      </div>
                      <div className="overflow-x-auto">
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
                            {currentBat.map((b, idx) => (
                              <tr key={`${b.name}-${idx}`}>
                                <td className="py-2 px-3">
                                  <div>{renderPlayerBtn(b.name)}</div>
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
                      {currentFow.length > 0 && (
                        <div className="px-3.5 py-2 bg-navy-900/50 border-t border-white/10 text-[11px] text-slate-300">
                          <span className="font-black text-slate-200 mr-1.5">Fall of Wickets:</span>
                          {currentFow.join(' · ')}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bowling Table */}
                  {currentBowl.length > 0 && (
                    <div className="rounded-xl bg-navy-950/75 border border-white/10 overflow-hidden">
                      <div className="px-3.5 py-2 bg-navy-900/90 font-black text-purple-300">
                        {bowlingTeamLabel} · Bowling
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="text-[10px] uppercase text-slate-400 border-b border-white/10">
                            <tr>
                              <th className="py-2 px-3 text-left">Bowler</th>
                              <th className="py-2 px-2 text-right">O</th>
                              <th className="py-2 px-2 text-right">M</th>
                              <th className="py-2 px-2 text-right">R</th>
                              <th className="py-2 px-2 text-right">W</th>
                              <th className="py-2 px-3 text-right">Econ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {currentBowl.map((bw, idx) => {
                              const ovNum = parseFloat(bw.overs || '0');
                              const whole = Math.floor(ovNum);
                              const decOv = whole + Math.round((ovNum - whole) * 10) / 6;
                              const econ = decOv > 0 ? (bw.runs / decOv).toFixed(2) : '0.00';
                              return (
                                <tr key={`${bw.name}-${idx}`}>
                                  <td className="py-2 px-3">{renderPlayerBtn(bw.name)}</td>
                                  <td className="py-2 px-2 text-right text-slate-300">{bw.overs}</td>
                                  <td className="py-2 px-2 text-right text-slate-400">{bw.maidens}</td>
                                  <td className="py-2 px-2 text-right text-slate-200">{bw.runs}</td>
                                  <td className="py-2 px-2 text-right font-black text-purple-300">{bw.wickets}</td>
                                  <td className="py-2 px-3 text-right font-mono text-slate-300">{econ}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-navy-950/75 border border-dashed border-white/15 p-4 text-slate-300">
                  {t1Runs === null
                    ? 'This match is upcoming. Full ball-by-ball and batting/bowling scorecards will appear here once played.'
                    : 'Summary result recorded for this historical match.'}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2">
              {ballByBall.length > 0 ? (
                ballByBall.map((ball, idx) => (
                  <div
                    key={`${ball.over}-${idx}`}
                    className="rounded-xl bg-navy-950/75 border border-white/10 p-3 flex items-start gap-3"
                  >
                    <span className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-mono font-black shrink-0 text-[11px]">
                      {ball.over}
                    </span>
                    <div className="flex-1">
                      <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
                        <span>{ball.batter}</span>
                        <span className="text-slate-500">·</span>
                        <span className="text-emerald-400 font-black">{ball.runs}</span>
                      </div>
                      <div className="text-slate-300 mt-0.5">{ball.commentary}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl bg-navy-950/75 border border-dashed border-white/15 p-5 text-center text-slate-300 space-y-1">
                  <Flame className="w-5 h-5 text-amber-400 mx-auto" />
                  <div className="font-black text-white">Match Commentary</div>
                  <div>Key moments & highlights for {title1} vs {title2} will appear once match scoring begins.</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
