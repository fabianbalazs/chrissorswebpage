const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../js/script.js'), 'utf8');
const appSource = source.slice(source.indexOf('const app = {'), source.indexOf('app.init();'));

function loadApp() {
    const context = { Date, Intl, console, Math, Number, String, Array, Map, isNaN };
    vm.createContext(context);
    vm.runInContext(appSource + '\nglobalThis.app = app;', context);
    return context.app;
}

const now = new Date('2026-12-26T12:00:00');
const b = (date, start, end, extra = {}) => ({ date, start, end, location: 'Fehérgyarmat', services: 'Hajvágás', ...extra });

test('new user without bookings gets an empty, Bronz-level card', () => {
    const s = loadApp().computeLoyaltyStats([], now);
    assert.equal(s.totalVisits, 0);
    assert.equal(s.visitsLast2Months, 0);
    assert.equal(s.lastVisit, null);
    assert.equal(s.nextBooking, null);
    assert.equal(s.tier, 'Bronz');
    assert.equal(s.nextTier, 'Ezüst');
    assert.equal(s.visitsToNextTier, 10);
    assert.equal(s.stampsFilled, 0);
    assert.equal(s.stampSize, 10);
});

test('counts only finished, non-cancelled visits and finds the next booking', () => {
    const s = loadApp().computeLoyaltyStats([
        b('2026-12-30', '10:00', '10:40', { location: 'Debrecen' }),
        b('2026-12-26', '11:30', '12:30'),                         // még tart → nem látogatás
        b('2026-12-20', '09:00', '09:30', { services: 'Hajvágás, Szakáll' }),
        b('2026-11-10', '09:00', '09:30', { bwnetStatus: 'done' }),
        b('2026-10-20', '09:00', '09:30'),                         // 2 hónapon kívül
        b('2026-12-01', '09:00', '09:30', { status: 'cancelled' }), // lemondott
        b('2027-01-15', '16:00', '16:30'),
        { date: 'rossz', start: '10:00' }
    ], now);
    assert.equal(s.totalVisits, 3);
    assert.equal(s.visitsLast2Months, 2);
    assert.equal(s.lastVisit.date, '2026-12-20');
    assert.equal(s.firstVisit.date, '2026-10-20');
    assert.equal(s.nextBooking.date, '2026-12-30');
    assert.equal(s.nextBooking.location, 'Debrecen');
    assert.equal(s.upcomingCount, 2);
    assert.deepEqual({ ...s.favouriteLocation }, { name: 'Fehérgyarmat', count: 3 });
    assert.deepEqual({ ...s.topService }, { name: 'Hajvágás', count: 3 });
    assert.equal(s.avgIntervalDays, 31);
    assert.equal(s.stampsFilled, 3);
});

test('falls back to duration when end is missing and advances tiers every 10 visits', () => {
    const list = [];
    for (let i = 0; i < 12; i++) list.push({ date: `2026-0${1 + (i % 9)}-1${i % 10}`, start: '10:00', duration: 30, location: 'Debrecen' });
    const s = loadApp().computeLoyaltyStats(list, now);
    assert.equal(s.totalVisits, 12);
    assert.equal(s.tier, 'Ezüst');
    assert.equal(s.nextTier, 'Arany');
    assert.equal(s.stampsFilled, 2);
    assert.equal(s.visitsToNextTier, 8);

    const many = Array.from({ length: 31 }, (_, i) => ({ date: '2025-05-01', start: `${String(8 + (i % 10)).padStart(2, '0')}:00`, end: '18:00' }));
    const top = loadApp().computeLoyaltyStats(many, now);
    assert.equal(top.tier, 'Platina');
    assert.equal(top.nextTier, null);
    assert.equal(top.stampsFilled, top.stampSize);
});

