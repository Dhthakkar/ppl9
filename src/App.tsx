import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Trophy,
  Flame,
  Heart,
  MapPin,
  Shield,
  Users,
  BarChart3,
  Calendar,
  ExternalLink,
  Search,
  Lock,
  UserCheck,
  Sparkles,
  Share2,
  Plus,
  X,
  Play,
  Megaphone,
  Award,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { GroupCode, Lang, Match, Pledge, Team, UserSession, ViewId } from './types';
import { I18N } from './i18n/translations';
import { INITIAL_TEAMS, VETERANS_50_PLUS } from './data/teams';
import { ARCHIVE_SEASONS, INITIAL_MATCHES } from './data/matches';
import { INITIAL_PLEDGES } from './data/pledges';
import {
  computeLeaderboards,
  computeSevaTotal,
  computeStandings,
  formatINR,
} from './services/cricketEngine';
import { isSupabaseConfigured } from './services/supabaseClient';
import { TeamShield } from './components/TeamShield';
import { VenueMap } from './components/VenueMap';
import { ScorecardModal } from './components/ScorecardModal';

const STORAGE_KEYS = {
  lang: 'ppl09_lang',
  matches: 'ppl09_matches_v2',
  pledges: 'ppl09_pledges_v2',
  teams: 'ppl09_teams_v2',
  user: 'ppl09_user_v2',
};

