import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth, db } from '../components/Firebase'
import { setDoc, doc } from 'firebase/firestore'
import { toast } from 'react-toastify'
import { FaMoon, FaSun } from 'react-icons/fa'

const Register = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        setDarkMode(localStorage.getItem('theme') === 'dark');
    }, []);

    const toggleTheme = () => {
        setDarkMode((prev) => {
            const next = !prev;
            localStorage.setItem('theme', next ? 'dark' : 'light');
            return next;
        });
    };

    const isDark = darkMode;

    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('Passwords do not match.', { position: 'top-center' });
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await setDoc(doc(db, 'Users', user.uid), {
                email: user.email,
                username: username,
                score: 0,
                playTime: 0,
                level: 1,
                rank: 0,
            });

            toast.success('User registered successfully!', { position: 'top-center' });
            navigate('/Login');
        } catch (error) {
            toast.error(error.message, { position: 'top-center' });
        }
    };

    return (
        <div className={`min-h-screen px-4 font-[Poppins] transition-colors duration-300 ${isDark
            ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950'
            : 'bg-gradient-to-br from-slate-100 via-cyan-50 to-emerald-100'
            }`}>
            <button
                onClick={toggleTheme}
                className={`fixed top-4 right-4 z-40 inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-base font-semibold transition duration-200 hover:-translate-y-0.5 ${isDark
                    ? 'border-cyan-200/50 bg-slate-900/70 text-cyan-100'
                    : 'border-slate-300 bg-white/90 text-slate-700'
                    }`}
            >
                {isDark ? <FaSun className='text-amber-300' /> : <FaMoon className='text-indigo-600' />}
                {isDark ? 'Light' : 'Dark'}
            </button>

            <form onSubmit={handleRegister} className='mx-auto flex min-h-screen w-full max-w-md items-center'>
                <div className='flex w-full flex-col gap-5'>
                    <h1 className={`text-center text-3xl font-extrabold tracking-[0.25em] ${isDark ? 'text-cyan-300' : 'text-slate-900'}`}>
                        THE BALL
                    </h1>

                    <div className='auth-bouncing-ball' aria-hidden='true'></div>

                    <h2 className={`text-center text-5xl font-black tracking-wide ${isDark ? 'text-cyan-200' : 'text-slate-900'}`}>
                        Register
                    </h2>

                    <label className={`text-base font-semibold ${isDark ? 'text-cyan-100' : 'text-slate-800'}`}>
                        Username
                        <input
                            type='text'
                            className={`mt-2 h-11 w-full rounded-2xl border px-4 text-base outline-none transition ${isDark
                                ? 'border-cyan-100/35 bg-slate-900/55 text-cyan-50 placeholder:text-cyan-200/60'
                                : 'border-slate-300 bg-white/90 text-slate-900 placeholder:text-slate-500'
                                } focus:ring-2 focus:ring-cyan-300/70 focus:border-cyan-300`}
                            placeholder='Enter username'
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </label>

                    <label className={`text-base font-semibold ${isDark ? 'text-cyan-100' : 'text-slate-800'}`}>
                        Email
                        <input
                            type='email'
                            className={`mt-2 h-11 w-full rounded-2xl border px-4 text-base outline-none transition ${isDark
                                ? 'border-cyan-100/35 bg-slate-900/55 text-cyan-50 placeholder:text-cyan-200/60'
                                : 'border-slate-300 bg-white/90 text-slate-900 placeholder:text-slate-500'
                                } focus:ring-2 focus:ring-cyan-300/70 focus:border-cyan-300`}
                            placeholder='you@example.com'
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            required
                        />
                    </label>

                    <label className={`text-base font-semibold ${isDark ? 'text-cyan-100' : 'text-slate-800'}`}>
                        Password
                        <input
                            type='password'
                            className={`mt-2 h-11 w-full rounded-2xl border px-4 text-base outline-none transition ${isDark
                                ? 'border-cyan-100/35 bg-slate-900/55 text-cyan-50 placeholder:text-cyan-200/60'
                                : 'border-slate-300 bg-white/90 text-slate-900 placeholder:text-slate-500'
                                } focus:ring-2 focus:ring-cyan-300/70 focus:border-cyan-300`}
                            placeholder='Create password'
                            onChange={(e) => setPassword(e.target.value)}
                            value={password}
                            required
                        />
                    </label>

                    <label className={`text-base font-semibold ${isDark ? 'text-cyan-100' : 'text-slate-800'}`}>
                        Confirm Password
                        <input
                            type='password'
                            className={`mt-2 h-11 w-full rounded-2xl border px-4 text-base outline-none transition ${isDark
                                ? 'border-cyan-100/35 bg-slate-900/55 text-cyan-50 placeholder:text-cyan-200/60'
                                : 'border-slate-300 bg-white/90 text-slate-900 placeholder:text-slate-500'
                                } focus:ring-2 focus:ring-cyan-300/70 focus:border-cyan-300`}
                            placeholder='Confirm password'
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            value={confirmPassword}
                            required
                        />
                    </label>

                    <button
                        type='submit'
                        className='h-11 w-full rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-400 to-teal-300 text-lg font-bold text-slate-900 shadow-lg shadow-cyan-500/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(34,211,238,0.45)]'
                    >
                        Register
                    </button>

                    <p className={`text-center text-base ${isDark ? 'text-cyan-50' : 'text-slate-800'}`}>
                        Already have an account? <Link to='/Login' className='font-semibold text-blue-700 hover:underline'>login here</Link>
                    </p>
                </div>
            </form>
        </div>
    )
}

export default Register
