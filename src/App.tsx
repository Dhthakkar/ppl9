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
  Phone,
  Stethoscope,
  History,
  Trash2,
  Copy,
  Landmark,
  Upload,
} from 'lucide-react';
import {
  DonationUpload,
  GroupCode,
  Lang,
  Match,
  PastMatch,
  PlayerCareerStat,
  Pledge,
  PledgeTargetType,
  Team,
  UserSession,
  ViewId,
} from './types';
import { I18N } from './i18n/translations';
import { INITIAL_TEAMS, VETERANS_50_PLUS } from './data/teams';
import { INITIAL_MATCHES } from './data/matches';
import { CAREER_PLAYER_STATS, PAST_TOURNAMENTS } from './data/pastTournaments';
import { INITIAL_PLEDGES } from './data/pledges';
import {
  COMMITTEE_MEMBERS,
  DEFAULT_SEVA_EVENTS,
  GAUSHALA_FACTS,
  OFFICIAL_MATCH_DAYS,
} from './data/committee';
import {
  computeLeaderboards,
  computeStandings,
  formatINR,
} from './services/cricketEngine';
import { TeamShield } from './components/TeamShield';
import { VenueMap } from './components/VenueMap';
import { ScorecardModal } from './components/ScorecardModal';
import { AdminDonationModal } from './components/AdminDonationModal';
import { PastTournamentsView } from './components/PastTournamentsView';
import { PlayerProfileModal } from './components/PlayerProfileModal';

const STORAGE_KEYS = {
  lang: 'ppl09_lang',
  matches: 'ppl09_matches_v4',
  pledges: 'ppl09_pledges_v3',
  customEvents: 'ppl09_custom_events_v1',
  donationUploads: 'ppl09_donation_uploads_v1',
  teams: 'ppl09_teams_v4',
  user: 'ppl09_user_v3',
};