test('Priority Card: eligibility needs 3 consecutive months with 2+ visits from 2027-01-01', () => {
    const app = loadApp();
    const visits = (...dates) => dates.map(d => b(d, '10:00', '10:30'));
    // Indulás előtt
    let e = app.computeLoyaltyEligibility(visits('2026-10-01', '2026-10-05'), now);
    assert.equal(e.programStarted, false);
    assert.equal(e.eligible, false);
    // 2026-os látogatások nem számítanak, jan+feb megvan, márciusban 1 (folyamatban)
    e = app.computeLoyaltyEligibility(visits('2026-12-01', '2026-12-02', '2027-01-03', '2027-01-20', '2027-02-02', '2027-02-25', '2027-03-04'), new Date('2027-03-10T12:00:00'));
    assert.equal(e.eligible, false);
    assert.equal(e.streak, 2);
    assert.equal(e.thisMonth, 1);
    // Harmadik hónap teljesítve
    e = app.computeLoyaltyEligibility(visits('2027-01-03', '2027-01-20', '2027-02-02', '2027-02-25', '2027-03-04', '2027-03-08'), new Date('2027-03-10T12:00:00'));
    assert.equal(e.eligible, true);
    assert.equal(e.streak, 3);
    // Kimaradt hónap megszakítja a sorozatot
    e = app.computeLoyaltyEligibility(visits('2027-01-03', '2027-01-20', '2027-03-02', '2027-03-25', '2027-04-02', '2027-04-05'), new Date('2027-04-20T12:00:00'));
    assert.equal(e.eligible, false);
    assert.equal(e.streak, 2);
});

test('Priority Card: new card eligibility only counts visits since the previous card started', () => {
    const app = loadApp();
    const visits = (...dates) => dates.map(date => ({ date, start: '10:00', end: '10:30', status: 'confirmed' }));
    const all = visits('2027-01-03', '2027-01-20', '2027-02-02', '2027-02-25', '2027-03-04', '2027-03-08', '2027-05-02', '2027-05-20');
    const now = new Date('2027-05-25T12:00:00');
    assert.equal(app.computeLoyaltyEligibility(all, now).eligible, true);
    // Előző kártya áprilisban indult: a jan–márc sorozat már nem számít
    let e = app.computeLoyaltyEligibility(all, now, '2027-04-01T09:00:00.000Z');
    assert.equal(e.eligible, false);
    assert.equal(e.streak, 1);
    // Kártya birtoklása alatt teljesítve (márc. 1-től)
    e = app.computeLoyaltyEligibility(visits('2027-03-02', '2027-03-09', '2027-04-02', '2027-04-25', '2027-05-04', '2027-05-08'), now, '2027-03-01T09:00:00.000Z');
    assert.equal(e.eligible, true);
});

test('Priority Card: admin actions keep stamps between 0 and 10 and restart the card', () => {
    const app = loadApp();
    const at = '2027-01-05T10:00:00.000Z';
    assert.equal(app.applyLoyaltyAction(undefined, 'stamp', at), null); // inaktív kártyára nem jár
    let l = app.applyLoyaltyAction(undefined, 'activate', at);
    assert.equal(l.active, true);
    assert.equal(l.activatedAt, at);
    for (let i = 0; i < 12; i++) l = app.applyLoyaltyAction(l, 'stamp', at) || l;
    assert.equal(l.stamps, 10);
    assert.equal(app.applyLoyaltyAction(l, 'stamp', at), null);
    const closedAt = '2027-06-10T10:00:00.000Z';
    l = app.applyLoyaltyAction(l, 'restart', closedAt);
    assert.equal(l.stamps, 0);
    assert.equal(l.cards, 1);
    // Az új kártya nem jár automatikusan: lezárás után inaktív
    assert.equal(l.active, false);
    assert.equal(l.lastCardStartedAt, at);
    assert.equal(l.lastCardEndedAt, closedAt);
    assert.equal(app.applyLoyaltyAction(l, 'stamp', closedAt), null);
    assert.equal(app.applyLoyaltyAction(l, 'unstamp', closedAt), null);
    l = app.applyLoyaltyAction(l, 'activate', '2027-07-01T09:00:00.000Z');
    assert.equal(l.active, true);
    assert.equal(l.cardStartedAt, '2027-07-01T09:00:00.000Z');
    assert.equal(l.activatedAt, at);
    l = app.applyLoyaltyAction(l, 'deactivate', at);
    assert.equal(l.active, false);
    assert.ok(l.history.length <= 20);
});
