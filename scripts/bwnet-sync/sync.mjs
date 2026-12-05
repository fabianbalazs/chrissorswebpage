import admin from 'firebase-admin';

const {
    BWNET_EMAIL,
    BWNET_PASSWORD,
    FIREBASE_SERVICE_ACCOUNT,
    BWNET_SALON_ID = '2655d503-3171-4d91-9aa3-cbce3d08a403',
    BWNET_STAFF_ID = '21287fd5-2e53-46a6-b8e6-7a3a3379f648',
    DAYS_AHEAD = '60',
    DRY_RUN = 'false'
} = process.env;

const LOCATION = 'Debrecen';
const TZ = 'Europe/Budapest';
const AUTH_BASE = 'https://bwnet.hu/partner/api/auth';
const API_BASE = `https://api.bwnet.hu/partner/salons/${BWNET_SALON_ID}`;
const STATUSES = ['new', 'confirmed', 'done'];
const DOC_PREFIX = 'bwnet_';
const dryRun = DRY_RUN === 'true';

if (!BWNET_EMAIL || !BWNET_PASSWORD) throw new Error('Hiányzik a BWNET_EMAIL vagy BWNET_PASSWORD.');
if (!FIREBASE_SERVICE_ACCOUNT) throw new Error('Hiányzik a FIREBASE_SERVICE_ACCOUNT.');

const cookies = new Map();
function storeCookies(res) {
    for (const c of res.headers.getSetCookie()) {
        const [pair] = c.split(';');
        const i = pair.indexOf('=');
        cookies.set(pair.slice(0, i), pair.slice(i + 1));
    }
}
const cookieHeader = () => [...cookies].map(([k, v]) => `${k}=${v}`).join('; ');

async function login() {
    const csrfRes = await fetch(`${AUTH_BASE}/csrf`);
    storeCookies(csrfRes);
    const { csrfToken } = await csrfRes.json();

    const loginRes = await fetch(`${AUTH_BASE}/callback/credentials`, {
        method: 'POST',
        redirect: 'manual',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookieHeader() },
        body: new URLSearchParams({
            email: BWNET_EMAIL,
            password: BWNET_PASSWORD,
            csrfToken,
            callbackUrl: 'https://bwnet.hu/partner/hu',
            json: 'true'
        })
    });
    storeCookies(loginRes);

    const session = await (await fetch(`${AUTH_BASE}/session`, { headers: { Cookie: cookieHeader() } })).json();
    if (!session?.accessToken) throw new Error(`BWNET bejelentkezés sikertelen (HTTP ${loginRes.status}).`);
    return session.accessToken;
}

async function api(token, path) {
    const res = await fetch(API_BASE + path, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`BWNET API hiba ${res.status}: ${path}`);
    return res.json();
}

const fmt = (d, opts) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', ...opts }).format(d);
const localDate = d => fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' });
const localTime = d => fmt(d, { hour: '2-digit', minute: '2-digit' });

async function fetchBookings(token, from, to) {
    const all = [];
    const step = 31 * 24 * 60 * 60 * 1000;
    for (let start = from.getTime(); start < to.getTime(); start += step) {
        const end = new Date(Math.min(start + step, to.getTime()));
        const qs = new URLSearchParams({ from: new Date(start).toISOString(), to: end.toISOString() });
        STATUSES.forEach(s => qs.append('statuses', s));
        all.push(...await api(token, `/bookings/calendar?${qs}`));
    }
    const unique = new Map(all.map(b => [b.id, b]));
    return [...unique.values()].filter(b => b.staffId === BWNET_STAFF_ID && STATUSES.includes(b.status));
}

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();

async function findUser(email) {
    if (!email) return null;
    for (const candidate of new Set([email, email.toLowerCase()])) {
        const snap = await db.collection('users').where('email', '==', candidate).limit(1).get();
        if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() };
    }
    return null;
}

async function loadServices() {
    const snap = await db.collection('services').get();
    return snap.docs
        .map(d => ({ name: d.data().name, time: parseInt(d.data().time) || 0 }))
        .filter(s => s.name && s.time > 0);
}

