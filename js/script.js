/* =====================================================
   NAVIGÁCIÓ — sima görgetés, how-to kártyák lapozása
   ===================================================== */
function smoothScrollTo(targetId) {
    // Ha épp egy űrlapon (belépés, regisztráció…) vagyunk, előbb vissza a főoldalra,
    // különben a cél rejtett és a gomb „nem csinál semmit".
    const home = document.getElementById('view-home');
    if (home && home.classList.contains('hidden') && typeof app !== 'undefined') app.showHome();
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior, block: 'start' });
    });
}

const galleryTrack = document.getElementById('gallery-track');
function toggleGalleryRibbon(paused = !galleryTrack.classList.contains('is-paused')) {
    galleryTrack.classList.toggle('is-paused', paused);
}
const galleryLightbox = document.getElementById('lightbox');
const galleryImages = [...galleryTrack.querySelectorAll('img:not([aria-hidden])')];
let galleryImageIndex = 0;
function showGalleryImage(index) {
    galleryImageIndex = (index + galleryImages.length) % galleryImages.length;
    const source = galleryImages[galleryImageIndex];
    const image = document.getElementById('lightbox-img');
    const shownIndex = galleryImageIndex;
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    if (source.dataset.full) {
        const full = new Image();
        full.onload = () => { if (galleryImageIndex === shownIndex) image.src = full.src; };
        full.src = source.dataset.full;
    }
    document.getElementById('lightbox-cur').textContent = galleryImageIndex + 1;
}
function openGalleryImage(image) {
    toggleGalleryRibbon(true);
    showGalleryImage(Number(image.dataset.index));
    galleryLightbox.showModal();
}
galleryImages.forEach(image => {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        openGalleryImage(image);
    });
});
galleryLightbox.querySelector('.lightbox-close').addEventListener('click', () => galleryLightbox.close());
galleryLightbox.querySelector('.lightbox-prev').addEventListener('click', () => showGalleryImage(galleryImageIndex - 1));
galleryLightbox.querySelector('.lightbox-next').addEventListener('click', () => showGalleryImage(galleryImageIndex + 1));
galleryLightbox.addEventListener('close', () => toggleGalleryRibbon(false));
document.getElementById('gallery-ribbon').addEventListener('click', event => {
    const image = event.target.closest('#gallery-track img');
    if (image) {
        openGalleryImage(image);
    } else if (event.pointerType === 'touch') {
        toggleGalleryRibbon();
    }
});
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) toggleGalleryRibbon();


function scrollHowSteps(dir) {
    var track = document.querySelector('.how-inner');
    var step = track.querySelector('.how-step');
    if (!track || !step) return;
    var styles = window.getComputedStyle(track);
    var gap = parseFloat(styles.columnGap || styles.gap || 0) || 0;
    var amount = step.getBoundingClientRect().width + gap;
    track.scrollBy({ left: dir * amount, behavior: 'smooth' });
}

function updateHowProgress() {
    var track = document.querySelector('.how-inner');
    var fill = document.getElementById('how-progress-fill');
    if (!track || !fill) return;
    var steps = track.querySelectorAll('.how-step');
    if (!steps.length) return;
    var stepWidth = steps[0].getBoundingClientRect().width;
    if (!stepWidth) return;
    var index = Math.round(track.scrollLeft / stepWidth);
    index = Math.max(0, Math.min(steps.length - 1, index));
    fill.style.width = (((index + 1) / steps.length) * 100) + '%';
}

document.addEventListener('DOMContentLoaded', function () {
    var track = document.querySelector('.how-inner');
    if (!track) return;
    track.scrollLeft = 0;
    updateHowProgress();
    track.addEventListener('scroll', function () {
        window.requestAnimationFrame(updateHowProgress);
    });
    window.addEventListener('resize', updateHowProgress);
});


/* =====================================================
   FEJLÉC — szolgáltatások lenyíló menü
   ===================================================== */
function openServicesNav() {
    document.getElementById('services-nav-panel').classList.add('open');
    document.getElementById('services-nav-btn').classList.add('active');
}
function closeServicesNav() {
    document.getElementById('services-nav-panel').classList.remove('open');
    document.getElementById('services-nav-btn').classList.remove('active');
}
const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
const mobileNavHeader = mobileNavToggle.closest('header');
function setMobileNav(open) {
    mobileNavHeader.classList.toggle('mobile-nav-open', open);
    mobileNavToggle.setAttribute('aria-expanded', String(open));
    if (!open) closeServicesNav();
}
mobileNavToggle.addEventListener('click', () => setMobileNav(!mobileNavHeader.classList.contains('mobile-nav-open')));
mobileNavHeader.querySelectorAll('nav > a, .nav-dropdown-panel a, .nav-dropdown-panel button').forEach(item => {
    item.addEventListener('click', () => {
        if (mobileNavHeader.classList.contains('mobile-nav-open')) setMobileNav(false);
    });
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileNavHeader.classList.contains('mobile-nav-open')) {
        setMobileNav(false);
        mobileNavToggle.focus();
    }
});
document.querySelectorAll('.nav-mega-item').forEach(function (item) {
    item.addEventListener('click', closeServicesNav);
});
function toggleServicesNav(e) {
    e.stopPropagation();
    if (window.matchMedia('(hover: hover)').matches) return;
    var panel = document.getElementById('services-nav-panel');
    if (panel.classList.contains('open')) {
        closeServicesNav();
    } else {
        openServicesNav();
    }
}
document.addEventListener('click', function (e) {
    var panel = document.getElementById('services-nav-panel');
    if (panel && panel.classList.contains('open') && !e.target.closest('#services-nav-panel') && !e.target.closest('#services-nav-btn')) {
        closeServicesNav();
    }
});
(function () {
    var header = document.querySelector('header');
    var dropdown = document.querySelector('.nav-dropdown');
    var panel = document.getElementById('services-nav-panel');
    if (!header || !dropdown || !panel || !window.matchMedia('(hover: hover)').matches) return;
    dropdown.addEventListener('mouseenter', openServicesNav);
    header.addEventListener('mouseleave', closeServicesNav);
    document.querySelectorAll('.main-nav > .nav-link, .header-left').forEach(function (el) {
        el.addEventListener('mouseenter', closeServicesNav);
    });
})();


/* =====================================================
   GY.I.K. — lenyíló kérdés-válasz accordion
   ===================================================== */
function toggleFaq(btn) {
    var item = btn.closest('.faq-item');
    var wrap = item.querySelector('.faq-answer-wrap');
    var isOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item.open').forEach(function (openItem) {
        if (openItem !== item) {
            openItem.classList.remove('open');
            var w = openItem.querySelector('.faq-answer-wrap');
            w.style.maxHeight = w.scrollHeight + 'px';
            requestAnimationFrame(function () { w.style.maxHeight = '0px'; });
        }
    });

    if (isOpen) {
        wrap.style.maxHeight = wrap.scrollHeight + 'px';
        requestAnimationFrame(function () { wrap.style.maxHeight = '0px'; });
        item.classList.remove('open');
    } else {
        item.classList.add('open');
        wrap.style.maxHeight = wrap.scrollHeight + 'px';
        wrap.addEventListener('transitionend', function handler() {
            if (item.classList.contains('open')) wrap.style.maxHeight = 'none';
            wrap.removeEventListener('transitionend', handler);
        });
    }
}
window.addEventListener('resize', function () {
    document.querySelectorAll('.faq-item.open .faq-answer-wrap').forEach(function (w) {
        w.style.maxHeight = 'none';
    });
});


/* =====================================================
   BELÉPÉS / REGISZTRÁCIÓ — jelszó mutatása, sütiszalag
   ===================================================== */
function togglePassword(btn) {
    var input = btn.parentElement.querySelector('input');
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.classList.toggle('revealed', show);
}

function resetPasswordFields() {
    document.querySelectorAll('.password-wrap').forEach(function (wrap) {
        var input = wrap.querySelector('input');
        var btn = wrap.querySelector('.password-toggle');
        if (input) input.type = 'password';
        if (btn) btn.classList.remove('revealed');
    });
}

// Minden belépés/regisztráció megnyitásakor alaphelyzet: a jelszó rejtve
window.addEventListener('load', function () {
    resetPasswordFields();
    if (typeof app !== 'undefined') {
        ['showUserLogin', 'showRegister', 'showHome', 'showForgotPassword'].forEach(function (fn) {
            if (typeof app[fn] !== 'function') return;
            var original = app[fn].bind(app);
            app[fn] = function () {
                var result = original.apply(null, arguments);
                resetPasswordFields();
                return result;
            };
        });
    }
});

document.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.isComposing) {
        const input = event.target.closest && event.target.closest('input');
        const box = input && input.closest('.form-box, #booking-modal-form');
        if (!box) return;
        const submit = box.querySelector('#btn-submit-booking, .btn:not(.btn-outline)');
        if (submit && !submit.disabled) {
            event.preventDefault();
            submit.click();
        }
    } else if (event.key === 'Escape' && typeof app !== 'undefined') {
        const extraOverlay = document.querySelector('body > .booking-modal-overlay:not(#booking-modal-overlay)');
        if (extraOverlay) { extraOverlay.querySelector('.booking-modal-close')?.click(); return; }
        if (!document.getElementById('booking-modal-overlay').classList.contains('hidden')) app.closeBookingModal();
        else if (!document.getElementById('review-popup-overlay').classList.contains('hidden')) app.closeReviewPopup();
    }
});

function acceptCookies() {
    try { localStorage.setItem('chrissors_cookies', '1'); } catch (e) {}
    document.getElementById('cookie-banner').classList.remove('show');
    setTimeout(function () {
        document.getElementById('cookie-banner').classList.add('hidden');
    }, 400);
}

window.addEventListener('load', function () {
    var accepted = false;
    try { accepted = localStorage.getItem('chrissors_cookies') === '1'; } catch (e) {}
    if (accepted) return;
    var banner = document.getElementById('cookie-banner');
    setTimeout(function () {
        banner.classList.remove('hidden');
        requestAnimationFrame(function () { banner.classList.add('show'); });
    }, 1200);
});



/* =====================================================
   FIREBASE ÉS FŐ ALKALMAZÁS-LOGIKA
   ===================================================== */