const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@SKY_CRICKET_LIVE';
const YOUTUBE_PLAYLIST_URL = 'https://www.youtube.com/playlist?list=PLNBTOFCP4qW4';
const INSTAGRAM_URL = 'https://www.instagram.com/ppl_season_9/';
const CRICHEROES_GROUND_URL = "https://cricheroes.com/cricket-ground-detail/753800/ahmedabad/eve's-garden";
const GAUSHALA_URL = 'https://jalaramgauseva.com/';

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadState<Lang>(STORAGE_KEYS.lang, 'en'));
  const [view, setView] = useState<ViewId>('home');
  const [teams, setTeams] = useState<Team[]>(() => loadState<Team[]>(STORAGE_KEYS.teams, INITIAL_TEAMS));
  const [matches, setMatches] = useState<Match[]>(() => loadState<Match[]>(STORAGE_KEYS.matches, INITIAL_MATCHES));
  const [pledges, setPledges] = useState<Pledge[]>(() => loadState<Pledge[]>(STORAGE_KEYS.pledges, INITIAL_PLEDGES));
  const [user, setUser] = useState<UserSession>(() =>
    loadState<UserSession>(STORAGE_KEYS.user, { mode: 'guest', name: 'Guest', contact: '' })
  );

  // Filters & modals
  const [matchStatusFilter, setMatchStatusFilter] = useState<'all' | 'live' | 'completed' | 'upcoming'>('all');
  const [matchGroupFilter, setMatchGroupFilter] = useState<'ALL' | GroupCode>('ALL');
  const [teamSearch, setTeamSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [scorecardMatchId, setScorecardMatchId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminEditMatchId, setAdminEditMatchId] = useState<string>('M4');
  const [sharePledge, setSharePledge] = useState<Pledge | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Auth form
  const [authTab, setAuthTab] = useState<'phone' | 'email'>('phone');
  const [authName, setAuthName] = useState('');
  const [authContact, setAuthContact] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Pledge form
  const [donorName, setDonorName] = useState('');
  const [donorRelation, setDonorRelation] = useState('');
  const [targetType, setTargetType] = useState<'player' | 'team' | 'match'>('player');
  const [targetName, setTargetName] = useState('Parth Tanna (Gaumata XI)');
  const [triggerEvent, setTriggerEvent] = useState('Every Boundary (4)');
  const [pledgeAmount, setPledgeAmount] = useState('501');

  const t = I18N[lang];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.pledges, JSON.stringify(pledges));
  }, [pledges]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.teams, JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const teamMap = useMemo(() => {
    const map: Record<string, Team> = {};
    teams.forEach((tm) => {
      map[tm.id] = tm;
    });
    return map;
  }, [teams]);

  const standings = useMemo(() => computeStandings(teams, matches), [teams, matches]);
  const sevaTotal = useMemo(() => computeSevaTotal(pledges), [pledges]);
  const leaderboards = useMemo(() => computeLeaderboards(matches), [matches]);

  const allPlayerOptions = useMemo(() => {
    const list: string[] = [];
    teams.forEach((tm) => {
      tm.players.forEach((p) => list.push(`${p.name} (${tm.name})`));
    });
    return list;
  }, [teams]);

  const topAuctionBuys = useMemo(() => {
    const rows: { name: string; team: string; role: string; price: number }[] = [];
    teams.forEach((tm) => {
      tm.players.forEach((p) => {
        if (p.price > 0) rows.push({ name: p.name, team: tm.name, role: p.role, price: p.price });
      });
    });
    return rows.sort((a, b) => b.price - a.price).slice(0, 10);
  }, [teams]);

  const spendChartData = useMemo(() => {
    return teams
      .filter((tm) => tm.players.length > 0)
      .map((tm) => ({
        name: tm.short,
        fullName: tm.name,
        spend: tm.players.reduce((s, p) => s + p.price, 0),
      }))
      .sort((a, b) => b.spend - a.spend);
  }, [teams]);

  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      if (matchStatusFilter !== 'all' && m.status !== matchStatusFilter) return false;
      if (matchGroupFilter !== 'ALL' && m.group !== matchGroupFilter) return false;
      return true;
    });
  }, [matches, matchStatusFilter, matchGroupFilter]);

  const filteredTeams = useMemo(() => {
    const q = teamSearch.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (tm) =>
        tm.name.toLowerCase().includes(q) ||
        tm.short.toLowerCase().includes(q) ||
        tm.players.some((p) => p.name.toLowerCase().includes(q))
    );
  }, [teams, teamSearch]);

  const activeScorecardMatch = useMemo(
    () => matches.find((m) => m.id === scorecardMatchId) || null,
    [matches, scorecardMatchId]
  );

  const handleAnnouncePledge = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Math.max(51, Number(pledgeAmount) || 0);
    const cleanDonor = donorName.trim() || (user.mode !== 'guest' ? user.name : 'Parkar Well-Wisher');
    const newPledge: Pledge = {
      id: `P-${Date.now()}`,
      donor: cleanDonor,
      relation: donorRelation.trim() || 'Ahmedabad',
      targetType,
      targetName: targetType === 'match' ? 'Any PPL 09 Match' : targetName,
      trigger: triggerEvent,
      amount: amountNum,
      hits: 1,
      isSample: false,
      time: 'Just now',
    };
    setPledges((prev) => [newPledge, ...prev]);
    setDonorName('');
    setDonorRelation('');
    showToast(
      lang === 'gu'
        ? `ખુશીની ગૌસેવા જાહેર થઈ! ${formatINR(amountNum)} શ્રી જલારામ ગૌશાળા માટે ઉમેરાયા.`
        : `Celebration pledge live! ${formatINR(amountNum)} added for Shree Jalaram Gaushala.`
    );
  };

  const incrementPledgeHit = (id: string) => {
    setPledges((prev) => prev.map((p) => (p.id === id ? { ...p, hits: p.hits + 1 } : p)));
    showToast(lang === 'gu' ? '+૧ હિટ ઉમેરાયું! ગૌશાળા કુલ અપડેટ થયું.' : '+1 Hit recorded! Gaushala total updated.');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (!authContact.trim()) return;
      setOtpSent(true);
      showToast(lang === 'gu' ? 'ડેમો OTP મોકલાયો: 123456' : 'Demo OTP sent: 123456 (configure Supabase for live SMS/Email)');
      return;
    }
    if (otpCode.trim().length < 4) return;
    setUser({
      mode: authTab,
      name: authName.trim() || 'Parkar Member',
      contact: authContact.trim(),
    });
    setShowAuthModal(false);
    setOtpSent(false);
    setOtpCode('');
    showToast(lang === 'gu' ? 'સફળતાપૂર્વક લોગિન થયું!' : 'Signed in successfully!');
  };

  const handleAdminUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPinInput.trim() === '2026') {
      setAdminUnlocked(true);
      showToast('Committee Admin unlocked (demo PIN 2026)');
    } else {
      showToast('Invalid PIN. Demo Committee PIN is 2026.');
    }
  };

  const handleAdminScoreSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const status = fd.get('status') as Match['status'];
    const t1Runs = fd.get('t1Runs') ? Number(fd.get('t1Runs')) : null;
    const t1Wkts = fd.get('t1Wkts') ? Number(fd.get('t1Wkts')) : null;
    const t1Overs = fd.get('t1Overs') ? Number(fd.get('t1Overs')) : null;
    const t2Runs = fd.get('t2Runs') ? Number(fd.get('t2Runs')) : null;
    const t2Wkts = fd.get('t2Wkts') ? Number(fd.get('t2Wkts')) : null;
    const t2Overs = fd.get('t2Overs') ? Number(fd.get('t2Overs')) : null;
    const winnerVal = (fd.get('winner') as string) || null;
    const fours = Number(fd.get('fours') || 0);
    const sixes = Number(fd.get('sixes') || 0);

    setMatches((prev) =>
      prev.map((m) =>
        m.id === adminEditMatchId
          ? {
              ...m,
              status,
              t1Runs,
              t1Wkts,
              t1Overs,
              t2Runs,
              t2Wkts,
              t2Overs,
              winner: winnerVal || null,
              fours,
              sixes,
            }
          : m
      )
    );
    showToast('Match scorecard saved! Points table & NRR recalculated automatically.');
  };

  const openAdminForMatch = (matchId: string) => {
    setScorecardMatchId(null);
    setAdminEditMatchId(matchId);
    setShowAdminModal(true);
  };

  const copyShareText = (p: Pledge) => {
    const total = p.amount * p.hits;
    const text = `🏏 PPL 09 — Khushi ni Seva! 🐄\n${p.donor} (${p.relation}) announced ${formatINR(p.amount)} per ${p.trigger} for ${p.targetName}!\nLive Hits: ${p.hits} → Total Seva: ${formatINR(total)} for Shree Jalaram Gaushala, Bhabhar.\nRamse Parkar... Jitse Parkar...`;
    navigator.clipboard?.writeText(text);
    showToast(lang === 'gu' ? 'WhatsApp મેસેજ કોપી થયો!' : 'WhatsApp celebration text copied!');
  };

  const navItems: { id: ViewId; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.navHome, icon: <Flame className="w-4 h-4" /> },
    { id: 'matches', label: t.navMatches, icon: <Calendar className="w-4 h-4" /> },
    { id: 'standings', label: t.navStandings, icon: <Trophy className="w-4 h-4" /> },
    { id: 'teams', label: t.navTeams, icon: <Users className="w-4 h-4" /> },
    { id: 'stats', label: t.navStats, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'seva', label: t.navSeva, icon: <Heart className="w-4 h-4" /> },
    { id: 'committee', label: t.navCommittee, icon: <Shield className="w-4 h-4" /> },
  ];

  const editMatchObj = matches.find((m) => m.id === adminEditMatchId) || matches[0];

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 pb-20 md:pb-10">
      {/* Top Gaushala Seva Ticker */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 text-navy-950 text-xs font-extrabold py-1.5 px-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-navy-950 text-amber-400 text-[10px] uppercase tracking-wider">
              <Heart className="w-3 h-3 fill-amber-400" /> {t.tickerBadge}
            </span>
            <span>
              Shree Jalaram Gaushala, Bhabhar: <strong>{formatINR(sevaTotal)}</strong> ({Math.floor(sevaTotal / 50)} {t.gaumataDays})
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px]">
            <span>{t.slogan}</span>
            <button onClick={() => setView('seva')} className="underline font-black">
              {t.heroPledgeBtn} →
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-navy-950/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-3">
          <button onClick={() => setView('home')} className="flex items-center gap-2.5 text-left">
            <img
              src="./images/trophy-emblem.jpg"
              alt="PPL 09 Emblem"
              className="w-10 h-10 rounded-xl object-cover border border-amber-400/50 shadow-lg"
            />
            <div>
              <div className="text-sm sm:text-base font-black tracking-tight text-white leading-none">
                PPL <span className="text-amber-400">09</span>
              </div>
              <div className="text-[10px] font-bold text-amber-300/90">{t.slogan}</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
                  view === item.id
                    ? 'bg-amber-500 text-navy-950 shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Bilingual Toggle */}
            <div className="inline-flex rounded-xl bg-navy-900 border border-white/15 p-0.5 text-xs font-extrabold">
              <button
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-lg transition ${lang === 'en' ? 'bg-amber-500 text-navy-950' : 'text-slate-300'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('gu')}
                className={`px-2.5 py-1 rounded-lg transition ${lang === 'gu' ? 'bg-amber-500 text-navy-950' : 'text-slate-300'}`}
              >
                ગુજરાતી
              </button>
            </div>

            <button
              onClick={() => setShowAuthModal(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>{user.mode === 'guest' ? t.guestSignIn : user.name}</span>
            </button>

            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-xs font-extrabold text-indigo-200"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.committeeBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-5 py-6 space-y-8">
        {/* HOME VIEW */}
        {view === 'home' && (
          <>
            {/* Stadium Hero */}
            <section className="relative rounded-3xl overflow-hidden border border-amber-400/30 shadow-2xl">
              <img
                src="./images/hero-day-night.jpg"
                alt="PPL 09 Day-Night Stadium"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="relative z-10 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-900/60 p-6 sm:p-10 grid lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-extrabold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.heroTag}</span>
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                    {t.heroTitle} <span className="text-amber-400">09</span>
                  </h1>
                  <p className="text-sm sm:text-base text-slate-200 font-medium max-w-2xl">{t.heroSubtitle}</p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <a
                      href={YOUTUBE_PLAYLIST_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-black text-sm shadow-lg transition"
                    >
                      <Play className="w-4 h-4 fill-navy-950" />
                      <span>{t.heroWatchBtn}</span>
                    </a>
                    <button
                      onClick={() => setView('seva')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-extrabold text-sm transition"
                    >
                      <Heart className="w-4 h-4" />
                      <span>{t.heroPledgeBtn}</span>
                    </button>
                    <button
                      onClick={() => setView('committee')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm transition"
                    >
                      <MapPin className="w-4 h-4 text-amber-400" />
                      <span>{t.venueMapBtn}</span>
                    </button>
                  </div>
                </div>

                {/* Live Gaushala Counter Card */}
                <div className="lg:col-span-5 glass-card rounded-2xl p-5 border border-amber-400/35 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      {t.heroSevaLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                      LIVE
                    </span>
                  </div>
                  <div className="text-4xl font-black text-white">{formatINR(sevaTotal)}</div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-navy-950/70 p-3 border border-white/10">
                      <div className="text-lg font-black text-amber-400">{Math.floor(sevaTotal / 50)}</div>
                      <div className="text-slate-300">{t.gaumataDays}</div>
                    </div>
                    <div className="rounded-xl bg-navy-950/70 p-3 border border-white/10">
                      <div className="text-lg font-black text-emerald-400">{pledges.length}</div>
                      <div className="text-slate-300">{t.pledgesActive}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1">
                    <span>{t.rescueLine}</span>
                    <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                      <Database className="w-3 h-3" />
                      {isSupabaseConfigured ? 'Supabase Live' : 'Local Edge Cache'}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Sponsor & Future Ad Strip */}
            <section className="glass-card rounded-2xl p-4 border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  {t.sponsorStripTitle}
                </span>
                <button onClick={() => setView('committee')} className="text-xs font-extrabold text-amber-400 hover:underline">
                  {t.sponsorBecome} →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {[
                  { title: 'Title Sponsor Slot', sub: 'Header + Jersey + Live Overlay' },
                  { title: 'Powered By Partner', sub: 'Scorecard & Points Table Banner' },
                  { title: 'Gaushala Seva Partner', sub: 'Matched Boundary Contributions' },
                  { title: 'Local Business Ad Slot', sub: t.adSlotLabel },
                ].map((slot) => (
                  <div key={slot.title} className="rounded-xl bg-navy-950/70 border border-dashed border-amber-400/30 p-3">
                    <div className="font-black text-amber-300">{slot.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{slot.sub}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Broadcast Theater */}
            <section className="grid lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 glass-card rounded-2xl p-5 border border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-black text-white">{t.liveTheaterTitle}</h2>
                    <p className="text-xs text-slate-400">{t.liveTheaterSub}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-300 text-[11px] font-black">
                    HD LIVE
                  </span>
                </div>
                <div className="relative rounded-2xl overflow-hidden border border-white/15 aspect-video bg-navy-950">
                  <img
                    src="./images/match-action.jpg"
                    alt="PPL 09 Live Match Action"
                    className="w-full h-full object-cover opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent flex flex-col items-center justify-center p-5 text-center">
                    <a
                      href={YOUTUBE_PLAYLIST_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-16 h-16 rounded-full bg-amber-500 hover:bg-amber-400 text-navy-950 flex items-center justify-center shadow-2xl transition transform hover:scale-105"
                    >
                      <Play className="w-7 h-7 fill-navy-950 ml-0.5" />
                    </a>
                    <div className="mt-3 font-black text-white text-base">
                      SKY CRICKET LIVE · Official PPL Season 9 Playlist
                    </div>
                    <div className="text-xs text-slate-300 mt-1">
                      Opening Ceremony · Match 1 · Match 2 · Match 3 · Live Day–Night Coverage
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <a
                    href={YOUTUBE_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600/25 hover:bg-red-600/35 border border-red-500/40 text-red-200 font-bold"
                  >
                    <span>{t.openYoutube}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-pink-600/25 hover:bg-pink-600/35 border border-pink-500/40 text-pink-200 font-bold"
                  >
                    <span>{t.openInsta}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={CRICHEROES_GROUND_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold"
                  >
                    <span>{t.openCricHeroes}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Featured Match Center */}
              <div className="lg:col-span-5 glass-card rounded-2xl p-5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white">{t.featuredMatches}</h2>
                  <button onClick={() => setView('matches')} className="text-xs font-extrabold text-amber-400 hover:underline">
                    {t.viewAllMatches} →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {matches.slice(0, 4).map((m) => {
                    const t1 = teamMap[m.team1];
                    const t2 = teamMap[m.team2];
                    if (!t1 || !t2) return null;
                    return (
                      <div
                        key={m.id}
                        className="rounded-xl bg-navy-950/75 border border-white/10 p-3.5 space-y-2 hover:border-amber-400/40 transition"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-400">
                            Match {m.no} · Group {m.group} · {m.date}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-black uppercase text-[10px] ${
                              m.status === 'live'
                                ? 'bg-red-500/20 text-red-300'
                                : m.status === 'completed'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-700/60 text-slate-300'
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-bold text-white">
                              <TeamShield team={t1} size={22} />
                              <span>{t1.name}</span>
                            </div>
                            <span className="font-black text-white">
                              {m.t1Runs !== null ? `${m.t1Runs}/${m.t1Wkts} (${m.t1Overs})` : '—'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-bold text-white">
                              <TeamShield team={t2} size={22} />
                              <span>{t2.name}</span>
                            </div>
                            <span className="font-black text-white">
                              {m.t2Runs !== null ? `${m.t2Runs}/${m.t2Wkts} (${m.t2Overs})` : '—'}
                            </span>
                          </div>
                        </div>
                        <div className="pt-1 border-t border-white/5 flex items-center justify-between text-[11px]">
                          <span className="text-amber-300 font-bold truncate">
                            {m.note || (m.winner ? `${teamMap[m.winner]?.name} won` : "Eve's Garden · 15 Overs")}
                          </span>
                          <button
                            onClick={() => setScorecardMatchId(m.id)}
                            className="font-extrabold text-amber-400 hover:text-amber-300 shrink-0 ml-2"
                          >
                            Scorecard →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Community Spirit */}
            <section className="glass-card rounded-2xl p-5 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg font-black text-white">{t.communitySpiritTitle}</h2>
                <p className="text-xs sm:text-sm text-slate-300">{t.communitySpiritDesc}</p>
              </div>
              <div className="flex gap-3 shrink-0">
                <div className="rounded-xl bg-navy-950/80 border border-amber-400/30 px-4 py-2.5 text-center">
                  <div className="text-xl font-black text-amber-400">103</div>
                  <div className="text-[11px] text-slate-300">Youth (15–30)</div>
                </div>
                <div className="rounded-xl bg-navy-950/80 border border-emerald-400/30 px-4 py-2.5 text-center">
                  <div className="text-xl font-black text-emerald-400">9</div>
                  <div className="text-[11px] text-slate-300">Veterans (50+)</div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* MATCHES & BRACKET VIEW */}
        {view === 'matches' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-black text-white">{t.matchesTitle}</h1>
              <div className="flex flex-wrap gap-2 text-xs">
                {(['all', 'live', 'completed', 'upcoming'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setMatchStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl font-extrabold capitalize ${
                      matchStatusFilter === st ? 'bg-amber-500 text-navy-950' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <select
                  value={matchGroupFilter}
                  onChange={(e) => setMatchGroupFilter(e.target.value as 'ALL' | GroupCode)}
                  className="px-3 py-1.5 rounded-xl bg-navy-900 border border-white/15 text-white font-bold"
                >
                  <option value="ALL">{t.allGroups}</option>
                  {(['A', 'B', 'C', 'D'] as GroupCode[]).map((g) => (
                    <option key={g} value={g}>
                      {t.group} {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMatches.map((m) => {
                const t1 = teamMap[m.team1];
                const t2 = teamMap[m.team2];
                if (!t1 || !t2) return null;
                return (
                  <div key={m.id} className="glass-card rounded-2xl p-4 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-amber-400">
                        Match {m.no} · Group {m.group}
                      </span>
                      <span className="text-slate-400 font-bold">{m.date}</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-white">
                          <TeamShield team={t1} size={26} />
                          <span>{t1.name}</span>
                        </div>
                        <span className="font-black text-white">
                          {m.t1Runs !== null ? `${m.t1Runs}/${m.t1Wkts} (${m.t1Overs})` : 'TBA'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-white">
                          <TeamShield team={t2} size={26} />
                          <span>{t2.name}</span>
                        </div>
                        <span className="font-black text-white">
                          {m.t2Runs !== null ? `${m.t2Runs}/${m.t2Wkts} (${m.t2Overs})` : 'TBA'}
                        </span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-slate-300 truncate">
                        {m.winner ? `${teamMap[m.winner]?.name} won` : m.note || '15 Overs Day–Night'}
                      </span>
                      <button
                        onClick={() => setScorecardMatchId(m.id)}
                        className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-extrabold text-[11px] shrink-0"
                      >
                        Scorecard →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Knockout Bracket */}
            <div className="glass-card rounded-2xl p-5 border border-amber-400/25 space-y-4">
              <h2 className="text-lg font-black text-amber-400">{t.knockoutBracket}</h2>
              <div className="grid md:grid-cols-3 gap-4 text-xs">
                <div className="space-y-2">
                  <div className="font-black text-white uppercase tracking-wider">{t.qf}</div>
                  {[
                    `QF 1: ${standings.A[0]?.team.name || 'A1'} vs ${standings.B[1]?.team.name || 'B2'}`,
                    `QF 2: ${standings.B[0]?.team.name || 'B1'} vs ${standings.A[1]?.team.name || 'A2'}`,
                    `QF 3: ${standings.C[0]?.team.name || 'C1'} vs ${standings.D[1]?.team.name || 'D2'}`,
                    `QF 4: ${standings.D[0]?.team.name || 'D1'} vs ${standings.C[1]?.team.name || 'C2'}`,
                  ].map((line) => (
                    <div key={line} className="rounded-xl bg-navy-950/75 border border-white/10 p-3 font-bold text-slate-200">
                      {line}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="font-black text-white uppercase tracking-wider">{t.sf}</div>
                  <div className="rounded-xl bg-navy-950/75 border border-white/10 p-4 font-bold text-slate-200">
                    SF 1: {t.winnerOf} QF 1 vs {t.winnerOf} QF 3
                  </div>
                  <div className="rounded-xl bg-navy-950/75 border border-white/10 p-4 font-bold text-slate-200">
                    SF 2: {t.winnerOf} QF 2 vs {t.winnerOf} QF 4
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="font-black text-amber-400 uppercase tracking-wider">{t.final}</div>
                  <div className="rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-500/15 border border-amber-400/50 p-5 text-center space-y-2">
                    <Trophy className="w-8 h-8 text-amber-400 mx-auto" />
                    <div className="font-black text-white text-sm">PPL 09 Grand Final</div>
                    <div className="text-slate-300">SF 1 Winner vs SF 2 Winner · Dec 27, 2026</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STANDINGS VIEW */}
        {view === 'standings' && (
          <section className="space-y-5">
            <div>
              <h1 className="text-2xl font-black text-white">{t.standingsTitle}</h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.standingsSub}</p>
            </div>
            <div className="grid lg:grid-cols-2 gap-5">
              {(['A', 'B', 'C', 'D'] as GroupCode[]).map((g) => (
                <div key={g} className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                  <div className="px-4 py-3 bg-navy-900/90 border-b border-white/10 flex items-center justify-between">
                    <span className="font-black text-amber-400 text-sm">
                      {t.group} {g}
                    </span>
                    <span className="text-[11px] text-slate-400 font-bold">Top 2 → Quarterfinals</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-navy-950/60 text-slate-400 uppercase text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3 text-left">{t.pos}</th>
                          <th className="py-2.5 px-3 text-left">{t.team}</th>
                          <th className="py-2.5 px-2 text-center">{t.played}</th>
                          <th className="py-2.5 px-2 text-center">{t.won}</th>
                          <th className="py-2.5 px-2 text-center">{t.lost}</th>
                          <th className="py-2.5 px-2 text-center">{t.pts}</th>
                          <th className="py-2.5 px-2 text-right">{t.nrr}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {standings[g].map((row, idx) => (
                          <tr key={row.team.id} className={idx < 2 ? 'bg-emerald-500/5' : ''}>
                            <td className="py-2.5 px-3 font-black text-slate-300">{idx + 1}</td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2 font-bold text-white">
                                <TeamShield team={row.team} size={22} />
                                <span>{row.team.name}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-center text-slate-300">{row.m}</td>
                            <td className="py-2.5 px-2 text-center text-emerald-400 font-bold">{row.w}</td>
                            <td className="py-2.5 px-2 text-center text-rose-400">{row.l}</td>
                            <td className="py-2.5 px-2 text-center font-black text-amber-400">{row.pts}</td>
                            <td className="py-2.5 px-2 text-right font-mono text-slate-300">
                              {row.nrr >= 0 ? `+${row.nrr.toFixed(3)}` : row.nrr.toFixed(3)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TEAMS VIEW */}
        {view === 'teams' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black text-white">{t.teamsTitle}</h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.teamsSub}</p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={teamSearch}
                  onChange={(e) => setTeamSearch(e.target.value)}
                  placeholder={t.searchTeamsPlaceholder}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-900 border border-white/15 text-xs text-white placeholder-slate-400"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredTeams.map((tm) => {
                const spend = tm.players.reduce((s, p) => s + p.price, 0);
                const topBuy = [...tm.players].sort((a, b) => b.price - a.price)[0];
                return (
                  <button
                    key={tm.id}
                    onClick={() => setSelectedTeam(tm)}
                    className="text-left glass-card rounded-2xl p-4 border border-white/10 hover:border-amber-400/50 transition space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <TeamShield team={tm} size={42} />
                      <div className="min-w-0">
                        <div className="font-black text-white text-sm truncate">{tm.name}</div>
                        <div className="text-[11px] text-amber-300 font-bold">
                          Group {tm.group} · {tm.motto}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/10">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          tm.players.length > 0
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-700/60 text-slate-300'
                        }`}
                      >
                        {tm.players.length > 0 ? t.squadLoaded : t.awaitingSheet}
                      </span>
                      {spend > 0 && <span className="font-black text-amber-400">{formatINR(spend)}</span>}
                    </div>
                    {topBuy && topBuy.price > 0 && (
                      <div className="text-[11px] text-slate-300 truncate">
                        {t.starBuy}: <strong className="text-white">{topBuy.name}</strong> ({formatINR(topBuy.price)})
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Veterans 50+ Honor List */}
            <div className="glass-card rounded-2xl p-5 border border-amber-400/25 space-y-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-black text-white">{t.veteransTitle}</h2>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
                {VETERANS_50_PLUS.map((v) => (
                  <div key={v.name} className="rounded-xl bg-navy-950/75 border border-white/10 p-3 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">{v.name}</div>
                      <div className="text-[11px] text-slate-400">{v.city}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-black">Age {v.age}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* STATS & ARCHIVE VIEW */}
        {view === 'stats' && (
          <section className="space-y-6">
            <div>
              <h1 className="text-2xl font-black text-white">{t.statsTitle}</h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.statsSub}</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-2xl bg-gradient-to-br from-orange-500/25 to-navy-900 border border-orange-400/40 p-4">
                <div className="text-[11px] font-black uppercase text-orange-300">{t.orangeCap}</div>
                <div className="text-xl font-black text-white mt-1">{leaderboards.topBat[0]}</div>
                <div className="text-orange-300 font-extrabold mt-0.5">{leaderboards.topBat[1]} Runs</div>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-purple-500/25 to-navy-900 border border-purple-400/40 p-4">
                <div className="text-[11px] font-black uppercase text-purple-300">{t.purpleCap}</div>
                <div className="text-xl font-black text-white mt-1">{leaderboards.topBowl[0]}</div>
                <div className="text-purple-300 font-extrabold mt-0.5">{leaderboards.topBowl[1]} Wickets</div>
              </div>
              <div className="rounded-2xl bg-navy-900/90 border border-white/10 p-4">
                <div className="text-[11px] font-black uppercase text-amber-300">{t.mostSixes}</div>
                <div className="text-2xl font-black text-white mt-1">{leaderboards.totalSixes}</div>
                <div className="text-slate-400">Tournament Sixes Logged</div>
              </div>
              <div className="rounded-2xl bg-navy-900/90 border border-white/10 p-4">
                <div className="text-[11px] font-black uppercase text-emerald-300">{t.mostFours}</div>
                <div className="text-2xl font-black text-white mt-1">{leaderboards.totalFours}</div>
                <div className="text-slate-400">Tournament Fours Logged</div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-5">
              <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
                <h2 className="text-base font-black text-white">{t.teamSpendChart}</h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={spendChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0F1B3D', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12 }}
                        formatter={(val: number) => formatINR(val)}
                      />
                      <Bar dataKey="spend" fill="#F59E0B" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
                <h2 className="text-base font-black text-white">{t.topAuctionBuys}</h2>
                <div className="space-y-2 text-xs max-h-64 overflow-y-auto pr-1">
                  {topAuctionBuys.map((p, idx) => (
                    <div key={`${p.name}-${p.team}`} className="flex items-center justify-between rounded-xl bg-navy-950/75 px-3 py-2 border border-white/5">
                      <div>
                        <span className="font-black text-amber-400 mr-2">#{idx + 1}</span>
                        <span className="font-bold text-white">{p.name}</span>
                        <span className="text-slate-400 ml-2">({p.team})</span>
                      </div>
                      <span className="font-black text-emerald-400">{formatINR(p.price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Multi-Season Archive */}
            <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
              <h2 className="text-base font-black text-white">PPL Multi-Season Permanent Archive</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {ARCHIVE_SEASONS.map((s) => (
                  <div key={s.id} className="rounded-xl bg-navy-950/75 border border-white/10 p-3.5 space-y-1">
                    <div className="font-black text-amber-400">{s.label}</div>
                    <div className="text-slate-300">{s.venue}</div>
                    <div className="text-slate-400">
                      {s.teams} Teams · {s.matches} Matches · <strong className="text-emerald-400">{s.status}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* GAUSHALA SEVA VIEW */}
        {view === 'seva' && (
          <section className="space-y-6">
            <div className="relative rounded-3xl overflow-hidden border border-emerald-400/35">
              <img
                src="./images/jalaram-gaushala.jpg"
                alt="Shree Jalaram Gaushala, Bhabhar"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="relative z-10 bg-gradient-to-r from-navy-950/95 via-navy-950/85 to-emerald-950/60 p-6 sm:p-8 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold">
                  <Heart className="w-3.5 h-3.5" /> {t.sevaHeroTag}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-white">{t.sevaHeroTitle}</h1>
                <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">{t.sevaHeroSub}</p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  <a
                    href={GAUSHALA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-black"
                  >
                    <span>jalaramgauseva.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 font-bold text-amber-300">
                    {t.rescueLine}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-5">
              {/* Announce Pledge Form */}
              <form onSubmit={handleAnnouncePledge} className="lg:col-span-5 glass-card rounded-2xl p-5 border border-amber-400/30 space-y-3 text-xs">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-amber-400" />
                  <h2 className="text-base font-black text-white">{t.sevaAnnounceTitle}</h2>
                </div>
                <p className="text-slate-400">{t.sevaAnnounceSub}</p>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">{t.donorNameLabel}</label>
                  <input
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="e.g. Rajeshbhai Thakkar"
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">{t.donorRelationLabel}</label>
                  <input
                    value={donorRelation}
                    onChange={(e) => setDonorRelation(e.target.value)}
                    placeholder="e.g. Brother / Ahmedabad"
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(['player', 'team', 'match'] as const).map((tp) => (
                    <button
                      type="button"
                      key={tp}
                      onClick={() => {
                        setTargetType(tp);
                        if (tp === 'team') setTargetName(teams[0].name);
                        if (tp === 'player') setTargetName(allPlayerOptions[0] || 'Parth Tanna');
                      }}
                      className={`py-2 rounded-xl font-extrabold ${
                        targetType === tp ? 'bg-amber-500 text-navy-950' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {tp === 'player' ? t.targetPlayer : tp === 'team' ? t.targetTeam : t.targetMatch}
                    </button>
                  ))}
                </div>

                {targetType !== 'match' && (
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">{t.selectTargetLabel}</label>
                    <select
                      value={targetName}
                      onChange={(e) => setTargetName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
                    >
                      {targetType === 'player'
                        ? allPlayerOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))
                        : teams.map((tm) => (
                            <option key={tm.id} value={tm.name}>
                              {tm.name}
                            </option>
                          ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">{t.triggerLabel}</label>
                    <select
                      value={triggerEvent}
                      onChange={(e) => setTriggerEvent(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
                    >
                      <option>Every Boundary (4)</option>
                      <option>Every Six (6)</option>
                      <option>Every Wicket</option>
                      <option>Every Catch / Stumping</option>
                      <option>Every Fifty (50+)</option>
                      <option>Match Win</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">{t.amountLabel}</label>
                    <input
                      type="number"
                      min={51}
                      required
                      value={pledgeAmount}
                      onChange={(e) => setPledgeAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white font-bold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-black text-sm transition"
                >
                  {t.announceBtn}
                </button>
              </form>

              {/* Live Pledge Wall */}
              <div className="lg:col-span-7 glass-card rounded-2xl p-5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-black text-white">{t.livePledgeWall}</h2>
                    <p className="text-xs text-slate-400">{t.livePledgeWallSub}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-emerald-400">{formatINR(sevaTotal)}</div>
                    <div className="text-[10px] text-slate-400">Live Seva Total</div>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {pledges.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl bg-navy-950/75 border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-white">{p.donor}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                            {p.isSample ? t.sampleBadge : t.liveBadge}
                          </span>
                        </div>
                        <div className="text-slate-300">
                          <strong className="text-amber-300">{formatINR(p.amount)}</strong> on <strong>{p.trigger}</strong> for{' '}
                          <strong className="text-white">{p.targetName}</strong>
                        </div>
                        <div className="text-[11px] text-emerald-400 font-bold">
                          {p.hits} hits × {formatINR(p.amount)} = {formatINR(p.hits * p.amount)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => incrementPledgeHit(p.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-black"
                        >
                          <Plus className="w-3.5 h-3.5" /> {t.hitBtn}
                        </button>
                        <button
                          onClick={() => setSharePledge(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-bold"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* COMMITTEE & VENUE VIEW */}
        {view === 'committee' && (
          <section className="space-y-6">
            <h1 className="text-2xl font-black text-white">{t.committeeTitle}</h1>
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3 text-xs">
                <h2 className="text-base font-black text-amber-400">{t.venueTitle}</h2>
                <p className="text-slate-300">
                  <strong>Eve's Garden Cricket Ground</strong> · XFF2+64C, Narmada Canal Rd, Ahmedabad, Gujarat 382421 · 4.8★ (530 reviews) · Floodlights, Drinking Water & Washrooms.
                </p>
                <VenueMap lang={lang} />
              </div>

              <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4 text-xs">
                <h2 className="text-base font-black text-amber-400">{t.formatTitle}</h2>
                <ul className="space-y-2 text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>16 Teams divided into 4 Groups (A, B, C, D) · 13 Players/Team = 208 Players total.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>23 Matches total: 16 League (2/team) → 4 Quarterfinals (Top 2/group) → 2 Semifinals → 1 Grand Final.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Day–Night 15 Overs Tennis Ball · Dec 17–27, 2026 · Organized by Parkar Yuva Mandal & PPL 09 Committee.</span>
                  </li>
                </ul>

                <div className="rounded-xl bg-indigo-500/15 border border-indigo-400/35 p-4 space-y-2">
                  <div className="font-black text-indigo-200 text-sm">{t.adminStudioTitle}</div>
                  <p className="text-slate-300">
                    Update match scores, verify Gaushala pledges, and auto-recalculate NRR & Points Tables in 60 seconds.
                  </p>
                  <button
                    onClick={() => setShowAdminModal(true)}
                    className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-black"
                  >
                    {t.openAdminStudio}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-navy-950/95 backdrop-blur-md border-t border-white/10 px-1 py-1.5 grid grid-cols-7 gap-0.5">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-bold ${
              view === item.id ? 'text-amber-400 bg-white/5' : 'text-slate-400'
            }`}
          >
            {item.icon}
            <span className="mt-0.5 truncate max-w-full">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* PUBLIC SCORECARD MODAL */}
      {activeScorecardMatch && teamMap[activeScorecardMatch.team1] && teamMap[activeScorecardMatch.team2] && (
        <ScorecardModal
          match={activeScorecardMatch}
          team1={teamMap[activeScorecardMatch.team1]}
          team2={teamMap[activeScorecardMatch.team2]}
          onClose={() => setScorecardMatchId(null)}
          onEditAdmin={() => openAdminForMatch(activeScorecardMatch.id)}
        />
      )}

      {/* TEAM SQUAD MODAL */}
      {selectedTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setSelectedTeam(null)}>
          <div className="w-full max-w-xl glass-card rounded-2xl border border-white/15 p-5 space-y-4 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TeamShield team={selectedTeam} size={44} />
                <div>
                  <h3 className="text-lg font-black text-white">{selectedTeam.name}</h3>
                  <div className="text-xs text-amber-300 font-bold">
                    Group {selectedTeam.group} · {selectedTeam.motto}
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedTeam(null)} className="p-1.5 rounded-lg bg-white/10 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedTeam.players.length > 0 ? (
              <div className="space-y-1.5 text-xs">
                {selectedTeam.players.map((p, idx) => (
                  <div key={p.name} className="flex items-center justify-between rounded-xl bg-navy-950/75 px-3 py-2 border border-white/5">
                    <div>
                      <span className="text-slate-400 mr-2">{idx + 1}.</span>
                      <span className="font-bold text-white">{p.name}</span>
                      <span className="text-slate-400 ml-2">· {p.role}</span>
                    </div>
                    <span className="font-black text-amber-400">{p.price > 0 ? formatINR(p.price) : 'Icon'}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-navy-950/75 p-4 text-xs text-slate-300">
                Team verified on CricHeroes Eve's Garden fixtures. Upload auction sheet in Committee Admin to populate all 13 players.
              </div>
            )}
          </div>
        </div>
      )}

      {/* AUTH MODAL (Phone OTP / Email / Guest) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setShowAuthModal(false)}>
          <form onSubmit={handleAuthSubmit} className="w-full max-w-md glass-card rounded-2xl border border-white/15 p-5 space-y-4 text-xs" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">{t.authTitle}</h3>
              <button type="button" onClick={() => setShowAuthModal(false)} className="p-1.5 rounded-lg bg-white/10 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-400">{t.authSub}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAuthTab('phone')}
                className={`py-2 rounded-xl font-extrabold ${authTab === 'phone' ? 'bg-amber-500 text-navy-950' : 'bg-white/10 text-slate-300'}`}
              >
                Phone OTP
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('email')}
                className={`py-2 rounded-xl font-extrabold ${authTab === 'email' ? 'bg-amber-500 text-navy-950' : 'bg-white/10 text-slate-300'}`}
              >
                Email Login
              </button>
            </div>
            <input
              value={authName}
              onChange={(e) => setAuthName(e.target.value)}
              placeholder="Your Name"
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
            />
            <input
              required
              value={authContact}
              onChange={(e) => setAuthContact(e.target.value)}
              placeholder={authTab === 'phone' ? '+91 98XXXXXXXX' : 'you@example.com'}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
            />
            {otpSent && (
              <input
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit OTP (demo: 123456)"
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-amber-400/50 text-white"
              />
            )}
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-amber-500 text-navy-950 font-black">
                {otpSent ? 'Verify & Sign In' : 'Send OTP'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUser({ mode: 'guest', name: 'Guest', contact: '' });
                  setShowAuthModal(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-slate-200 font-bold"
              >
                Guest Mode
              </button>
            </div>
          </form>
        </div>
      )}

      {/* COMMITTEE ADMIN MODAL */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto" onClick={() => setShowAdminModal(false)}>
          <div className="w-full max-w-lg glass-card rounded-2xl border border-indigo-400/40 p-5 space-y-4 text-xs my-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">{t.adminStudioTitle}</h3>
              <button onClick={() => setShowAdminModal(false)} className="p-1.5 rounded-lg bg-white/10 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            {!adminUnlocked ? (
              <form onSubmit={handleAdminUnlock} className="space-y-3">
                <p className="text-slate-300">Enter Committee Admin PIN (demo PIN: <strong>2026</strong>; backed by Supabase RBAC in production).</p>
                <input
                  type="password"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  placeholder="Enter PIN (2026)"
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-black">
                  Unlock Admin Studio
                </button>
              </form>
            ) : (
              <form key={editMatchObj.id} onSubmit={handleAdminScoreSave} className="space-y-3">
                <select
                  value={adminEditMatchId}
                  onChange={(e) => setAdminEditMatchId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white font-bold"
                >
                  {matches.map((m) => (
                    <option key={m.id} value={m.id}>
                      Match {m.no}: {teamMap[m.team1]?.short} vs {teamMap[m.team2]?.short} ({m.status})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select name="status" defaultValue={editMatchObj.status} className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white">
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live</option>
                    <option value="completed">Completed</option>
                  </select>
                  <select name="winner" defaultValue={editMatchObj.winner || ''} className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white">
                    <option value="">No Winner Yet</option>
                    <option value={editMatchObj.team1}>{teamMap[editMatchObj.team1]?.name}</option>
                    <option value={editMatchObj.team2}>{teamMap[editMatchObj.team2]?.name}</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input name="t1Runs" type="number" defaultValue={editMatchObj.t1Runs ?? ''} placeholder="T1 Runs" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                  <input name="t1Wkts" type="number" defaultValue={editMatchObj.t1Wkts ?? ''} placeholder="T1 Wkts" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                  <input name="t1Overs" type="number" step="0.1" defaultValue={editMatchObj.t1Overs ?? ''} placeholder="T1 Ov" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input name="t2Runs" type="number" defaultValue={editMatchObj.t2Runs ?? ''} placeholder="T2 Runs" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                  <input name="t2Wkts" type="number" defaultValue={editMatchObj.t2Wkts ?? ''} placeholder="T2 Wkts" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                  <input name="t2Overs" type="number" step="0.1" defaultValue={editMatchObj.t2Overs ?? ''} placeholder="T2 Ov" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input name="fours" type="number" defaultValue={editMatchObj.fours} placeholder="Total 4s" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                  <input name="sixes" type="number" defaultValue={editMatchObj.sixes} placeholder="Total 6s" className="px-2.5 py-2 rounded-xl bg-navy-950 border border-white/15 text-white" />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-black">
                  Save Scorecard & Recalculate Points Table
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* WHATSAPP SHARE CARD MODAL */}
      {sharePledge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setSharePledge(null)}>
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-navy-900 to-emerald-950 border border-amber-400/50 p-5 space-y-3 text-xs" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="font-black text-amber-400 uppercase tracking-wider">PPL 09 · Khushi ni Seva Card</span>
              <button onClick={() => setSharePledge(null)} className="p-1 rounded-lg bg-white/10 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-lg font-black text-white">{sharePledge.donor}</div>
            <p className="text-slate-200">
              Announced <strong className="text-amber-300">{formatINR(sharePledge.amount)}</strong> on <strong>{sharePledge.trigger}</strong> for{' '}
              <strong>{sharePledge.targetName}</strong>!
            </p>
            <div className="rounded-xl bg-navy-950/75 p-3 border border-emerald-400/35 flex items-center justify-between">
              <span className="text-slate-300">Shree Jalaram Gaushala, Bhabhar</span>
              <span className="text-lg font-black text-emerald-400">{formatINR(sharePledge.amount * sharePledge.hits)}</span>
            </div>
            <button onClick={() => copyShareText(sharePledge)} className="w-full py-2.5 rounded-xl bg-emerald-500 text-navy-950 font-black">
              {t.copyText}
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-2.5 rounded-xl bg-amber-500 text-navy-950 font-black text-xs shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