const shuffle = arr => arr
    .map(v => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map(([, v]) => v);

function pickServices(services, duration) {
    const exact = shuffle(services.filter(s => s.time === duration));
    if (exact.length) return [exact[0]];

    const search = (remaining, pool) => {
        for (let i = 0; i < pool.length; i++) {
            const s = pool[i];
            if (s.time === remaining) return [s];
            if (s.time < remaining) {
                const rest = search(remaining - s.time, pool.slice(i + 1));
                if (rest) return [s, ...rest];
            }
        }
        return null;
    };
    return search(duration, shuffle(services));
}

async function main() {
    const token = await login();
    console.log('BWNET bejelentkezés rendben.');

    const now = new Date();
    const today = localDate(now);
    const from = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const to = new Date(now.getTime() + Number(DAYS_AHEAD) * 24 * 60 * 60 * 1000);
    const lastDate = localDate(to);

    const bookings = (await fetchBookings(token, from, to)).filter(b => localDate(new Date(b.startAt)) >= today);
    console.log(`${bookings.length} BWNET foglalás (${today} – ${lastDate}).`);

    const services = await loadServices();
    const existingServices = new Map((await db.collection('bookings').where('source', '==', 'bwnet').get())
        .docs.map(d => [d.id, d.data()]));
    const emailCache = new Map();
    const seen = new Set();
    let matched = 0;
    let created = 0;
    let updated = 0;
    let unchanged = 0;

    for (const b of bookings) {
        const id = DOC_PREFIX + b.id;
        seen.add(id);

        const recordId = b.client?.clientRecordId;
        if (recordId && !emailCache.has(recordId)) {
            const record = await api(token, `/client-records/${recordId}`).catch(() => null);
            emailCache.set(recordId, (record?.email || '').trim());
        }
        const email = emailCache.get(recordId) || '';
        const user = await findUser(email);
        if (user) matched++;

        const startAt = new Date(b.startAt);
        const endAt = new Date(b.endAt);
        const occupied = { location: LOCATION, date: localDate(startAt), start: localTime(startAt), end: localTime(endAt) };
        const duration = b.durationMinutes ?? Math.round((endAt - startAt) / 60000);
        const previous = existingServices.get(id);
        let servicesStr;
        if (previous?.duration === duration && previous.services) {
            servicesStr = previous.services;
        } else {
            const picked = pickServices(services, duration);
            if (picked) {
                servicesStr = picked.map(s => s.name).join(', ');
            } else {
                servicesStr = b.serviceName?.hu || b.serviceName?.en || '';
                console.warn(`Nincs ${duration} perces szolgáltatás-kombináció, BWNET név marad: ${id}`);
            }
        }
        const booking = {
            ...occupied,
            duration,
            clientUid: user?.id ?? '',
            clientName: user?.name ?? 'BWNET vendég',
            clientEmail: user?.email ?? email,
            clientPhone: user?.phone ?? '',
            clientInsta: user?.insta ?? '',
            clientNote: `${servicesStr} | BWNET foglalás`,
            services: servicesStr,
            source: 'bwnet',
            bwnetId: b.id,
            bwnetStatus: b.status
        };

        if (previous && Object.keys(booking).every(k => previous[k] === booking[k])) {
            unchanged++;
            continue;
        }
        previous ? updated++ : created++;
        console.log(`${previous ? 'Frissítés' : 'Új'}: ${id} (${occupied.date} ${occupied.start}–${occupied.end})`);

        const overlap = await db.collection('occupiedTimes')
            .where('date', '==', occupied.date).where('location', '==', LOCATION).get();
        const conflicts = overlap.docs.filter(d => d.id !== id &&
            occupied.start < d.data().end && occupied.end > d.data().start);
        if (conflicts.length) {
            console.warn(`Ütközés: ${occupied.date} ${occupied.start}–${occupied.end} (${conflicts.map(d => d.id).join(', ')})`);
        }

        if (dryRun) continue;
        const batch = db.batch();
        batch.set(db.collection('bookings').doc(id),
            { ...booking, syncedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
        batch.set(db.collection('occupiedTimes').doc(id), occupied);
        batch.set(db.collection('bookingDays').doc(`${occupied.date}_${LOCATION}`),
            { changedAt: admin.firestore.FieldValue.serverTimestamp() });
        await batch.commit();
    }

    let removed = 0;
    for (const [docId, data] of existingServices) {
        const { date } = data;
        if (seen.has(docId) || date < today || date > lastDate) continue;
        removed++;
        console.log(`Lemondott/áthelyezett BWNET foglalás törlése: ${docId}`);
        if (dryRun) continue;
        const batch = db.batch();
        batch.delete(db.collection('bookings').doc(docId));
        batch.delete(db.collection('occupiedTimes').doc(docId));
        await batch.commit();
    }

    console.log(`Kész${dryRun ? ' (DRY RUN)' : ''}: ${bookings.length} BWNET foglalás, ${created} új, ${updated} frissítve, ${unchanged} változatlan, ${removed} törölve, ${matched} felhasználóhoz párosítva.`);
}

main().catch(err => {
    console.error(err.message);
    process.exit(1);
});
