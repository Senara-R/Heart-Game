import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../components/Firebase'
import { toast } from 'react-toastify'
import { FaMoon, FaSun } from 'react-icons/fa'

const RBAC_LOGIN_URL =
    import.meta.env.VITE_RBAC_LOGIN_URL ||
    '';
const ADMIN_LOGIN_ID = (import.meta.env.VITE_ADMIN_LOGIN_ID || 'admin@gmail.com').toLowerCase();
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_LOGIN_PASSWORD || 'admin123';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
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

    const handleLogin = async (e) => {
        e.preventDefault();

        const normalizedEmail = email.trim().toLowerCase();
        const isAdminCredentials =
            normalizedEmail === ADMIN_LOGIN_ID &&
            password === ADMIN_PASSWORD;

        try {
            let role = isAdminCredentials ? 'admin' : 'user';

            if (RBAC_LOGIN_URL) {
                try {
                    const roleResponse = await fetch(RBAC_LOGIN_URL, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ email, password }),
                    });

                    if (roleResponse.ok) {
                        const roleData = await roleResponse.json();
                        if (roleData?.allowed === false) {
                            throw new Error('User is not allowed to login');
                        }
                        role = roleData?.role || role;
                    }
                } catch (rbacError) {
                    console.warn('RBAC backend not reachable, continuing with local auth flow');
                }
            }

            if (isAdminCredentials) {
                localStorage.setItem('username', 'Admin');
                localStorage.setItem('email', ADMIN_LOGIN_ID);
                localStorage.setItem('role', 'admin');
                localStorage.setItem('uid', 'admin');
            } else {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;
                localStorage.setItem('username', user.displayName || 'Player');
                localStorage.setItem('email', user.email);
                localStorage.setItem('role', role || 'user');
                localStorage.setItem('uid', user.uid);
            }

            window.location.href = (isAdminCredentials || role === 'admin') ? '/Admin' : '/User';
            toast.success('User logged in successfully!', { position: 'top-center' });
        } catch (error) {
            const firebaseErrorMessage = error?.message || "User can't log in";
            toast.error(firebaseErrorMessage, { position: 'top-center' });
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

            <form onSubmit={handleLogin} className='mx-auto flex min-h-screen w-full max-w-md items-center'>
                <div className='flex w-full flex-col gap-5'>
                    <h1 className={`text-center text-3xl font-extrabold tracking-[0.25em] ${isDark ? 'text-cyan-300' : 'text-slate-900'}`}>
                        THE BALL
                    </h1>

                    <div className='auth-bouncing-ball' aria-hidden='true'></div>

                    <h2 className={`text-center text-5xl font-black tracking-wide ${isDark ? 'text-cyan-200' : 'text-slate-900'}`}>
                        Login
                    </h2>

                    <label className={`text-base font-semibold ${isDark ? 'text-cyan-100' : 'text-slate-800'}`}>
                        Email
                        <input
                            type='email'
                            className={`mt-2 h-11 w-full rounded-2xl border px-4 text-base outline-none transition ${isDark
                                ? 'border-cyan-100/35 bg-slate-900/55 text-cyan-50 placeholder:text-cyan-200/60'
                                : 'border-slate-300 bg-white/90 text-slate-900 placeholder:text-slate-500'
                                } focus:ring-2 focus:ring-cyan-300/70 focus:border-cyan-300`}
                            placeholder='you@example.com'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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
                            placeholder='Enter password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </label>

                    <button
                        type='submit'
                        className='h-11 w-full rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-400 to-teal-300 text-lg font-bold text-slate-900 shadow-lg shadow-cyan-500/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(34,211,238,0.45)]'
                    >
                        Login
                    </button>

                    <p className={`text-center text-base ${isDark ? 'text-cyan-50' : 'text-slate-800'}`}>
                        New to heart game <Link to='/Register' className='font-semibold text-blue-700 hover:underline'>register here</Link>
                    </p>
                </div>
            </form>
        </div>
    )
}

export default Login
