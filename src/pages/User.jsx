import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../components/Firebase'
import { getCurrentUserStats, getLeaderboard } from '../api/gameStats'
import {
  FaPlay,
  FaSignOutAlt,
  FaTimesCircle,
  FaTrophy,
  FaChartLine,
  FaClock,
  FaLayerGroup,
  FaHashtag,
  FaTimes,
  FaMoon,
  FaSun,
} from 'react-icons/fa'

const User = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [stats, setStats] = useState({ score: 0, playTime: 0, level: 1, rank: '-' });
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("username");
      localStorage.removeItem("email");
      localStorage.removeItem("role");
      localStorage.removeItem("uid");

      navigate('/Login');
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const loadLeaderboard = async (activeEmail) => {
    setLoadingLeaderboard(true);
    try {
      const ranked = await getLeaderboard();

      setLeaderboard(ranked);

      const current = ranked.find((item) => item.email === activeEmail);
      if (current) {
        setStats({
          score: current.score,
          playTime: current.playTime,
          level: current.level,
          rank: current.rank,
        });
      }
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  useEffect(() => {
    const localName = localStorage.getItem('username') || '';
    const localEmail = localStorage.getItem('email') || '';
    const localRole = localStorage.getItem('role') || 'user';
    const prefersDark = localStorage.getItem('theme') === 'dark';

    setUsername(localName);
    setEmail(localEmail);
    setRole(localRole);
    setDarkMode(prefersDark);

    if (localRole === 'admin') {
      navigate('/Admin');
      return;
    }

    getCurrentUserStats(localStorage.getItem('uid')).then((backendStats) => {
      setStats(backendStats);
      localStorage.setItem('score', String(backendStats.score));
      localStorage.setItem('playTime', String(backendStats.playTime));
      localStorage.setItem('level', String(backendStats.level));
      localStorage.setItem('rank', String(backendStats.rank));
    }).catch((error) => {
      console.error('Failed to load user stats:', error);
    });

    loadLeaderboard(localEmail);
  }, []);

  const avatarText = (username || "P").trim().charAt(0).toUpperCase();
  const isDark = darkMode;

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  return (
    <div className={`min-h-screen p-4 md:p-8 font-[Poppins] transition-colors duration-300 ${isDark
      ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950'
      : 'bg-gradient-to-br from-slate-100 via-cyan-50 to-emerald-100'
      }`}>
      <div className={`mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-white backdrop-blur-md shadow-[0_18px_42px_-20px_rgba(14,116,144,0.9)] ${isDark
        ? 'border-cyan-100/40 bg-gradient-to-r from-slate-900/85 via-slate-800/80 to-cyan-900/70'
        : 'border-cyan-100/50 bg-gradient-to-r from-slate-900/75 via-slate-800/70 to-cyan-800/65'
        }`}>
        <div className='flex items-center gap-2'>
          <button
            onClick={toggleTheme}
            className='inline-flex items-center gap-2 rounded-xl border border-cyan-100/40 bg-white/12 px-3 py-2 text-base font-semibold transition duration-200 hover:-translate-y-0.5 hover:bg-white/20 hover:shadow-[0_0_18px_rgba(34,211,238,0.35)]'
          >
            {isDark ? <FaSun className='text-cyan-200' /> : <FaMoon className='text-cyan-200' />}
            Theme
          </button>
        </div>

        <div className='flex flex-1 flex-col items-center justify-center gap-2 md:flex-row md:gap-3'>
          <Link
            to="/Play"
            className='inline-flex items-center gap-2 rounded-xl border border-cyan-100/50 bg-gradient-to-r from-cyan-400 to-teal-300 px-4 py-2 text-base font-bold text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(34,211,238,0.4)]'
          >
            <FaPlay />
            Play
          </Link>

          <button
            onClick={() => setShowLeaderboard(true)}
            className='inline-flex items-center gap-2 rounded-xl border border-violet-200/45 bg-violet-500/25 px-3 py-2 text-lg font-semibold text-violet-100 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-500/35'
          >
            <FaTrophy />
            Leaderboard
          </button>

          <div className='inline-flex items-center gap-2 rounded-xl border border-cyan-100/40 bg-white/10 px-3 py-2 text-base font-semibold'>
            <FaHashtag className='text-cyan-200' />
            Rank: #{stats.rank}
          </div>
        </div>

        <div className='flex items-center gap-2 rounded-xl border border-cyan-100/35 bg-white/10 px-3 py-2'>
          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-emerald-500 text-sm font-bold text-white'>
            {avatarText}
          </div>
          <div className='text-left text-sm leading-tight'>
            <p className='font-semibold text-cyan-100'>{username || 'Player'}</p>
            <p className='max-w-[170px] truncate text-cyan-50/90'>{email || 'No email'}</p>
          </div>
          <button
            onClick={handleLogout}
            className='inline-flex items-center gap-1 rounded-lg border border-rose-200/40 bg-rose-500/20 px-3 py-2 text-sm font-semibold text-rose-100 transition duration-200 hover:-translate-y-0.5 hover:bg-rose-500/30 hover:shadow-[0_0_14px_rgba(251,113,133,0.35)]'
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </div>

      <div className={`mx-auto mt-20 max-w-6xl rounded-[20px] p-4 backdrop-blur-lg md:p-6 ${isDark
        ? 'border border-slate-700 bg-slate-900/70 shadow-[0_28px_60px_-28px_rgba(6,182,212,0.35)]'
        : 'border border-white/70 bg-white/65 shadow-[0_28px_60px_-28px_rgba(15,23,42,0.6)]'
        }`}>
        <div className='grid gap-5 md:grid-cols-2'>
          <section className={`rounded-2xl p-6 shadow-sm ${isDark ? 'border border-slate-700 bg-slate-900/90' : 'border border-slate-200 bg-white/90'
            }`}>
            <h1 className={`text-4xl font-black tracking-[0.22em] ${isDark ? 'text-cyan-300' : 'text-slate-900'}`}>THE BALL</h1>
            <p className={`mt-2 text-base ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Choose your action and jump back into the game.</p>

            <div className='mt-8 space-y-3'>
              <Link
                to="/Play"
                className='inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3 text-base font-semibold text-white transition duration-200 hover:scale-[1.02] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-cyan-400'
              >
                <FaPlay />
                Play
              </Link>

              <Link
                to="/"
                className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-semibold transition duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 ${isDark
                  ? 'border border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700 focus:ring-slate-500'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-300'
                  }`}
              >
                <FaTimesCircle />
                Quit
              </Link>

              <button
                onClick={() => setShowLeaderboard(true)}
                className='inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-3 text-lg font-semibold text-white transition duration-200 hover:scale-[1.02] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-violet-300'
              >
                <FaTrophy />
                Leaderboard
              </button>
            </div>

            {role !== 'admin' && (
              <div className='mt-8 grid grid-cols-2 gap-3'>
                <div className={`rounded-xl p-3 ${isDark ? 'border border-slate-700 bg-slate-800' : 'border border-slate-200 bg-white'}`}>
                  <p className={`inline-flex items-center gap-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}><FaChartLine /> Score</p>
                  <p className={`mt-1 text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{stats.score}</p>
                </div>
                <div className={`rounded-xl p-3 ${isDark ? 'border border-slate-700 bg-slate-800' : 'border border-slate-200 bg-white'}`}>
                  <p className={`inline-flex items-center gap-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}><FaClock /> Play Time</p>
                  <p className={`mt-1 text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{stats.playTime}s</p>
                </div>
                <div className={`rounded-xl p-3 ${isDark ? 'border border-slate-700 bg-slate-800' : 'border border-slate-200 bg-white'}`}>
                  <p className={`inline-flex items-center gap-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}><FaLayerGroup /> Level</p>
                  <p className={`mt-1 text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{stats.level}</p>
                </div>
                <div className={`rounded-xl p-3 ${isDark ? 'border border-slate-700 bg-slate-800' : 'border border-slate-200 bg-white'}`}>
                  <p className={`inline-flex items-center gap-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}><FaHashtag /> Rank</p>
                  <p className={`mt-1 text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>#{stats.rank}</p>
                </div>
              </div>
            )}
          </section>

          <section className={`relative overflow-hidden rounded-2xl p-4 shadow-sm ${isDark ? 'border border-slate-700 bg-slate-900/90' : 'border border-slate-200 bg-white/90'
            }`}>
            <div className='relative h-[320px] rounded-xl bg-[url(/src/images/Anime22.png)] bg-cover bg-center'>
              <div className='absolute inset-0 rounded-xl bg-gradient-to-tr from-slate-900/35 via-transparent to-cyan-500/25 backdrop-blur-[1.6px]' />
              <div className='absolute left-3 top-3 rounded-lg border border-white/60 bg-white/80 px-3 py-1 text-xs font-bold text-emerald-700'>
                START
              </div>
              <div className='absolute bottom-3 right-3 rounded-lg border border-white/60 bg-white/80 px-3 py-1 text-xs font-bold text-rose-700'>
                FINISH
              </div>
            </div>
            <p className={`mt-3 text-base ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Map Preview</p>
          </section>
        </div>
      </div>

      {showLeaderboard && (
        <div className='fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm'>
          <div className={`w-full max-w-4xl rounded-2xl p-4 md:p-6 ${isDark ? 'border border-slate-700 bg-slate-900' : 'border border-slate-200 bg-white'
            }`}>
            <div className='mb-4 flex items-center justify-between'>
              <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Leaderboard</h2>
              <button
                className={`rounded-lg p-2 transition ${isDark ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'}`}
                onClick={() => setShowLeaderboard(false)}
                aria-label='Close leaderboard'
              >
                <FaTimes />
              </button>
            </div>

            <div className='max-h-[420px] overflow-auto rounded-xl border border-slate-200'>
              <table className='w-full min-w-[640px] text-left'>
                <thead className={`${isDark ? 'bg-slate-800 text-slate-100' : 'bg-slate-100 text-slate-700'}`}>
                  <tr>
                    <th className='px-4 py-3 text-base'>Rank</th>
                    <th className='px-4 py-3 text-base'>Username</th>
                    <th className='px-4 py-3 text-base'>Score</th>
                    <th className='px-4 py-3 text-base'>Play Time</th>
                    <th className='px-4 py-3 text-base'>Level</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingLeaderboard && (
                    <tr>
                      <td colSpan={5} className='px-4 py-8 text-center text-base text-slate-500'>Loading leaderboard...</td>
                    </tr>
                  )}
                  {!loadingLeaderboard && leaderboard.length === 0 && (
                    <tr>
                      <td colSpan={5} className='px-4 py-8 text-center text-base text-slate-500'>No leaderboard data available.</td>
                    </tr>
                  )}
                  {!loadingLeaderboard && leaderboard.map((item) => {
                    const isCurrentUser =
                      (email && item.email === email) ||
                      (!email && username && String(item.username).toLowerCase() === String(username).toLowerCase());
                    return (
                      <tr
                        key={item.id}
                        className={`border-t ${isCurrentUser
                          ? isDark
                            ? 'bg-emerald-900/35 text-emerald-100'
                            : 'bg-emerald-50'
                          : isDark
                            ? 'bg-slate-900 text-slate-200'
                            : 'bg-white text-slate-700'
                          }`}
                      >
                        <td className='px-4 py-3 text-base font-semibold'>#{item.rank}</td>
                        <td className='px-4 py-3 text-base'>
                          <span className='inline-flex items-center gap-2'>
                            {isCurrentUser && <span className='h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' />}
                            <span>{item.username}</span>
                          </span>
                        </td>
                        <td className='px-4 py-3 text-base'>{item.score}</td>
                        <td className='px-4 py-3 text-base'>{item.playTime}s</td>
                        <td className='px-4 py-3 text-base'>{item.level}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default User