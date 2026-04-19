import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    updateDoc,
} from 'firebase/firestore';
import { toast } from 'react-toastify';
import { FaMoon, FaPlus, FaSearch, FaSignOutAlt, FaSun, FaTimes } from 'react-icons/fa';
import { auth, db } from '../components/Firebase';
import { recalculateRanks } from '../api/gameStats';

const PAGE_SIZE = 6;

const emptyForm = {
    username: '',
    email: '',
    password: '',
};

const Admin = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('score');
    const [page, setPage] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [mode, setMode] = useState('add');
    const [currentId, setCurrentId] = useState('');
    const [formData, setFormData] = useState(emptyForm);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [darkMode, setDarkMode] = useState(false);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('username');
            localStorage.removeItem('email');
            localStorage.removeItem('role');
            localStorage.removeItem('uid');
            navigate('/Login');
        } catch (error) {
            console.error('Logout Error:', error);
        }
    };

    const loadUsers = async () => {
        setLoading(true);
        try {
            const snap = await getDocs(collection(db, 'Users'));
            const rows = snap.docs.map((item) => {
                const data = item.data();
                return {
                    id: item.id,
                    username: data.username || 'Player',
                    email: data.email || '',
                    score: Number(data.score || 0),
                    playTime: Number(data.playTime || 0),
                    level: Number(data.level || 1),
                    rank: Number(data.rank || 0),
                };
            });
            setUsers(rows);
        } catch (error) {
            console.error('Failed to load users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const role = localStorage.getItem('role');
        if (role !== 'admin') {
            navigate('/User');
            return;
        }

        const prefersDark = localStorage.getItem('theme') === 'dark';
        setDarkMode(prefersDark);
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();
        let result = users.filter((item) => {
            if (!query) return true;
            return (
                item.username.toLowerCase().includes(query) ||
                item.email.toLowerCase().includes(query)
            );
        });

        result = result.sort((a, b) => {
            if (sortBy === 'playTime') {
                return b.playTime - a.playTime;
            }
            return b.score - a.score;
        });

        return result;
    }, [users, search, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));

    const pagedUsers = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return filteredUsers.slice(start, start + PAGE_SIZE);
    }, [filteredUsers, page]);

    useEffect(() => {
        if (page > totalPages) {
            setPage(totalPages);
        }
    }, [totalPages, page]);

    const openAddModal = () => {
        setMode('add');
        setCurrentId('');
        setFormData(emptyForm);
        setShowModal(true);
    };

    const openEditModal = (user) => {
        setMode('edit');
        setCurrentId(user.id);
        setFormData({
            username: user.username,
            email: user.email,
            password: user.password || '',
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setCurrentId('');
    };

    const handleFormChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const basePayload = {
                username: formData.username.trim() || 'Player',
                email: formData.email.trim(),
                password: String(formData.password || ''),
            };

            if (!basePayload.email) {
                toast.error('Email is required');
                return;
            }

            if (mode === 'add') {
                const payload = {
                    ...basePayload,
                    score: 0,
                    playTime: 0,
                    level: 1,
                    rank: 0,
                };
                await addDoc(collection(db, 'Users'), payload);
                await recalculateRanks();
                toast.success('User added');
            } else {
                await updateDoc(doc(db, 'Users', currentId), basePayload);
                await recalculateRanks();
                toast.success('User updated');
            }

            closeModal();
            loadUsers();
        } catch (error) {
            console.error('Failed to save user:', error);
            toast.error('Failed to save user');
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            await deleteDoc(doc(db, 'Users', deleteTarget.id));
            await recalculateRanks();
            toast.success('User deleted');
            setDeleteTarget(null);
            loadUsers();
        } catch (error) {
            console.error('Failed to delete user:', error);
            toast.error('Failed to delete user');
        }
    };

    const toggleTheme = () => {
        setDarkMode((prev) => {
            const next = !prev;
            localStorage.setItem('theme', next ? 'dark' : 'light');
            return next;
        });
    };

    const isDark = darkMode;

    return (
        <div className={`min-h-screen p-4 md:p-8 font-[Poppins] transition-colors duration-300 ${isDark
            ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950'
            : 'bg-gradient-to-br from-slate-100 via-cyan-50 to-indigo-100'
            }`}>
            <div className={`mx-auto max-w-7xl rounded-[20px] p-4 md:p-6 ${isDark
                ? 'border border-slate-700 bg-slate-900/80'
                : 'border border-white/70 bg-white/75'
                } backdrop-blur-lg shadow-[0_28px_60px_-28px_rgba(15,23,42,0.6)]`}>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                    <h1 className={`text-3xl font-black tracking-wide ${isDark ? 'text-cyan-300' : 'text-slate-900'}`}>
                        Admin Dashboard
                    </h1>
                    <div className='flex gap-2'>
                        <button
                            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${isDark
                                ? 'border-slate-600 bg-slate-800 text-slate-100'
                                : 'border-slate-300 bg-white text-slate-700'
                                }`}
                            onClick={toggleTheme}
                        >
                            {isDark ? <FaSun /> : <FaMoon />}
                            Theme
                        </button>
                        <button
                            className='inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600'
                            onClick={handleLogout}
                        >
                            <FaSignOutAlt />
                            Logout
                        </button>
                    </div>
                </div>

                <div className='mt-5 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]'>
                    <label className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 ${isDark ? 'border border-slate-700 bg-slate-800 text-slate-100' : 'border border-slate-300 bg-white text-slate-700'
                        }`}>
                        <FaSearch />
                        <input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder='Search username or email'
                            className='w-full bg-transparent outline-none'
                        />
                    </label>

                    <select
                        value={sortBy}
                        onChange={(e) => {
                            setSortBy(e.target.value);
                            setPage(1);
                        }}
                        className={`rounded-xl px-3 py-2 text-sm font-semibold outline-none ${isDark ? 'border border-slate-700 bg-slate-800 text-slate-100' : 'border border-slate-300 bg-white text-slate-700'
                            }`}
                    >
                        <option value='score'>Sort by Score</option>
                        <option value='playTime'>Sort by Play Time</option>
                    </select>

                    <button
                        onClick={openAddModal}
                        className='inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:scale-[1.02]'
                    >
                        <FaPlus />
                        Add User
                    </button>
                </div>

                <div className='mt-5 overflow-hidden rounded-xl border border-slate-200'>
                    <div className='hidden md:block'>
                        <table className='w-full'>
                            <thead className={`${isDark ? 'bg-slate-800 text-slate-100' : 'bg-slate-100 text-slate-700'}`}>
                                <tr>
                                    <th className='px-4 py-3 text-left text-sm'>Rank</th>
                                    <th className='px-4 py-3 text-left text-sm'>Username</th>
                                    <th className='px-4 py-3 text-left text-sm'>Email</th>
                                    <th className='px-4 py-3 text-left text-sm'>Score</th>
                                    <th className='px-4 py-3 text-left text-sm'>Play Time</th>
                                    <th className='px-4 py-3 text-left text-sm'>Level</th>
                                    <th className='px-4 py-3 text-left text-sm'>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading && (
                                    <tr>
                                        <td colSpan={7} className='px-4 py-6 text-center text-sm text-slate-500'>Loading users...</td>
                                    </tr>
                                )}
                                {!loading && pagedUsers.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className='px-4 py-6 text-center text-sm text-slate-500'>No users found.</td>
                                    </tr>
                                )}
                                {!loading && pagedUsers.map((user) => (
                                    <tr key={user.id} className={`${isDark ? 'border-t border-slate-700 bg-slate-900 text-slate-200' : 'border-t bg-white text-slate-700'}`}>
                                        <td className='px-4 py-3 text-sm font-semibold'>#{user.rank || '-'}</td>
                                        <td className='px-4 py-3 text-sm'>{user.username}</td>
                                        <td className='px-4 py-3 text-sm'>{user.email}</td>
                                        <td className='px-4 py-3 text-sm'>{user.score}</td>
                                        <td className='px-4 py-3 text-sm'>{user.playTime}s</td>
                                        <td className='px-4 py-3 text-sm'>{user.level}</td>
                                        <td className='px-4 py-3 text-sm'>
                                            <div className='flex gap-2'>
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    className='rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-1 text-cyan-700 transition hover:bg-cyan-100'
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(user)}
                                                    className='rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700 transition hover:bg-rose-100'
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className='grid gap-3 p-3 md:hidden'>
                        {loading && <p className='text-sm text-slate-500'>Loading users...</p>}
                        {!loading && pagedUsers.length === 0 && <p className='text-sm text-slate-500'>No users found.</p>}
                        {!loading && pagedUsers.map((user) => (
                            <div key={user.id} className={`rounded-xl p-3 ${isDark ? 'border border-slate-700 bg-slate-900 text-slate-200' : 'border border-slate-200 bg-white text-slate-700'}`}>
                                <p className='text-sm font-semibold'>{user.username}</p>
                                <p className='text-xs'>{user.email}</p>
                                <p className='text-xs'>Rank: #{user.rank || '-'}</p>
                                <p className='mt-2 text-xs'>Score: {user.score}</p>
                                <p className='text-xs'>Play Time: {user.playTime}s</p>
                                <p className='text-xs'>Level: {user.level}</p>
                                <div className='mt-3 flex gap-2'>
                                    <button
                                        onClick={() => openEditModal(user)}
                                        className='rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs text-cyan-700'
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => setDeleteTarget(user)}
                                        className='rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700'
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className='mt-4 flex items-center justify-between'>
                    <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        Page {page} of {totalPages}
                    </p>
                    <div className='flex gap-2'>
                        <button
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={page === 1}
                            className='rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm disabled:opacity-50'
                        >
                            Prev
                        </button>
                        <button
                            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={page === totalPages}
                            className='rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm disabled:opacity-50'
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {showModal && (
                <div className='fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm'>
                    <div className={`w-full max-w-lg rounded-2xl p-5 ${isDark ? 'border border-slate-700 bg-slate-900' : 'border border-slate-200 bg-white'
                        }`}>
                        <div className='mb-4 flex items-center justify-between'>
                            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                {mode === 'add' ? 'Add User' : 'Edit User'}
                            </h2>
                            <button onClick={closeModal} className={`${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={handleSave} className='grid gap-3'>
                            <input
                                value={formData.username}
                                onChange={(e) => handleFormChange('username', e.target.value)}
                                placeholder='Username'
                                className='rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-300'
                            />
                            <input
                                value={formData.email}
                                onChange={(e) => handleFormChange('email', e.target.value)}
                                placeholder='Email'
                                type='email'
                                className='rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-300'
                            />
                            <input
                                value={formData.password}
                                onChange={(e) => handleFormChange('password', e.target.value)}
                                placeholder='Password'
                                type='password'
                                className='rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-300'
                            />
                            <button
                                type='submit'
                                className='mt-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 font-semibold text-white transition hover:scale-[1.01]'
                            >
                                {mode === 'add' ? 'Add User' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className='fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm'>
                    <div className={`w-full max-w-sm rounded-2xl p-5 ${isDark ? 'border border-slate-700 bg-slate-900 text-slate-100' : 'border border-slate-200 bg-white text-slate-800'
                        }`}>
                        <h3 className='text-lg font-bold'>Delete User</h3>
                        <p className='mt-2 text-sm'>Are you sure you want to delete {deleteTarget.username}?</p>
                        <div className='mt-4 flex justify-end gap-2'>
                            <button
                                onClick={() => setDeleteTarget(null)}
                                className='rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm text-black'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className='rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-sm text-rose-700'
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;