const firebaseConfig = {
    apiKey: "AIzaSyBbv9eJqmJipaNeb7PMTBKxckwukG02UpU",
    authDomain: "chrissor-web.firebaseapp.com",
    projectId: "chrissor-web",
    storageBucket: "chrissor-web.firebasestorage.app",
    messagingSenderId: "1016150872750",
    appId: "1:1016150872750:web:27600263d664ba0706133f"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/* =====================================================
   FOGLALÁSI MENÜ
   -----------------------------------------------------
   A foglalási menü a Firestore `services` kollekcióból
   épül fel automatikusan — új, átnevezett vagy törölt
   szolgáltatások külön kódmódosítás nélkül érvényesülnek.
   Az időtartamok is onnan jönnek.
   ===================================================== */

const app = {
    schedules: [],      // a fodrász munkaideje (schedules kollekció)
    bookings: [],       // a tényleges foglalások (bookings kollekció)
    myAppointments: [],
    myAppointmentsError: false,
    bookingsLoaded: false,
    occupiedTimes: [],
    adminBookingsStatus: 'Foglalások betöltése…',
    users: [],
    reviews: [],
    services: [], 

    ADMIN_EMAIL: 'admin@chrissors.hu',
    currentAdmin: null,
    activeUser: null,
    currentLocation: 'Fehérgyarmat',
    calendarLocation: 'Fehérgyarmat',
    bookingStartTime: null,
    bookingDate: null,
    pendingSelection: null,
    selectedServiceIds: [],
    currentCalendarDate: new Date(),
    modifyingSlotId: null,

    reviewingSlotId: null,
    currentRating: 0,
    editingReviewId: null,
    userSearchTerm: '',

    escapeHTML: function(str) {
        if (!str) return '';
        return str.toString().replace(/[&<>'"]/g, tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag));
    },

    // Gomb „folyamatban" állapota hálózati műveletek idejére (dupla kattintás ellen is)
    setBusy: function(id, busy, label) {
        const btn = document.getElementById(id);
        if (!btn) return;
        if (busy) {
            if (!btn.dataset.label) btn.dataset.label = btn.textContent;
            btn.textContent = label || 'Folyamatban…';
            btn.classList.add('is-busy');
            btn.disabled = true;
        } else {
            if (btn.dataset.label) btn.textContent = btn.dataset.label;
            delete btn.dataset.label;
            btn.classList.remove('is-busy');
            btn.disabled = false;
        }
    },

    scrollTop: function(smooth) {
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: smooth && !reduced ? 'smooth' : 'instant' });
    },

    // Bejelentkezett / vendég állapot a fejlécben
    updateAuthUI: function() {
        if (typeof document === 'undefined' || !document.body) return;
        document.body.classList.toggle('is-logged-in', !!this.activeUser);
    },

    // Logó: mindig a főoldal tetejére visz (nem jelentkeztet ki)
    goHome: function() {
        if (typeof setMobileNav === 'function') setMobileNav(false);
        const home = document.getElementById('view-home');
        if (home.classList.contains('hidden')) this.showHome();
        else this.scrollTop(true);
    },

    // Foglalás gombok: vendégnek belépés, bejelentkezettnek a foglalási rész
    goToBooking: function(loc) {
        if (!this.activeUser) {
            this.showUserLogin();
            this.showNotification('Az időpontfoglaláshoz jelentkezz be!', 'success');
            return;
        }
        if (loc) this.selectLocation(loc);
        smoothScrollTo('booking-section');
    },

    // ===== SAJÁT URL MINDEN NÉZETNEK (History API) =====
    ROUTES: {
        'view-home': '/',
        'view-user-login': '/bejelentkezes',
        'view-register': '/regisztracio',
        'view-forgot-password': '/elfelejtett-jelszo',
        'view-loyalty': '/prioritycard',
        'view-dashboard': '/admin',
        'view-admin-edit-review': '/admin',
        'view-modify-booking': '/admin',
        'view-booking-success': '/sikeres-foglalas',
        'view-review-form': '/ertekeles'
    },

    // A megjelenített nézethez tartozó URL beállítása (új előzmény-bejegyzéssel, hogy a Vissza gomb működjön)
    setRoute: function(viewId) {
        if (this.routing || typeof window === 'undefined' || !window.history) return;
        const path = this.ROUTES[viewId];
        if (!path) return;
        const current = window.location.pathname.replace(/\/+$/, '') || '/';
        if (current === path) return;
        try { window.history.pushState({ view: viewId }, '', path); } catch (e) {}
    },

    // Útvonal → nézet (első betöltés és Vissza/Előre gomb)
    applyRoute: function(initial) {
        const path = (window.location.pathname.replace(/\.html$/i, '').replace(/\/+$/, '') || '/').toLowerCase();
        // Első betöltéskor a főoldal az alapnézet, nincs mit váltani
        if (initial && (path === '/' || path === '/index')) return;
        this.routing = true;
        try {
            if (path === '/bejelentkezes') this.showUserLogin();
            else if (path === '/regisztracio') this.showRegister();
            else if (path === '/elfelejtett-jelszo') this.showForgotPassword();
            else if (path === '/prioritycard' || path === '/hűségkártya' || path === '/husegkartya') this.showLoyalty();
            else if (path === '/admin') { if (this.currentAdmin) this.showDashboard(); else this.showUserLogin(); }
            else if (path === '/' || path === '/index') this.showHome();
            else this.showHome();
        } finally {
            this.routing = false;
        }
        // Állapot nélkül nem visszaállítható nézetek (pl. sikeres foglalás) és ismeretlen útvonal: főoldal
        const visible = document.querySelector('body > div[id^="view-"]:not(.hidden)');
        const want = visible && this.ROUTES[visible.id];
        const current = window.location.pathname.replace(/\/+$/, '') || '/';
        // /admin címen a belépés alatt is /admin marad, hogy belépés után a vezérlőpult jöjjön
        if (want && want !== current && path !== '/admin') {
            try { window.history.replaceState({ view: visible.id }, '', want + window.location.hash); } catch (e) {}
        }
    },

    // Az URL-ből eltávolítja az admin jelölést, hogy frissítéskor ne az admin belépő jöjjön
    clearAdminUrl: function() {
        try {
            const url = new URL(window.location.href);
            url.hash = url.hash.toLowerCase() === '#admin' ? '' : url.hash;
            url.searchParams.delete('admin');
            if (/\?admin\b/i.test(window.location.search)) url.search = '';
            url.pathname = url.pathname.replace(/\/admin\/?$/i, '/');
            window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) {}
    },

    currentTime: function() {
        return this.serverTime == null ? new Date()
            : new Date(this.serverTime + performance.now() - this.serverTimeReceived);
    },

    // --- Idő-segédfüggvények (perc-alapú számolás) ---
    toMin: function(t) {
        const p = String(t).split(':');
        return (parseInt(p[0], 10) * 60) + parseInt(p[1], 10);
    },
    toTime: function(min) {
        const h = Math.floor(min / 60), m = min % 60;
        return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    },
    // A munkaidő összes 10 perces kezdési pontja, egyenként `state` jelöléssel:
    // 'free' = foglalható, 'busy' = foglalt/nem fér be, 'gap' = 10 perces lyukat hagyna.
    gridSlots: function(date, duration, location) {
        const loc = location || this.currentLocation;
        const sched = this.schedules.find(s => s.date === date && s.location === loc);
        const dayBookings = this.occupiedTimes.filter(b => b.date === date && b.location === loc);
        if (!sched) return [];
        const startMin = this.toMin(sched.start);
        const endMin = this.toMin(sched.end);
        const earliest = this.currentTime().getTime();
        const result = [];
        for (let t = startMin; t + 10 <= endMin; t += 10) {
            const time = this.toTime(t);
            const tEnd = t + duration;
            let state = 'free';
            if (t + duration > endMin) {
                state = 'busy';
            } else {
                const overlaps = dayBookings.some(b => {
                    const bStart = this.toMin(b.start);
                    const bEnd = this.toMin(b.end);
                    return t < bEnd && tEnd > bStart;
                });
                if (overlaps) {
                    state = 'busy';
                } else {
                    const dt = new Date(`${date}T${time}:00`);
                    if (dt.getTime() <= earliest) state = 'busy';
                }
            }

            // 10 perces lyuk elkerülése: csak ha van tényleges előző foglalás,
            // ami pontosan 10 perccel korábban ér véget (a munkanap kezdete nem számít lyuknak).
            if (state === 'free') {
                let prevEnd = null;
                for (const b of dayBookings) {
                    const bEnd = this.toMin(b.end);
                    if (bEnd <= t && (prevEnd === null || bEnd > prevEnd)) prevEnd = bEnd;
                }
                if (prevEnd !== null && t - prevEnd === 10) state = 'gap';
            }
            result.push({ time, state });
        }
        return result;
    },

    // Csak a szabad kezdési időpontok (a gridSlots alapján)
    availableStartTimes: function(date, duration) {
        return this.gridSlots(date, duration).filter(s => s.state === 'free').map(s => s.time);
    },

    init: async function() {
        // Főoldali Priority Card sáv: indulás után már "Elindult" szöveg
        const promo = document.getElementById('promo-strip-date');
        if (promo && Date.now() >= new Date(this.LOYALTY_START + 'T00:00:00').getTime()) {
            promo.textContent = 'Elindult';
        }
        // A dátumtól független adatok (vélemények, szolgáltatások) azonnal indulnak,
        // nem várják meg a szerveridő lekérését — lassú hálózaton is gyorsan megjelennek.
        db.collection("reviews").where("status", "==", "approved").onSnapshot((querySnapshot) => {
            this.reviews = [];
            querySnapshot.forEach((doc) => {
                this.reviews.push({ id: doc.id, ...doc.data() });
            });
            this.renderPublicReviews();
            if(this.currentAdmin) this.renderAdminReviews();
        });

        db.collection("services").onSnapshot((querySnapshot) => {
            this.services = [];
            querySnapshot.forEach((doc) => {
                this.services.push({ id: doc.id, ...doc.data() });
            });
            if(this.currentAdmin) this.renderAdminServices();

            // Ha a foglalási ablak nyitva van és még a szolgáltatásválasztónál tart,
            // frissítsük a menüt (a szolgáltatások ugyanis aszinkron érkeznek).
            const overlay = document.getElementById('booking-modal-overlay');
            const form = document.getElementById('booking-modal-form');
            if (overlay && !overlay.classList.contains('hidden') &&
                form && form.classList.contains('hidden') && !this.pendingSelection && this.bookingDate) {
                this.renderBookingStepServices();
            }
        });

        // A szerver órája alapján szűrünk, hibás eszközóra esetén sem hagyunk ki foglaltságot.
        this.firstBookingDate = '0000-01-01';
        try {
            const response = await fetch(window.location.href, {
                method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(5000)
            });
            const dateHeader = response.headers.get('Date');
            const serverDate = new Date(dateHeader || NaN);
            if (!response.ok || !Number.isFinite(serverDate.getTime())) throw new Error('Nincs szerveridő');
            this.serverTime = serverDate.getTime();
            this.serverTimeReceived = performance.now();
            this.firstBookingDate = new Intl.DateTimeFormat('sv-SE', {
                timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit'
            }).format(serverDate);
            this.currentCalendarDate = new Date(this.firstBookingDate + 'T12:00:00');
        } catch (error) {
            console.warn('A dátumszűréshez nem érhető el szerveridő, teljes időszak betöltése.', error);
        }


        let occupiedTimesLoaded = false;
        let schedulesLoaded = false;
        let occupiedTimesReady = false;
        const updateBookingAvailability = () => {
            this.bookingsLoaded = occupiedTimesLoaded && occupiedTimesReady && schedulesLoaded;
            this.renderPublicSlots();
            if (this.currentAdmin) this.renderAdminQuick?.();
        };
        db.collection("occupiedTimes").doc('_ready')
            .onSnapshot({ includeMetadataChanges: true }, snapshot => {
                occupiedTimesReady = !snapshot.metadata.fromCache && snapshot.exists && snapshot.data().ready === true;
                updateBookingAvailability();
            }, error => {
                console.error("Firestore: foglaltság inicializálása", error);
                occupiedTimesReady = false;
                updateBookingAvailability();
            });
        db.collection("occupiedTimes").where("date", ">=", this.firstBookingDate)
            .onSnapshot({ includeMetadataChanges: true }, snapshot => {
                occupiedTimesLoaded = !snapshot.metadata.fromCache;
                this.occupiedTimes = snapshot.docs.map(doc => doc.data());
                updateBookingAvailability();
            }, error => {
                console.error("Firestore: foglaltság", error);
                occupiedTimesLoaded = false;
                updateBookingAvailability();
            });
        this.startCalendarData = (admin = false) => {
            const month = this.currentCalendarDate;
            const from = admin
                ? this.calendarDateString(new Date(month.getFullYear(), month.getMonth(), 1))
                : this.firstBookingDate;
            const until = admin
                ? this.calendarDateString(new Date(month.getFullYear(), month.getMonth() + 1, 1))
                : null;
            const key = from + '/' + until;
            if (this.calendarDataKey === key) return;
            this.stopCalendarData?.();
            this.calendarDataKey = key;
            schedulesLoaded = false;
            this.schedules = [];
            updateBookingAvailability();
            let scheduleQuery = db.collection("schedules").where("date", ">=", from);
            if (until) {
                scheduleQuery = scheduleQuery.where("date", "<", until);
            }
            const stopSchedules = scheduleQuery.onSnapshot({ includeMetadataChanges: true }, snapshot => {
                schedulesLoaded = !snapshot.metadata.fromCache;
                this.schedules = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                updateBookingAvailability();
                if (this.currentAdmin) { this.renderAdminLists(); this.renderAdminCalendar(); }
            }, error => {
                console.error("Firestore: munkanapok", error);
                schedulesLoaded = false;
                updateBookingAvailability();
            });
            this.stopCalendarData = () => stopSchedules();
        };
        this.startCalendarData();

        let stopAdminBookings;
        this.loadAdminMonth = () => {
            stopAdminBookings?.();
            this.startCalendarData(true);
            this.bookings = [];
            this.adminBookingsStatus = 'Foglalások betöltése…';
            const month = this.currentCalendarDate;
            const from = new Date(month.getFullYear(), month.getMonth(), 1);
            from.setDate(from.getDate() - 31);
            const until = new Date(month.getFullYear(), month.getMonth() + 1, 1);
            stopAdminBookings = db.collection("bookings")
                .where("date", ">=", this.calendarDateString(from))
                .where("date", "<", this.calendarDateString(until))
                .onSnapshot({ includeMetadataChanges: true }, snapshot => {
                    if (snapshot.metadata.fromCache) return;
                    this.bookings = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
                    this.adminBookingsStatus = 'Ebben a hónapban nincs foglalás.';
                    this.renderAdminLists();
                    this.renderAdminCalendar();
                }, error => {
                    this.adminBookingsStatus = `A foglalások betöltése sikertelen (${error.code}).`;
                    this.renderAdminCalendar();
                });
        };
        this.startAdminData = () => {
            if (!this.currentAdmin || this.stopAdminData) return;
            this.users = [];
            this.adminReviews = [];
            this.loadAdminMonth();
            const stopUsers = db.collection("users").onSnapshot(snapshot => {
                this.users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                this.renderAdminLists();
            }, error => console.error("Firestore: felhasználók", error));
            const stopReviews = db.collection("reviews").onSnapshot(snapshot => {
                this.adminReviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                this.renderAdminReviews();
            }, error => console.error("Firestore: értékelések", error));
            this.stopAdminData = () => {
                stopAdminBookings?.();
                stopUsers();
                stopReviews();
                this.users = [];
                this.bookings = [];
                this.adminReviews = [];
                this.stopAdminData = null;
            };
        };

        let stopOwnBookings, stopOwnProfile;
        firebase.auth().onAuthStateChanged((user) => {
            this.stopAdminData?.();
            this.startCalendarData();
            this.currentAdmin = null;
            this.activeUser = null;
            stopOwnBookings?.();
            stopOwnProfile?.();
            this.bookings = [];
            this.myAppointments = [];
            this.myAppointmentsLoaded = false;
            this.updateAuthUI();
            this.renderLoyaltyCard();
            if (user) {
                if (user.email === this.ADMIN_EMAIL) {
                    console.log("Admin hitelesítve, védett adatok betöltése...");

                    this.currentAdmin = "Admin";
                    // Egységes belépés: az admin (újratöltés után is) mindig a vezérlőpultra kerül,
                    // kivéve ha épp egy admin alnézetben (vélemény/foglalás szerkesztése) van.
                    const inAdminSubview = ['view-admin-edit-review', 'view-modify-booking']
                        .some(id => !document.getElementById(id)?.classList.contains('hidden'));
                    if (inAdminSubview) this.startAdminData?.();
                    else this.showDashboard();
                } else {
                    db.collection("users").doc(user.uid).get().then((doc) => {
                        if (firebase.auth().currentUser?.uid !== user.uid) return;
                        if (doc.exists) {
                            const userData = { id: doc.id, ...doc.data() };
                            if (userData.status === 'approved') {
                                this.activeUser = userData;
                                this.myAppointmentsError = false;
                                this.updateAuthUI();
                                
                                // Saját profil élőben: az admin által kezelt Priority Card azonnal frissül
                                stopOwnProfile = db.collection("users").doc(user.uid).onSnapshot(snap => {
                                    if (!snap.exists || !this.activeUser || this.activeUser.id !== user.uid) return;
                                    this.activeUser = { ...this.activeUser, loyalty: snap.data().loyalty };
                                    this.renderLoyaltyCard();
                                }, error => console.error("Firestore: saját profil", error));

                                // Saját foglalások betöltése
                                stopOwnBookings = db.collection("bookings")
                                .where("clientUid", "==", user.uid)
                                .onSnapshot((querySnapshot) => {
                                    this.myAppointments = [];
                                    querySnapshot.forEach((doc) => { this.myAppointments.push({ id: doc.id, ...doc.data() }); });
                                    if(this.activeUser) { 
                                        this.renderUserBookings(); 
                                        this.renderHeroBookings(); 
                                        this.checkPendingReviews();
                                    }
                                    this.myAppointmentsLoaded = true;
                                    this.renderLoyaltyCard();
                                }, (error) => {
                                    console.error("Firestore: saját foglalások", error);
                                    if (firebase.auth().currentUser?.uid !== user.uid) return;
                                    this.myAppointments = [];
                                    this.myAppointmentsError = true;
                                    this.renderHeroBookings();
                                    this.renderLoyaltyCard();
                                });
                                
                                if (!document.getElementById('view-home').classList.contains('hidden')) {
                                    this.showHome();
                                }
                            }
                        }
                    });
                }
            } else {
                this.currentAdmin = null;
                this.activeUser = null;
                
                this.renderHeroBookings();
                if (!document.getElementById('view-home').classList.contains('hidden')) {
                    this.showHome();
                }
            }
        });

        const currentSearch = window.location.search.toLowerCase();
        const currentHash = window.location.hash.toLowerCase();
        if (currentSearch.includes('admin') || currentHash === '#admin') {
            // Régi admin link (#admin, ?admin): az egységes belépésre visz (az admin ott is belép)
            this.clearAdminUrl();
            if (!this.currentAdmin) this.showUserLogin();
            else this.showDashboard();
        } else {
            this.applyRoute(true);
        }
        if (typeof window.addEventListener === 'function') {
            window.addEventListener('popstate', () => {
                if (typeof setMobileNav === 'function') setMobileNav(false);
                this.applyRoute();
            });
        }
    },

    toggleDrawer: function() {
        const drawer = document.getElementById('side-drawer');
        const overlay = document.getElementById('side-drawer-overlay');
        // A régi oldalsó menü már nincs az oldalon — nincs mit nyitni/zárni
        if (!drawer || !overlay) return;

        if (drawer.classList.contains('open')) {
            drawer.classList.remove('open');
            overlay.classList.add('hidden');
        } else {
            this.renderUserBookings();
            drawer.classList.add('open');
            overlay.classList.remove('hidden');
        }
    },

    renderUserBookings: function() {
        const list = document.getElementById('drawer-appointments-list');
        const userInfo = document.getElementById('drawer-user-info');
        const logoutBtn = document.getElementById('drawer-logout-btn');

        // A régi oldalsó menü (drawer) már nincs az oldalon – ilyenkor nincs mit renderelni
        if (!list || !userInfo || !logoutBtn) return;

        if (!this.activeUser) {
            userInfo.innerHTML = '<p style="color:#888;">Nincs bejelentkezett felhasználó.</p>';
            list.innerHTML = '<p style="color:#666; font-size:0.9rem;">Jelentkezz be a foglalásaid megtekintéséhez.</p>';
            logoutBtn.classList.add('hidden');
            return;
        }

        logoutBtn.classList.remove('hidden');
        userInfo.innerHTML = `Üdv, <strong style="color:var(--primary); font-size:1.0rem;">${this.activeUser.name}</strong>`;
        list.innerHTML = '';

        const myBookings = this.myAppointments.sort((a,b) => 
            new Date(`${a.date}T${a.start}:00`) - new Date(`${b.date}T${b.start}:00`)
        );

        const now = this.currentTime();
        const upcoming = myBookings.filter(slot => {
            const apptDate = new Date(`${slot.date}T${slot.start}:00`);
            return (now - apptDate) / (1000 * 60 * 60) < 1;
        });

        if (upcoming.length === 0) {
            list.innerHTML = '<p style="color:#888; font-style:italic;">Még nincs aktív foglalásod.</p>';
        } else {
            upcoming.forEach(slot => {
                const item = document.createElement('div');
                item.className = 'drawer-appt-item';
                item.innerHTML = `
                    <div class="drawer-appt-date">${this.escapeHTML(slot.date)} &nbsp; ${this.escapeHTML(slot.start)}</div>
                    <div class="drawer-appt-loc">${this.escapeHTML(slot.location)}</div>
                `;
                list.appendChild(item);
            });
        }
    },

    renderHeroBookings: function() {
        const container = document.getElementById('hero-user-appointments');
        if (!container) return;

        if (!this.activeUser) {
            container.classList.add('hidden');
            container.innerHTML = '';
            return;
        }

        if (this.myAppointmentsError) {
            container.textContent = 'Nem sikerült betölteni az időpontjaidat.';
            container.classList.remove('hidden');
            return;
        }

        const myBookings = this.myAppointments.sort((a,b) => 
            new Date(`${a.date}T${a.start}:00`) - new Date(`${b.date}T${b.start}:00`)
        );

        const now = this.currentTime();
        const upcoming = myBookings.filter(slot => {
            const apptDate = new Date(`${slot.date}T${slot.start}:00`);
            return (now - apptDate) / (1000 * 60 * 60) < 1;
        });

        const reviewCta = this.reviewCandidate
            ? `<div class="hero-review-wrap"><button type="button" class="hero-review-cta" onclick="app.openReviewForm()">
                    <span class="hero-review-stars" aria-hidden="true">★★★★★</span>
                    <span class="hero-review-text">Hogy sikerült? <u>Értékeld</u></span>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
               </button></div>`
            : '';

        if (upcoming.length === 0) {
            container.innerHTML = reviewCta;
            container.classList[reviewCta ? 'remove' : 'add']('hidden');
            return;
        }

        container.innerHTML = '<div style="width: 100%; text-align: center; margin-bottom: 5px;"><h3 style="color: var(--primary); font-size: 1rem; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">Általad foglalt aktív időpontok</h3></div>';
        
        upcoming.forEach(slot => {
            const formattedDate = slot.date.replace(/-/g, '.').substring(5);
            const card = document.createElement('div');
            card.className = 'hero-appt-card';
            card.innerHTML = `
                <div class="hero-appt-loc">${this.escapeHTML(slot.location)}</div>
                <div class="hero-appt-date">${this.escapeHTML(formattedDate)}</div>
                <div class="hero-appt-time">${this.escapeHTML(slot.start)}</div>
            `;
            container.appendChild(card);
        });
        if (reviewCta) container.insertAdjacentHTML('beforeend', reviewCta);
        container.classList.remove('hidden');
    },

    // ===== HŰSÉGKÁRTYA =====
    // Szintek: 10 alkalmanként egy szinttel feljebb (jutalom nélkül, csak elismerés)
    loyaltyTiers: [
        { min: 0, name: 'Bronz' },
        { min: 10, name: 'Ezüst' },
        { min: 20, name: 'Arany' },
        { min: 30, name: 'Platina' }
    ],

    // Tiszta függvény: a saját foglalásokból számolt statisztika.
    // Látogatás = már véget ért, nem lemondott foglalás. A lemondott foglalás
    // általában törlődik; a status/bwnetStatus mezőt csak óvatosságból nézzük.
    computeLoyaltyStats: function(bookings, now) {
        now = now instanceof Date ? now : new Date(now == null ? Date.now() : now);
        const cancelled = /^(cancel+ed|deleted|rejected|no_?show)$/i;
        const parse = (date, time) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) || !/^\d{1,2}:\d{2}$/.test(String(time || ''))) return null;
            const d = new Date(`${date}T${String(time).padStart(5, '0')}:00`);
            return isNaN(d) ? null : d;
        };
        const items = (Array.isArray(bookings) ? bookings : [])
            .filter(b => b && !cancelled.test(String(b.status || '')) && !cancelled.test(String(b.bwnetStatus || '')))
            .map(b => {
                const start = parse(b.date, b.start);
                if (!start) return null;
                const end = parse(b.date, b.end) || new Date(start.getTime() + (Number(b.duration) || 0) * 60000);
                return { b, start, end };
            })
            .filter(Boolean)
            .sort((x, y) => x.start - y.start);

        const visits = items.filter(i => i.end <= now);
        const upcoming = items.filter(i => i.start > now);
        const twoMonthsAgo = new Date(now.getTime());
        twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

        const mode = values => {
            const counts = new Map();
            values.forEach(v => { if (v) counts.set(v, (counts.get(v) || 0) + 1); });
            let best = null, bestCount = 0;
            counts.forEach((c, v) => { if (c > bestCount) { best = v; bestCount = c; } });
            return best ? { name: best, count: bestCount } : null;
        };
        const serviceNames = visits.flatMap(i => String(i.b.services || '')
            .split(',').map(s => s.trim()).filter(Boolean));

        const total = visits.length;
        const tiers = this.loyaltyTiers;
        let tierIndex = 0;
        tiers.forEach((t, i) => { if (total >= t.min) tierIndex = i; });
        const tier = tiers[tierIndex];
        const nextTier = tiers[tierIndex + 1] || null;
        const stampSize = nextTier ? nextTier.min - tier.min : 10;
        const stampsFilled = nextTier ? total - tier.min : stampSize;

        let avgIntervalDays = null;
        if (visits.length >= 2) {
            const span = visits[visits.length - 1].start - visits[0].start;
            avgIntervalDays = Math.round(span / (visits.length - 1) / 86400000);
        }
        const pick = i => i ? { date: i.b.date, start: i.b.start, end: i.b.end || '', location: i.b.location || '', services: i.b.services || '' } : null;

        return {
            totalVisits: total,
            visitsLast2Months: visits.filter(i => i.start >= twoMonthsAgo).length,
            lastVisit: pick(visits[visits.length - 1]),
            firstVisit: pick(visits[0]),
            nextBooking: pick(upcoming[0]),
            upcomingCount: upcoming.length,
            favouriteLocation: mode(visits.map(i => i.b.location)),
            topService: mode(serviceNames),
            avgIntervalDays,
            tier: tier.name,
            nextTier: nextTier ? nextTier.name : null,
            visitsToNextTier: nextTier ? nextTier.min - total : 0,
            stampSize,
            stampsFilled
        };
    },

    showLoyalty: function() {
        if (this.currentAdmin) return;
        this.showView('view-loyalty');
        this.renderLoyaltyCard();
    },

    loyaltyDate: function(iso, withWeekday) {
        if (!iso) return '';
        const d = new Date(iso + 'T00:00:00');
        if (isNaN(d)) return String(iso);
        const opts = { year: 'numeric', month: 'long', day: 'numeric' };
        if (withWeekday) opts.weekday = 'long';
        return d.toLocaleDateString('hu-HU', opts);
    },

    loyaltyMemberSince: function() {
        const c = this.activeUser && this.activeUser.createdAt;
        let d = null;
        if (c && typeof c.toDate === 'function') d = c.toDate();
        else if (c && typeof c.seconds === 'number') d = new Date(c.seconds * 1000);
        else if (c) d = new Date(c);
        if (!d || isNaN(d)) {
            const meta = typeof firebase !== 'undefined' && firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.metadata;
            if (meta && meta.creationTime) d = new Date(meta.creationTime);
        }
        return d && !isNaN(d) ? d.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long' }) : '';
    },

    // ===== PRIORITY CARD (Krisztián VIP törzsvendég-programja) =====
    // Adat: users/{uid}.loyalty = { active, stamps (0–10), cards (lezárt kártyák), activatedAt, history[] }
    LOYALTY_START: '2027-01-01',
    LOYALTY_SLOTS: 10,
    LOYALTY_REWARDS: { 5: '1000 Ft kedvezmény', 10: '50% kedvezmény' },

    normalizeLoyalty: function(raw) {
        const r = raw && typeof raw === 'object' ? raw : {};
        const int = v => Math.max(0, Math.floor(Number(v) || 0));
        return {
            active: r.active === true,
            stamps: Math.min(this.LOYALTY_SLOTS, int(r.stamps)),
            cards: int(r.cards),
            activatedAt: r.activatedAt || null,
            cardStartedAt: r.cardStartedAt || (r.active === true ? (r.activatedAt || null) : null),
            lastCardStartedAt: r.lastCardStartedAt || null,
            lastCardEndedAt: r.lastCardEndedAt || null,
            history: Array.isArray(r.history) ? r.history.slice(-20) : []
        };
    },

    // Tiszta függvény: egy admin művelet eredménye (null, ha nincs változás)
    applyLoyaltyAction: function(raw, action, atIso) {
        const l = this.normalizeLoyalty(raw);
        const max = this.LOYALTY_SLOTS;
        if (action === 'activate') {
            if (l.active) return null;
            l.active = true;
            if (!l.activatedAt) l.activatedAt = atIso;
            if (!l.cardStartedAt) l.cardStartedAt = atIso;
        } else if (action === 'deactivate') {
            if (!l.active) return null;
            l.active = false;
        } else if (action === 'stamp') {
            if (!l.active || l.stamps >= max) return null;
            l.stamps += 1;
        } else if (action === 'unstamp') {
            if (l.stamps <= 0) return null;
            l.stamps -= 1;
        } else if (action === 'restart') {
            // 50% beváltva: a kártya lezárul. Új kártya nem jár automatikusan,
            // csak ha a vendég (a kártya birtoklása alatt vagy azóta) újra teljesíti a feltételt.
            if (!l.active || l.stamps < max) return null;
            l.stamps = 0;
            l.cards += 1;
            l.active = false;
            l.lastCardStartedAt = l.cardStartedAt || l.activatedAt || null;
            l.lastCardEndedAt = atIso;
            l.cardStartedAt = null;
        } else {
            return null;
        }
        l.history = l.history.concat([{ at: atIso, type: action, stamps: l.stamps }]).slice(-20);
        return l;
    },

    // Tiszta függvény: jogosultság. 2027.01.01-től 3 egymást követő hónapban havonta legalább 2 látogatás.
    // since (opcionális): új kártyánál csak az előző kártya kezdete utáni látogatások számítanak.
    computeLoyaltyEligibility: function(bookings, now, since) {
        now = now instanceof Date ? now : new Date(now == null ? Date.now() : now);
        const needPerMonth = 2, needMonths = 3;
        const programStart = new Date(this.LOYALTY_START + 'T00:00:00');
        const sinceDate = since ? new Date(since) : null;
        const start = sinceDate && !isNaN(sinceDate) && sinceDate > programStart
            ? new Date(sinceDate.getFullYear(), sinceDate.getMonth(), 1) : programStart;
        const countFrom = start === programStart ? programStart : sinceDate;
        const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const result = { programStarted: now >= programStart, eligible: false, streak: 0, thisMonth: 0, needPerMonth, needMonths };
        if (!result.programStarted) return result;

        const cancelled = /^(cancel+ed|deleted|rejected|no_?show)$/i;
        const counts = new Map();
        (Array.isArray(bookings) ? bookings : []).forEach(b => {
            if (!b || cancelled.test(String(b.status || '')) || cancelled.test(String(b.bwnetStatus || ''))) return;
            if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.date || '')) || !/^\d{1,2}:\d{2}$/.test(String(b.start || ''))) return;
            const s = new Date(`${b.date}T${String(b.start).padStart(5, '0')}:00`);
            const e = /^\d{1,2}:\d{2}$/.test(String(b.end || ''))
                ? new Date(`${b.date}T${String(b.end).padStart(5, '0')}:00`)
                : new Date(s.getTime() + (Number(b.duration) || 0) * 60000);
            if (isNaN(s) || s < countFrom || e > now) return;
            counts.set(key(s), (counts.get(key(s)) || 0) + 1);
        });

        // Leghosszabb sorozat a program kezdetétől
        let run = 0, best = 0;
        const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
        const last = new Date(now.getFullYear(), now.getMonth(), 1);
        while (cursor <= last) {
            run = (counts.get(key(cursor)) || 0) >= needPerMonth ? run + 1 : 0;
            best = Math.max(best, run);
            cursor.setMonth(cursor.getMonth() + 1);
        }
        // Aktuális sorozat: a folyamatban lévő hónap még nem töri meg
        const thisMonth = counts.get(key(last)) || 0;
        let streak = thisMonth >= needPerMonth ? 1 : 0;
        const back = new Date(last.getFullYear(), last.getMonth() - 1, 1);
        while (back >= start && (counts.get(key(back)) || 0) >= needPerMonth) {
            streak++;
            back.setMonth(back.getMonth() - 1);
        }
        result.thisMonth = thisMonth;
        result.streak = Math.min(streak, needMonths);
        result.eligible = best >= needMonths;
        return result;
    },

    loyaltyStampsHTML: function(stamps, opts) {
        opts = opts || {};
        let html = '';
        for (let i = 1; i <= this.LOYALTY_SLOTS; i++) {
            const on = !opts.loading && i <= stamps;
            const reward = this.LOYALTY_REWARDS[i];
            const tag = reward ? (i === 5 ? '1000 Ft' : '50%') : '';
            html += `<span class="loyalty-stamp${on ? ' is-on' : ''}${reward ? ' is-reward' : ''}" aria-hidden="true">${on
                ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>'
                : `<span>${i}</span>`}${tag && !opts.noTags ? `<em class="loyalty-stamp-tag">${tag}</em>` : ''}</span>`;
        }
        return html;
    },

    loyaltyProgressText: function(l) {
        const max = this.LOYALTY_SLOTS;
        if (l.stamps >= max) return 'Beváltható: <strong>50% kedvezmény</strong> a hajvágásodból';
        if (l.stamps === 5) return 'Ennél az alkalomnál jár: <strong>1000 Ft kedvezmény</strong>';
        if (l.stamps < 5) return `Még <strong>${5 - l.stamps}</strong> aláírás az <strong>1000 Ft</strong> kedvezményig`;
        return `Még <strong>${max - l.stamps}</strong> aláírás az <strong>50%</strong> kedvezményig`;
    },

    loyaltyRulesHTML: function() {
        return `<section class="loyalty-rules" aria-labelledby="loyalty-rules-title">
            <h2 id="loyalty-rules-title" class="loyalty-rules-title">Hogyan működik?</h2>
            <div class="loyalty-rules-grid">
                <div class="loyalty-rule">
                    <span class="loyalty-rule-num">01</span>
                    <h3>Megszerzés</h3>
                    <p>A kártya nem vásárolható meg, kizárólag rendszeres látogatással váltható ki. 2027. január 1-től jogosult vagy rá, ha <strong>3 egymást követő hónapban havonta legalább 2 alkalommal</strong> jártál nálam.</p>
                </div>
                <div class="loyalty-rule">
                    <span class="loyalty-rule-num">02</span>
                    <h3>Aláírásgyűjtés</h3>
                    <p>Minden teljes árú (vagy kedvezményes mérföldkőhöz tartozó) hajvágás után 1 aláírás kerül a kártyádra. Hozd magaddal minden alkalommal: aláírás csak a kártya felmutatásával jár.</p>
                </div>
                <div class="loyalty-rule">
                    <span class="loyalty-rule-num">03</span>
                    <h3>Jutalmak</h3>
                    <p><strong>5. alkalom:</strong> 1000 Ft azonnali kedvezmény a hajvágás árából.<br><strong>10. alkalom:</strong> a hajvágásod 50%-át én állom.</p>
                </div>
                <div class="loyalty-rule">
                    <span class="loyalty-rule-num">04</span>
                    <h3>Újraindulás</h3>
                    <p>Az 50%-os kedvezmény beváltása után új kártyát indítunk (amennyiben teljesítetted a fent említett feltételeket a kártya birtoklás folyamán) így a hűséged folyamatosan jutalmazva marad. Érvényes helyszínek: Fehérgyarmat és Debrecen.</p>
                </div>
            </div>
        </section>`;
    },

    renderLoyaltyCard: function() {
        if (typeof document === 'undefined') return;
        const root = document.getElementById('loyalty-root');
        if (!root || !root.classList) return;
        const view = document.getElementById('view-loyalty');
        if (view && view.classList.contains('hidden') && !this.loyaltyForceRender) return;
        const esc = s => this.escapeHTML(s);
        const brand = sub => `<div class="loyalty-brand">
                <img src="/kepek/opt/logo-128.webp" alt="" width="40" height="40" class="loyalty-logo">
                <div><span class="loyalty-brand-name">CHRISSORS'</span><span class="loyalty-brand-sub">${sub}</span></div>
            </div>`;

        // Vendég: a program bemutatása, belépés / regisztráció
        if (!this.activeUser) {
            root.innerHTML = `
                <div class="loyalty-card is-inactive is-preview" role="group" aria-label="Chrissors' Priority Card minta">
                    <div class="loyalty-card-shine" aria-hidden="true"></div>
                    <div class="loyalty-card-top">${brand('Priority Card')}<span class="loyalty-tier-badge">VIP</span></div>
                    <div class="loyalty-card-mid">
                        <div class="loyalty-stamps">${this.loyaltyStampsHTML(0)}</div>
                        <p class="loyalty-progress-text">10 aláírás · két jutalom</p>
                    </div>
                    <div class="loyalty-card-bottom"><div><span class="loyalty-label">Névre szóló</span><span class="loyalty-member">A te neved</span></div></div>
                </div>
                <div class="loyalty-details">
                    <div class="loyalty-next">
                        <span class="loyalty-label">Saját kártya</span>
                        <strong class="loyalty-next-date">Lépj be, és kövesd az aláírásaidat</strong>
                        <span class="loyalty-next-meta">Itt látod majd, hány aláírásod van, mikor jár kedvezmény, és mennyire vagy közel a jogosultsághoz.</span>
                        <div class="loyalty-cta-row">
                            <button type="button" class="btn loyalty-book-btn" onclick="app.showUserLogin()">Bejelentkezés</button>
                            <button type="button" class="btn btn-outline loyalty-book-btn" onclick="app.showRegister()">Regisztráció</button>
                        </div>
                    </div>
                </div>` + this.loyaltyRulesHTML();
            return;
        }

        const name = esc(this.activeUser.name || 'Vendég');
        const l = this.normalizeLoyalty(this.activeUser.loyalty);
        const loading = !this.myAppointmentsLoaded && !this.myAppointmentsError;
        const s = this.computeLoyaltyStats(this.myAppointments || [], this.currentTime());
        const renewing = !l.active && l.cards > 0;
        const el = this.computeLoyaltyEligibility(this.myAppointments || [], this.currentTime(), renewing ? l.lastCardStartedAt : null);

        const card = `
            <div class="loyalty-card ${l.active ? 'is-active' : 'is-inactive'}" role="group" aria-label="Chrissors' Priority Card, ${l.active ? 'aktív' : 'inaktív'}">
                <div class="loyalty-card-shine" aria-hidden="true"></div>
                <div class="loyalty-card-top">${brand('Priority Card')}
                    <span class="loyalty-tier-badge">${l.active ? 'Aktív' : 'Inaktív'}</span>
                </div>
                <div class="loyalty-card-mid">
                    ${l.active ? `<div class="loyalty-big">
                        <span class="loyalty-big-num">${l.stamps}<small>/${this.LOYALTY_SLOTS}</small></span>
                        <span class="loyalty-big-label">aláírás<br>a kártyádon</span>
                    </div>` : ''}
                    <div class="loyalty-stamps" role="img" aria-label="${l.stamps} / ${this.LOYALTY_SLOTS} aláírás">${this.loyaltyStampsHTML(l.active ? l.stamps : 0)}</div>
                    <p class="loyalty-progress-text">${l.active ? this.loyaltyProgressText(l)
                        : el.eligible ? '<strong>Jogosult vagy</strong> – Krisztián a következő alkalommal aktiválja'
                        : 'A kártya még nem aktív'}</p>
                </div>
                <div class="loyalty-card-bottom">
                    <div><span class="loyalty-label">Kártyatulajdonos</span><span class="loyalty-member">${name}</span></div>
                    ${l.active ? `<div class="loyalty-since"><span class="loyalty-label">Kártya</span><span>${l.cards + 1}. kártya</span></div>` : ''}
                </div>
            </div>`;

        let details = '';
        if (l.active) {
            const row = (n, text) => {
                const status = l.stamps > n ? 'Beváltva' : l.stamps === n ? 'Most jár' : `még ${n - l.stamps} aláírás`;
                const cls = l.stamps > n ? ' is-done' : l.stamps === n ? ' is-now' : '';
                return `<div class="loyalty-reward-row${cls}"><span class="loyalty-reward-n">${n}.</span><span class="loyalty-reward-text">${text}</span><em>${status}</em></div>`;
            };
            details += `<div class="loyalty-rewards"><span class="loyalty-label">Jutalmak ezen a kártyán</span>
                ${row(5, '1000 Ft kedvezmény')}${row(10, '50% kedvezmény')}</div>`;
        } else {
            const pct = Math.round(el.streak / el.needMonths * 100);
            details += `<div class="loyalty-eligibility">
                <span class="loyalty-label">Jogosultság</span>
                ${!el.programStarted
                    ? `<strong class="loyalty-next-date">2027. január 1-től indul</strong>
                       <span class="loyalty-next-meta">Onnantól minden látogatásod számít: 3 egymást követő hónapban havonta legalább 2 alkalom, és jár a kártya.</span>`
                    : el.eligible
                    ? `<strong class="loyalty-next-date">Megszerezted a jogosultságot</strong>
                       <span class="loyalty-next-meta">Szólj Krisztiánnak a következő alkalommal, és aktiválja ${renewing ? 'az új' : 'a'} kártyádat.</span>`
                    : renewing
                    ? `<strong class="loyalty-next-date">Az előző kártyád lezárult</strong>
                       <span class="loyalty-next-meta">Új kártya akkor jár, ha 3 egymást követő hónapban havonta legalább 2 alkalommal jársz nálam (a kártya birtoklása alatti látogatások is számítanak). Most: ${el.streak} / ${el.needMonths} hónap, ebben a hónapban ${loading ? '…' : el.thisMonth} / ${el.needPerMonth} látogatás.</span>`
                    : `<strong class="loyalty-next-date">${el.streak} / ${el.needMonths} hónap teljesítve</strong>
                       <div class="loyalty-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${el.needMonths}" aria-valuenow="${el.streak}"><span style="width:${pct}%"></span></div>
                       <span class="loyalty-next-meta">Ebben a hónapban: ${loading ? '…' : el.thisMonth} / ${el.needPerMonth} látogatás</span>`}
            </div>`;
        }

        if (this.myAppointmentsError) {
            details += '<p class="loyalty-error">Nem sikerült betölteni a látogatásaidat. Próbáld újra később.</p>';
        } else if (loading) {
            details += `<div class="loyalty-grid">${'<div class="loyalty-tile"><span class="loyalty-skel loyalty-skel--line"></span><span class="loyalty-skel loyalty-skel--val"></span></div>'.repeat(2)}</div>`;
        } else {
            const next = s.nextBooking;
            details += next
                ? `<div class="loyalty-next">
                        <span class="loyalty-label">Következő időpontod</span>
                        <strong class="loyalty-next-date">${esc(this.loyaltyDate(next.date, true))}</strong>
                        <span class="loyalty-next-meta">${esc(next.start)}${next.end ? '–' + esc(next.end) : ''} · ${esc(next.location)}</span>
                   </div>`
                : `<div class="loyalty-next loyalty-next--none">
                        <span class="loyalty-label">Következő időpontod</span>
                        <span class="loyalty-next-meta">Jelenleg nincs foglalásod.</span>
                        <button type="button" class="btn loyalty-book-btn" onclick="app.showHome(); app.goToBooking();">Időpontot foglalok</button>
                   </div>`;
            const tile = (label, value, hint) => `<div class="loyalty-tile"><span class="loyalty-label">${label}</span>
                <span class="loyalty-tile-val">${value}</span>${hint ? `<span class="loyalty-tile-hint">${hint}</span>` : ''}</div>`;
            details += `<div class="loyalty-grid">
                ${tile('Elmúlt 2 hónap', s.visitsLast2Months + ' alkalom', '')}
                ${tile('Összes látogatás', s.totalVisits, s.lastVisit ? 'Utolsó: ' + esc(this.loyaltyDate(s.lastVisit.date)) : '')}
               </div>`;
        }
        root.innerHTML = card + `<div class="loyalty-details">${details}</div>` + this.loyaltyRulesHTML();
    },

    // --- Admin: Priority Card kezelése felhasználónként ---
    adminLoyaltyOpen: null,
    adminLoyaltyBookings: {},

    toggleAdminLoyalty: function(uid) {
        this.adminLoyaltyOpen = this.adminLoyaltyOpen === uid ? null : uid;
        if (this.adminLoyaltyOpen && !this.adminLoyaltyBookings[uid]) {
            this.adminLoyaltyBookings[uid] = 'loading';
            db.collection('bookings').where('clientUid', '==', uid).get()
                .then(snap => { this.adminLoyaltyBookings[uid] = snap.docs.map(d => d.data()); })
                .catch(err => { console.error('Firestore: vendég foglalásai', err); this.adminLoyaltyBookings[uid] = 'error'; })
                .finally(() => this.renderAdminLists());
        }
        this.renderAdminLists();
    },

    adminLoyaltyPanelHTML: function(u) {
        const l = this.normalizeLoyalty(u.loyalty);
        const esc = s => this.escapeHTML(s);
        const bk = this.adminLoyaltyBookings[u.id];
        let elig = '';
        if (bk === 'loading') elig = 'Jogosultság számítása…';
        else if (bk === 'error') elig = 'A jogosultság nem számolható (foglalások nem tölthetők be).';
        else if (Array.isArray(bk)) {
            const renewing = !l.active && l.cards > 0;
            const e = this.computeLoyaltyEligibility(bk, this.currentTime(), renewing ? l.lastCardStartedAt : null);
            elig = !e.programStarted ? 'A program 2027. január 1-től számol.'
                : e.eligible ? (renewing ? '<strong>Jogosult új kártyára</strong> (az előző kártya kezdete óta 3 egymást követő hónap, havi 2+ alkalom).' : '<strong>Jogosult</strong> a kártyára (3 egymást követő hónap, havi 2+ alkalom).')
                : renewing ? `Az előző kártya lezárult. Új kártyához: ${e.streak} / ${e.needMonths} hónap · ebben a hónapban ${e.thisMonth} / ${e.needPerMonth} alkalom.`
                : `Jogosultság: ${e.streak} / ${e.needMonths} hónap · ebben a hónapban ${e.thisMonth} / ${e.needPerMonth} alkalom.`;
        }
        const label = { activate: 'Aktiválva', deactivate: 'Deaktiválva', stamp: '+1 aláírás', unstamp: '−1 aláírás', restart: 'Kártya lezárva (50%)' };
        const hist = l.history.slice(-4).reverse().map(h => {
            const d = new Date(h.at);
            const when = isNaN(d) ? '' : d.toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' });
            return `<li><span>${esc(when)}</span>${esc(label[h.type] || h.type)}${h.type === 'stamp' || h.type === 'unstamp' ? ` <em>(${h.stamps}/${this.LOYALTY_SLOTS})</em>` : ''}</li>`;
        }).join('');
        const reward = l.active && this.LOYALTY_REWARDS[l.stamps]
            ? `<p class="admin-loyalty-reward">${l.stamps}. alkalom: <strong>${this.LOYALTY_REWARDS[l.stamps]}</strong> jár.</p>` : '';
        let actions;
        if (!l.active) {
            actions = `<button type="button" class="admin-act admin-act--primary" data-loy="activate">${l.cards > 0 ? 'Új kártya aktiválása' : 'Kártya aktiválása'}</button>`;
        } else {
            actions = `<button type="button" class="admin-act" data-loy="unstamp" ${l.stamps ? '' : 'disabled'} aria-label="Egy aláírás visszavonása">−1</button>
                ${l.stamps >= this.LOYALTY_SLOTS
                    ? `<button type="button" class="admin-act admin-act--primary" data-loy="restart">50% beváltva, kártya lezárása</button>`
                    : `<button type="button" class="admin-act admin-act--primary" data-loy="stamp">+1 aláírás</button>`}
                <button type="button" class="admin-act admin-act--danger" data-loy="deactivate">Deaktiválás</button>`;
        }
        return `<div class="admin-loyalty-panel">
            <div class="admin-loyalty-head">
                <span class="admin-loyalty-pill ${l.active ? 'is-on' : ''}">${l.active ? 'Aktív' : 'Inaktív'}</span>
                ${!l.active && l.cards > 0 ? `<span class="admin-loyalty-count">${l.cards} lezárt kártya</span>` : ''}
                ${l.active ? `<span class="admin-loyalty-count">${l.stamps} / ${this.LOYALTY_SLOTS} aláírás · ${l.cards + 1}. kártya</span>` : ''}
            </div>
            <div class="admin-loyalty-stamps${l.active ? '' : ' is-off'}">${this.loyaltyStampsHTML(l.active ? l.stamps : 0, { noTags: true })}</div>
            ${reward}
            ${elig ? `<p class="admin-loyalty-elig">${elig}</p>` : ''}
            <div class="admin-loyalty-actions">${actions}</div>
            ${hist ? `<ul class="admin-loyalty-hist">${hist}</ul>` : ''}
        </div>`;
    },

    adminLoyaltyAction: async function(uid, action) {
        if (action === 'deactivate' && !confirm('Biztosan deaktiválod a kártyát? Az aláírások megmaradnak.')) return;
        if (action === 'restart' && !confirm('Beváltotta az 50%-os kedvezményt? A kártya lezárul. Új kártyát akkor aktiválhatsz, ha a vendég ismét teljesíti a feltételt.')) return;
        const ref = db.collection('users').doc(uid);
        const msg = { activate: 'Kártya aktiválva.', deactivate: 'Kártya deaktiválva.', stamp: 'Aláírás jóváírva.', unstamp: 'Aláírás visszavonva.', restart: 'Kártya lezárva.' };
        try {
            let changed = false;
            await db.runTransaction(async tx => {
                const snap = await tx.get(ref);
                if (!snap.exists) throw new Error('A felhasználó nem található.');
                const next = this.applyLoyaltyAction(snap.data().loyalty, action, new Date().toISOString());
                if (!next) return;
                changed = true;
                tx.update(ref, { loyalty: next });
            });
            if (changed) this.showNotification(msg[action] || 'Mentve.', 'success');
        } catch (error) {
            console.error('Priority Card mentése', error);
            this.showNotification('A kártya mentése sikertelen.', 'error');
        }
    },
    // ===== HŰSÉGKÁRTYA VÉGE =====

    logoutUser: function() {
        firebase.auth().signOut().then(() => {
            this.activeUser = null;
            this.myAppointments = [];
            this.updateAuthUI();
            this.renderHeroBookings();
            this.showHome();
            this.scrollTop();
            this.showNotification('Sikeresen kijelentkeztél.');
        }).catch((error) => {
            console.error("Kijelentkezési hiba:", error);
            this.showNotification('Hiba a kijelentkezéskor. Próbáld újra!', 'error');
        });
    },

    showNotification: function(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerText = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.5s forwards';
            setTimeout(() => { if(container.contains(toast)) container.removeChild(toast); }, 500);
        }, 3000);
    },

    selectLocation: function(loc) {
        this.currentLocation = loc;
        document.getElementById('debrecen-booking-address').classList.toggle('hidden', loc !== 'Debrecen');
        const btnFeher = document.getElementById('btn-fehergyarmat');
        const btnDebrecen = document.getElementById('btn-debrecen');
        btnFeher.classList.remove('active');
        btnDebrecen.classList.remove('active');
        if(loc === 'Fehérgyarmat') btnFeher.classList.add('active');
        else btnDebrecen.classList.add('active');
        this.renderPublicSlots();
    },

    // A debreceni szalon címe a térkép alkalmazásnak
    salonMapUrl: function(userAgent, maxTouchPoints) {
        const address = 'Mester utca 31, Debrecen';
        const label = 'The Salon Debrecen';
        const ua = userAgent || '';
        const isApple = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1);
        if (isApple) {
            // iPhone/iPad: az Apple Térkép nyílik meg, kitűzve a szalonnal
            return `https://maps.apple.com/?q=${encodeURIComponent(label)}&address=${encodeURIComponent(address)}`;
        }
        if (/Android/i.test(ua)) {
            // Android: a geo: link a telefon alapértelmezett térkép appját nyitja meg
            return `geo:0,0?q=${encodeURIComponent(`${address} (${label})`)}`;
        }
        // Számítógépen: Google Térkép új lapon
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${label}, ${address}`)}`;
    },

    openSalonMap: function() {
        const url = this.salonMapUrl(navigator.userAgent, navigator.maxTouchPoints || 0);
        if (url.startsWith('https://www.google.com/')) window.open(url, '_blank', 'noopener');
        else window.location.href = url;
    },

    // Admin (Foglalások tab): helyszínváltás két külön gombbal
    selectCalendarLocation: function(loc) {
        this.calendarLocation = loc;
        const btnFeher = document.getElementById('btn-cal-feher');
        const btnDebrecen = document.getElementById('btn-cal-debrecen');
        if (btnFeher) btnFeher.classList.toggle('active', loc === 'Fehérgyarmat');
        if (btnDebrecen) btnDebrecen.classList.toggle('active', loc === 'Debrecen');
        if (this.currentSelectedDateStr) this.selectCalendarDay(this.currentSelectedDateStr);
    },

    showHome: function() {
        const home = document.getElementById('view-home');
        const wasHidden = home.classList.contains('hidden');
        this.hideAllViews();
        home.classList.remove('hidden');
        this.setRoute('view-home');
        this.updateAuthUI();
        if (wasHidden && this.activeUser && this.myAppointmentsLoaded) this.checkPendingReviews();
        if (wasHidden) this.scrollTop();

        const booking   = document.getElementById('booking-section');
        const howSec    = document.getElementById('how-section');
        const statsSec  = document.getElementById('stats-section');
        const introSec  = document.getElementById('intor-section-wrapper');
        const gallery   = document.getElementById('gallery-ribbon');
        const lightbox  = document.getElementById('lightbox');
        const reviews   = document.getElementById('reviews-section-wrapper');
        const faqSec    = document.getElementById('faq-section');

        if(this.activeUser) {
            document.getElementById('auth-buttons').classList.add('hidden');
            document.getElementById('btn-go-booking').classList.add('hidden');
            booking.classList.remove('hidden');
            this.renderHeroBookings();

            howSec.style.display = 'none';
            home.appendChild(booking);
            home.appendChild(introSec);
            home.appendChild(statsSec);
            home.appendChild(gallery);
            home.appendChild(lightbox);
            home.appendChild(reviews);
            home.appendChild(faqSec);
            
            this.renderPublicSlots();
        } else {
            document.getElementById('auth-buttons').classList.remove('hidden');
            document.getElementById('btn-go-booking').classList.add('hidden');
            document.getElementById('hero-user-appointments').classList.add('hidden');
            booking.classList.add('hidden');

            howSec.style.display = '';
            home.appendChild(howSec);
            home.appendChild(introSec);
            home.appendChild(gallery);
            home.appendChild(statsSec);
            home.appendChild(lightbox);
            home.appendChild(reviews);
            home.appendChild(faqSec);
            home.appendChild(booking);
        }
    },
    showBookingSuccess: function(booking) {
        // Use the saved booking, since closing the modal clears the selection.
        document.getElementById('booking-success-date').textContent = this.formatBookingDate(booking.date);
        document.getElementById('booking-success-time').textContent = `${booking.start} – ${booking.end}`;
        document.getElementById('booking-success-location').textContent = booking.location === 'Debrecen'
            ? 'Debrecen · The Salon · Mester utca 31.'
            : booking.location;
        this.lastBooking = booking;
        document.getElementById('booking-calendar-google').href = this.googleCalendarUrl(booking);
        this.hideAllViews();
        document.getElementById('view-booking-success').classList.remove('hidden');
        this.setRoute('view-booking-success');
        window.scrollTo({ top: 0, behavior: 'instant' });
        document.getElementById('booking-success-title').focus({ preventScroll: true });
    },
    calendarEvent: function(booking) {
        const stamp = time => `${booking.date.replace(/-/g, '')}T${time.replace(':', '')}00`;
        const services = booking.services || '';
        return {
            title: services ? `Chrissors – ${services}` : 'Chrissors időpont',
            start: stamp(booking.start),
            end: stamp(booking.end),
            location: booking.location === 'Debrecen' ? 'The Salon, Debrecen, Mester utca 31.' : booking.location,
            details: `${services ? `Szolgáltatás: ${services}\n` : ''}Foglalásod kezelése: https://chrissors.hu`
        };
    },
    googleCalendarUrl: function(booking) {
        const e = this.calendarEvent(booking);
        const params = {
            action: 'TEMPLATE',
            text: e.title,
            dates: `${e.start}/${e.end}`,
            ctz: 'Europe/Budapest',
            location: e.location,
            details: e.details
        };
        return 'https://calendar.google.com/calendar/render?' + Object.keys(params)
            .map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
    },
    bookingIcs: function(booking) {
        const e = this.calendarEvent(booking);
        const esc = s => s.replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
        const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        return [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Chrissors//Foglalas//HU',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            `UID:${e.start}-${booking.location}@chrissors.hu`.replace(/\s+/g, ''),
            `DTSTAMP:${now}`,
            `DTSTART;TZID=Europe/Budapest:${e.start}`,
            `DTEND;TZID=Europe/Budapest:${e.end}`,
            `SUMMARY:${esc(e.title)}`,
            `LOCATION:${esc(e.location)}`,
            `DESCRIPTION:${esc(e.details)}`,
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            'DESCRIPTION:Holnap időpontod van a Chrissorsnál',
            'TRIGGER:-P1D',
            'END:VALARM',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');
    },
    downloadBookingIcs: function() {
        if (!this.lastBooking) return;
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([this.bookingIcs(this.lastBooking)], { type: 'text/calendar;charset=utf-8' }));
        link.download = 'chrissors-idopont.ics';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    },
    showView: function(id) {
        this.hideAllViews();
        document.getElementById(id).classList.remove('hidden');
        this.setRoute(id);
        this.scrollTop();
    },
    showRegister: function() { this.showView('view-register'); },
    showUserLogin: function() {
        // A bejelentkezett admin a belépés helyett a vezérlőpultra kerül
        if (this.currentAdmin) return this.showDashboard();
        this.showView('view-user-login');
    },
    showForgotPassword: function() { this.showView('view-forgot-password'); },
    // Régi admin belépő (#admin) helyett az egységes belépés
    showLogin: function() { this.showUserLogin(); },
    showDashboard: function() {
        this.startAdminData?.();
        this.hideAllViews(true);
        document.querySelector('header').classList.add('header-hidden');
        document.getElementById('view-dashboard').classList.remove('hidden');
        this.setRoute('view-dashboard');
        const headerDate = document.getElementById('admin-header-date');
        if (headerDate) {
            const today = this.currentTime().toLocaleDateString('hu-HU', { month: 'long', day: 'numeric', weekday: 'long' });
            headerDate.textContent = `Szia, Krisztián · ${today}`;
        }
        this.scrollTop();
        this.renderAdminLists();
        this.renderAdminCalendar();
        this.renderAdminReviews();
        this.renderAdminServices();
    },
    hideAllViews: function(keepAdminData = false) {
        if (!keepAdminData && this.stopAdminData) {
            this.stopAdminData();
            this.startCalendarData();
        }
        if (this.adminSheet) this.closeAdminSheet();
        document.querySelector('header').classList.remove('header-hidden');
        document.querySelectorAll('body > div[id^="view-"]').forEach(el => el.classList.add('hidden'));
    },
    toggleAccordion: function(id) {
        const content = document.getElementById(id);
        const btn = document.querySelector(`button[onclick="app.toggleAccordion('${id}')"]`);
        const isOpen = content.classList.toggle('is-open');
        content.inert = !isOpen;
        btn.classList.toggle('active', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
    },

    submitRegistration: function() {
        if(!document.getElementById('reg-gdpr').checked) {
            return this.showNotification('A regisztrációhoz el kell fogadnod a feltételeket!', 'error');
        }

        const name = document.getElementById('reg-name').value;
        const phone = document.getElementById('reg-phone').value;
        const insta = document.getElementById('reg-insta').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-pass').value;

        if(!name || !phone || !insta || !email || !pass) return this.showNotification('Minden mezőt tölts ki!', 'error');

        const exists = this.users.find(u => u.insta.toLowerCase() === insta.toLowerCase() || u.name.toLowerCase() === name.toLowerCase());
        if(exists) return this.showNotification('Ezzel a névvel vagy Instagram fiókkal már regisztráltak.', 'error');

        this.setBusy('btn-register', true, 'Küldés…');
        firebase.auth().createUserWithEmailAndPassword(email, pass)
        .then((userCredential) => {
            const user = userCredential.user;
            return db.collection("users").doc(user.uid).set({
                name: name,
                phone: phone,
                insta: insta,
                email: user.email,
                status: 'pending',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        })
        .then(() => {
            firebase.auth().signOut();
            this.showNotification('Regisztráció elküldve! Várj a jóváhagyásra.', 'success');
            document.getElementById('reg-name').value = '';
            document.getElementById('reg-phone').value = '';
            document.getElementById('reg-insta').value = '';
            document.getElementById('reg-email').value = '';
            document.getElementById('reg-pass').value = '';
            this.showHome();
        })
        .catch((error) => {
            console.error("Regisztrációs hiba:", error);
            const messages = {
                'auth/email-already-in-use': 'Ez az e-mail cím már foglalt.',
                'auth/invalid-email': 'Érvénytelen e-mail cím formátum.',
                'auth/weak-password': 'A jelszó túl gyenge. Legalább 6 karakter szükséges.',
                'auth/password-does-not-meet-requirements': 'A jelszó nem felel meg a követelményeknek.',
                'auth/operation-not-allowed': 'A regisztráció jelenleg nem engedélyezett.',
                'auth/network-request-failed': 'Hálózati hiba. Ellenőrizd az internetkapcsolatod.',
            };
            const msg = messages[error.code] || 'Sikertelen regisztráció. Próbáld újra.';
            this.showNotification(msg, 'error');
        })
        .finally(() => this.setBusy('btn-register', false));
    },

    userLogin: function() {
        let email = document.getElementById('login-email').value.trim();
        const pass = document.getElementById('login-pass').value;

        if (!email || !pass) return this.showNotification('Töltsd ki a mezőket!', 'error');
        // Az admin ugyanitt lép be: elég az „admin" felhasználónév is
        if (/^admin$/i.test(email)) email = this.ADMIN_EMAIL;

        this.setBusy('btn-user-login', true, 'Belépés…');
        firebase.auth().signInWithEmailAndPassword(email, pass)
        .then((userCredential) => {
            const user = userCredential.user;
            if (user.email === this.ADMIN_EMAIL) return 'admin';
            return db.collection("users").doc(user.uid).get();
        })
        .then((doc) => {
            if (doc === 'admin') {
                this.currentAdmin = this.currentAdmin || 'Admin';
                document.getElementById('login-email').value = '';
                document.getElementById('login-pass').value = '';
                this.showDashboard();
                this.showNotification('Szia, főnök!', 'success');
                return;
            }
            if (doc.exists) {
                const userData = { id: doc.id, ...doc.data() };

                if (userData.status === 'pending') {
                    firebase.auth().signOut();
                    this.showNotification('A regisztrációd még jóváhagyásra vár.', 'error');
                    return;
                }

                if (userData.status === 'approved') {
                    this.activeUser = userData;
                    document.getElementById('login-email').value = '';
                    document.getElementById('login-pass').value = '';
                    this.showHome();
                    this.renderHeroBookings();
                    this.showNotification(`Sikeres belépés! Üdv, ${userData.name}!`, 'success');
                    return;
                }
                firebase.auth().signOut();
                this.showNotification('Ez a fiók nem aktív. Írj nekünk Instagramon!', 'error');
            } else {
                firebase.auth().signOut();
                this.showNotification('Nincs ilyen profil.', 'error');
            }
        })
        .catch((error) => {
            console.error("Login hiba:", error);
            // Csak a tényleges bejelentkezési hibákra írjunk hibás jelszót,
            // a belépés utáni renderelési hibák ne látszódjanak hibás belépésként
            if (error && error.code === 'auth/network-request-failed') {
                this.showNotification('Hálózati hiba. Ellenőrizd az internetkapcsolatod.', 'error');
            } else if (error && typeof error.code === 'string' && error.code.startsWith('auth/')) {
                this.showNotification('Hibás e-mail cím vagy jelszó.', 'error');
            } else {
                this.showNotification('A belépés nem sikerült. Próbáld újra!', 'error');
            }
        })
        .finally(() => this.setBusy('btn-user-login', false));
    },

    sendPasswordReset: function() {
        const email = document.getElementById('forgot-email').value.trim();
        if (!email) return this.showNotification('Add meg az e-mail címed!', 'error');

        this.setBusy('btn-forgot', true, 'Küldés…');
        firebase.auth().sendPasswordResetEmail(email)
        .then(() => {
            this.showNotification('Visszaállító link elküldve! Ellenőrizd az emailedet. (Spam-et is)', 'success');
            document.getElementById('forgot-email').value = '';
            this.showUserLogin();
        })
        .catch((error) => {
            console.error("Reset hiba:", error);
            this.showNotification('Hiba történt. Ellenőrizd az e-mail címet!', 'error');
        })
        .finally(() => this.setBusy('btn-forgot', false));
    },

    addService: function() {
        const name = document.getElementById('new-service-name').value.trim();
        const time = parseInt(document.getElementById('new-service-time').value);

        if(!name || isNaN(time) || time <= 0) return this.showNotification('Add meg a nevet és az időt helyesen!', 'error');

        db.collection("services").add({
            name: name,
            time: time,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => {
            this.showNotification('Szolgáltatás hozzáadva.', 'success');
            document.getElementById('new-service-name').value = '';
            document.getElementById('new-service-time').value = '';
        });
    },

    deleteService: function(id) {
        if(confirm('Biztosan törlöd ezt a szolgáltatást?')) {
            db.collection("services").doc(id).delete().then(() => {
                this.showNotification('Szolgáltatás törölve.', 'success');
            });
        }
    },

    renderAdminServices: function() {
        const list = document.getElementById('list-admin-services');
        if(!list) return;
        list.innerHTML = '';

        if (this.services.length === 0) {
            list.innerHTML = this.adminEmpty('Nincs rögzített szolgáltatás.');
            return;
        }

        const sorted = this.services.slice().sort((a,b) => a.name.localeCompare(b.name));

        sorted.forEach(srv => {
            const item = document.createElement('div');
            item.className = 'dashboard-item admin-row';
            item.innerHTML = `
                <div class="admin-row-main">
                    <strong class="admin-row-title">${this.escapeHTML(srv.name)}</strong>
                    <span class="admin-row-sub">${this.escapeHTML(srv.time)} perc</span>
                </div>
                <div class="admin-row-actions">
                    <button type="button" class="admin-act admin-act--danger">Törlés</button>
                </div>
            `;
            item.querySelector('.admin-act--danger').onclick = () => this.deleteService(srv.id);
            list.appendChild(item);
        });
    },

    /* ---------- Foglalási menü: a fehérlista feloldása ---------- */

    normalizeServiceName: function(str) {
        return (str || '').toString()
            .toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
    },

    findServiceByName: function(name) {
        const target = this.normalizeServiceName(name);
        return this.services.find(s => this.normalizeServiceName(s.name) === target) || null;
    },

    // A foglalási menü a Firestore `services` kollekcióból épül fel,
    // így új/módosított/törölt szolgáltatások automatikusan érvényesülnek.
    buildBookingMenu: function() {
        const services = this.services
            .slice()
            .sort((a, b) => {
                const ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
                const tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
                return ta - tb;
            })
            .map(srv => ({
                id: srv.id,
                name: srv.name,
                time: parseInt(srv.time) || 0
            }));

        return { services, missing: [] };
    },

    /* ---------- Felugró foglalási ablak ---------- */

    openBookingModal: function(date) {
        if (!this.activeUser) return;
        if (!this.bookingsLoaded) return;

        this.bookingDate = date;
        this.pendingSelection = null;
        this.bookingStartTime = null;
        this.selectedServiceIds = [];

        document.getElementById('booking-modal-overlay').classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        this.renderBookingStepServices();
    },

    closeBookingModal: function() {
        document.getElementById('booking-modal-overlay').classList.add('hidden');
        document.body.style.overflow = '';
        this.pendingSelection = null;
        this.bookingStartTime = null;
    },

    setBookingModalHead: function(eyebrow, title, sub) {
        document.getElementById('booking-modal-eyebrow').innerText = eyebrow;
        document.getElementById('booking-modal-title').innerText = title;
        document.getElementById('booking-modal-sub').innerText = sub || '';
    },

    formatBookingDate: function(iso) {
        const d = new Date(iso + 'T00:00:00');
        const weekday = d.toLocaleDateString('hu-HU', { weekday: 'long' });
        return `${iso.replace(/-/g, '.')} — ${weekday.charAt(0).toUpperCase() + weekday.slice(1)}`;
    },

    // 1. lépés: szolgáltatás
    renderBookingStepServices: function() {
        const step = document.getElementById('booking-modal-step');
        document.getElementById('booking-modal-form').classList.add('hidden');
        step.classList.remove('hidden');

        this.setBookingModalHead(
            'Foglalás',
            'Válassz szolgáltatást',
            `${this.currentLocation} · ${this.formatBookingDate(this.bookingDate)}`
        );

        const menu = this.buildBookingMenu();

        if (menu.missing.length) {
            console.warn('[Foglalási menü] Ezek a nevek nem találhatók a Firestore `services` kollekcióban, ezért a hozzájuk tartozó csomagok kimaradnak:', menu.missing);
        }

        if (menu.services.length === 0) {
            step.innerHTML = '<div class="booking-empty">A szolgáltatások betöltése folyamatban van. Kérlek várj egy pillanatot, majd nyisd meg újra a dátumot.</div>';
            return;
        }

        this.refreshServiceSelection();
    },

    /* ---------- 1. lépés: kiválasztás (nem lép tovább azonnal) ---------- */

    // A kijelölt szolgáltatások összegzése (több is választható)
    currentSelection: function(menu) {
        const items = menu.services.filter(s => this.selectedServiceIds.indexOf(s.id) !== -1);
        if (items.length === 0) return null;

        return {
            items: items,
            total: items.reduce((sum, i) => sum + i.time, 0),
            label: items.map(i => i.name).join(', ')
        };
    },

    // Egy szolgáltatás be- vagy kikapcsolása
    toggleService: function(id) {
        const i = this.selectedServiceIds.indexOf(id);
        if (i === -1) this.selectedServiceIds.push(id);
        else this.selectedServiceIds.splice(i, 1);
        this.refreshServiceSelection();
    },

    refreshServiceSelection: function() {
        const step = document.getElementById('booking-modal-step');
        if (!step) return;
        step.innerHTML = '';
        step.appendChild(this.buildServiceSelection(this.buildBookingMenu()));
    },

    // Egy választható sor. Minden szolgáltatás négyzetes jelölést kap,
    // többet is be lehet jelölni.
    buildOptionButton: function(opts) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'booking-option'
            + (opts.isAddon ? ' booking-option--addon' : '')
            + (opts.active ? ' booking-option--active' : '');

        if (opts.dataset) {
            Object.keys(opts.dataset).forEach(k => { btn.dataset[k] = opts.dataset[k]; });
        }

        const markClass = 'booking-option-mark' + (opts.radio ? ' booking-option-mark--radio' : '');
        btn.innerHTML =
            `<span class="booking-option-main">` +
                `<span class="${markClass}">${opts.active ? '✓' : ''}</span>` +
                `<span>${this.escapeHTML(opts.label)}</span>` +
            `</span>` +
            `<span class="booking-option-time">${opts.time} perc</span>`;

        btn.onclick = opts.onClick;
        return btn;
    },

    buildServiceSelection: function(menu) {
        const wrap = document.createElement('div');
        wrap.className = 'booking-options';

        menu.services.forEach(srv => {
            wrap.appendChild(this.buildOptionButton({
                label: srv.name,
                time: srv.time,
                active: this.selectedServiceIds.indexOf(srv.id) !== -1,
                dataset: { serviceId: srv.id },
                onClick: () => this.toggleService(srv.id)
            }));
        });

        wrap.appendChild(this.buildSelectionFoot(menu));
        return wrap;
    },

    // Az összesítés és a Foglalás gomb — a lista alján
    buildSelectionFoot: function(menu) {
        const sel = this.currentSelection(menu);

        const foot = document.createElement('div');
        foot.className = 'booking-selection-foot';

        const total = document.createElement('div');
        total.className = 'booking-total';
        total.innerHTML = sel
            ? `Összesen: <strong>${sel.total} perc</strong>`
            : 'Válassz szolgáltatást';
        foot.appendChild(total);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.innerText = 'Foglalás';
        if (!sel) {
            btn.disabled = true;
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
        }
        btn.onclick = () => { if (sel) this.confirmSelection(sel); };
        foot.appendChild(btn);

        return foot;
    },

    // A Foglalás gomb léptet tovább az időpontválasztóra
    confirmSelection: function(sel) {
        this.pendingSelection = sel;
        // Először próbáljuk meg „lyukba terelni": ha van olyan szabad rés,
        // amibe belefér a szolgáltatás, ajánljuk fel egy felugró ablakban.
        const suggestions = this.findGapSuggestions(this.bookingDate, sel.total);
        if (suggestions.length > 0) {
            this.showGapSuggestions(suggestions);
        } else {
            this.renderBookingStepTimes();
        }
    },

    // Megkeresi a szabad réseket (lyukakat), amikbe a szolgáltatás belefér,
    // és a legjobban illeszkedőket adja vissza (max 3 kezdési időpont).
    findGapSuggestions: function(date, duration) {
        const available = this.availableStartTimes(date, duration);
        if (available.length === 0) return [];
        const sched = this.schedules.find(s => s.date === date && s.location === this.currentLocation);
        if (!sched) return available.slice(0, 1);
        const startMin = this.toMin(sched.start);
        const endMin = this.toMin(sched.end);
        const dayBookings = this.occupiedTimes
            .filter(b => b.date === date && b.location === this.currentLocation)
            .sort((a, b) => this.toMin(a.start) - this.toMin(b.start));

        const gaps = [];
        let cursor = startMin;
        for (const b of dayBookings) {
            const bStart = this.toMin(b.start);
            const bEnd = this.toMin(b.end);
            if (bStart > cursor) gaps.push({ start: cursor, end: bStart });
            cursor = Math.max(cursor, bEnd);
        }
        if (cursor < endMin) gaps.push({ start: cursor, end: endMin });

        const fits = [];
        for (const g of gaps) {
            const len = g.end - g.start;
            if (len < duration) continue;
            const time = available.find(time => {
                const start = this.toMin(time);
                return start >= g.start && start + duration <= g.end;
            });
            if (time) fits.push({ time, leftover: len - duration });
        }
        fits.sort((a, b) => a.leftover - b.leftover);
        return fits.length ? fits.slice(0, 3).map(f => f.time) : available.slice(0, 1);
    },

    // Felugró ablak a lyukat kitöltő időpont-ajánlatokkal
    // (a szolgáltatásválasztóval azonos méretű és stílusú modal).
    showGapSuggestions: function(suggestions) {
        const total = this.pendingSelection ? this.pendingSelection.total : 0;

        const overlay = document.createElement('div');
        overlay.className = 'booking-modal-overlay';
        overlay.style.zIndex = '700';

        const box = document.createElement('div');
        box.className = 'booking-modal';

        const close = document.createElement('button');
        close.className = 'booking-modal-close';
        close.setAttribute('aria-label', 'Bezárás');
        close.innerHTML = '&times;';
        close.onclick = () => { overlay.remove(); this.renderBookingStepTimes(); };
        box.appendChild(close);

        const head = document.createElement('div');
        head.className = 'booking-modal-head';
        const title = document.createElement('h3');
        title.className = 'booking-modal-title';
        title.innerText = 'Találd meg a számodra megfelelő időpontot!';
        head.appendChild(title);
        const sub = document.createElement('p');
        sub.className = 'booking-modal-sub';
        sub.innerText = 'A választott szolgáltatás az alábbi időpontokban is elérhető. Válassz a felajánlott lehetőségek közül, vagy böngéssz az összes szabad időpont között.';
        head.appendChild(sub);
        box.appendChild(head);

        const list = document.createElement('div');
        list.style.cssText = 'display:flex; flex-direction:column; gap:10px;';
        suggestions.forEach(t => {
            const end = this.toTime(this.toMin(t) + total);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'booking-time';
            btn.style.cssText = 'padding:12px; font-size:1rem; text-align:center;';
            btn.innerText = `${t} – ${end}`;
            btn.onclick = () => { overlay.remove(); this.chooseBookingTime(t); };
            list.appendChild(btn);
        });
        box.appendChild(list);

        const skip = document.createElement('button');
        skip.type = 'button';
        skip.className = 'btn btn-outline';
        skip.style.cssText = 'width:100%; margin-top:14px; padding:10px;';
        skip.innerText = 'Összes szabad időpont megtekintése';
        skip.onclick = () => { overlay.remove(); this.renderBookingStepTimes(); };
        box.appendChild(skip);

        overlay.appendChild(box);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) { overlay.remove(); this.renderBookingStepTimes(); }
        });
        document.body.appendChild(overlay);
    },

    // 2. lépés: idopontok — a szabad kezdési időpontokat az availableStartTimes adja
    findNearestFittingDate: function(fromDate, total) {
        const start = new Date(fromDate + 'T00:00:00');
        const pad = n => String(n).padStart(2, '0');

        for (let i = 1; i <= 30; i++) {
            const d = new Date(start.getTime());
            d.setDate(d.getDate() + i);
            const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
            if (this.availableStartTimes(iso, total).length > 0) return iso;
        }
        return null;
    },

    renderBookingStepTimes: function() {
        const sel = this.pendingSelection;
        const step = document.getElementById('booking-modal-step');
        const grid = this.gridSlots(this.bookingDate, sel.total);

        document.getElementById('booking-modal-form').classList.add('hidden');
        step.classList.remove('hidden');

        this.setBookingModalHead(
            'Időpont',
            'Válassz időpontot',
            `${this.currentLocation} · ${this.formatBookingDate(this.bookingDate)}`
        );

        step.innerHTML = '';

        const summary = document.createElement('div');
        summary.className = 'booking-summary';
        summary.innerHTML = `Szolgáltatás: <strong>${this.escapeHTML(sel.label)}</strong> · Összidő: <strong>${sel.total} perc</strong>`;
        step.appendChild(summary);

        if (!grid.some(s => s.state === 'free')) {
            const nearest = this.findNearestFittingDate(this.bookingDate, sel.total);
            const box = document.createElement('div');
            box.className = 'booking-empty';
            box.innerHTML = nearest
                ? `Ehhez a szolgáltatáshoz (<strong>${this.escapeHTML(sel.label)}</strong>) ezen a napon már nincs szabad időpont, mert a maradék idő kevesebb, mint ${sel.total} perc.<br>A legközelebbi ilyen nap: <strong>${this.formatBookingDate(nearest)}</strong>`
                : `Ehhez a szolgáltatáshoz (<strong>${this.escapeHTML(sel.label)}</strong>) ezen a napon már nincs szabad időpont, mert a maradék idő kevesebb, mint ${sel.total} perc — és a következő 30 napban máshol sem találtunk ilyet.`;
            step.appendChild(box);

            const actions = document.createElement('div');
            actions.className = 'booking-modal-actions booking-modal-actions--empty';

            const back = document.createElement('button');
            back.className = 'btn btn-outline';
            back.style.flex = '1';
            back.innerText = 'Másik szolgáltatás';
            back.onclick = () => this.renderBookingStepServices();
            actions.appendChild(back);

            if (nearest) {
                const go = document.createElement('button');
                go.className = 'btn';
                go.style.flex = '2';
                go.innerText = 'Ugrás a legközelebbi napra';
                go.onclick = () => { this.bookingDate = nearest; this.renderBookingStepTimes(); };
                actions.appendChild(go);
            }

            step.appendChild(actions);
        }

        // Időpontok óránkénti oszlopokba rendezve (minden óra egy oszlop)
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'display:flex; gap:12px; overflow-x:auto; padding-bottom:4px;';

        const states = new Map(grid.map(slot => [slot.time, slot.state]));
        const booked = this.occupiedTimes.filter(slot =>
            slot.date === this.bookingDate && slot.location === this.currentLocation
        );
        const minutes = grid.map(slot => this.toMin(slot.time));
        booked.forEach(slot => minutes.push(this.toMin(slot.start), this.toMin(slot.end) - 1));
        const validMinutes = minutes.filter(minute => Number.isFinite(minute) && minute >= 0 && minute < 1440);
        if (!validMinutes.length) return;
        const firstHour = Math.floor(Math.min(...validMinutes) / 60);
        const lastHour = Math.floor(Math.max(...validMinutes) / 60);
        const rows = [...new Set([0, 10, 20, 30, 40, 50, ...grid.map(slot => this.toMin(slot.time) % 60)])]
            .sort((a, b) => a - b);

        for (let hour = firstHour; hour <= lastHour; hour++) {
            const col = document.createElement('div');
            col.style.cssText = 'flex:0 0 auto; display:flex; flex-direction:column; gap:7px;';

            const head = document.createElement('div');
            head.style.cssText = 'text-align:center; font-size:0.78rem; font-weight:700; color:var(--primary);';
            head.innerText = this.toTime(hour * 60);
            col.appendChild(head);

            rows.forEach(minute => {
                const start = hour * 60 + minute;
                const time = this.toTime(start);
                const state = states.get(time);
                const isBooked = booked.some(slot =>
                    start < this.toMin(slot.end) && start + 10 > this.toMin(slot.start)
                );
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'booking-time';
                btn.dataset.time = time;
                btn.style.cssText = 'padding:9px 12px; min-width:68px; text-align:center;';
                if (state === 'free') {
                    btn.onclick = () => this.chooseBookingTime(time);
                    btn.addEventListener('mouseenter', () => this.highlightRange(time, sel.total));
                    btn.addEventListener('mouseleave', () => this.clearHighlight());
                } else {
                    btn.disabled = true;
                    const reason = isBooked ? 'Foglalt' : 'Nem foglalható';
                    btn.title = reason;
                    btn.setAttribute('aria-label', `${time} · ${reason}`);
                    btn.style.opacity = isBooked ? '0.3' : '0.5';
                }
                btn.innerText = time;
                col.appendChild(btn);
            });

            wrapper.appendChild(col);
        }

        step.appendChild(wrapper);
        if (!grid.some(s => s.state === 'free')) return;

        const actions = document.createElement('div');
        actions.className = 'booking-modal-actions';

        const back = document.createElement('button');
        back.className = 'btn btn-outline';
        back.style.flex = '1';
        back.innerText = 'Vissza';
        back.onclick = () => this.renderBookingStepServices();
        actions.appendChild(back);

        step.appendChild(actions);
    },

    // A ráhúzott kezdési időpont által elfoglalt 10 perces rácsok kiemelése.
    highlightRange: function(startTime, duration) {
        const slots = Math.max(1, Math.round(duration / 10));
        const startMin = this.toMin(startTime);
        const times = [];
        for (let i = 0; i < slots; i++) {
            times.push(this.toTime(startMin + i * 10));
        }
        document.querySelectorAll('.booking-time[data-time]').forEach(btn => {
            if (times.indexOf(btn.dataset.time) !== -1) {
                btn.style.background = 'rgba(212,175,55,0.35)';
                btn.style.borderColor = 'var(--primary)';
            }
        });
    },

    clearHighlight: function() {
        document.querySelectorAll('.booking-time[data-time]').forEach(btn => {
            btn.style.background = '';
            btn.style.borderColor = '';
        });
    },

    // 3. lépés: adatok
    chooseBookingTime: function(timeStr) {
        const sel = this.pendingSelection;
        this.bookingStartTime = timeStr;
        const endStr = this.toTime(this.toMin(timeStr) + sel.total);

        document.getElementById('booking-details-display').innerText =
            `${this.currentLocation} · ${this.formatBookingDate(this.bookingDate)} · ${timeStr} – ${endStr}`;
        document.getElementById('client-phone').value = this.activeUser.phone || '';
        document.getElementById('client-email').value = this.activeUser.email || '';
        if (document.getElementById('client-note')) document.getElementById('client-note').value = '';

        this.setBookingModalHead(
            'Megerősítés',
            'Foglalás véglegesítése',
            `${sel.label} · ${sel.total} perc`
        );

        document.getElementById('booking-modal-step').classList.add('hidden');
        document.getElementById('booking-modal-form').classList.remove('hidden');
    },

    bookingModalBack: function() {
        document.getElementById('booking-modal-form').classList.add('hidden');
        document.getElementById('booking-modal-step').classList.remove('hidden');
        this.renderBookingStepTimes();
    },

    saveBookingTime: function(booking, occupied, data, update = false) {
        const lock = db.collection('bookingDays').doc(`${occupied.date}_${occupied.location}`);
        const times = db.collection('occupiedTimes');
        return db.runTransaction(async transaction => {
            await transaction.get(lock);
            const day = await times.where('date', '==', occupied.date)
                .where('location', '==', occupied.location).get({ source: 'server' });
            const overlaps = day.docs.some(doc => {
                const slot = doc.data();
                return doc.id !== booking.id && occupied.start < slot.end && occupied.end > slot.start;
            });
            if (overlaps) throw new Error('booking-overlap');
            if (update) transaction.update(booking, data);
            else transaction.set(booking, data);
            transaction.set(times.doc(booking.id), occupied);
            transaction.set(lock, { changedAt: firebase.firestore.FieldValue.serverTimestamp() });
        });
    },

    submitBooking: function() {
        if (this.bookingSaving) return;
        if (!firebase.auth().currentUser || !this.activeUser) {
            return this.showNotification('Jelentkezz be a foglaláshoz!', 'error');
        }
        if (!this.bookingsLoaded) {
            return this.showNotification('A foglalhatóság jelenleg nem ellenőrizhető.', 'error');
        }
        const phone = document.getElementById('client-phone').value;
        const email = document.getElementById('client-email').value.trim();

        const cleanPhone = phone.replace(/\s+/g, '').replace(/-/g, '');
        const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!isEmailValid) return this.showNotification('Kérlek adj meg egy érvényes e-mail címet!', 'error');

        if (!this.pendingSelection || !this.bookingStartTime) {
            return this.showNotification('Válassz szolgáltatást és időpontot!', 'error');
        }

        const totalTime = this.pendingSelection.total;
        if (!this.availableStartTimes(this.bookingDate, totalTime).includes(this.bookingStartTime)) {
            return this.showNotification('Ez az időpont már nem foglalható.', 'error');
        }
        const selectedServices = this.pendingSelection.items.map(i => i.name);
        const servicesStr = selectedServices.join(', ');

        const start = this.bookingStartTime;
        const end = this.toTime(this.toMin(start) + totalTime);

        const userNote = document.getElementById('client-note').value.trim();
        const combinedNote = userNote ? `${servicesStr} | Megjegyzés: ${userNote}` : servicesStr;

        const booking = db.collection("bookings").doc();
        const occupied = { location: this.currentLocation, date: this.bookingDate, start, end };
        this.bookingSaving = true;
        const submitButton = document.getElementById('btn-submit-booking');
        submitButton.disabled = true;
        this.saveBookingTime(booking, occupied, {
            ...occupied,
            duration: totalTime,
            clientUid: firebase.auth().currentUser.uid,
            clientName: this.activeUser.name,
            clientInsta: this.activeUser.insta,
            clientPhone: cleanPhone,
            clientEmail: email,
            clientNote: combinedNote,
            services: servicesStr,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => {
            this.closeBookingModal();
            this.showBookingSuccess({ ...occupied, services: servicesStr });
        }).catch(err => {
            console.error("Foglalási hiba:", err);
            this.showNotification(err.message === 'booking-overlap'
                ? 'Ezt az időpontot közben lefoglalták.'
                : 'Hiba történt a foglalás során. Próbáld újra!', 'error');
        }).finally(() => {
            this.bookingSaving = false;
            submitButton.disabled = false;
        });
    },

    openReviewForm: function(id, rating) {
        if (!id && this.reviewCandidate) id = this.reviewCandidate.id;
        this.reviewingSlotId = id;
        this.currentRating = 0;
        const visit = document.getElementById('review-form-visit');
        if (visit) visit.textContent = this.reviewVisitLabel((this.myAppointments || []).find(b => b.id === id));


        const stars = document.querySelectorAll('#user-stars .star');
        stars.forEach(s => { s.classList.remove('active'); s.innerText = '☆'; });
        document.getElementById('review-text').value = '';

        this.toggleDrawer();
        this.hideAllViews();
        document.getElementById('view-review-form').classList.remove('hidden');
        this.setRoute('view-review-form');
        if (rating) this.setRating(rating);
    },

    setRating: function(rating) {
        this.currentRating = rating;
        const stars = document.querySelectorAll('#user-stars .star');
        stars.forEach((star, index) => {
            if(index < rating) {
                star.classList.add('active');
                star.innerText = '★';
            } else {
                star.classList.remove('active');
                star.innerText = '☆';
            }
        });
    },

    // ===== ÉRTÉKELÉS KÉRÉSE =====
    // Állapot vendégenként (localStorage): { [foglalásId]: { count, last, done } }
    REVIEW_WINDOW_DAYS: 45,     // csak az ennél frissebb látogatásra kérdezünk rá
    REVIEW_SNOOZE_DAYS: 3,      // "Később" után ennyi nap múlva kérdezünk újra
    REVIEW_MAX_PROMPTS: 3,      // egy időpontra legfeljebb ennyiszer ugrik fel

    reviewState: function() {
        if (!this.activeUser) return {};
        try { return JSON.parse(localStorage.getItem(`reviewPrompt_${this.activeUser.id}`) || '{}') || {}; }
        catch (e) { return {}; }
    },
    saveReviewState: function(state) {
        if (!this.activeUser) return;
        try { localStorage.setItem(`reviewPrompt_${this.activeUser.id}`, JSON.stringify(state)); } catch (e) {}
    },

    // Tiszta függvény: értékelhető (lezajlott, friss, még nem értékelt) időpontok, a legfrissebb elöl
    reviewCandidates: function(bookings, state, now) {
        const cancelled = /^(cancel+ed|deleted|rejected|no_?show)$/i;
        const windowMs = this.REVIEW_WINDOW_DAYS * 86400000;
        return (Array.isArray(bookings) ? bookings : [])
            .filter(b => b && b.id && b.kind !== 'block'
                && !cancelled.test(String(b.status || '')) && !cancelled.test(String(b.bwnetStatus || ''))
                && !(state[b.id] && state[b.id].done))
            .map(b => ({ b, start: new Date(`${b.date}T${String(b.start || '').padStart(5, '0')}:00`) }))
            .filter(x => !isNaN(x.start) && now - x.start >= 3600000 && now - x.start <= windowMs)
            .sort((x, y) => y.start - x.start)
            .map(x => x.b);
    },

    checkPendingReviews: async function() {
        if (!this.activeUser || this.checkingReviews) return;
        this.checkingReviews = true;
        const userId = this.activeUser.id;
        try {
            const now = this.currentTime();
            const state = this.reviewState();
            let candidate = null;
            for (const booking of this.reviewCandidates(this.myAppointments, state, now)) {
                const existing = await db.collection("reviews").where("appointmentId", "==", booking.id).limit(1).get();
                if (this.activeUser?.id !== userId) return;
                if (!existing.empty) {
                    state[booking.id] = { ...(state[booking.id] || {}), done: true };
                    continue;
                }
                candidate = booking;
                break;
            }
            this.saveReviewState(state);
            this.reviewCandidate = candidate;
            this.renderHeroBookings();
            if (!candidate || this.reviewPopupShownThisSession) return;

            const s = state[candidate.id] || {};
            const snoozed = s.last && (now - new Date(s.last)) < this.REVIEW_SNOOZE_DAYS * 86400000;
            if ((s.count || 0) >= this.REVIEW_MAX_PROMPTS || snoozed) return;
            this.reviewPopupShownThisSession = true;
            state[candidate.id] = { ...s, count: (s.count || 0) + 1, last: now.toISOString() };
            this.saveReviewState(state);
            this.showReviewPopup(candidate.id);
        } catch (error) {
            console.error("Firestore: értékelési emlékeztető", error);
        } finally {
            this.checkingReviews = false;
        }
    },

    reviewVisitLabel: function(booking) {
        if (!booking) return '';
        const d = new Date(`${booking.date}T00:00:00`);
        const date = isNaN(d) ? booking.date : d.toLocaleDateString('hu-HU', { month: 'long', day: 'numeric' });
        return [date, booking.location].filter(Boolean).join(' · ');
    },

    showReviewPopup: function(slotId) {
        const overlay = document.getElementById('review-popup-overlay');
        overlay.dataset.slotId = slotId;
        const booking = (this.myAppointments || []).find(b => b.id === slotId);
        const visit = document.getElementById('review-popup-visit');
        if (visit) visit.textContent = this.reviewVisitLabel(booking);
        overlay.querySelectorAll?.('.review-popup-star').forEach(st => st.classList.remove('is-on'));
        // Ne ugorjon fel foglalás vagy más ablak közepén
        const busy = () => document.querySelector('.booking-modal-overlay:not(.hidden), .lightbox.open, #admin-sheet-overlay:not(.hidden)');
        const open = () => {
            if (busy?.()) { setTimeout(open, 4000); return; }
            overlay.classList.remove('hidden');
        };
        setTimeout(open, 900);
    },

    closeReviewPopup: function() {
        document.getElementById('review-popup-overlay').classList.add('hidden');
    },

    acceptReviewPopup: function(rating) {
        const slotId = document.getElementById('review-popup-overlay').dataset.slotId;
        this.closeReviewPopup();
        this.openReviewForm(slotId, rating);
    },

    showPriceListPopup: function() {
        const popup = document.getElementById('price-list-popup');
        if (!popup) return;

        popup.classList.remove('hidden');
        
        setTimeout(() => {
            popup.classList.add('show');
        }, 50);

        setTimeout(() => {
            popup.classList.remove('show');
            setTimeout(() => {
                popup.classList.add('hidden');
            }, 600);
        }, 8000);
    },

    submitReview: function() {
        const text = document.getElementById('review-text').value.trim();
        if(this.currentRating === 0) return this.showNotification('Kérlek adj meg egy csillagos értékelést!', 'error');


        this.setBusy('btn-submit-review', true, 'Küldés…');
        db.collection("reviews").add({
            appointmentId: this.reviewingSlotId,
            userName: this.activeUser.name,
            rating: this.currentRating,
            text: text,
            status: 'pending',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => {
            this.showNotification('Köszönöm az értékelést!', 'success');
            if (this.reviewingSlotId) {
                const state = this.reviewState();
                state[this.reviewingSlotId] = { ...(state[this.reviewingSlotId] || {}), done: true };
                this.saveReviewState(state);
            }
            this.reviewingSlotId = null;
            this.reviewCandidate = null;
            this.showHome();
        }).catch(error => {
            console.error('Értékelés mentése sikertelen:', error);
            this.showNotification('Az értékelés küldése nem sikerült. Próbáld újra!', 'error');
        }).finally(() => this.setBusy('btn-submit-review', false));
    },

    renderPublicReviews: function() {
        const container = document.getElementById('public-reviews-container');
        const wrapper = document.getElementById('reviews-section-wrapper');
        if(!container || !wrapper) return;

        container.innerHTML = '';
        const approved = this.reviews.filter(r => r.status === 'approved');

        if(approved.length === 0) {
            wrapper.style.display = 'none';
            return;
        }

        wrapper.style.display = 'block';

        approved.forEach(review => {
            const card = document.createElement('div');
            card.className = 'review-card';

            let starsHtml = '';
            for(let i=0; i<5; i++) {
                starsHtml += i < review.rating ? '<span class="star active" style="cursor:default">★</span>' : '<span class="star" style="cursor:default">☆</span>';
            }

            card.innerHTML = `
                <div class="review-stars">${starsHtml}</div>
                <div class="review-text">${app.escapeHTML(review.text)}</div>
                <div class="review-author">${app.escapeHTML(review.userName)}</div>
            `;
            container.appendChild(card);
        });
    },

    scrollReviews: function(direction) {
        const container = document.getElementById('public-reviews-container');
        if (!container) return;

        const cardWidth = container.querySelector('.review-card').offsetWidth + 20;

        container.scrollBy({
            left: direction * cardWidth,
            behavior: 'smooth'
        });
    },

    // Admin kilépés: a főoldalra visz (nem az admin belépőre), újratöltés nélkül
    logout: function() {
        firebase.auth().signOut().then(() => {
            this.currentAdmin = null;
            this.clearAdminUrl();
            this.showHome();
            this.scrollTop();
            this.showNotification('Kiléptél az adminfelületről.');
        }).catch(error => {
            console.error('Admin kilépési hiba:', error);
            this.showNotification('A kilépés nem sikerült. Próbáld újra!', 'error');
        });
    },

    switchAdminTab: function(tab) {
        document.querySelectorAll('.tab-btn').forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
        });
        const tabBtn = document.getElementById(`tab-${tab}`);
        tabBtn.classList.add('active');
        tabBtn.setAttribute('aria-selected', 'true');
        if (tabBtn.scrollIntoView) tabBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        document.querySelectorAll('div[id^="admin-section-"]').forEach(div => div.classList.add('hidden'));
        document.getElementById(`admin-section-${tab}`).classList.remove('hidden');
        if(tab === 'bookings') this.renderAdminCalendar();
        else if (tab === 'reviews') this.renderAdminReviews();
        else if (tab === 'services') this.renderAdminServices();
        else this.renderAdminLists();
    },

    saveSchedule: async function() {
        const loc = document.getElementById('new-loc').value;
        const date = document.getElementById('new-date').value;
        const startStr = document.getElementById('new-start-time').value;
        const endStr = document.getElementById('new-end-time').value;

        if (!date || !startStr || !endStr) return this.showNotification('Töltsd ki a dátumot és az időpontokat!', 'error');

        const startMin = this.toMin(startStr);
        const endMin = this.toMin(endStr);

        if (isNaN(startMin) || isNaN(endMin) || startMin >= endMin) {
            return this.showNotification('A kezdésnek a befejezés előtt kell lennie!', 'error');
        }

        let existing;
        try {
            const schedules = await db.collection("schedules").where("date", "==", date)
                .where("location", "==", loc).limit(1).get({ source: 'server' });
            existing = schedules.docs[0];
        } catch (error) {
            console.error("Munkaidő ellenőrzése sikertelen:", error);
            return this.showNotification('A meglévő munkaidő nem ellenőrizhető. Próbáld újra!', 'error');
        }

        if (existing) {
            db.collection("schedules").doc(existing.id).update({
                start: startStr,
                end: endStr
            }).then(() => {
                this.showNotification('Munkaidő frissítve!', 'success');
            }).catch(err => {
                console.error("Hiba mentéskor: ", err);
                this.showNotification('Hiba történt!', 'error');
            });
        } else {
            db.collection("schedules").add({
                location: loc,
                date: date,
                start: startStr,
                end: endStr,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            }).then(() => {
                this.showNotification('Munkaidő elmentve!', 'success');
            }).catch(err => {
                console.error("Hiba mentéskor: ", err);
                this.showNotification('Hiba történt!', 'error');
            });
        }
    },

    deleteBooking: function(id) {
        const entry = this.bookings.find(b => b.id === id);
        const question = entry && this.isAdminBlock(entry)
            ? 'Feloldod ezt a saját elfoglaltságot? Az idősáv újra foglalható lesz.'
            : 'Törlöd ezt a foglalást?';
        if(confirm(question)) {
            const batch = db.batch();
            batch.delete(db.collection("bookings").doc(id));
            batch.delete(db.collection("occupiedTimes").doc(id));
            batch.commit()
            .then(() => {
                this.showNotification(entry && this.isAdminBlock(entry) ? 'Elfoglaltság feloldva.' : 'Foglalás törölve.', 'success');
                if (this.currentSelectedDateStr) this.selectCalendarDay(this.currentSelectedDateStr, true);
            }).catch(err => {
                console.error("Hiba törléskor: ", err);
                this.showNotification('Hiba történt!', 'error');
            });
        }
    },

    deleteSchedule: async function(date, location, bookedOnly) {
        const message = bookedOnly
            ? 'Törlöd a nap összes vendégfoglalását?'
            : 'Törlöd a munkaidőt? A vendégfoglalások megmaradnak.';
        if (!confirm(`${date} · ${location}. ${message}`)) return;
        try {
            const [schedules, bookings] = await Promise.all(['schedules', 'bookings'].map(collection =>
                db.collection(collection).where('date', '==', date).where('location', '==', location)
                    .get({ source: 'server' })
            ));
            if (bookedOnly && !schedules.empty) {
                this.showNotification('A nap időpontjai megváltoztak. Próbáld újra.', 'error');
                return;
            }
            await db.runTransaction(async transaction => {
                const currentBookings = bookedOnly
                    ? await Promise.all(bookings.docs.map(doc => transaction.get(doc.ref)))
                    : [];
                schedules.docs.forEach(doc => transaction.delete(doc.ref));
                currentBookings.filter(doc => doc.exists && doc.data().date === date && doc.data().location === location)
                    .forEach(doc => {
                        transaction.delete(doc.ref);
                        transaction.delete(db.collection('occupiedTimes').doc(doc.id));
                    });
            });
            this.showNotification(bookedOnly ? 'A nap foglalásai törölve.' : 'A nap foglalhatósága törölve.', 'success');
        } catch (error) {
            console.error('Hiba a nap törlésekor:', error);
            this.showNotification('A nap törlése sikertelen.', 'error');
        }
    },

    approveUser: function(id) {
        db.collection("users").doc(id).update({ status: 'approved' })
        .then(() => this.showNotification('Felhasználó elfogadva!', 'success'));
    },

    deleteUser: function(id) {
        if(confirm('Biztosan törlöd ezt a felhasználót?')) {
            db.collection("users").doc(id).delete();
        }
    },

    renderAdminReviews: function() {
        const pendingList = document.getElementById('list-pending-reviews');
        const approvedList = document.getElementById('list-approved-reviews');
        if(!pendingList || !approvedList) return;

        pendingList.innerHTML = '';
        approvedList.innerHTML = '';

        const pending = (this.adminReviews || []).filter(r => r.status === 'pending');
        const approved = (this.adminReviews || []).filter(r => r.status === 'approved');

        const reviewBadge = document.getElementById('tab-badge-reviews');
        if (reviewBadge) {
            reviewBadge.textContent = pending.length;
            reviewBadge.classList.toggle('hidden', !pending.length);
        }
        if(pending.length === 0) pendingList.innerHTML = this.adminEmpty('Nincs új vélemény.');
        if(approved.length === 0) approvedList.innerHTML = this.adminEmpty('Nincs még elfogadott vélemény.');

        const reviewRow = (r, isPending) => {
            const div = document.createElement('div');
            div.className = `dashboard-item admin-row admin-row--stack ${isPending ? 'is-accent' : 'is-ok'}`;
            const stars = Math.max(0, Math.min(5, parseInt(r.rating, 10) || 0));
            div.innerHTML = `
                <div class="admin-row-main">
                    <strong class="admin-row-title">${app.escapeHTML(r.userName)} <span class="admin-stars" aria-label="${stars} csillag">${'★'.repeat(stars)}<span>${'★'.repeat(5 - stars)}</span></span></strong>
                    <p class="admin-quote">„${app.escapeHTML(r.text)}”</p>
                </div>
                <div class="admin-row-actions">
                    ${isPending ? `<button type="button" class="admin-act admin-act--primary" data-review-approve>Elfogad</button>
                    <button type="button" class="admin-act" data-review-edit>Szerkesztés</button>` : ''}
                    <button type="button" class="admin-act admin-act--danger" data-review-delete>Törlés</button>
                </div>
            `;
            if (isPending) {
                div.querySelector('[data-review-approve]').onclick = () => this.approveReviewNow(r.id);
                div.querySelector('[data-review-edit]').onclick = () => this.openAdminEditReview(r.id);
            }
            div.querySelector('[data-review-delete]').onclick = () => this.deleteReview(r.id);
            return div;
        };
        pending.forEach(r => pendingList.appendChild(reviewRow(r, true)));
        approved.forEach(r => approvedList.appendChild(reviewRow(r, false)));
    },

    approveReviewNow: function(id) {
        db.collection("reviews").doc(id).update({ status: 'approved' })
        .then(() => this.showNotification('Vélemény sikeresen elfogadva!', 'success'));
    },

    deleteReview: function(id) {
        if(confirm('Biztosan törlöd ezt a véleményt?')) {
            db.collection("reviews").doc(id).delete()
            .then(() => this.showNotification('Vélemény törölve.', 'success'));
        }
    },

    openAdminEditReview: function(id) {
        const review = (this.adminReviews || []).find(r => r.id === id);
        if(!review) return;
        this.editingReviewId = id;
        document.getElementById('admin-review-text').value = review.text;

        this.hideAllViews(true);
        document.getElementById('view-admin-edit-review').classList.remove('hidden');
        this.setRoute('view-admin-edit-review');
    },

    cancelAdminEditReview: function() {
        this.editingReviewId = null;
        this.showDashboard();
        this.switchAdminTab('reviews');
    },

    saveAndApproveReview: function() {
        const newText = document.getElementById('admin-review-text').value.trim();
        if(!this.editingReviewId) return;

        db.collection("reviews").doc(this.editingReviewId).update({
            text: newText,
            status: 'approved'
        }).then(() => {
            this.showNotification('Vélemény elfogadva és módosítva!', 'success');
            this.editingReviewId = null;
            this.showDashboard();
            this.switchAdminTab('reviews');
        });
    },

    openModifyView: function(id) {
        const b = this.bookings.find(x => x.id === id);
        if(!b) return;
        this.modifyingSlotId = id;
        document.getElementById('mod-date').value = b.date;
        document.getElementById('mod-time').value = b.start;
        document.getElementById('mod-note').value = b.clientNote || '';
        this.hideAllViews(true);
        document.getElementById('view-modify-booking').classList.remove('hidden');
        this.setRoute('view-modify-booking');
    },

    cancelModification: function() {
        this.modifyingSlotId = null;
        this.showDashboard();
    },

    submitModification: function() {
        if(!this.modifyingSlotId) return;
        const newDate = document.getElementById('mod-date').value;
        const newTime = document.getElementById('mod-time').value;
        const newNote = document.getElementById('mod-note').value;

        if(!newDate || !newTime) return this.showNotification('Dátum és idő kötelező!', 'error');

        const b = this.bookings.find(x => x.id === this.modifyingSlotId);
        if (!b) return;
        const duration = b.duration || this.toMin(b.end) - this.toMin(b.start);
        const newEnd = this.toTime(this.toMin(newTime) + duration);

        this.saveBookingTime(db.collection("bookings").doc(b.id), {
            location: b.location, date: newDate, start: newTime, end: newEnd
        }, {
            date: newDate,
            start: newTime,
            end: newEnd,
            clientNote: newNote
        }, true)
        .then(() => {
            this.showNotification('Módosítva!', 'success');
            if(confirm("Szeretnéd SMS-ben értesíteni a vendéget?")) {
                const message = `Kedves ${b ? b.clientName : ''}! Az időpontod módosult. Új időpont: ${newDate} ${newTime}. ${newNote ? 'Megjegyzés: ' + newNote : ''} Üdv: Chrissors`;
                window.location.href = `sms:${b ? b.clientPhone : ''}?body=${encodeURIComponent(message)}`;
            }
            this.modifyingSlotId = null;
            this.showDashboard();
        }).catch(error => {
            console.error('Foglalás módosítási hiba:', error);
            this.showNotification(error.message === 'booking-overlap'
                ? 'Ez az időpont már foglalt.'
                : 'A foglalás módosítása sikertelen.', 'error');
        });
    },

    calendarDateString: function(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    },

    changeMonth: function(step) {
        this.currentCalendarDate.setDate(1);
        this.currentCalendarDate.setMonth(this.currentCalendarDate.getMonth() + step);
        this.loadAdminMonth();
        this.renderAdminCalendar();
        document.getElementById('calendar-day-details').classList.add('hidden');
    },

    renderAdminCalendar: function() {
        const grid = document.getElementById('admin-calendar-grid');
        const monthLabel = document.getElementById('calendar-month-label');
        grid.innerHTML = '';
        const year = this.currentCalendarDate.getFullYear();
        const month = this.currentCalendarDate.getMonth();
        const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
        const monthEntries = this.bookings.filter(booking =>
            typeof booking.date === 'string' && booking.date.startsWith(monthPrefix));
        const monthCount = monthEntries.filter(b => !this.isAdminBlock(b)).length;
        const blockCount = monthEntries.length - monthCount;
        document.getElementById('admin-bookings-status').textContent = this.bookings.length
            ? `${monthCount} foglalás${blockCount ? ` · ${blockCount} saját elfoglaltság` : ''} ebben a hónapban.`
            : this.adminBookingsStatus;
        const monthNames = ["Január", "Február", "Március", "Április", "Május", "Június", "Július", "Augusztus", "Szeptember", "Október", "November", "December"];
        monthLabel.innerText = `${year} ${monthNames[month]}`;
        document.getElementById('manage-month-label').innerText = monthLabel.innerText;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        let firstDayIndex = new Date(year, month, 1).getDay();
        firstDayIndex = (firstDayIndex === 0) ? 6 : firstDayIndex - 1;

        for (let i = 0; i < firstDayIndex; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'calendar-day empty';
            emptyDiv.setAttribute('aria-hidden', 'true');
            grid.appendChild(emptyDiv);
        }
        const todayStr = this.calendarDateString(this.currentTime());
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${monthPrefix}${String(day).padStart(2, '0')}`;
            const dayEntries = this.bookings.filter(b => b.date === dateStr);
            const bookingCount = dayEntries.filter(b => !this.isAdminBlock(b)).length;
            const hasBlock = dayEntries.length > bookingCount;
            const hasSchedule = this.schedules.some(s => s.date === dateStr);

            const dayBtn = document.createElement('button');
            dayBtn.type = 'button';
            dayBtn.className = 'calendar-day';
            if (hasSchedule) dayBtn.classList.add('has-schedule');
            if (bookingCount > 0) dayBtn.classList.add('has-booking');
            if (hasBlock) dayBtn.classList.add('has-block');
            if (dateStr === todayStr) dayBtn.classList.add('today');
            if (dateStr < todayStr) dayBtn.classList.add('is-past');
            if (dateStr === this.currentSelectedDateStr) dayBtn.classList.add('selected');
            dayBtn.setAttribute('aria-label', `${dateStr}: ${bookingCount} foglalás${hasBlock ? ', saját elfoglaltság' : ''}${hasSchedule ? ', munkanap' : ''}`);
            dayBtn.innerHTML = `<span class="calendar-day-num">${day}</span>`
                + (bookingCount ? `<span class="admin-day-count">${bookingCount}</span>` : '')
                + (hasBlock ? '<span class="admin-day-block" aria-hidden="true"></span>' : '');
            dayBtn.onclick = () => {
                grid.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                dayBtn.classList.add('selected');
                app.selectCalendarDay(dateStr);
            };
            grid.appendChild(dayBtn);
        }

        const details = document.getElementById('calendar-day-details');
        if (this.currentSelectedDateStr && this.currentSelectedDateStr.startsWith(monthPrefix)
            && details && !details.classList.contains('hidden')) {
            this.selectCalendarDay(this.currentSelectedDateStr, true);
        }
        this.renderAdminQuick();
    },

    selectCalendarDay: function(dateStr, keepScroll) {
        const detailsContainer = document.getElementById('calendar-day-details');
        const label = document.getElementById('selected-date-label');
        const dayList = document.getElementById('day-list');

        const bulkContainer = document.getElementById('bulk-message-container');
        const isNewDay = this.currentSelectedDateStr !== dateStr;
        this.currentSelectedDateStr = dateStr;

        detailsContainer.classList.remove('hidden');
        const dateObj = new Date(dateStr + 'T12:00:00');
        const pretty = dateObj.toLocaleDateString('hu-HU', { month: 'long', day: 'numeric', weekday: 'long' });
        label.textContent = pretty.charAt(0).toUpperCase() + pretty.slice(1);
        const sched = this.schedules.find(s => s.date === dateStr && s.location === this.calendarLocation);
        const schedLabel = document.getElementById('selected-date-hours');
        if (schedLabel) {
            schedLabel.textContent = sched
                ? `Munkaidő (${this.calendarLocation}): ${sched.start}–${sched.end}`
                : `Nincs megadott munkaidő (${this.calendarLocation})`;
        }
        dayList.innerHTML = '';

        // Az email-gomb csak akkor aktív, ha van vendégfoglalás a napon
        if (bulkContainer) bulkContainer.style.display = '';
        const hasAnyBookings = this.bookings.some(b => b.date === dateStr && b.clientEmail && !this.isAdminBlock(b));
        const emailBtn = document.getElementById('btn-bulk-email');
        if (emailBtn) emailBtn.disabled = !hasAnyBookings;

        const dayBookings = this.bookings
            .filter(b => b.date === dateStr && b.location === this.calendarLocation)
            .sort((a,b) => a.start.localeCompare(b.start));

        if (dayBookings.length === 0) {
            dayList.innerHTML = this.adminEmpty('Erre a napra nincs bejegyzés.');
        }

        dayBookings.forEach(b => {
            if (this.isAdminBlock(b)) {
                dayList.appendChild(this.adminBlockRow(b));
                return;
            }
            // 31 napos visszatekintés a kedvezmény jelöléshez
            const slotDate = new Date(b.date);
            const past31 = new Date(b.date);
            past31.setDate(slotDate.getDate() - 31);

            let recentBookingCount = 0;
            if (b.clientName) {
                recentBookingCount = this.bookings.filter(x => {
                    if (x.clientName !== b.clientName || this.isAdminBlock(x)) return false;
                    const d = new Date(x.date);
                    return d >= past31 && d <= slotDate;
                }).length;
            }
            const badgeHtml = recentBookingCount >= 3 ? '<span class="discount-badge">Kedvezményes</span>' : '';
            const phone = String(b.clientPhone || '').replace(/[^+0-9]/g, '');

            const item = document.createElement('div');
            item.className = 'dashboard-item admin-entry is-booked';
            item.innerHTML = `
                <div class="admin-entry-time">${app.escapeHTML(b.start)}<span>${app.escapeHTML(b.end)}</span></div>
                <div class="admin-entry-main">
                    <strong class="admin-row-title">${app.escapeHTML(b.clientName || 'Vendég')} ${badgeHtml}</strong>
                    ${b.services ? `<span class="admin-row-sub">${app.escapeHTML(b.services)}</span>` : ''}
                    <span class="admin-entry-contact">
                        ${phone ? `<a href="tel:${phone}">${app.escapeHTML(b.clientPhone)}</a>` : ''}
                        ${b.clientEmail ? `<span>${app.escapeHTML(b.clientEmail)}</span>` : ''}
                    </span>
                    ${b.clientNote && b.clientNote !== b.services ? `<p class="client-note">„${app.escapeHTML(b.clientNote)}”</p>` : ''}
                </div>
                <div class="admin-row-actions">
                    <button type="button" class="admin-act modify-btn">Módosítás</button>
                    <button type="button" class="admin-act admin-act--danger delete-btn">Törlés</button>
                </div>
            `;
            item.querySelector('.delete-btn').onclick = () => this.deleteBooking(b.id);
            item.querySelector('.modify-btn').onclick = () => this.openModifyView(b.id);
            dayList.appendChild(item);
        });

        // Telefonon a kiválasztott nap részletei a naptár alatt vannak: odagörgetünk
        if (isNewDay && !keepScroll && window.matchMedia && window.matchMedia('(max-width: 1024px)').matches) {
            detailsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        this.renderAdminQuick();
    },

sendBulkEmail: function() {
    if (!this.currentSelectedDateStr) return;
    const dateStr = this.currentSelectedDateStr;
    const dayBookings = this.bookings.filter(b => b.date === dateStr);

    const emails = [...new Set(dayBookings.map(b => (b.clientEmail || '').trim()).filter(Boolean))];

    if (emails.length === 0) {
        return this.showNotification('Nincs elérhető email-cím ezen a napon.', 'error');
    }

    const subject = 'Chrissors – Időpont-emlékeztető';
    const formattedDate = this.formatBookingDate(dateStr);
    const bodyText = `Kedves Vendégem!\n\nSzeretettel várlak a lefoglalt időpontodra: ${formattedDate}.\n\nHa közbejött valami, kérlek, jelezd minél hamarabb!\n\nÜdvözlettel:\nKrisztián`;

    const compose = new URL('https://mail.google.com/mail/');
    compose.search = new URLSearchParams({
        view: 'cm',
        fs: '1',
        to: emails.join(','),
        su: subject,
        body: bodyText
    }).toString();
    window.open(compose.href, '_blank', 'noopener,noreferrer');
    },

    renderAdminLists: function() {
        const listFeher = document.getElementById('list-manage-feher');
        const listDebrecen = document.getElementById('list-manage-debrecen');
        if (listFeher) listFeher.innerHTML = '';
        if (listDebrecen) listDebrecen.innerHTML = '';
        let counts = { mf: 0, md: 0 };

        const renderLocation = (container, loc) => {
            if (!container) return;
            const schedules = new Map(this.schedules.filter(s => s.location === loc).map(s => [s.date, s]));
            const dates = [...new Set([
                ...schedules.keys(),
                ...this.bookings.filter(b => b.location === loc).map(b => b.date)
            ])].filter(date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
                date.startsWith(this.calendarDateString(this.currentCalendarDate).slice(0, 7))).sort();

            if (dates.length === 0) {
                container.innerHTML = this.adminEmpty('Ebben a hónapban nincs rögzített munkanap.');
                return;
            }

            dates.forEach(date => {
                const schedule = schedules.get(date);
                const entries = this.bookings
                    .filter(b => b.location === loc && b.date === date)
                    .sort((a, b) => a.start.localeCompare(b.start));
                const guestCount = entries.filter(b => !this.isAdminBlock(b)).length;
                const blockCount = entries.length - guestCount;

                const dateObj = new Date(date + 'T00:00:00');
                const dayName = dateObj.toLocaleDateString('hu-HU', { weekday: 'long' });
                const formattedDate = date.replace(/-/g, '.').substring(5);

                const dayWrapper = document.createElement('div');
                dayWrapper.className = 'day-group admin-day';

                const header = document.createElement('div');
                header.className = 'day-header admin-day-head';
                header.setAttribute('role', 'button');
                header.tabIndex = 0;
                header.setAttribute('aria-expanded', 'false');
                header.innerHTML = `
                    <span class="admin-day-title">
                        <strong>${formattedDate} · ${dayName.charAt(0).toUpperCase() + dayName.slice(1)}</strong>
                        <span class="admin-row-sub">${schedule ? `${app.escapeHTML(schedule.start)}–${app.escapeHTML(schedule.end)}` : 'Nincs munkaidő'}</span>
                    </span>
                    <span class="admin-day-meta">
                        <span class="admin-pill${guestCount ? ' is-gold' : ''}">${guestCount} foglalás</span>
                        ${blockCount ? `<span class="admin-pill is-block">${blockCount} saját</span>` : ''}
                    </span>
                `;
                if (schedule || entries.length) {
                    const deleteButton = document.createElement('button');
                    deleteButton.type = 'button';
                    deleteButton.className = 'admin-act admin-act--danger delete-day-btn';
                    deleteButton.textContent = 'Törlés';
                    deleteButton.setAttribute('aria-label', `${formattedDate} törlése`);
                    deleteButton.onclick = event => {
                        event.stopPropagation();
                        this.deleteSchedule(date, loc, !schedule);
                    };
                    header.lastElementChild.appendChild(deleteButton);
                }

                const slotsDiv = document.createElement('div');
                slotsDiv.className = 'admin-day-body';
                slotsDiv.hidden = true;

                if (!entries.length) {
                    slotsDiv.innerHTML = this.adminEmpty('Erre a napra nincs foglalás.');
                }

                entries.forEach(b => {
                    if (this.isAdminBlock(b)) {
                        slotsDiv.appendChild(this.adminBlockRow(b));
                        return;
                    }
                    const item = document.createElement('div');
                    item.className = 'dashboard-item admin-entry admin-entry--compact is-booked';
                    item.innerHTML = `
                        <div class="admin-entry-time">${app.escapeHTML(b.start)}<span>${app.escapeHTML(b.end)}</span></div>
                        <div class="admin-entry-main">
                            <strong class="admin-row-title">${app.escapeHTML(b.clientName || 'Vendég')}</strong>
                            ${b.services ? `<span class="admin-row-sub">${app.escapeHTML(b.services)}</span>` : ''}
                        </div>
                        <div class="admin-row-actions">
                            <button type="button" class="admin-act admin-act--danger">Törlés</button>
                        </div>
                    `;
                    item.querySelector('.admin-act--danger').onclick = () => this.deleteBooking(b.id);
                    slotsDiv.appendChild(item);
                });

                const toggle = () => {
                    const isOpen = !slotsDiv.hidden;
                    slotsDiv.hidden = isOpen;
                    header.classList.toggle('is-open', !isOpen);
                    header.setAttribute('aria-expanded', String(!isOpen));
                };
                header.onclick = toggle;
                header.onkeydown = event => {
                    if (event.target !== header || (event.key !== 'Enter' && event.key !== ' ')) return;
                    event.preventDefault();
                    toggle();
                };

                dayWrapper.appendChild(header);
                dayWrapper.appendChild(slotsDiv);
                container.appendChild(dayWrapper);

                if (loc === 'Fehérgyarmat') counts.mf++; else counts.md++;
            });
        };

        renderLocation(listFeher, 'Fehérgyarmat');
        renderLocation(listDebrecen, 'Debrecen');

        document.getElementById('count-manage-feher').innerText = counts.mf;
        document.getElementById('count-manage-debrecen').innerText = counts.md;

        const setTabBadge = (id, count) => {
            const badge = document.getElementById(id);
            if (!badge) return;
            badge.textContent = count;
            badge.classList.toggle('hidden', !count);
        };

        const pendingList = document.getElementById('list-pending-users');
        const pendingUsers = this.users.filter(u => u.status === 'pending');
        setTabBadge('tab-badge-pending', pendingUsers.length);
        if(pendingList) {
            pendingList.innerHTML = '';
            if(pendingUsers.length === 0) pendingList.innerHTML = this.adminEmpty('Nincs új jelentkező.');
            pendingUsers.forEach(u => {
                const div = document.createElement('div');
                div.className = 'dashboard-item admin-row is-accent';
                div.innerHTML = `
                    <div class="admin-row-main">
                        <strong class="admin-row-title">${app.escapeHTML(u.name)}</strong>
                        <span class="admin-row-sub">${[u.insta, u.phone, u.email].filter(Boolean).map(v => app.escapeHTML(v)).join(' · ')}</span>
                    </div>
                    <div class="admin-row-actions">
                        <button type="button" class="admin-act admin-act--primary">Elfogadás</button>
                        <button type="button" class="admin-act admin-act--danger" aria-label="${app.escapeHTML(u.name)} elutasítása">Elutasítás</button>
                    </div>`;
                div.querySelector('.admin-act--primary').onclick = () => this.approveUser(u.id);
                div.querySelector('.admin-act--danger').onclick = () => this.deleteUser(u.id);
                pendingList.appendChild(div);
            });
        }

        const approvedList = document.getElementById('list-approved-users');
        if(approvedList) {
            approvedList.innerHTML = '';
            const approvedUsers = this.users.filter(u => u.status === 'approved')
                .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'hu'));
            if(document.getElementById('count-approved-users')) document.getElementById('count-approved-users').innerText = approvedUsers.length;

            const term = this.normalizeSearchText(this.userSearchTerm);
            const visibleUsers = term
                ? approvedUsers.filter(u => this.adminUserMatches(u, term))
                : approvedUsers;

            if(visibleUsers.length === 0) {
                approvedList.innerHTML = this.adminEmpty(term ? 'Nincs a keresésnek megfelelő vendég.' : 'Még nincs elfogadott vendég.');
            }

            visibleUsers.forEach(u => {
                const div = document.createElement('div');
                const loy = this.normalizeLoyalty(u.loyalty);
                const open = this.adminLoyaltyOpen === u.id;
                div.className = 'dashboard-item admin-row is-ok' + (open ? ' is-loyalty-open' : '');
                const phone = String(u.phone || '').replace(/[^+0-9]/g, '');
                div.innerHTML = `
                    <div class="admin-row-main">
                        <strong class="admin-row-title">${app.escapeHTML(u.name)}</strong>
                        <span class="admin-row-sub">${[u.insta ? app.escapeHTML(u.insta) : '', phone ? `<a href="tel:${phone}">${app.escapeHTML(u.phone)}</a>` : ''].filter(Boolean).join(' · ')}</span>
                    </div>
                    <div class="admin-row-actions">
                        <button type="button" class="admin-act admin-loyalty-btn${loy.active ? ' is-on' : ''}" data-loyalty aria-expanded="${open}">${loy.active ? `Kártya · ${loy.stamps}/${this.LOYALTY_SLOTS}` : 'Kártya'}</button>
                        <button type="button" class="admin-act" data-book>Foglalás</button>
                        <button type="button" class="admin-act admin-act--danger" data-delete>Törlés</button>
                    </div>
                    ${open ? this.adminLoyaltyPanelHTML(u) : ''}`;
                div.querySelector('[data-loyalty]').onclick = () => this.toggleAdminLoyalty(u.id);
                div.querySelectorAll('[data-loy]').forEach(btn => { btn.onclick = () => this.adminLoyaltyAction(u.id, btn.dataset.loy); });
                div.querySelector('[data-book]').onclick = () => this.openAdminSheet('guest', { guestId: u.id });
                div.querySelector('[data-delete]').onclick = () => this.deleteUser(u.id);
                approvedList.appendChild(div);
            });
        }
    },

    normalizeSearchText: function(text) {
        return (text || '')
            .toString()
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    },

    filterApprovedUsers: function(value) {
        this.userSearchTerm = value;
        this.renderAdminLists();
    },

    /* =====================================================
       ADMIN v2 — saját idő blokkolása, vendégfoglalás, munkaidő
       -----------------------------------------------------
       A saját elfoglaltság ugyanolyan `bookings` + `occupiedTimes`
       dokumentumpár, mint egy vendégfoglalás (kind: 'block',
       source: 'admin'), így a nyilvános időpontválasztó (gridSlots)
       automatikusan foglaltnak látja — ugyanazzal az ütközésvédett
       tranzakcióval (saveBookingTime) mentjük.
       ===================================================== */
    ADMIN_LOCATIONS: ['Fehérgyarmat', 'Debrecen'],
    BLOCK_TYPES: [
        { id: 'beteg', label: 'Betegszabadság', color: '#ff6b6b',
            icon: '<path d="M14 14.8V5a2 2 0 10-4 0v9.8a4 4 0 104 0z"/><path d="M12 11v5"/>' },
        { id: 'szabadsag', label: 'Szabadság', color: '#2ec4b6',
            icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>' },
        { id: 'magan', label: 'Magán', color: '#d4af37',
            icon: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 018 0V11"/>' },
        { id: 'kepzes', label: 'Továbbképzés', color: '#6b9bff',
            icon: '<path d="M2 9.5L12 4.5l10 5-10 5z"/><path d="M6 11.5V16c3.5 2.5 8.5 2.5 12 0v-4.5"/>' },
        { id: 'megjegyzes', label: 'Megjegyzés', color: '#a7a7ad',
            icon: '<path d="M6 3.5h9l4 4v13H6z"/><path d="M9.5 12h6M9.5 16h4"/>' },
        { id: 'szunet', label: 'Szünet', color: '#f39c4a',
            icon: '<path d="M4 9h12v4.5A5.5 5.5 0 0110.5 19h-1A5.5 5.5 0 014 13.5z"/><path d="M16 10.5h1.5a2.5 2.5 0 010 5H16"/><path d="M8 3.5v2.5M12 3.5v2.5"/>' }
    ],
    BLOCK_PRESETS: { reggel: ['08:00', '10:00'], delelott: ['09:00', '12:00'], ebed: ['12:00', '13:00'], delutan: ['13:00', '17:00'] },
    adminSheet: null,

    isAdminBlock: function(b) {
        return !!b && b.kind === 'block';
    },
    blockType: function(id) {
        return this.BLOCK_TYPES.find(t => t.id === id) || this.BLOCK_TYPES.find(t => t.id === 'magan');
    },
    adminEmpty: function(text) {
        return `<p class="admin-empty">${this.escapeHTML(text)}</p>`;
    },
    adminUserMatches: function(u, term) {
        const digits = term.replace(/\D/g, '');
        return [u.name, u.email, u.insta].some(v => this.normalizeSearchText(v).includes(term))
            || (digits.length >= 3 && String(u.phone || '').replace(/\D/g, '').includes(digits));
    },
    formatDuration: function(min) {
        if (!(min > 0)) return '';
        const h = Math.floor(min / 60), m = min % 60;
        return [h ? `${h} óra` : '', m ? `${m} perc` : ''].filter(Boolean).join(' ');
    },
    formatChipDate: function(date) {
        if (!date) return '';
        return new Date(date + 'T12:00:00').toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' });
    },

    // Egy „átlagos" szolgáltatás hossza (hajvágás, különben a szolgáltatások medián ideje)
    adminDefaultDuration: function() {
        const haircut = this.services.find(s => /hajv[aá]g[aá]s/i.test(s.name || '') && Number(s.time) > 0);
        let minutes = haircut ? Number(haircut.time) : 0;
        if (!minutes) {
            const times = this.services.map(s => Number(s.time)).filter(n => n > 0).sort((a, b) => a - b);
            minutes = times.length ? times[Math.floor(times.length / 2)] : 30;
        }
        return Math.max(10, Math.round(minutes / 5) * 5);
    },

    // A következő szabad kezdés: előbb a kiválasztott napon, aztán a betöltött munkanapokon
    adminNextFree: function(duration, preferDate, preferLoc) {
        const today = this.calendarDateString(this.currentTime());
        const candidates = [];
        if (preferDate && preferLoc && preferDate >= today) candidates.push({ date: preferDate, location: preferLoc });
        this.schedules
            .filter(s => s.date >= today && this.ADMIN_LOCATIONS.includes(s.location))
            .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
            .forEach(s => candidates.push({ date: s.date, location: s.location }));
        for (const c of candidates) {
            const slot = this.gridSlots(c.date, duration, c.location).find(s => s.state !== 'busy');
            if (slot) return { ...c, time: slot.time };
        }
        return null;
    },
    quickBlockTarget: function() {
        const duration = this.adminDefaultDuration();
        const bookingsTab = document.getElementById('admin-section-bookings');
        const preferDay = bookingsTab && !bookingsTab.classList.contains('hidden') ? this.currentSelectedDateStr : null;
        const target = this.adminNextFree(duration, preferDay, this.calendarLocation);
        return target ? { ...target, duration, end: this.toTime(this.toMin(target.time) + duration) } : null;
    },

    // A „Gyors blokk" gomb felirata: pontosan mutatja, mit foglal le egy koppintás
    renderAdminQuick: function() {
        const sub = document.getElementById('admin-quick-sub');
        const btn = document.getElementById('btn-admin-quick');
        if (!sub || !btn) return;
        const target = this.quickBlockTarget();
        btn.disabled = !target || !!this.quickBlockBusy;
        sub.textContent = target
            ? `${this.formatChipDate(target.date)} · ${target.time}–${target.end} · ${target.location === 'Debrecen' ? 'Debrecen' : 'Fehérgyarmat'}`
            : 'Nincs szabad munkaidő a megjelenített hónapban';
    },

    // Egy koppintás: Magán elfoglaltság a következő szabad időpontra, visszavonható
    quickBlock: async function() {
        if (this.quickBlockBusy) return;
        const target = this.quickBlockTarget();
        if (!target) {
            this.showNotification('Nincs szabad időpont — válaszd ki kézzel.', 'error');
            return this.openAdminSheet('block');
        }
        this.quickBlockBusy = true;
        const btn = document.getElementById('btn-admin-quick');
        if (btn) { btn.disabled = true; btn.classList.add('is-busy'); }
        try {
            const id = await this.createAdminBlock({
                location: target.location, date: target.date, start: target.time, end: target.end, type: 'magan'
            });
            this.showActionToast(`Blokkolva: ${this.formatChipDate(target.date)} · ${target.time}–${target.end} (Magán)`,
                'Visszavonás', () => this.removeAdminEntry(id, 'Blokkolás visszavonva.'));
        } catch (error) {
            console.error('Gyors blokk hiba:', error);
            this.showNotification(error.message === 'booking-overlap'
                ? 'Ezt az időpontot közben lefoglalták. Próbáld újra.'
                : 'A blokkolás nem sikerült.', 'error');
        } finally {
            this.quickBlockBusy = false;
            if (btn) btn.classList.remove('is-busy');
            this.renderAdminQuick();
        }
    },

    showActionToast: function(message, actionLabel, onAction) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = 'toast success toast-action';
        toast.setAttribute('role', 'status');
        const text = document.createElement('span');
        text.textContent = message;
        const action = document.createElement('button');
        action.type = 'button';
        action.className = 'toast-action-btn';
        action.textContent = actionLabel;
        const remove = () => {
            toast.style.animation = 'fadeOut 0.5s forwards';
            setTimeout(() => toast.remove(), 500);
        };
        action.onclick = () => { action.disabled = true; onAction(); remove(); };
        toast.append(text, action);
        container.appendChild(toast);
        setTimeout(remove, 7000);
    },

    createAdminBlock: function(entry) {
        const type = this.blockType(entry.type);
        const ref = db.collection('bookings').doc();
        const occupied = { location: entry.location, date: entry.date, start: entry.start, end: entry.end };
        const data = {
            ...occupied,
            duration: this.toMin(entry.end) - this.toMin(entry.start),
            kind: 'block',
            source: 'admin',
            blockType: type.id,
            blockLabel: type.label,
            allDay: !!entry.allDay,
            clientUid: firebase.auth().currentUser?.uid || '',
            clientName: `Saját idő – ${type.label}`,
            clientEmail: '',
            clientPhone: '',
            clientInsta: '',
            clientNote: entry.note || '',
            services: type.label,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (entry.repeatGroup) data.repeatGroup = entry.repeatGroup;
        return this.saveBookingTime(ref, occupied, data).then(() => ref.id);
    },

    removeAdminEntry: function(id, message) {
        const batch = db.batch();
        batch.delete(db.collection('bookings').doc(id));
        batch.delete(db.collection('occupiedTimes').doc(id));
        return batch.commit()
            .then(() => this.showNotification(message || 'Törölve.', 'success'))
            .catch(error => {
                console.error('Törlési hiba:', error);
                this.showNotification('A törlés nem sikerült.', 'error');
            });
    },

    // Saját elfoglaltság sora a napi listákban
    adminBlockRow: function(b) {
        const type = this.blockType(b.blockType);
        const item = document.createElement('div');
        item.className = 'dashboard-item admin-entry admin-entry--block';
        item.style.setProperty('--block-color', type.color);
        item.innerHTML = `
            <div class="admin-entry-time">${b.allDay ? 'Egész<span>nap</span>' : `${this.escapeHTML(b.start)}<span>${this.escapeHTML(b.end)}</span>`}</div>
            <div class="admin-entry-main">
                <strong class="admin-row-title"><span class="admin-type-dot" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${type.icon}</svg></span>${this.escapeHTML(type.label)}</strong>
                <span class="admin-row-sub">Saját elfoglaltság${b.repeatGroup ? ' · ismétlődő' : ''}</span>
                ${b.clientNote ? `<p class="client-note">${this.escapeHTML(b.clientNote)}</p>` : ''}
            </div>
            <div class="admin-row-actions">
                <button type="button" class="admin-act admin-act--danger">Feloldás</button>
            </div>
        `;
        item.querySelector('.admin-act--danger').onclick = () => this.deleteBooking(b.id);
        return item;
    },

    /* ---------- Bottom sheet / modal ---------- */

    openAdminSheet: function(mode, opts = {}) {
        const duration = this.adminDefaultDuration();
        const bookingsTab = document.getElementById('admin-section-bookings');
        const dayOpen = bookingsTab && !bookingsTab.classList.contains('hidden') && this.currentSelectedDateStr;
        const target = opts.date ? null : this.quickBlockTarget();
        const date = opts.date || (dayOpen ? this.currentSelectedDateStr : target?.date) || this.calendarDateString(this.currentTime());
        const location = opts.location || (dayOpen ? this.calendarLocation : target?.location) || this.calendarLocation;
        const freeOnDay = this.adminNextFree(duration, date, location);
        const from = opts.time || (freeOnDay && freeOnDay.date === date ? freeOnDay.time : (target?.time || '10:00'));
        const sched = this.schedules.find(s => s.date === date && s.location === location);

        this.adminSheet = {
            mode: mode || 'block', location, date,
            blockType: 'magan', allDay: false, from, to: this.toTime(Math.min(this.toMin(from) + duration, 23 * 60 + 55)),
            repeat: 'none', count: 4, note: '',
            guest: null, serviceIds: [], guestTime: '', guestNote: '',
            hoursStart: sched?.start || '09:00', hoursEnd: sched?.end || '17:00'
        };
        if (opts.guestId) this.adminSheet.guest = this.users.find(u => u.id === opts.guestId) || null;

        const byId = id => document.getElementById(id);
        byId('admin-sheet-date').value = date;
        byId('admin-block-from').value = this.adminSheet.from;
        byId('admin-block-to').value = this.adminSheet.to;
        byId('admin-block-repeat').value = 'none';
        byId('admin-block-count').value = 4;
        byId('admin-block-note').value = '';
        byId('admin-guest-search').value = '';
        byId('admin-guest-name').value = '';
        byId('admin-guest-phone').value = '';
        byId('admin-guest-time').value = '';
        byId('admin-guest-note').value = '';
        byId('admin-hours-start').value = this.adminSheet.hoursStart;
        byId('admin-hours-end').value = this.adminSheet.hoursEnd;
        const quickAdd = byId('admin-guest-quickadd');
        if (quickAdd) quickAdd.open = false;

        this.renderBlockTypes();
        this.setAdminSheetMode(this.adminSheet.mode);

        const overlay = byId('admin-sheet-overlay');
        overlay.classList.remove('hidden');
        document.body.classList.add('admin-sheet-open');
        requestAnimationFrame(() => overlay.classList.add('is-open'));
        if (!this.adminSheetKeyBound) {
            this.adminSheetKeyBound = true;
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape' && this.adminSheet && !byId('admin-sheet-overlay').classList.contains('hidden')) {
                    this.closeAdminSheet();
                }
            });
        }
        this.adminSheetReturnFocus = document.activeElement;
        setTimeout(() => byId(`admin-mode-${this.adminSheet.mode}`)?.focus({ preventScroll: true }), 50);
    },

    closeAdminSheet: function() {
        const overlay = document.getElementById('admin-sheet-overlay');
        if (!overlay || overlay.classList.contains('hidden')) return;
        overlay.classList.remove('is-open');
        document.body.classList.remove('admin-sheet-open');
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(() => overlay.classList.add('hidden'), reduced ? 0 : 220);
        this.adminSheet = null;
        this.adminSheetReturnFocus?.focus?.({ preventScroll: true });
    },

    setAdminSheetMode: function(mode) {
        const s = this.adminSheet;
        if (!s) return;
        s.mode = mode;
        ['guest', 'hours', 'block'].forEach(m => {
            const btn = document.getElementById(`admin-mode-${m}`);
            btn.classList.toggle('active', m === mode);
            btn.setAttribute('aria-selected', String(m === mode));
        });
        document.querySelectorAll('#admin-sheet-overlay [data-pane]').forEach(el => {
            el.hidden = el.dataset.pane !== mode;
        });
        document.getElementById('admin-sheet-title').textContent =
            { guest: 'Foglalás vendégnek', hours: 'Munkaidő', block: 'Egyéb elfoglaltság' }[mode];
        document.getElementById('btn-admin-sheet-save').textContent =
            { guest: 'Foglalás mentése', hours: 'Munkaidő mentése', block: 'Blokkolás' }[mode];
        if (mode === 'guest') {
            this.renderAdminGuestServices();
            this.renderAdminGuestResults();
        }
        this.updateAdminSheet();
    },

    setAdminSheetLocation: function(loc) {
        if (!this.adminSheet) return;
        this.adminSheet.location = loc;
        this.syncAdminHours();
        this.updateAdminSheet();
    },

    setAdminBlockAllDay: function(allDay) {
        if (!this.adminSheet) return;
        this.adminSheet.allDay = allDay;
        this.updateAdminSheet();
    },

    selectBlockType: function(id) {
        if (!this.adminSheet) return;
        this.adminSheet.blockType = id;
        // Betegszabadság / szabadság / továbbképzés jellemzően egész napos
        if (['beteg', 'szabadsag', 'kepzes'].includes(id)) this.adminSheet.allDay = true;
        else if (id === 'szunet' || id === 'magan') this.adminSheet.allDay = false;
        this.renderBlockTypes();
        this.updateAdminSheet();
    },

    applyBlockPreset: function(key) {
        const preset = this.BLOCK_PRESETS[key];
        if (!preset || !this.adminSheet) return;
        document.getElementById('admin-block-from').value = preset[0];
        document.getElementById('admin-block-to').value = preset[1];
        this.adminSheet.allDay = false;
        this.readAdminSheet();
    },

    applyHoursPreset: function(start, end) {
        document.getElementById('admin-hours-start').value = start;
        document.getElementById('admin-hours-end').value = end;
        this.readAdminSheet();
    },

    renderBlockTypes: function() {
        const wrap = document.getElementById('admin-block-types');
        if (!wrap || !this.adminSheet) return;
        wrap.innerHTML = '';
        this.BLOCK_TYPES.forEach(t => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'admin-type-card' + (t.id === this.adminSheet.blockType ? ' active' : '');
            btn.setAttribute('aria-pressed', String(t.id === this.adminSheet.blockType));
            btn.style.setProperty('--type-color', t.color);
            btn.innerHTML = `<span class="admin-type-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${t.icon}</svg></span><span>${t.label}</span>`;
            btn.onclick = () => this.selectBlockType(t.id);
            wrap.appendChild(btn);
        });
    },

    // Munkaidő fül: a választott nap meglévő munkaidejét tölti be
    syncAdminHours: function() {
        const s = this.adminSheet;
        if (!s) return;
        const sched = this.schedules.find(x => x.date === s.date && x.location === s.location);
        if (sched) {
            document.getElementById('admin-hours-start').value = sched.start;
            document.getElementById('admin-hours-end').value = sched.end;
        }
    },

    readAdminSheet: function() {
        const s = this.adminSheet;
        if (!s) return;
        const val = id => document.getElementById(id).value;
        const prevDate = s.date;
        s.date = val('admin-sheet-date');
        if (s.date !== prevDate && s.date) {
            // Ha aznap csak az egyik helyszínen dolgozik, azt választjuk
            const locs = this.schedules.filter(x => x.date === s.date).map(x => x.location);
            if (locs.length === 1) s.location = locs[0];
            this.syncAdminHours();
        }
        s.from = val('admin-block-from');
        s.to = val('admin-block-to');
        s.repeat = val('admin-block-repeat');
        s.count = Math.max(2, Math.min(26, parseInt(val('admin-block-count'), 10) || 2));
        s.note = val('admin-block-note').trim();
        s.guestTime = val('admin-guest-time');
        s.guestNote = val('admin-guest-note').trim();
        s.hoursStart = val('admin-hours-start');
        s.hoursEnd = val('admin-hours-end');
        this.updateAdminSheet();
    },

    adminGuestServices: function() {
        const s = this.adminSheet;
        const items = (s?.serviceIds || []).map(id => this.services.find(x => x.id === id)).filter(Boolean);
        return { items, total: items.reduce((sum, x) => sum + (Number(x.time) || 0), 0) };
    },

    adminSheetMissing: function() {
        const s = this.adminSheet;
        const missing = [];
        if (!s.date) missing.push('dátum');
        if (s.mode === 'block' && !s.allDay) {
            if (!s.from || !s.to) missing.push('időpont');
            else if (this.toMin(s.to) <= this.toMin(s.from)) missing.push('a „-ig" legyen a „-tól" után');
        }
        if (s.mode === 'guest') {
            const quickName = document.getElementById('admin-guest-name').value.trim();
            if (!s.guest && !quickName) missing.push('vendég');
            if (!this.adminGuestServices().items.length) missing.push('szolgáltatás');
            if (!s.guestTime) missing.push('kezdés');
        }
        if (s.mode === 'hours') {
            if (!s.hoursStart || !s.hoursEnd) missing.push('időpont');
            else if (this.toMin(s.hoursEnd) <= this.toMin(s.hoursStart)) missing.push('a befejezés legyen a kezdés után');
        }
        return missing;
    },

    updateAdminSheet: function() {
        const s = this.adminSheet;
        if (!s) return;
        document.querySelectorAll('#admin-sheet-locs [data-loc]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.loc === s.location);
            btn.setAttribute('aria-pressed', String(btn.dataset.loc === s.location));
        });
        document.querySelectorAll('#admin-block-span [data-span]').forEach(btn => {
            const on = (btn.dataset.span === 'day') === s.allDay;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-pressed', String(on));
        });
        document.getElementById('admin-block-times').classList.toggle('hidden', s.allDay);
        document.getElementById('admin-block-count-wrap').classList.toggle('hidden', s.repeat === 'none');

        const blockMinutes = s.from && s.to ? this.toMin(s.to) - this.toMin(s.from) : 0;
        document.getElementById('admin-block-duration').textContent = blockMinutes > 0 ? `Időtartam: ${this.formatDuration(blockMinutes)}` : '';
        const hoursMinutes = s.hoursStart && s.hoursEnd ? this.toMin(s.hoursEnd) - this.toMin(s.hoursStart) : 0;
        document.getElementById('admin-hours-duration').textContent = hoursMinutes > 0 ? `Munkaidő: ${this.formatDuration(hoursMinutes)}` : '';

        if (s.mode === 'guest') this.renderAdminGuestSlots();

        // Összegző chip: „dec. 24. · 10:30"
        let time = '';
        if (s.mode === 'block') time = s.allDay ? 'Egész nap' : (s.from || '');
        else if (s.mode === 'guest') time = s.guestTime;
        else time = s.hoursStart && s.hoursEnd ? `${s.hoursStart}–${s.hoursEnd}` : '';
        document.getElementById('admin-sheet-chip').textContent =
            [this.formatChipDate(s.date), time].filter(Boolean).join(' · ') || 'Válassz napot';

        const missing = this.adminSheetMissing();
        const hint = document.getElementById('admin-sheet-hint');
        const saveBtn = document.getElementById('btn-admin-sheet-save');
        saveBtn.disabled = missing.length > 0 || !!this.adminSheetSaving;
        hint.classList.toggle('is-missing', missing.length > 0);
        if (missing.length) {
            hint.textContent = `Hiányzik: ${missing.join(', ')}`;
        } else if (s.mode === 'block') {
            const count = s.repeat === 'none' ? 1 : s.count;
            hint.textContent = `${this.blockType(s.blockType).label} · ${s.allDay ? 'egész nap' : this.formatDuration(blockMinutes)} · ${s.location}${count > 1 ? ` · ${count} alkalom` : ''}`;
        } else if (s.mode === 'guest') {
            const sel = this.adminGuestServices();
            hint.textContent = `${this.formatDuration(sel.total)} · ${s.location}`;
        } else {
            hint.textContent = `${s.location} · ${this.formatDuration(hoursMinutes)}`;
        }
    },

    renderAdminGuestServices: function() {
        const wrap = document.getElementById('admin-guest-services');
        if (!wrap || !this.adminSheet) return;
        wrap.innerHTML = '';
        if (!this.services.length) {
            wrap.innerHTML = this.adminEmpty('Nincs rögzített szolgáltatás.');
            return;
        }
        this.services.slice().sort((a, b) => a.name.localeCompare(b.name, 'hu')).forEach(srv => {
            const on = this.adminSheet.serviceIds.includes(srv.id);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'admin-chip-btn' + (on ? ' active' : '');
            btn.setAttribute('aria-pressed', String(on));
            btn.innerHTML = `${this.escapeHTML(srv.name)} <small>${this.escapeHTML(srv.time)}′</small>`;
            btn.onclick = () => {
                const ids = this.adminSheet.serviceIds;
                const i = ids.indexOf(srv.id);
                if (i >= 0) ids.splice(i, 1); else ids.push(srv.id);
                this.renderAdminGuestServices();
                this.updateAdminSheet();
            };
            wrap.appendChild(btn);
        });
    },

    renderAdminGuestResults: function() {
        const s = this.adminSheet;
        const picked = document.getElementById('admin-guest-picked');
        const finder = document.getElementById('admin-guest-finder');
        const results = document.getElementById('admin-guest-results');
        if (!s || !picked || !results) return;
        if (s.guest) {
            picked.classList.remove('hidden');
            finder.classList.add('hidden');
            picked.innerHTML = `
                <span class="admin-guest-avatar" aria-hidden="true">${this.escapeHTML((s.guest.name || '?').trim().charAt(0).toUpperCase())}</span>
                <span class="admin-row-main">
                    <strong class="admin-row-title">${this.escapeHTML(s.guest.name)}</strong>
                    <span class="admin-row-sub">${[s.guest.phone, s.guest.email].filter(Boolean).map(v => this.escapeHTML(v)).join(' · ')}</span>
                </span>
                <button type="button" class="admin-act">Csere</button>`;
            picked.querySelector('button').onclick = () => {
                s.guest = null;
                this.renderAdminGuestResults();
                this.updateAdminSheet();
                document.getElementById('admin-guest-search').focus();
            };
            return;
        }
        picked.classList.add('hidden');
        finder.classList.remove('hidden');
        const term = this.normalizeSearchText(document.getElementById('admin-guest-search').value);
        results.innerHTML = '';
        if (!term) return;
        const matches = this.users.filter(u => u.status === 'approved' && this.adminUserMatches(u, term)).slice(0, 6);
        if (!matches.length) {
            results.innerHTML = this.adminEmpty('Nincs találat — vedd fel új vendégként lent.');
            return;
        }
        matches.forEach(u => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'admin-guest-result';
            btn.innerHTML = `<span class="admin-guest-avatar" aria-hidden="true">${this.escapeHTML((u.name || '?').trim().charAt(0).toUpperCase())}</span>
                <span class="admin-row-main"><strong class="admin-row-title">${this.escapeHTML(u.name)}</strong>
                <span class="admin-row-sub">${[u.phone, u.email].filter(Boolean).map(v => this.escapeHTML(v)).join(' · ')}</span></span>`;
            btn.onclick = () => {
                s.guest = u;
                this.renderAdminGuestResults();
                this.updateAdminSheet();
            };
            results.appendChild(btn);
        });
    },

    // Vendégfoglalásnál a választott napon szabad kezdések gyorsgombként
    renderAdminGuestSlots: function() {
        const s = this.adminSheet;
        const wrap = document.getElementById('admin-guest-slots');
        if (!s || !wrap) return;
        const sel = this.adminGuestServices();
        wrap.innerHTML = '';
        if (!s.date || !sel.total) {
            wrap.innerHTML = '<span class="admin-help">Válassz szolgáltatást a szabad időpontokhoz.</span>';
            return;
        }
        const free = this.gridSlots(s.date, sel.total, s.location).filter(x => x.state === 'free');
        if (!free.length) {
            wrap.innerHTML = `<span class="admin-help">Ezen a napon (${this.escapeHTML(s.location)}) nincs ${sel.total} perces szabad időpont — kézzel megadhatod.</span>`;
            return;
        }
        free.forEach(slot => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'admin-chip-btn admin-chip-btn--time' + (slot.time === s.guestTime ? ' active' : '');
            btn.textContent = slot.time;
            btn.onclick = () => {
                document.getElementById('admin-guest-time').value = slot.time;
                this.readAdminSheet();
            };
            wrap.appendChild(btn);
        });
    },

    adminRepeatDates: function(date, repeat, count) {
        if (!repeat || repeat === 'none') return [date];
        const base = new Date(date + 'T12:00:00');
        const out = [];
        for (let i = 0; i < count; i++) {
            let d;
            if (repeat === 'monthly') {
                const y = base.getFullYear(), m = base.getMonth() + i;
                const last = new Date(y, m + 1, 0).getDate();
                d = new Date(y, m, Math.min(base.getDate(), last), 12);
            } else {
                const step = { daily: 1, weekly: 7, biweekly: 14 }[repeat] || 7;
                d = new Date(base);
                d.setDate(base.getDate() + i * step);
            }
            out.push(this.calendarDateString(d));
        }
        return out;
    },

    saveAdminSheet: async function() {
        const s = this.adminSheet;
        if (!s || this.adminSheetSaving) return;
        this.readAdminSheet();
        if (this.adminSheetMissing().length) return;
        this.adminSheetSaving = true;
        this.setBusy('btn-admin-sheet-save', true, 'Mentés…');
        try {
            if (s.mode === 'block') await this.saveAdminBlockFromSheet(s);
            else if (s.mode === 'guest') await this.saveAdminGuestFromSheet(s);
            else await this.saveAdminHoursFromSheet(s);
        } finally {
            this.adminSheetSaving = false;
            this.setBusy('btn-admin-sheet-save', false);
            if (this.adminSheet) this.updateAdminSheet();
        }
    },

    saveAdminBlockFromSheet: async function(s) {
        const dates = this.adminRepeatDates(s.date, s.repeat, s.count);
        const start = s.allDay ? '00:00' : s.from;
        const end = s.allDay ? '23:59' : s.to;
        const repeatGroup = dates.length > 1 ? `rep_${Date.now().toString(36)}` : null;
        const failed = [];
        let saved = 0;
        for (const date of dates) {
            try {
                await this.createAdminBlock({
                    location: s.location, date, start, end, type: s.blockType,
                    allDay: s.allDay, note: s.note, repeatGroup
                });
                saved++;
            } catch (error) {
                console.error('Blokkolási hiba:', date, error);
                failed.push({ date, overlap: error.message === 'booking-overlap' });
            }
        }
        if (saved && !failed.length) {
            this.showNotification(saved > 1 ? `${saved} alkalom blokkolva.` : 'Elfoglaltság elmentve — ez az idő nem foglalható.', 'success');
            this.closeAdminSheet();
        } else if (saved) {
            this.showNotification(`${saved} alkalom blokkolva, ${failed.length} ütközés miatt kimaradt (${failed.map(f => this.formatChipDate(f.date)).join(', ')}).`, 'error');
            this.closeAdminSheet();
        } else {
            this.showNotification(failed.some(f => f.overlap)
                ? 'Ütközik egy meglévő foglalással — válassz másik időt, vagy töröld előbb a foglalást.'
                : 'A mentés nem sikerült. Próbáld újra!', 'error');
        }
    },

    saveAdminGuestFromSheet: async function(s) {
        const sel = this.adminGuestServices();
        const start = s.guestTime;
        const endMin = this.toMin(start) + sel.total;
        if (endMin > 24 * 60 - 1) return this.showNotification('A foglalás nem nyúlhat át a következő napra.', 'error');
        const end = this.toTime(endMin);
        const quickName = document.getElementById('admin-guest-name').value.trim();
        const quickPhone = document.getElementById('admin-guest-phone').value.trim();
        const guest = s.guest || { id: '', name: quickName, phone: quickPhone, email: '', insta: '' };
        const servicesStr = sel.items.map(i => i.name).join(', ');
        const occupied = { location: s.location, date: s.date, start, end };
        const ref = db.collection('bookings').doc();
        try {
            await this.saveBookingTime(ref, occupied, {
                ...occupied,
                duration: sel.total,
                clientUid: guest.id || '',
                clientName: guest.name || 'Vendég',
                clientInsta: guest.insta || '',
                clientPhone: String(guest.phone || '').replace(/[\s-]/g, ''),
                clientEmail: guest.email || '',
                clientNote: s.guestNote ? `${servicesStr} | Megjegyzés: ${s.guestNote}` : servicesStr,
                services: servicesStr,
                source: 'admin',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            this.showNotification(`Foglalás mentve: ${guest.name}, ${this.formatChipDate(s.date)} ${start}.`, 'success');
            this.closeAdminSheet();
        } catch (error) {
            console.error('Vendégfoglalási hiba:', error);
            this.showNotification(error.message === 'booking-overlap'
                ? 'Ez az időpont ütközik egy meglévő foglalással.'
                : 'A foglalás mentése nem sikerült.', 'error');
        }
    },

    saveAdminHoursFromSheet: async function(s) {
        // A meglévő, tesztelt munkaidő-mentést használjuk (frissít, ha a nap már létezik)
        document.getElementById('new-loc').value = s.location;
        document.getElementById('new-date').value = s.date;
        document.getElementById('new-start-time').value = s.hoursStart;
        document.getElementById('new-end-time').value = s.hoursEnd;
        await this.saveSchedule();
        this.closeAdminSheet();
    },

    renderPublicSlots: function() {
        const container = document.getElementById('slots-container');
        const msg = document.getElementById('no-slots-msg');
        container.innerHTML = '';
        msg.textContent = this.bookingsLoaded
            ? 'Jelenleg nincs szabad időpont.'
            : 'A foglalhatóság jelenleg nem ellenőrizhető.';
        if (!this.bookingsLoaded) {
            msg.style.display = 'block';
            return;
        }

        const dates = new Set();
        this.schedules.forEach(s => {
            if (s.location !== this.currentLocation) return;
            if (this.availableStartTimes(s.date, 10).length > 0) dates.add(s.date);
        });

        const sorted = Array.from(dates).sort();

        if (sorted.length === 0) {
            msg.style.display = 'block';
            return;
        }

        msg.style.display = 'none';

        sorted.forEach(date => {
            const dateObj = new Date(date + 'T00:00:00');
            const weekday = dateObj.toLocaleDateString('hu-HU', { weekday: 'short' }).replace(/\.$/, '');
            const month = dateObj.toLocaleDateString('hu-HU', { month: 'short' });

            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'day-card';
            card.innerHTML = `
                <span class="day-card-weekday">${weekday}</span>
                <span class="day-card-day">${dateObj.getDate()}</span>
                <span class="day-card-month">${month}</span>
            `;
            card.onclick = () => app.openBookingModal(date);

            container.appendChild(card);
        });
    }
};

app.init();



/* =====================================================
   BELÉPTETŐ ANIMÁCIÓK — görgetésre megjelenő elemek
   ===================================================== */
(function () {
if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal, .form-box, .time-slot').forEach(function(el) {
        el.classList.add('visible');
    });
    return;
}

var revealObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

var revealConfigs = [
    { sel: '.stat-item', variant: 'reveal-scale' },
    { sel: '.intro-section', variant: 'reveal' },
    { sel: '.intro-section h2', variant: 'reveal-left' },
    { sel: '.intro-section p', variant: 'reveal-right' },
    { sel: '.section-divider span', variant: 'reveal-line' },
    { sel: '.gallery-ribbon-container', variant: 'reveal' },
    { sel: '.reviews-section h2', variant: 'reveal' },
    { sel: '#booking-section h2', variant: 'reveal' },
    { sel: '.location-selector', variant: 'reveal-scale' },
    { sel: '.day-group', variant: 'reveal' },
    { sel: 'footer', variant: 'reveal' },
    { sel: '.faq-intro', variant: 'reveal-left' },
    { sel: '.dashboard-box', variant: 'reveal' },
    { sel: '.accordion-btn', variant: 'reveal' },
    { sel: '.dashboard-item', variant: 'reveal' },
];

revealConfigs.forEach(function(cfg) {
    document.querySelectorAll(cfg.sel).forEach(function(el) {
        el.classList.add(cfg.variant);
        revealObserver.observe(el);
    });
});

// Alternating left/right for card-style groups
document.querySelectorAll('.review-card').forEach(function(el, i) {
    el.classList.add(i % 2 === 0 ? 'reveal-left' : 'reveal-right');
    revealObserver.observe(el);
});
document.querySelectorAll('.faq-item').forEach(function(el, i) {
    el.classList.add('reveal-right');
    revealObserver.observe(el);
});

// Review cards render dynamically after data loads, so watch for them too
var reviewsTrackEl = document.querySelector('.reviews-track');
if (reviewsTrackEl) {
    var reviewMutationObserver = new MutationObserver(function() {
        var cards = reviewsTrackEl.querySelectorAll('.review-card:not(.reveal-left):not(.reveal-right)');
        cards.forEach(function(el, i) {
            el.classList.add(i % 2 === 0 ? 'reveal-left' : 'reveal-right');
            revealObserver.observe(el);
        });
    });
    reviewMutationObserver.observe(reviewsTrackEl, { childList: true });
}

var easeOut = function(t) { return 1 - Math.pow(1 - t, 3); };

function animateCounter(el) {
    var target = parseInt(el.dataset.target, 10);
    var suffix = el.dataset.suffix || '';
    var duration = target >= 100 ? 1800 : 1200;
    var start = performance.now();
    function tick(now) {
        var progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(easeOut(progress) * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

var statsObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll('.stat-num').forEach(function(el, i) {
                setTimeout(function() { animateCounter(el); }, i * 200);
            });
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.4 });

var statsSection = document.getElementById('stats-section');
if (statsSection) statsObserver.observe(statsSection);
})();

