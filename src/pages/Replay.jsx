import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../components/Firebase'
import { FaClock, FaDoorOpen, FaPlay, FaRedoAlt, FaShareAlt, FaSignOutAlt, FaTrophy } from 'react-icons/fa'
import { getCurrentUserStats } from '../api/gameStats'

const Replay = () => {
  const [timer, setTimer] = useState(0);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [score, setScore] = useState(120);
  const [level, setLevel] = useState(3);
  const [rank, setRank] = useState(5);
  const [copied, setCopied] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("username");
      localStorage.removeItem("email");
      localStorage.removeItem("role");
      localStorage.removeItem("uid");

      window.location.href = "/Login";
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  useEffect(() => {
    const savedTimer = localStorage.getItem("timer");
    if (savedTimer) {
      setTimer(Number(savedTimer));
    }
    setUsername(localStorage.getItem("username") || 'Player');
    setEmail(localStorage.getItem("email") || 'player@example.com');

    getCurrentUserStats(localStorage.getItem('uid')).then((backendStats) => {
      setScore(Number(backendStats.score || 0));
      setLevel(Number(backendStats.level || 1));
      setRank(Number(backendStats.rank || 0));
      localStorage.setItem('score', String(backendStats.score || 0));
      localStorage.setItem('playTime', String(backendStats.playTime || 0));
      localStorage.setItem('level', String(backendStats.level || 1));
      localStorage.setItem('rank', String(backendStats.rank || 0));
    }).catch((error) => {
      console.error('Failed to load replay stats:', error);
    });
  }, []);

  const handleShare = async () => {
    try {
      const text = `THE BALL - Time: ${timer}s | Score: ${score} | Level: ${level} | Rank: #${rank}`;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error('Copy failed', error);
    }
  };

  return (
    <div className='relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-emerald-950 px-4 py-8 font-[Poppins]'>
      <div className='pointer-events-none absolute inset-0 bg-black/40 backdrop-blur-[3px]' />

      <div className='relative z-20 mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-cyan-100/40 bg-gradient-to-r from-slate-900/85 via-slate-800/80 to-cyan-900/70 px-4 py-3 text-white backdrop-blur-md shadow-[0_18px_42px_-20px_rgba(14,116,144,0.9)]'>
        <div className='flex items-center gap-2'>
          <button
            onClick={handleShare}
            className='inline-flex items-center gap-2 rounded-xl border border-emerald-200/45 bg-emerald-500/25 px-3 py-2 text-sm font-semibold text-emerald-100 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-500/35'
          >
            <FaShareAlt />
            {copied ? 'Copied!' : 'Share'}
          </button>
        </div>

        <div className='flex flex-1 flex-col items-center justify-center gap-2 md:flex-row md:gap-3'>
          <Link
            to="/Play"
            className='inline-flex items-center gap-2 rounded-xl border border-cyan-100/50 bg-gradient-to-r from-cyan-400 to-teal-300 px-4 py-2 text-sm font-bold text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(34,211,238,0.4)]'
          >
            <FaRedoAlt />
            Replay
          </Link>

          <div className='inline-flex items-center gap-2 rounded-xl border border-cyan-100/40 bg-white/10 px-3 py-2 text-sm font-semibold'>
            <FaClock className='text-cyan-200' />
            Time: {timer}s
          </div>

          <Link
            to='/User'
            className='inline-flex items-center gap-2 rounded-xl border border-violet-200/45 bg-violet-500/25 px-3 py-2 text-sm font-semibold text-violet-100 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-500/35'
          >
            <FaTrophy />
            Leaderboard
          </Link>
        </div>

        <div className='flex items-center gap-2 rounded-xl border border-cyan-100/35 bg-white/10 px-3 py-2'>
          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 text-sm font-bold text-white'>
            {(username || 'P').charAt(0).toUpperCase()}
          </div>
          <div className='text-left text-xs leading-tight'>
            <p className='font-semibold text-cyan-100'>{username}</p>
            <p className='max-w-[170px] truncate text-cyan-50/90'>{email}</p>
          </div>
          <button
            onClick={handleLogout}
            className='inline-flex items-center gap-1 rounded-lg border border-rose-200/40 bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-100 transition duration-200 hover:-translate-y-0.5 hover:bg-rose-500/30 hover:shadow-[0_0_14px_rgba(251,113,133,0.35)]'
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </div>

      <div className='relative z-20 mx-auto mt-10 flex max-w-3xl items-center justify-center'>
        <div className='w-full rounded-[20px] border border-white/20 bg-white/10 p-6 text-white shadow-[0_28px_80px_-30px_rgba(99,102,241,0.85)] backdrop-blur-2xl md:p-8'>
          <h1 className='text-center text-4xl font-black tracking-[0.22em] text-cyan-200'>THE BALL</h1>
          <p className='mt-2 text-center text-lg font-semibold text-emerald-200'>Level Complete!</p>

          <div className='mx-auto mt-6 w-fit animate-pulse rounded-full border border-cyan-200/45 bg-cyan-400/20 px-8 py-3 shadow-[0_0_22px_rgba(34,211,238,0.35)]'>
            <p className='text-center text-3xl font-extrabold tracking-wide'>Time: {timer}s</p>
          </div>

          <div className='mt-6 grid grid-cols-1 gap-3 md:grid-cols-3'>
            <div className='rounded-xl border border-white/20 bg-white/10 p-3 text-center'>
              <p className='text-xs uppercase tracking-wide text-cyan-100/85'>Score</p>
              <p className='mt-1 text-xl font-bold'>{score}</p>
            </div>
            <div className='rounded-xl border border-white/20 bg-white/10 p-3 text-center'>
              <p className='text-xs uppercase tracking-wide text-cyan-100/85'>Level</p>
              <p className='mt-1 text-xl font-bold'>{level}</p>
            </div>
            <div className='rounded-xl border border-white/20 bg-white/10 p-3 text-center'>
              <p className='text-xs uppercase tracking-wide text-cyan-100/85'>Rank</p>
              <p className='mt-1 text-xl font-bold'>#{rank}</p>
            </div>
          </div>

          <div className='mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row'>
            <Link
              to="/Play"
              className='inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3 text-base font-semibold text-white transition duration-200 hover:scale-105 hover:shadow-[0_0_24px_rgba(59,130,246,0.45)] sm:w-[190px]'
            >
              <FaRedoAlt />
              Replay
            </Link>
            <Link
              to="/"
              className='inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300/50 bg-slate-900/30 px-6 py-3 text-base font-semibold text-slate-100 transition duration-200 hover:scale-105 hover:bg-slate-900/45 sm:w-[190px]'
            >
              <FaDoorOpen />
              Quit
            </Link>
          </div>

          <div className='mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row'>
            <Link
              to='/User'
              className='inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200/50 bg-violet-500/30 px-4 py-2 text-sm font-semibold text-violet-100 transition hover:scale-105 sm:w-[180px]'
            >
              <FaTrophy />
              Leaderboard
            </Link>
            <button
              onClick={handleShare}
              className='inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200/45 bg-emerald-500/25 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:scale-105 sm:w-[180px]'
            >
              <FaShareAlt />
              {copied ? 'Copied!' : 'Share Score'}
            </button>
            <Link
              to='/Play'
              className='inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-200/45 bg-cyan-500/25 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:scale-105 sm:w-[180px]'
            >
              <FaPlay />
              Next Level
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Replay