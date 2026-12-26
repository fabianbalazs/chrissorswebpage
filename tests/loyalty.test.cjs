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