const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@SKY_CRICKET_LIVE';
const YOUTUBE_PLAYLIST_URL = 'https://www.youtube.com/playlist?list=PLNBTOFCP4qW4';
const INSTAGRAM_URL = 'https://www.instagram.com/ppl_season_9/';
const DEVELOPER_GITHUB_URL = 'https://github.com/Dhthakkar';
const SHOW_AUTH_UI = false;
const COMMITTEE_PASSCODE = 'PPL09@Seva2026';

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
  const [teams] = useState<Team[]>(() => loadState<Team[]>(STORAGE_KEYS.teams, INITIAL_TEAMS));
  const [matches] = useState<Match[]>(() => loadState<Match[]>(STORAGE_KEYS.matches, INITIAL_MATCHES));
  const [pledges, setPledges] = useState<Pledge[]>(() => loadState<Pledge[]>(STORAGE_KEYS.pledges, INITIAL_PLEDGES));
  const [customEvents, setCustomEvents] = useState<string[]>(() =>
    loadState<string[]>(STORAGE_KEYS.customEvents, [])
  );
  const [donationUploads, setDonationUploads] = useState<DonationUpload[]>(() =>
    loadState<DonationUpload[]>(STORAGE_KEYS.donationUploads, [])
  );
  const [user, setUser] = useState<UserSession>(() =>
    loadState<UserSession>(STORAGE_KEYS.user, { mode: 'guest', name: 'Guest', contact: '' })
  );

  // Filters & modals
  const [matchStatusFilter, setMatchStatusFilter] = useState<'all' | 'live' | 'completed' | 'upcoming'>('all');
  const [matchGroupFilter, setMatchGroupFilter] = useState<'ALL' | GroupCode>('ALL');
  const [teamSearch, setTeamSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [scorecardMatchId, setScorecardMatchId] = useState<string | null>(null);
  const [activePastScorecard, setActivePastScorecard] = useState<{ match: PastMatch; seasonLabel: string } | null>(null);
  const [selectedPastSeasonId, setSelectedPastSeasonId] = useState<string | null>(null);
  const [selectedPlayerProfile, setSelectedPlayerProfile] = useState<PlayerCareerStat | null>(null);

  // Stats Center filters
  const [statsScope, setStatsScope] = useState<'current' | 'career'>('current');
  const [statsCategory, setStatsCategory] = useState<'runs' | 'wickets' | 'sixes' | 'fours' | 'auction'>('runs');
  const [playerStatsSearch, setPlayerStatsSearch] = useState('');

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [pendingDeletePledgeId, setPendingDeletePledgeId] = useState<string | null>(null);
  const [pledgePinInput, setPledgePinInput] = useState('');
  const [siteViews, setSiteViews] = useState<number>(1);
  const [sharePledge, setSharePledge] = useState<Pledge | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const countKey = 'ppl09_site_views_v1';
      const sessionKey = 'ppl09_site_view_counted';
      const current = Number(localStorage.getItem(countKey) || '0');
      if (!sessionStorage.getItem(sessionKey)) {
        const next = current + 1;
        localStorage.setItem(countKey, String(next));
        sessionStorage.setItem(sessionKey, '1');
        setSiteViews(next);
      } else {
        setSiteViews(Math.max(1, current));
      }
    } catch {
      setSiteViews(1);
    }
  }, []);

  // Auth form
  const [authTab, setAuthTab] = useState<'phone' | 'email'>('phone');
  const [authName, setAuthName] = useState('');
  const [authContact, setAuthContact] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Pledge form
  const [donorName, setDonorName] = useState('');
  const [donorRelation, setDonorRelation] = useState('');
  const [targetType, setTargetType] = useState<PledgeTargetType>('player');
  const [targetName, setTargetName] = useState('Parth Tanna (Gaumata XI)');
  const [triggerEvent, setTriggerEvent] = useState(DEFAULT_SEVA_EVENTS[0]);
  const [customEventInput, setCustomEventInput] = useState('');
  const [pledgeAmount, setPledgeAmount] = useState('501');

  const t = I18N[lang];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.pledges, JSON.stringify(pledges));
  }, [pledges]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customEvents, JSON.stringify(customEvents));
  }, [customEvents]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.donationUploads, JSON.stringify(donationUploads));
  }, [donationUploads]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const openPlayerByName = (rawName: string) => {
    const clean = rawName.toLowerCase().trim();
    const exact = CAREER_PLAYER_STATS.find((p) => p.name.toLowerCase().trim() === clean);
    if (exact) {
      setSelectedPlayerProfile(exact);
      return;
    }
    const partial = CAREER_PLAYER_STATS.find(
      (p) => p.name.toLowerCase().includes(clean) || clean.includes(p.name.toLowerCase())
    );
    if (partial) {
      setSelectedPlayerProfile(partial);
    } else {
      showToast(`No multi-match career card logged yet for ${rawName}`);
    }
  };

  const allSevaEvents = useMemo(() => {
    const merged = [...DEFAULT_SEVA_EVENTS];
    customEvents.forEach((ev) => {
      if (!merged.includes(ev)) merged.push(ev);
    });
    return merged;
  }, [customEvents]);

  const teamMap = useMemo(() => {
    const map: Record<string, Team> = {};
    teams.forEach((tm) => {
      map[tm.id] = tm;
    });
    return map;
  }, [teams]);

  const standings = useMemo(() => computeStandings(teams, matches), [teams, matches]);
  const leaderboards = useMemo(() => computeLeaderboards(matches, teamMap), [matches, teamMap]);

  // Career leaderboards across Seasons 02–09
  const careerLeaderboards = useMemo(() => {
    const q = playerStatsSearch.trim().toLowerCase();
    const base = q
      ? CAREER_PLAYER_STATS.filter(
          (p) => p.name.toLowerCase().includes(q) || p.teams.some((tm) => tm.toLowerCase().includes(q))
        )
      : CAREER_PLAYER_STATS;

    return {
      runs: [...base].filter((p) => p.runs > 0).sort((a, b) => b.runs - a.runs || b.sr - a.sr).slice(0, 30),
      wickets: [...base].filter((p) => p.wickets > 0).sort((a, b) => b.wickets - a.wickets || a.econ - b.econ).slice(0, 30),
      sixes: [...base].filter((p) => p.sixes > 0).sort((a, b) => b.sixes - a.sixes || b.runs - a.runs).slice(0, 30),
      fours: [...base].filter((p) => p.fours > 0).sort((a, b) => b.fours - a.fours || b.runs - a.runs).slice(0, 30),
    };
  }, [playerStatsSearch]);

  const filteredCurrentBatters = useMemo(() => {
    const q = playerStatsSearch.trim().toLowerCase();
    const src =
      statsCategory === 'sixes'
        ? leaderboards.sixesList
        : statsCategory === 'fours'
        ? leaderboards.foursList
        : leaderboards.orangeCapList;
    return q ? src.filter((b) => b.name.toLowerCase().includes(q) || b.team.toLowerCase().includes(q)) : src.slice(0, 25);
  }, [leaderboards, statsCategory, playerStatsSearch]);

  const filteredCurrentBowlers = useMemo(() => {
    const q = playerStatsSearch.trim().toLowerCase();
    const src = leaderboards.purpleCapList;
    return q ? src.filter((b) => b.name.toLowerCase().includes(q) || b.team.toLowerCase().includes(q)) : src.slice(0, 25);
  }, [leaderboards, playerStatsSearch]);

  // Show real verified total only when real (non-sample) community pledges or Committee uploads exist; otherwise show ₹XX,XXX
  const verifiedSevaTotal = useMemo(() => {
    const livePledgeSum = pledges
      .filter((p) => !p.isSample)
      .reduce((sum, p) => sum + Number(p.amount) * Number(p.hits), 0);
    const uploadedSum = donationUploads.reduce((sum, u) => sum + Number(u.amount || 0), 0);
    return livePledgeSum + uploadedSum;
  }, [pledges, donationUploads]);

  const hasVerifiedSevaTotal = verifiedSevaTotal > 0;
  const displaySevaAmount = hasVerifiedSevaTotal ? formatINR(verifiedSevaTotal) : '₹XX,XXX';
  const displayGaumataDays = hasVerifiedSevaTotal ? String(Math.floor(verifiedSevaTotal / 50)) : 'XX';
  const uploadedCollectionTotal = useMemo(
    () => donationUploads.reduce((sum, u) => sum + Number(u.amount || 0), 0),
    [donationUploads]
  );
  const onlyOverallUploaded =
    donationUploads.length > 0 && donationUploads.every((u) => u.type === 'overall');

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
      .filter((tm) => tm.players.some((p) => p.price > 0))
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

  // Featured matches on Home: show 4 most recent completed matches first
  const featuredHomeMatches = useMemo(() => {
    const completed = matches.filter((m) => m.status === 'completed').slice(-4).reverse();
    return completed.length > 0 ? completed : matches.slice(0, 4);
  }, [matches]);

  const handleSaveCustomEvent = () => {
    const clean = customEventInput.trim();
    if (!clean) return;
    if (!allSevaEvents.includes(clean)) {
      setCustomEvents((prev) => [...prev, clean]);
    }
    setTriggerEvent(clean);
    setCustomEventInput('');
    showToast(
      lang === 'gu'
        ? `કસ્ટમ ઘટના "${clean}" કાયમ માટે સેવ થઈ!`
        : `Custom event "${clean}" saved for future use!`
    );
  };

  const handleAnnouncePledge = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Math.max(51, Number(pledgeAmount) || 0);
    const cleanDonor = donorName.trim() || (user.mode !== 'guest' ? user.name : 'Parkar Well-Wisher');
    const resolvedTarget =
      targetType === 'match'
        ? 'Any PPL 09 Match'
        : targetType === 'tournament'
        ? 'Entire PPL 09 Tournament'
        : targetName;

    const newPledge: Pledge = {
      id: `P-${Date.now()}`,
      donor: cleanDonor,
      relation: donorRelation.trim() || 'Ahmedabad',
      targetType,
      targetName: resolvedTarget,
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

  const requestRemovePledge = (id: string) => {
    if (adminUnlocked) {
      setPledges((prev) => prev.filter((p) => p.id !== id));
      showToast(lang === 'gu' ? 'સેવા જાહેરાત દૂર કરવામાં આવી.' : 'Pledge removed from live board.');
    } else {
      setPendingDeletePledgeId(id);
      setPledgePinInput('');
    }
  };

  const confirmPledgeRemovalWithPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pledgePinInput.trim() === COMMITTEE_PASSCODE && pendingDeletePledgeId) {
      setAdminUnlocked(true);
      setPledges((prev) => prev.filter((p) => p.id !== pendingDeletePledgeId));
      setPendingDeletePledgeId(null);
      setPledgePinInput('');
      showToast(lang === 'gu' ? 'કમિટી પાસવર્ડ માન્ય · સેવા જાહેરાત દૂર થઈ.' : 'Committee verified · Pledge removed.');
    } else {
      showToast(lang === 'gu' ? 'ખોટો કમિટી પાસવર્ડ.' : 'Invalid Committee password.');
    }
  };

  const copyBankField = (fieldLabel: string, value: string) => {
    navigator.clipboard?.writeText(value);
    showToast(lang === 'gu' ? `${fieldLabel} કોપી થયું!` : `${fieldLabel} copied!`);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (!authContact.trim()) return;
      setOtpSent(true);
      showToast(lang === 'gu' ? 'ડેમો OTP મોકલાયો: 123456' : 'Demo OTP sent: 123456');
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

  const handleAdminUnlock = (pin: string) => {
    if (pin.trim() === COMMITTEE_PASSCODE) {
      setAdminUnlocked(true);
      showToast(lang === 'gu' ? 'કમિટી કલેક્શન મેનેજર અનલોક થયું.' : 'Committee Collection Manager unlocked.');
    } else {
      showToast(lang === 'gu' ? 'ખોટો કમિટી પાસવર્ડ.' : 'Invalid Committee password.');
    }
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
    { id: 'history', label: t.navHistory, icon: <History className="w-4 h-4" /> },
    { id: 'seva', label: t.navSeva, icon: <Heart className="w-4 h-4" /> },
    { id: 'committee', label: t.navCommittee, icon: <Shield className="w-4 h-4" /> },
  ];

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
              Shree Jalaram Gaushala, Bhabhar: <strong>{displaySevaAmount}</strong> · Daily Need: {GAUSHALA_FACTS.dailyOperationalCost} · jalaramgauseva.org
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
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
          <button onClick={() => setView('home')} className="flex items-center gap-2.5 text-left shrink-0">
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

          <nav className="hidden lg:flex items-center gap-0.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setView(item.id);
                  if (item.id === 'history') setSelectedPastSeasonId(null);
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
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

            {SHOW_AUTH_UI && (
              <button
                onClick={() => setShowAuthModal(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white"
              >
                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>{user.mode === 'guest' ? t.guestSignIn : user.name}</span>
              </button>
            )}

            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-xs font-extrabold text-indigo-200"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{t.committeeBtn}</span>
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
                      onClick={() => {
                        setView('history');
                        setSelectedPastSeasonId(null);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm transition"
                    >
                      <History className="w-4 h-4 text-amber-400" />
                      <span>{lang === 'gu' ? 'પાછલી સીઝન (02–08)' : 'Past Seasons (02–08)'}</span>
                    </button>
                  </div>
                </div>

                {/* Shree Jalaram Gaushala Verified Card */}
                <div className="lg:col-span-5 glass-card rounded-2xl p-5 border border-amber-400/35 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      {t.heroSevaLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black shrink-0">
                      TRUST E-1213
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-4xl font-black text-white">{displaySevaAmount}</div>
                    <span className="text-[11px] text-slate-300 font-bold">
                      {hasVerifiedSevaTotal ? 'Verified Live Seva' : 'PPL 09 Seva Counter'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-navy-950/70 p-3 border border-white/10">
                      <div className="text-lg font-black text-amber-400">₹3,00,000</div>
                      <div className="text-slate-300">Daily Operational Need</div>
                    </div>
                    <div className="rounded-xl bg-navy-950/70 p-3 border border-white/10">
                      <div className="text-lg font-black text-emerald-400">₹50 / Day</div>
                      <div className="text-slate-300">1 Gaumata Nibhav</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1">
                    <span>{t.rescueLine}</span>
                    <button onClick={() => setView('seva')} className="text-amber-300 font-extrabold hover:underline">
                      Explore Seva →
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Tournament Pulse Strip (Real PPL 09 Stats) */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <button
                onClick={() => {
                  setStatsScope('current');
                  setStatsCategory('runs');
                  setView('stats');
                }}
                className="text-left rounded-2xl bg-gradient-to-br from-orange-500/20 to-navy-900 border border-orange-400/35 p-4 hover:border-orange-400 transition"
              >
                <div className="text-[10px] font-black uppercase text-orange-300">{t.orangeCap}</div>
                <div className="text-base font-black text-white mt-1 truncate">{leaderboards.topBat[0]}</div>
                <div className="text-orange-300 font-extrabold">{leaderboards.topBat[1]} Runs · PPL 09</div>
              </button>
              <button
                onClick={() => {
                  setStatsScope('current');
                  setStatsCategory('wickets');
                  setView('stats');
                }}
                className="text-left rounded-2xl bg-gradient-to-br from-purple-500/20 to-navy-900 border border-purple-400/35 p-4 hover:border-purple-400 transition"
              >
                <div className="text-[10px] font-black uppercase text-purple-300">{t.purpleCap}</div>
                <div className="text-base font-black text-white mt-1 truncate">{leaderboards.topBowl[0]}</div>
                <div className="text-purple-300 font-extrabold">{leaderboards.topBowl[1]} Wickets · PPL 09</div>
              </button>
              <button
                onClick={() => setView('matches')}
                className="text-left rounded-2xl bg-navy-900/90 border border-white/10 p-4 hover:border-amber-400/40 transition"
              >
                <div className="text-[10px] font-black uppercase text-amber-300">PPL 09 Boundaries</div>
                <div className="text-lg font-black text-white mt-1">
                  {leaderboards.totalSixes} <span className="text-xs text-amber-400">6s</span> · {leaderboards.totalFours}{' '}
                  <span className="text-xs text-emerald-400">4s</span>
                </div>
                <div className="text-slate-400">{leaderboards.totalRuns.toLocaleString('en-IN')} Total Runs</div>
              </button>
              <button
                onClick={() => {
                  setView('history');
                  setSelectedPastSeasonId(null);
                }}
                className="text-left rounded-2xl bg-navy-900/90 border border-white/10 p-4 hover:border-amber-400/40 transition"
              >
                <div className="text-[10px] font-black uppercase text-emerald-300">PPL Multi-Season Archive</div>
                <div className="text-lg font-black text-white mt-1">8 Seasons · 95+ Matches</div>
                <div className="text-slate-400">{CAREER_PLAYER_STATS.length} Career Profiles →</div>
              </button>
            </section>

            {/* Broadcast Theater & Match Center */}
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
                      Opening Ceremony · League Matches · Knockouts · Live Day–Night Coverage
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
                  <button
                    onClick={() => setView('committee')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{t.openVenueMap}</span>
                  </button>
                </div>
              </div>

              {/* Featured Match Center (Latest Real PPL 09 Results) */}
              <div className="lg:col-span-5 glass-card rounded-2xl p-5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white">{t.featuredMatches}</h2>
                  <button onClick={() => setView('matches')} className="text-xs font-extrabold text-amber-400 hover:underline">
                    {t.viewAllMatches} →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {featuredHomeMatches.map((m) => {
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
                            Full Scorecard →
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

            {/* Developer Recognition (Clean Visibility, Non-Promotional) + Quiet Visitor Counter */}
            <footer className="rounded-2xl bg-navy-900/70 border border-white/15 px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-300">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500/25 to-indigo-500/25 border border-amber-400/40 flex items-center justify-center text-sm font-black text-amber-300 shrink-0">
                  DT
                </div>
                <div className="space-y-0.5">
                  <div className="font-extrabold text-white text-[13px]">{t.devCreditTitle}</div>
                  <div className="text-slate-400 text-[11px]">{t.devCreditBio}</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <a
                  href={DEVELOPER_GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-300 hover:text-amber-300 transition font-semibold"
                >
                  github.com/Dhthakkar
                </a>
                <span className="text-slate-600">·</span>
                <a
                  href="mailto:thakkardhruv440@gmail.com"
                  className="text-slate-300 hover:text-amber-300 transition font-semibold"
                >
                  thakkardhruv440@gmail.com
                </a>
                <span className="text-slate-700">·</span>
                <span className="text-slate-500 text-[10px] tabular-nums">
                  Views: {siteViews.toLocaleString('en-IN')}
                </span>
              </div>
            </footer>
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
                          {m.t1Runs !== null ? `${m.t1Runs}/${m.t1Wkts} (${m.t1Overs})` : 'Upcoming'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-white">
                          <TeamShield team={t2} size={26} />
                          <span>{t2.name}</span>
                        </div>
                        <span className="font-black text-white">
                          {m.t2Runs !== null ? `${m.t2Runs}/${m.t2Wkts} (${m.t2Overs})` : 'Upcoming'}
                        </span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs gap-2">
                      <span className="text-[11px] text-emerald-300 font-bold truncate">
                        {m.note || (m.winner ? `${teamMap[m.winner]?.name} won` : '15 Overs Day–Night')}
                      </span>
                      <button
                        onClick={() => setScorecardMatchId(m.id)}
                        className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-extrabold text-[11px] shrink-0"
                      >
                        {m.status === 'completed' ? 'Full Scorecard →' : 'Match Info →'}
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
                        {tm.players.length > 0 ? `${tm.players.length} Players · ${t.squadLoaded}` : t.awaitingSheet}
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

        {/* IPL / CRICBUZZ STATS & CAREER CENTER VIEW */}
        {view === 'stats' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black text-white">{t.statsTitle}</h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.statsSub}</p>
              </div>
              {/* Scope Switch: Current Season vs All-Time Career */}
              <div className="inline-flex rounded-xl bg-navy-900 border border-white/15 p-1 text-xs font-extrabold">
                <button
                  onClick={() => setStatsScope('current')}
                  className={`px-3.5 py-1.5 rounded-lg transition ${
                    statsScope === 'current' ? 'bg-amber-500 text-navy-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.statsScopeCurrent}
                </button>
                <button
                  onClick={() => setStatsScope('career')}
                  className={`px-3.5 py-1.5 rounded-lg transition ${
                    statsScope === 'career' ? 'bg-amber-500 text-navy-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.statsScopeCareer}
                </button>
              </div>
            </div>

            {/* Cap KPI Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-2xl bg-gradient-to-br from-orange-500/25 to-navy-900 border border-orange-400/40 p-4">
                <div className="text-[11px] font-black uppercase text-orange-300">{t.orangeCap}</div>
                <button
                  onClick={() =>
                    openPlayerByName(
                      statsScope === 'current'
                        ? leaderboards.topBat[0]
                        : careerLeaderboards.runs[0]?.name || ''
                    )
                  }
                  className="text-xl font-black text-white hover:text-orange-200 mt-1 text-left"
                >
                  {statsScope === 'current' ? leaderboards.topBat[0] : careerLeaderboards.runs[0]?.name}
                </button>
                <div className="text-orange-300 font-extrabold mt-0.5">
                  {statsScope === 'current'
                    ? `${leaderboards.topBat[1]} Runs (PPL 09)`
                    : `${careerLeaderboards.runs[0]?.runs || 0} Career Runs`}
                </div>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-purple-500/25 to-navy-900 border border-purple-400/40 p-4">
                <div className="text-[11px] font-black uppercase text-purple-300">{t.purpleCap}</div>
                <button
                  onClick={() =>
                    openPlayerByName(
                      statsScope === 'current'
                        ? leaderboards.topBowl[0]
                        : careerLeaderboards.wickets[0]?.name || ''
                    )
                  }
                  className="text-xl font-black text-white hover:text-purple-200 mt-1 text-left"
                >
                  {statsScope === 'current' ? leaderboards.topBowl[0] : careerLeaderboards.wickets[0]?.name}
                </button>
                <div className="text-purple-300 font-extrabold mt-0.5">
                  {statsScope === 'current'
                    ? `${leaderboards.topBowl[1]} Wickets (PPL 09)`
                    : `${careerLeaderboards.wickets[0]?.wickets || 0} Career Wickets`}
                </div>
              </div>
              <div className="rounded-2xl bg-navy-900/90 border border-white/10 p-4">
                <div className="text-[11px] font-black uppercase text-amber-300">{t.mostSixes}</div>
                <div className="text-2xl font-black text-white mt-1">
                  {statsScope === 'current'
                    ? leaderboards.totalSixes
                    : careerLeaderboards.sixes[0]?.sixes || 0}
                </div>
                <div className="text-slate-400">
                  {statsScope === 'current'
                    ? 'PPL 09 Sixes Hit'
                    : `${careerLeaderboards.sixes[0]?.name || ''} (Career Leader)`}
                </div>
              </div>
              <div className="rounded-2xl bg-navy-900/90 border border-white/10 p-4">
                <div className="text-[11px] font-black uppercase text-emerald-300">{t.mostFours}</div>
                <div className="text-2xl font-black text-white mt-1">
                  {statsScope === 'current'
                    ? leaderboards.totalFours
                    : careerLeaderboards.fours[0]?.fours || 0}
                </div>
                <div className="text-slate-400">
                  {statsScope === 'current'
                    ? 'PPL 09 Fours Hit'
                    : `${careerLeaderboards.fours[0]?.name || ''} (Career Leader)`}
                </div>
              </div>
            </div>

            {/* Category Tabs + Player Search */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  [
                    { id: 'runs', label: 'Orange Cap · Runs' },
                    { id: 'wickets', label: 'Purple Cap · Wickets' },
                    { id: 'sixes', label: 'Most Sixes (6s)' },
                    { id: 'fours', label: 'Most Fours (4s)' },
                    { id: 'auction', label: 'Auction Analytics' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setStatsCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-xl font-extrabold transition ${
                      statsCategory === cat.id
                        ? 'bg-amber-500 text-navy-950'
                        : 'bg-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {statsCategory !== 'auction' && (
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    value={playerStatsSearch}
                    onChange={(e) => setPlayerStatsSearch(e.target.value)}
                    placeholder={t.searchPlayerPlaceholder}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-900 border border-white/15 text-xs text-white placeholder-slate-400"
                  />
                </div>
              )}
            </div>

            {/* Leaderboard Table OR Auction Charts */}
            {statsCategory === 'auction' ? (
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
                          formatter={(val) => formatINR(Number(val))}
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
                          <button
                            onClick={() => openPlayerByName(p.name)}
                            className="font-bold text-white hover:text-amber-300 underline decoration-white/20"
                          >
                            {p.name}
                          </button>
                          <span className="text-slate-400 ml-2">({p.team})</span>
                        </div>
                        <span className="font-black text-emerald-400">{formatINR(p.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : statsScope === 'current' ? (
              /* PPL 09 CURRENT SEASON LEADERBOARD TABLE */
              <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  {statsCategory === 'wickets' ? (
                    <table className="w-full text-xs">
                      <thead className="bg-navy-900/90 text-slate-400 uppercase text-[10px] border-b border-white/10">
                        <tr>
                          <th className="py-2.5 px-3 text-left">#</th>
                          <th className="py-2.5 px-3 text-left">Bowler</th>
                          <th className="py-2.5 px-2 text-right">Inn</th>
                          <th className="py-2.5 px-2 text-right">Overs</th>
                          <th className="py-2.5 px-2 text-right">Runs</th>
                          <th className="py-2.5 px-2 text-right">Wkts</th>
                          <th className="py-2.5 px-2 text-right">Best</th>
                          <th className="py-2.5 px-3 text-right">Econ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredCurrentBowlers.map((bw, idx) => (
                          <tr key={`${bw.name}-${idx}`} className="hover:bg-white/5">
                            <td className="py-2.5 px-3 font-black text-amber-400">{idx + 1}</td>
                            <td className="py-2.5 px-3">
                              <button
                                onClick={() => openPlayerByName(bw.name)}
                                className="font-bold text-white hover:text-amber-300 underline decoration-white/20 text-left"
                              >
                                {bw.name}
                              </button>
                              <div className="text-[10px] text-slate-400">{bw.team}</div>
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{bw.innings}</td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{bw.overs}</td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{bw.runs}</td>
                            <td className="py-2.5 px-2 text-right font-black text-purple-300">{bw.wickets}</td>
                            <td className="py-2.5 px-2 text-right text-emerald-300 font-bold">{bw.best}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-300">{bw.econ.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-xs">
                      <thead className="bg-navy-900/90 text-slate-400 uppercase text-[10px] border-b border-white/10">
                        <tr>
                          <th className="py-2.5 px-3 text-left">#</th>
                          <th className="py-2.5 px-3 text-left">Batter</th>
                          <th className="py-2.5 px-2 text-right">Inn</th>
                          <th className="py-2.5 px-2 text-right">Runs</th>
                          <th className="py-2.5 px-2 text-right">HS</th>
                          <th className="py-2.5 px-2 text-right">4s</th>
                          <th className="py-2.5 px-2 text-right">6s</th>
                          <th className="py-2.5 px-3 text-right">SR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredCurrentBatters.map((b, idx) => (
                          <tr key={`${b.name}-${idx}`} className="hover:bg-white/5">
                            <td className="py-2.5 px-3 font-black text-amber-400">{idx + 1}</td>
                            <td className="py-2.5 px-3">
                              <button
                                onClick={() => openPlayerByName(b.name)}
                                className="font-bold text-white hover:text-amber-300 underline decoration-white/20 text-left"
                              >
                                {b.name}
                              </button>
                              <div className="text-[10px] text-slate-400">{b.team}</div>
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{b.innings}</td>
                            <td className="py-2.5 px-2 text-right font-black text-orange-300">{b.runs}</td>
                            <td className="py-2.5 px-2 text-right text-slate-200">{b.hs}</td>
                            <td className="py-2.5 px-2 text-right text-emerald-400 font-bold">{b.fours}</td>
                            <td className="py-2.5 px-2 text-right text-amber-400 font-bold">{b.sixes}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-300">{b.sr.toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ) : (
              /* ALL-TIME CAREER LEADERBOARD TABLE (SEASONS 02–09) */
              <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  {statsCategory === 'wickets' ? (
                    <table className="w-full text-xs">
                      <thead className="bg-navy-900/90 text-slate-400 uppercase text-[10px] border-b border-white/10">
                        <tr>
                          <th className="py-2.5 px-3 text-left">#</th>
                          <th className="py-2.5 px-3 text-left">Player</th>
                          <th className="py-2.5 px-2 text-right">Seasons</th>
                          <th className="py-2.5 px-2 text-right">Overs</th>
                          <th className="py-2.5 px-2 text-right">Runs</th>
                          <th className="py-2.5 px-2 text-right">Wkts</th>
                          <th className="py-2.5 px-2 text-right">Best</th>
                          <th className="py-2.5 px-3 text-right">Econ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {careerLeaderboards.wickets.map((p, idx) => (
                          <tr key={p.id} className="hover:bg-white/5">
                            <td className="py-2.5 px-3 font-black text-amber-400">{idx + 1}</td>
                            <td className="py-2.5 px-3">
                              <button
                                onClick={() => setSelectedPlayerProfile(p)}
                                className="font-bold text-white hover:text-amber-300 underline decoration-white/20 text-left"
                              >
                                {p.name}
                              </button>
                              <div className="text-[10px] text-slate-400 truncate max-w-[200px]">
                                {p.teams.join(', ')}
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{p.seasons.length}</td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{p.overs}</td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{p.runsConceded}</td>
                            <td className="py-2.5 px-2 text-right font-black text-purple-300">{p.wickets}</td>
                            <td className="py-2.5 px-2 text-right text-emerald-300 font-bold">{p.bestBowling}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-300">{p.econ.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-xs">
                      <thead className="bg-navy-900/90 text-slate-400 uppercase text-[10px] border-b border-white/10">
                        <tr>
                          <th className="py-2.5 px-3 text-left">#</th>
                          <th className="py-2.5 px-3 text-left">Player</th>
                          <th className="py-2.5 px-2 text-right">Inn</th>
                          <th className="py-2.5 px-2 text-right">Runs</th>
                          <th className="py-2.5 px-2 text-right">HS</th>
                          <th className="py-2.5 px-2 text-right">Avg</th>
                          <th className="py-2.5 px-2 text-right">4s/6s</th>
                          <th className="py-2.5 px-3 text-right">SR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {(statsCategory === 'sixes'
                          ? careerLeaderboards.sixes
                          : statsCategory === 'fours'
                          ? careerLeaderboards.fours
                          : careerLeaderboards.runs
                        ).map((p, idx) => (
                          <tr key={p.id} className="hover:bg-white/5">
                            <td className="py-2.5 px-3 font-black text-amber-400">{idx + 1}</td>
                            <td className="py-2.5 px-3">
                              <button
                                onClick={() => setSelectedPlayerProfile(p)}
                                className="font-bold text-white hover:text-amber-300 underline decoration-white/20 text-left"
                              >
                                {p.name}
                              </button>
                              <div className="text-[10px] text-slate-400 truncate max-w-[200px]">
                                {p.teams.join(', ')}
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{p.innings}</td>
                            <td className="py-2.5 px-2 text-right font-black text-orange-300">{p.runs}</td>
                            <td className="py-2.5 px-2 text-right text-slate-200">{p.hs}</td>
                            <td className="py-2.5 px-2 text-right text-slate-300">{p.avg.toFixed(1)}</td>
                            <td className="py-2.5 px-2 text-right text-slate-300">
                              <span className="text-emerald-400 font-bold">{p.fours}</span>/
                              <span className="text-amber-400 font-bold">{p.sixes}</span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-300">{p.sr.toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* Quick Jump to Previous Tournaments */}
            <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-white">Explore Previous PPL Seasons (02–08)</h2>
                <button
                  onClick={() => {
                    setView('history');
                    setSelectedPastSeasonId(null);
                  }}
                  className="text-xs font-extrabold text-amber-400 hover:underline"
                >
                  Open Full Archive →
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {PAST_TOURNAMENTS.slice(0, 4).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedPastSeasonId(s.id);
                      setView('history');
                    }}
                    className="text-left rounded-xl bg-navy-950/75 border border-white/10 hover:border-amber-400/50 p-3.5 space-y-1 transition"
                  >
                    <div className="font-black text-amber-400">{s.shortLabel}</div>
                    <div className="text-white font-bold truncate">{s.name}</div>
                    <div className="text-slate-400">
                      {s.city} · {s.totalTeams} Teams · {s.totalMatches} Matches
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* PREVIOUS TOURNAMENTS / SEASONS VIEW */}
        {view === 'history' && (
          <PastTournamentsView
            lang={lang}
            selectedSeasonId={selectedPastSeasonId}
            onSelectSeason={setSelectedPastSeasonId}
            onOpenPastScorecard={(match, seasonLabel) => setActivePastScorecard({ match, seasonLabel })}
            onSelectPlayer={openPlayerByName}
          />
        )}

        {/* GAUSHALA SEVA VIEW */}
        {view === 'seva' && (
          <section className="space-y-6">
            {/* Hero Banner */}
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
                <p className="text-xs sm:text-sm text-slate-200 max-w-3xl">{t.sevaHeroSub}</p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  <a
                    href={GAUSHALA_FACTS.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-black"
                  >
                    <span>jalaramgauseva.org</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={GAUSHALA_FACTS.donateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-black"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>{lang === 'gu' ? 'ઓનલાઈન દાન કરો' : 'Donate Online'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => setShowAdminModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/40 font-extrabold text-indigo-200"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{t.sevaCommitteeUploadBtn}</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 font-bold text-amber-300">
                    <Phone className="w-3.5 h-3.5" /> {t.rescueLine}
                  </span>
                </div>
              </div>
            </div>

            {/* Native Verified Gaushala Activities Showcase */}
            <div className="glass-card rounded-2xl p-5 border border-emerald-400/25 space-y-5">
              <div>
                <h2 className="text-lg font-black text-white">{t.sevaAboutTitle}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{GAUSHALA_FACTS.trustReg}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-3.5 text-xs">
                {GAUSHALA_FACTS.pillars.map((pillar) => (
                  <div key={pillar.titleEn} className="rounded-xl bg-navy-950/75 border border-white/10 p-4 space-y-1.5">
                    <div className="font-black text-emerald-300 text-sm">
                      {lang === 'gu' ? pillar.titleGu : pillar.titleEn}
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {lang === 'gu' ? pillar.descGu : pillar.descEn}
                    </p>
                  </div>
                ))}
              </div>

              {/* 5-Stage Color-Coded Hospital Recovery */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300 uppercase tracking-wider">
                  <Stethoscope className="w-4 h-4" />
                  <span>{t.sevaRecoveryTitle}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  {GAUSHALA_FACTS.recoveryStages.map((s, idx) => (
                    <div key={s.stage} className="rounded-xl bg-navy-950/80 border border-white/10 p-3 space-y-1">
                      <div className="text-[10px] font-black text-amber-400">STAGE {idx + 1} · {s.stage}</div>
                      <div className="text-slate-200 font-semibold">{lang === 'gu' ? s.labelGu : s.labelEn}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transparent Seva Tiers (Verified from jalaramgauseva.org/donate.html) */}
              <div className="space-y-2.5">
                <div className="text-xs font-black text-emerald-300 uppercase tracking-wider">{t.sevaTiersTitle}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  {GAUSHALA_FACTS.sevaTiers.map((tier) => (
                    <div key={tier.amount} className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3 text-center">
                      <div className="text-base font-black text-white">{tier.amount}</div>
                      <div className="text-[11px] text-emerald-200 mt-0.5">
                        {lang === 'gu' ? tier.labelGu : tier.labelEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Adaptive Official Committee Collection Display */}
            {donationUploads.length > 0 && (
              <div className="glass-card rounded-2xl p-5 border border-amber-400/35 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-base font-black text-white">{t.sevaOfficialCollected}</h2>
                  </div>
                  <span className="text-2xl font-black text-emerald-400">
                    {formatINR(uploadedCollectionTotal)}
                  </span>
                </div>

                {onlyOverallUploaded ? (
                  <p className="text-slate-300">
                    {donationUploads[0]?.donorOrLabel || 'Overall PPL 09 Gaushala Donation Collected'}
                    {donationUploads[0]?.notes ? ` · ${donationUploads[0].notes}` : ''}
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {donationUploads.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-navy-950/75 border border-white/10 p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 text-[10px] font-black uppercase">
                              {item.type}
                            </span>
                            <span className="font-bold text-white truncate">{item.donorOrLabel || item.fileName}</span>
                          </div>
                          {item.notes && <div className="text-[11px] text-slate-400 mt-0.5 truncate">{item.notes}</div>}
                        </div>
                        <div className="font-black text-emerald-400 shrink-0">{formatINR(item.amount)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* How to Donate Directly — Verified SBI Bhabhar Bank Transfer & Online Portal */}
            <div className="glass-card rounded-2xl p-5 border border-emerald-400/30 space-y-4 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Landmark className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-base font-black text-white">{t.sevaDonateTitle}</h2>
                  </div>
                  <p className="text-slate-400 mt-0.5">{t.sevaDonateSub}</p>
                </div>
                <a
                  href={GAUSHALA_FACTS.donateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-black"
                >
                  <span>{lang === 'gu' ? 'ઓનલાઈન / UPI પોર્ટલ' : 'Online / UPI Portal'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Account Name</div>
                  <div className="font-black text-white mt-0.5">{GAUSHALA_FACTS.bankDetails.trustName}</div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Bank &amp; Branch</div>
                  <div className="font-black text-white mt-0.5">{GAUSHALA_FACTS.bankDetails.bankName}</div>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Account Number</div>
                    <div className="font-black text-amber-300 text-sm mt-0.5 tabular-nums">
                      {GAUSHALA_FACTS.bankDetails.accountNo}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyBankField('Account No.', GAUSHALA_FACTS.bankDetails.accountNo)}
                    aria-label="Copy Account Number"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">IFSC Code</div>
                    <div className="font-black text-emerald-300 text-sm mt-0.5">
                      {GAUSHALA_FACTS.bankDetails.ifsc}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyBankField('IFSC Code', GAUSHALA_FACTS.bankDetails.ifsc)}
                    aria-label="Copy IFSC Code"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">PAN · Trust Reg.</div>
                    <div className="font-bold text-white mt-0.5">
                      {GAUSHALA_FACTS.bankDetails.pan} · {GAUSHALA_FACTS.bankDetails.trustRegNo}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyBankField('PAN', GAUSHALA_FACTS.bankDetails.pan)}
                    aria-label="Copy PAN"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Official Contact</div>
                  <div className="font-bold text-slate-200 mt-0.5">
                    {GAUSHALA_FACTS.rescueLine} · {GAUSHALA_FACTS.bankDetails.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Announce Pledge + Live Board */}
            <div className="grid lg:grid-cols-12 gap-5">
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

                {/* 4 Categories: Player, Team, Match, Tournament */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">{t.targetTypeLabel}</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(['player', 'team', 'match', 'tournament'] as PledgeTargetType[]).map((tp) => (
                      <button
                        type="button"
                        key={tp}
                        onClick={() => {
                          setTargetType(tp);
                          if (tp === 'team') setTargetName(teams[0].name);
                          if (tp === 'player') setTargetName(allPlayerOptions[0] || 'Parth Tanna');
                        }}
                        className={`py-2 px-1.5 rounded-xl font-extrabold text-[11px] ${
                          targetType === tp ? 'bg-amber-500 text-navy-950' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {tp === 'player'
                          ? t.targetPlayer
                          : tp === 'team'
                          ? t.targetTeam
                          : tp === 'match'
                          ? t.targetMatch
                          : t.targetTournament}
                      </button>
                    ))}
                  </div>
                </div>

                {(targetType === 'player' || targetType === 'team') && (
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
                      {allSevaEvents.map((ev) => (
                        <option key={ev} value={ev}>
                          {ev}
                        </option>
                      ))}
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

                {/* Add & Save Custom Event */}
                <div className="flex gap-1.5">
                  <input
                    value={customEventInput}
                    onChange={(e) => setCustomEventInput(e.target.value)}
                    placeholder={t.customEventPlaceholder}
                    className="flex-1 px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCustomEvent}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-amber-300 font-extrabold shrink-0"
                  >
                    {t.addCustomEventBtn}
                  </button>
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
                    <div className="text-lg font-black text-emerald-400">{displaySevaAmount}</div>
                    <div className="text-[10px] text-slate-400">
                      {displayGaumataDays} {t.gaumataDays}
                    </div>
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
                          aria-label="Share pledge card"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-bold"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => requestRemovePledge(p.id)}
                          aria-label="Remove pledge (Committee password required)"
                          title="Remove pledge (Committee only)"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-rose-300 font-bold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

            {/* 10 Organizing Committee Members (No Phone Numbers) */}
            <div className="glass-card rounded-2xl p-5 border border-amber-400/25 space-y-3">
              <div>
                <h2 className="text-lg font-black text-amber-400">{t.committeeMembersTitle}</h2>
                <p className="text-xs text-slate-400">{t.committeeMembersSub}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
                {COMMITTEE_MEMBERS.map((member, idx) => (
                  <div key={member.name} className="rounded-xl bg-navy-950/75 border border-white/10 p-3.5 space-y-1">
                    <div className="text-[10px] font-black text-amber-400 uppercase">Member #{idx + 1}</div>
                    <div className="font-black text-white text-sm">{member.name}</div>
                    <div className="text-[11px] text-slate-400">{member.role}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official 6 Tournament Days */}
            <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
              <h2 className="text-base font-black text-white">{t.officialDaysTitle}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                {OFFICIAL_MATCH_DAYS.map((day) => (
                  <div key={day.date} className="rounded-xl bg-navy-950/75 border border-white/10 p-3 space-y-1">
                    <div className="font-black text-amber-400">{day.date}</div>
                    <div className="text-slate-300 text-[11px]">{lang === 'gu' ? day.labelGu : day.labelEn}</div>
                  </div>
                ))}
              </div>
            </div>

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
                    <span>Day–Night 15 Overs Tennis Ball · Dec 18–27, 2026 · Organized by Parkar Yuva Mandal & PPL 09 Committee.</span>
                  </li>
                </ul>

                <div className="rounded-xl bg-indigo-500/15 border border-indigo-400/35 p-4 space-y-2">
                  <div className="font-black text-indigo-200 text-sm">{t.adminStudioTitle}</div>
                  <p className="text-slate-300">
                    Upload Gaushala donation Excel/CSV files or receipt photos for verified recalculation and website publishing.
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
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-navy-950/95 backdrop-blur-md border-t border-white/10 px-1 py-1.5 flex overflow-x-auto gap-0.5">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setView(item.id);
              if (item.id === 'history') setSelectedPastSeasonId(null);
            }}
            className={`flex-1 min-w-[54px] flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-bold ${
              view === item.id ? 'text-amber-400 bg-white/5' : 'text-slate-400'
            }`}
          >
            {item.icon}
            <span className="mt-0.5 truncate max-w-full">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* NATIVE SCORECARD MODAL (PPL 09 Current Match) */}
      {activeScorecardMatch && teamMap[activeScorecardMatch.team1] && teamMap[activeScorecardMatch.team2] && (
        <ScorecardModal
          match={activeScorecardMatch}
          team1={teamMap[activeScorecardMatch.team1]}
          team2={teamMap[activeScorecardMatch.team2]}
          seasonLabel="PPL 09 (2026)"
          onSelectPlayer={openPlayerByName}
          onClose={() => setScorecardMatchId(null)}
        />
      )}

      {/* NATIVE SCORECARD MODAL (Historical Past Tournament Match) */}
      {activePastScorecard && (
        <ScorecardModal
          pastMatch={activePastScorecard.match}
          seasonLabel={activePastScorecard.seasonLabel}
          onSelectPlayer={openPlayerByName}
          onClose={() => setActivePastScorecard(null)}
        />
      )}

      {/* IPL-STYLE CAREER PLAYER PROFILE MODAL */}
      {selectedPlayerProfile && (
        <PlayerProfileModal
          player={selectedPlayerProfile}
          onClose={() => setSelectedPlayerProfile(null)}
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
              <button onClick={() => setSelectedTeam(null)} aria-label="Close squad modal" className="p-1.5 rounded-lg bg-white/10 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedTeam.players.length > 0 ? (
              <div className="space-y-1.5 text-xs">
                {selectedTeam.players.map((p, idx) => (
                  <div key={`${p.name}-${idx}`} className="flex items-center justify-between rounded-xl bg-navy-950/75 px-3 py-2 border border-white/5">
                    <div>
                      <span className="text-slate-400 mr-2">{idx + 1}.</span>
                      <button
                        onClick={() => openPlayerByName(p.name)}
                        className="font-bold text-white hover:text-amber-300 underline decoration-white/20"
                      >
                        {p.name}
                      </button>
                      <span className="text-slate-400 ml-2">· {p.role}</span>
                    </div>
                    <span className="font-black text-amber-400">{p.price > 0 ? formatINR(p.price) : 'Verified'}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-navy-950/75 p-4 text-xs text-slate-300">
                Team verified for PPL 09.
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
              <button type="button" onClick={() => setShowAuthModal(false)} aria-label="Close sign in" className="p-1.5 rounded-lg bg-white/10 text-white">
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

      {/* COMMITTEE ADMIN DONATION UPLOADER MODAL */}
      {showAdminModal && (
        <AdminDonationModal
          unlocked={adminUnlocked}
          onUnlock={handleAdminUnlock}
          uploads={donationUploads}
          onAddUpload={(item) => setDonationUploads((prev) => [item, ...prev])}
          onDeleteUpload={(id) => setDonationUploads((prev) => prev.filter((u) => u.id !== id))}
          onClose={() => setShowAdminModal(false)}
        />
      )}

      {/* PLEDGE REMOVAL PASSWORD MODAL (COMMITTEE ONLY) */}
      {pendingDeletePledgeId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setPendingDeletePledgeId(null)}
        >
          <form
            onSubmit={confirmPledgeRemovalWithPin}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm glass-card rounded-2xl border border-rose-400/40 p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-black text-white text-sm">
                <Lock className="w-4 h-4 text-rose-400" />
                <span>{lang === 'gu' ? 'કમિટી ચકાસણી' : 'Committee Verification'}</span>
              </div>
              <button
                type="button"
                onClick={() => setPendingDeletePledgeId(null)}
                aria-label="Close verification modal"
                className="p-1 rounded-lg bg-white/10 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-300">
              {lang === 'gu'
                ? 'આ સેવા જાહેરાત દૂર કરવા માટે કમિટી પાસવર્ડ દાખલ કરો.'
                : 'Enter the Committee password to remove this pledge from the live board.'}
            </p>
            <input
              type="password"
              required
              autoFocus
              value={pledgePinInput}
              onChange={(e) => setPledgePinInput(e.target.value)}
              placeholder={lang === 'gu' ? 'કમિટી પાસવર્ડ' : 'Enter Committee Password'}
              className="w-full px-3 py-2.5 rounded-xl bg-navy-950 border border-white/15 text-white"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingDeletePledgeId(null)}
                className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 font-bold"
              >
                {lang === 'gu' ? 'રદ કરો' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black"
              >
                {lang === 'gu' ? 'દૂર કરો' : 'Remove Pledge'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* WHATSAPP SHARE CARD MODAL */}
      {sharePledge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setSharePledge(null)}>
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-navy-900 to-emerald-950 border border-amber-400/50 p-5 space-y-3 text-xs" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="font-black text-amber-400 uppercase tracking-wider">PPL 09 · Khushi ni Seva Card</span>
              <button onClick={() => setSharePledge(null)} aria-label="Close share card" className="p-1 rounded-lg bg-white/10 text-white">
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
