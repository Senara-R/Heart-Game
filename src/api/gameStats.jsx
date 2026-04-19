import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    writeBatch,
} from 'firebase/firestore';
import { db } from '../components/Firebase';

const USERS_COLLECTION = 'Users';

const normalizeUser = (id, data = {}) => ({
    id,
    username: data.username || 'Player',
    email: data.email || '',
    score: Number(data.score || 0),
    playTime: Number(data.playTime || 0),
    level: Number(data.level || 1),
    rank: Number(data.rank || 0),
});

export const getCurrentSessionUser = () => ({
    uid: localStorage.getItem('uid') || '',
    username: localStorage.getItem('username') || 'Player',
    email: localStorage.getItem('email') || '',
});

const resolveUserRecord = async (uid, email) => {
    if (uid && uid !== 'admin') {
        const uidRef = doc(db, USERS_COLLECTION, uid);
        const uidSnap = await getDoc(uidRef);
        if (uidSnap.exists()) {
            return { id: uid, ref: uidRef, snap: uidSnap };
        }
    }

    if (email) {
        const allSnap = await getDocs(collection(db, USERS_COLLECTION));
        const match = allSnap.docs.find((item) => {
            const itemEmail = String(item.data()?.email || '').toLowerCase();
            return itemEmail === String(email).toLowerCase();
        });

        if (match) {
            const matchedRef = doc(db, USERS_COLLECTION, match.id);
            if (!uid || uid !== match.id) {
                localStorage.setItem('uid', match.id);
            }
            return { id: match.id, ref: matchedRef, snap: match };
        }
    }

    return null;
};

export const getLeaderboard = async () => {
    const snap = await getDocs(collection(db, USERS_COLLECTION));
    const rows = snap.docs.map((item) => normalizeUser(item.id, item.data()));

    const sorted = rows.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.playTime !== b.playTime) return a.playTime - b.playTime;
        return b.level - a.level;
    });

    return sorted.map((item, index) => ({ ...item, rank: index + 1 }));
};

export const recalculateRanks = async () => {
    const ranked = await getLeaderboard();
    const batch = writeBatch(db);

    ranked.forEach((item) => {
        batch.update(doc(db, USERS_COLLECTION, item.id), { rank: item.rank });
    });

    if (ranked.length > 0) {
        await batch.commit();
    }

    return ranked;
};

export const getCurrentUserStats = async (uid) => {
    const sessionEmail = localStorage.getItem('email') || '';

    if (uid === 'admin') {
        return { score: 0, playTime: 0, level: 1, rank: '-' };
    }

    const record = await resolveUserRecord(uid, sessionEmail);

    if (!record) {
        return { score: 0, playTime: 0, level: 1, rank: '-' };
    }

    const data = normalizeUser(record.id, record.snap.data());
    return {
        score: data.score,
        playTime: data.playTime,
        level: data.level,
        rank: data.rank || '-',
    };
};

export const persistGameResult = async ({ timer, level, won }) => {
    const { uid, username, email } = getCurrentSessionUser();
    if (uid === 'admin') {
        return { score: 0, playTime: 0, level: 1, rank: '-' };
    }

    const record = await resolveUserRecord(uid, email);
    const resolvedId = record?.id || uid;
    if (!resolvedId) {
        return { score: 0, playTime: 0, level: 1, rank: '-' };
    }

    const userRef = doc(db, USERS_COLLECTION, resolvedId);
    const existingSnap = record?.snap || await getDoc(userRef);
    const existingData = existingSnap.exists()
        ? normalizeUser(resolvedId, existingSnap.data())
        : normalizeUser(resolvedId, { username, email });

    const normalizedTimer = Number(timer || 0);
    const normalizedLevel = Number(level || 1);
    const runScore = won
        ? normalizedLevel * 120 + Math.max(0, 180 - normalizedTimer)
        : normalizedLevel * 80;

    const payload = {
        username: existingData.username || username,
        email: existingData.email || email,
        score: Math.max(existingData.score, runScore),
        playTime: Math.max(existingData.playTime, normalizedTimer),
        level: Math.max(existingData.level, normalizedLevel),
        updatedAt: Date.now(),
    };

    if (existingSnap.exists()) {
        await updateDoc(userRef, payload);
    } else {
        await setDoc(userRef, payload);
    }

    const ranked = await recalculateRanks();
    const current = ranked.find((item) => item.id === resolvedId);

    const finalStats = {
        score: current?.score ?? payload.score,
        playTime: current?.playTime ?? payload.playTime,
        level: current?.level ?? payload.level,
        rank: current?.rank ?? '-',
    };

    localStorage.setItem('score', String(finalStats.score));
    localStorage.setItem('playTime', String(finalStats.playTime));
    localStorage.setItem('level', String(finalStats.level));
    localStorage.setItem('rank', String(finalStats.rank));

    return finalStats;
};
