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

        let stopOwnBookings;
        firebase.auth().onAuthStateChanged((user) => {
            this.stopAdminData?.();
            this.startCalendarData();
            this.currentAdmin = null;
            this.activeUser = null;
            stopOwnBookings?.();
            this.bookings = [];
            this.myAppointments = [];
            if (user) {
                if (user.email === 'admin@chrissors.hu') {
                    console.log("Admin hitelesítve, védett adatok betöltése...");

                    this.currentAdmin = "Admin";
                    const isAtAdminUrl = window.location.hash === '#admin' || window.location.search.includes('admin');
                    if (isAtAdminUrl) this.showDashboard();
                } else {
                    db.collection("users").doc(user.uid).get().then((doc) => {
                        if (firebase.auth().currentUser?.uid !== user.uid) return;
                        if (doc.exists) {
                            const userData = { id: doc.id, ...doc.data() };
                            if (userData.status === 'approved') {
                                this.activeUser = userData;
                                this.myAppointmentsError = false;
                                this.updateAuthUI();
                                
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

        const currentPath = window.location.pathname.toLowerCase();
        const currentSearch = window.location.search.toLowerCase();
        const currentHash = window.location.hash.toLowerCase();
        if (currentPath.includes('/admin') || currentSearch.includes('admin') || currentHash === '#admin') {
            if (!this.currentAdmin) this.showLogin();
            else this.showDashboard();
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

        if (upcoming.length === 0) {
            container.classList.add('hidden');
            container.innerHTML = '';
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
        if (!this.activeUser) {
            this.showUserLogin();
            this.showNotification('A hűségkártyád megtekintéséhez jelentkezz be!', 'success');
            return;
        }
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

    renderLoyaltyCard: function() {
        if (typeof document === 'undefined') return;
        const root = document.getElementById('loyalty-root');
        if (!root || !root.classList) return;
        const view = document.getElementById('view-loyalty');
        if (view && view.classList.contains('hidden') && !this.loyaltyForceRender) return;
        const esc = s => this.escapeHTML(s);

        if (!this.activeUser) {
            root.innerHTML = `<div class="loyalty-empty"><p>Jelentkezz be a hűségkártyád megtekintéséhez.</p>
                <button type="button" class="btn" onclick="app.showUserLogin()">Bejelentkezés</button></div>`;
            return;
        }
        const name = esc(this.activeUser.name || 'Vendég');
        const since = this.loyaltyMemberSince();
        const loading = !this.myAppointmentsLoaded && !this.myAppointmentsError;
        const s = this.computeLoyaltyStats(this.myAppointments || [], this.currentTime());
        const tierClass = 'loyalty-tier--' + s.tier.toLowerCase();

        let stamps = '';
        for (let i = 0; i < s.stampSize; i++) {
            const on = !loading && i < s.stampsFilled;
            stamps += `<span class="loyalty-stamp${on ? ' is-on' : ''}" aria-hidden="true">${on
                ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>'
                : `<span>${i + 1}</span>`}</span>`;
        }
        const progressText = loading ? '&nbsp;'
            : s.nextTier
                ? `Még <strong>${s.visitsToNextTier}</strong> alkalom ${/^[aáeéiíoóöőuúüű]/i.test(s.nextTier) ? 'az' : 'a'} <strong>${esc(s.nextTier)}</strong> szintig`
                : 'Elérted a legmagasabb szintet – köszönöm a hűséged!';

        const card = `
            <div class="loyalty-card ${tierClass}${loading ? ' is-loading' : ''}" role="group" aria-label="Chrissors hűségkártya">
                <div class="loyalty-card-shine" aria-hidden="true"></div>
                <div class="loyalty-card-top">
                    <div class="loyalty-brand">
                        <img src="kepek/opt/logo-128.webp" alt="" width="40" height="40" class="loyalty-logo">
                        <div>
                            <span class="loyalty-brand-name">CHRISSORS</span>
                            <span class="loyalty-brand-sub">Hűségkártya</span>
                        </div>
                    </div>
                    <span class="loyalty-tier-badge">${loading ? '<span class="loyalty-skel loyalty-skel--badge"></span>' : esc(s.tier) + ' tag'}</span>
                </div>
                <div class="loyalty-card-mid">
                    <div class="loyalty-big">
                        <span class="loyalty-big-num">${loading ? '<span class="loyalty-skel loyalty-skel--num"></span>' : s.visitsLast2Months}</span>
                        <span class="loyalty-big-label">látogatás az elmúlt<br>2 hónapban</span>
                    </div>
                    <div class="loyalty-stamps" role="img" aria-label="${loading ? 'Betöltés' : `${s.stampsFilled} / ${s.stampSize} pecsét`}">${stamps}</div>
                    <p class="loyalty-progress-text">${progressText}</p>
                </div>
                <div class="loyalty-card-bottom">
                    <div>
                        <span class="loyalty-label">Tag neve</span>
                        <span class="loyalty-member">${name}</span>
                    </div>
                    ${since ? `<div class="loyalty-since"><span class="loyalty-label">Tag óta</span><span>${esc(since)}</span></div>` : ''}
                </div>
            </div>`;

        let details;
        if (this.myAppointmentsError) {
            details = '<p class="loyalty-error">Nem sikerült betölteni a látogatásaidat. Próbáld újra később.</p>';
        } else if (loading) {
            details = `<div class="loyalty-grid">${'<div class="loyalty-tile"><span class="loyalty-skel loyalty-skel--line"></span><span class="loyalty-skel loyalty-skel--val"></span></div>'.repeat(4)}</div>`;
        } else {
            const next = s.nextBooking;
            const nextHtml = next
                ? `<div class="loyalty-next">
                        <span class="loyalty-label">Következő időpontod</span>
                        <strong class="loyalty-next-date">${esc(this.loyaltyDate(next.date, true))}</strong>
                        <span class="loyalty-next-meta">${esc(next.start)}${next.end ? '–' + esc(next.end) : ''} · ${esc(next.location)}</span>
                        ${next.services ? `<span class="loyalty-next-meta">${esc(next.services)}</span>` : ''}
                   </div>`
                : `<div class="loyalty-next loyalty-next--none">
                        <span class="loyalty-label">Következő időpontod</span>
                        <span class="loyalty-next-meta">Jelenleg nincs foglalásod.</span>
                        <button type="button" class="btn loyalty-book-btn" onclick="app.showHome(); app.goToBooking();">Időpontot foglalok</button>
                   </div>`;
            const tile = (label, value, hint) => `<div class="loyalty-tile"><span class="loyalty-label">${label}</span>
                <span class="loyalty-tile-val">${value}</span>${hint ? `<span class="loyalty-tile-hint">${hint}</span>` : ''}</div>`;
            const tiles = s.totalVisits === 0
                ? `<div class="loyalty-empty loyalty-empty--inline"><p><strong>Még nincs lezárt látogatásod.</strong><br>Az első hajvágás után itt gyűlnek a pecsétjeid és a statisztikáid.</p></div>`
                : `<div class="loyalty-grid">
                    ${tile('Összes látogatás', s.totalVisits, s.firstVisit ? 'Első: ' + esc(this.loyaltyDate(s.firstVisit.date)) : '')}
                    ${tile('Legutóbbi látogatás', esc(this.loyaltyDate(s.lastVisit.date)), esc(s.lastVisit.location))}
                    ${s.favouriteLocation ? tile('Kedvenc helyszín', esc(s.favouriteLocation.name), s.favouriteLocation.count + ' alkalom') : ''}
                    ${s.topService ? tile('Leggyakoribb szolgáltatás', esc(s.topService.name), s.topService.count + ' alkalom') : ''}
                    ${s.avgIntervalDays != null ? tile('Átlagos gyakoriság', s.avgIntervalDays + ' naponta', 'két látogatás között') : ''}
                   </div>`;
            details = nextHtml + tiles;
        }
        root.innerHTML = card + `<div class="loyalty-details">${details}</div>`;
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
        this.updateAuthUI();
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
    showRegister: function() { this.hideAllViews(); window.scrollTo({ top: 0, behavior: 'smooth' });document.getElementById('view-register').classList.remove('hidden'); },
    showUserLogin: function() { this.hideAllViews(); window.scrollTo({ top: 0, behavior: 'smooth' }); document.getElementById('view-user-login').classList.remove('hidden'); },
    showPriceList: function() { this.hideAllViews(); window.scrollTo({ top: 0, behavior: 'smooth' }); document.getElementById('view-price-list').classList.remove('hidden'); },
    showForgotPassword: function() { this.hideAllViews(); document.getElementById('view-forgot-password').classList.remove('hidden'); },
    showLogin: function() { this.hideAllViews(); document.getElementById('view-login').classList.remove('hidden'); },
    showDashboard: function() {
        this.startAdminData?.();
        this.hideAllViews(true);
        document.querySelector('header').classList.add('header-hidden');
        document.getElementById('view-dashboard').classList.remove('hidden');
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

        firebase.auth().signInWithEmailAndPassword(email, pass)
        .then((userCredential) => {
            const user = userCredential.user;
            return db.collection("users").doc(user.uid).get();
        })
        .then((doc) => {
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
            list.innerHTML = '<p style="color:#666; font-style:italic;">Nincs rögzített szolgáltatás.</p>';
            return;
        }

        const sorted = this.services.slice().sort((a,b) => a.name.localeCompare(b.name));

        sorted.forEach(srv => {
            const item = document.createElement('div');
            item.className = 'dashboard-item';
            item.style.borderLeftColor = 'var(--primary)';
            item.innerHTML = `
                <div>
                    <strong style="color:white;">${this.escapeHTML(srv.name)}</strong>
                    <div style="color:#aaa; font-size: 0.85rem;">${srv.time} perc</div>
                </div>
                <div class="delete-btn" onclick="app.deleteService('${srv.id}')">Törlés</div>
            `;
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

    openReviewForm: function(id) {
        this.reviewingSlotId = id;
        this.currentRating = 0;


        const stars = document.querySelectorAll('#user-stars .star');
        stars.forEach(s => { s.classList.remove('active'); s.innerText = '☆'; });
        document.getElementById('review-text').value = '';

        this.toggleDrawer();
        this.hideAllViews();
        document.getElementById('view-review-form').classList.remove('hidden');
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

    checkPendingReviews: async function() {
        if (!this.activeUser || this.checkingReviews) return;
        this.checkingReviews = true;
        const userId = this.activeUser.id;
        try {
            const now = this.currentTime();
            const shownKey = `reviewPopupShown_${this.activeUser.id}`;
            const alreadyShown = JSON.parse(localStorage.getItem(shownKey) || '[]');
            const pending = this.myAppointments.filter(b => {
                const apptDate = new Date(`${b.date}T${b.start}:00`);
                const diffHours = (now - apptDate) / (1000 * 60 * 60);
                if (diffHours < 1) return false;
                if (alreadyShown.includes(b.id)) return false;
                return true;
            });
            for (const booking of pending) {
                const existing = await db.collection("reviews").where("appointmentId", "==", booking.id).limit(1).get();
                if (this.activeUser?.id !== userId) return;
                if (!existing.empty) {
                    alreadyShown.push(booking.id);
                    localStorage.setItem(shownKey, JSON.stringify(alreadyShown));
                    continue;
                }
                this.showReviewPopup(booking.id);
                alreadyShown.push(booking.id);
                localStorage.setItem(shownKey, JSON.stringify(alreadyShown));
                break;
            }
        } catch (error) {
            console.error("Firestore: értékelési emlékeztető", error);
        } finally {
            this.checkingReviews = false;
        }
    },

    showReviewPopup: function(slotId) {
        const overlay = document.getElementById('review-popup-overlay');
        overlay.classList.remove('hidden');
        overlay.dataset.slotId = slotId;
    },

    closeReviewPopup: function() {
        document.getElementById('review-popup-overlay').classList.add('hidden');
    },

    acceptReviewPopup: function() {
        const slotId = document.getElementById('review-popup-overlay').dataset.slotId;
        this.closeReviewPopup();
        this.openReviewForm(slotId);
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

        if(!text) return this.showNotification('Kérlek írj egy rövid szöveges értékelést is!', 'error');

        this.setBusy('btn-submit-review', true, 'Küldés…');
        db.collection("reviews").add({
            appointmentId: this.reviewingSlotId,
            userName: this.activeUser.name,
            rating: this.currentRating,
            text: text,
            status: 'pending',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => {
            this.showNotification('Köszönjük az értékelést!', 'success');
            this.reviewingSlotId = null;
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

    login: function() {
        const userInput = document.getElementById('admin-user').value.trim();
        const passInput = document.getElementById('admin-pass').value;

        if(!userInput || !passInput) return this.showNotification('Töltsd ki a mezőket!', 'error');

        firebase.auth().signInWithEmailAndPassword("admin@chrissors.hu", passInput)
        .then((userCredential) => {
            return db.collection("admins").where("name", "==", userInput).get();
        })
        .then((qs) => {
            if (!qs.empty) {
                this.currentAdmin = userInput;
                this.showNotification('Szia, főnök!', 'success');

                setTimeout(() => {
                    this.showDashboard();
                }, 100);
            } else {
                throw new Error("Nincs ilyen nevű admin az adatbázisban!");
            }
        })
        .catch((err) => {
            console.error("Login hiba:", err);
            this.showNotification('Hibás név vagy jelszó!', 'error');
        });
    },

    logout: function() {
        firebase.auth().signOut().then(() => {
            this.currentAdmin = null;
            this.showHome();
            window.location.reload();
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
        if(confirm('Törlöd ezt a foglalást?')) {
            const batch = db.batch();
            batch.delete(db.collection("bookings").doc(id));
            batch.delete(db.collection("occupiedTimes").doc(id));
            batch.commit()
            .then(() => {
                this.showNotification('Foglalás törölve.', 'success');
                const label = document.getElementById('selected-date-label');
                if (label && label.innerText.includes('Foglalások:')) {
                    const dateStr = label.innerText.split(': ')[1];
                    this.selectCalendarDay(dateStr);
                }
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

        if(pending.length === 0) pendingList.innerHTML = '<p style="color:#666; font-style:italic;">Nincs új vélemény.</p>';
        if(approved.length === 0) approvedList.innerHTML = '<p style="color:#666; font-style:italic;">Nincs még elfogadott vélemény.</p>';

        pending.forEach(r => {
            const div = document.createElement('div');
            div.className = 'dashboard-item';
            div.style.borderLeftColor = 'var(--primary)';
            div.innerHTML = `
                <div style="flex:1;">
                    <strong style="color:white;">${app.escapeHTML(r.userName)}</strong> (${app.escapeHTML(r.rating)} ★)<br>
                    <span style="color:#ccc; font-style:italic;">"${app.escapeHTML(r.text)}"</span>
                </div>
                <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:flex-end;">
                    <button type="button" class="btn btn-outline" data-review-approve style="padding:5px 10px; font-size:0.8rem;">Elfogad</button>
                    <button type="button" class="btn" data-review-edit style="padding:5px 10px; font-size:0.8rem;">Szerkesztés</button>
                    <span class="delete-btn">Törlés</span>
                </div>
            `;
            div.querySelector('[data-review-approve]').onclick = () => this.approveReviewNow(r.id);
            div.querySelector('[data-review-edit]').onclick = () => this.openAdminEditReview(r.id);
            div.querySelector('.delete-btn').onclick = () => this.deleteReview(r.id);
            pendingList.appendChild(div);
        });

        approved.forEach(r => {
            const div = document.createElement('div');
            div.className = 'dashboard-item';
            div.style.borderLeftColor = 'var(--success)';
            div.innerHTML = `
                <div style="flex:1;">
                    <strong style="color:white;">${app.escapeHTML(r.userName)}</strong> (${app.escapeHTML(r.rating)} ★)<br>
                    <span style="color:#ccc; font-style:italic;">"${app.escapeHTML(r.text)}"</span>
                </div>
                <div style="display:flex; gap:10px;">
                    <span class="delete-btn">Törlés</span>
                </div>
            `;
            div.querySelector('.delete-btn').onclick = () => this.deleteReview(r.id);
            approvedList.appendChild(div);
        });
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
        const monthCount = this.bookings.filter(booking =>
            typeof booking.date === 'string' && booking.date.startsWith(monthPrefix)
        ).length;
        document.getElementById('admin-bookings-status').textContent = this.bookings.length
            ? `${monthCount} foglalás ebben a hónapban.`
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
            grid.appendChild(emptyDiv);
        }
        for (let day = 1; day <= daysInMonth; day++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day';
            dayDiv.style.position = 'relative';
            const currentMonthStr = (month + 1).toString().padStart(2, '0');
            const currentDayStr = day.toString().padStart(2, '0');
            const dateStr = `${year}-${currentMonthStr}-${currentDayStr}`;
            const bookingCount = this.bookings.filter(b => b.date === dateStr).length;
            const hasSchedule = this.schedules.some(s => s.date === dateStr);
            if (hasSchedule) {
                dayDiv.style.outline = '1px solid rgba(255,255,255,0.18)';
            }

            const realToday = this.currentTime();
            const realTodayStr = `${realToday.getFullYear()}-${(realToday.getMonth() + 1).toString().padStart(2, '0')}-${realToday.getDate().toString().padStart(2, '0')}`;

            if (dateStr === realTodayStr) {
                dayDiv.classList.add('today');
            }

            dayDiv.innerHTML = `<span>${day}</span>`;

            if (bookingCount > 0) {
                dayDiv.classList.add('has-booking');
                const badge = document.createElement('span');
                badge.innerText = bookingCount;
                badge.style.cssText = `
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    min-width: 20px;
                    height: 20px;
                    padding: 0 4px;
                    border-radius: 50%;
                    background: #888;
                    color: #fff;
                    font-size: 0.65rem;
                    font-weight: bold;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    line-height: 1;
                    z-index: 2;
                `;
                dayDiv.appendChild(badge);
            }

            dayDiv.onclick = () => {
                document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                dayDiv.classList.add('selected');
                app.selectCalendarDay(dateStr);
            };
            grid.appendChild(dayDiv);
        }
    },

    selectCalendarDay: function(dateStr) {
        const detailsContainer = document.getElementById('calendar-day-details');
        const label = document.getElementById('selected-date-label');
        const dayList = document.getElementById('day-list');

        const bulkContainer = document.getElementById('bulk-message-container');
        const isNewDay = this.currentSelectedDateStr !== dateStr;
        this.currentSelectedDateStr = dateStr;

        detailsContainer.classList.remove('hidden');
        label.innerText = `Foglalások: ${dateStr} · ${this.calendarLocation}`;
        dayList.innerHTML = '';

        // Az email-panel mindig látható; a gomb csak akkor aktív, ha van foglalás a napon
        if(bulkContainer) bulkContainer.style.display = 'block';
        const hasAnyBookings = this.bookings.some(b => b.date === dateStr);
        const emailBtn = document.getElementById('btn-bulk-email');
        if (emailBtn) {
            emailBtn.disabled = !hasAnyBookings;
            emailBtn.style.opacity = hasAnyBookings ? '' : '0.5';
            emailBtn.style.cursor = hasAnyBookings ? '' : 'not-allowed';
        }

        const dayBookings = this.bookings
            .filter(b => b.date === dateStr && b.location === this.calendarLocation)
            .sort((a,b) => a.start.localeCompare(b.start));

        if(dayBookings.length === 0) {
            dayList.innerHTML = '<p style="color:#666; text-align:center;">Nincs foglalás.</p>';
            return;
        }
        
        dayBookings.forEach(b => {
            // 31 napos visszatekintés a kedvezmény jelöléshez
            const slotDate = new Date(b.date);
            const past31 = new Date(b.date);
            past31.setDate(slotDate.getDate() - 31);

            let recentBookingCount = 0;
            if (b.clientName) {
                recentBookingCount = this.bookings.filter(x => {
                    if (x.clientName !== b.clientName) return false;
                    const d = new Date(x.date);
                    return d >= past31 && d <= slotDate;
                }).length;
            }
            
            let badgeHtml = '';
            if (recentBookingCount >= 3) {
                badgeHtml = '<span class="discount-badge">Kedvezményes</span>';
            }

            const item = document.createElement('div');
            item.className = 'dashboard-item is-booked';
            item.style.display = 'block';
            
            item.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                    <div>
                        <strong style="color:var(--primary); font-size:1.1rem;">${app.escapeHTML(b.start)} – ${app.escapeHTML(b.end)}</strong>
                        <div class="client-details">
                            ${app.escapeHTML(b.clientName)} <br>
                            <a href="tel:${String(b.clientPhone || '').replace(/[^+0-9]/g, '')}" style="color:white;">${app.escapeHTML(b.clientPhone)}</a>
                        </div>
                    </div>
                    <div style="display:flex; flex-direction:column; align-items:flex-end; gap: 4px;">
                        <span style="font-size:0.8rem; color:#aaa;">${app.escapeHTML(b.clientEmail) || 'Nincs email'}</span>
                        ${badgeHtml}
                    </div>
                </div>
                <div style="display:flex; flex-direction:column; gap:3px; align-items:flex-end; margin-top: 10px;">
                    <span class="delete-btn">Törlés</span>
                    <span class="modify-btn">Módosítás</span>
                </div>
                ${b.clientNote ? `<div class="client-note" style="margin-top: 8px;">"${app.escapeHTML(b.clientNote)}"</div>` : ''}
            `;
            
            item.querySelector('.delete-btn').onclick = () => this.deleteBooking(b.id);
            item.querySelector('.modify-btn').onclick = () => this.openModifyView(b.id);
            dayList.appendChild(item);
        });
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
                container.innerHTML = '<p style="color:#666; font-style:italic; padding:10px;">Nincs rögzített időpont.</p>';
                return;
            }

            dates.forEach(date => {
                const schedule = schedules.get(date);
                const bookings = this.bookings
                    .filter(b => b.location === loc && b.date === date)
                    .sort((a, b) => a.start.localeCompare(b.start));

                const dateObj = new Date(date + 'T00:00:00');
                const dayName = dateObj.toLocaleDateString('hu-HU', { weekday: 'long' });
                const formattedDate = date.replace(/-/g, '.').substring(5);

                const dayWrapper = document.createElement('div');
                dayWrapper.className = 'day-group';
                dayWrapper.style.marginBottom = '8px';

                const header = document.createElement('div');
                header.className = 'day-header';
                header.style.cursor = 'pointer';
                header.innerHTML = `
                    <span>${formattedDate} – ${dayName.charAt(0).toUpperCase() + dayName.slice(1)} ${schedule ? `<span style="color:#888; font-weight:normal;">(${app.escapeHTML(schedule.start)}–${app.escapeHTML(schedule.end)})</span>` : ''}</span>
                    <div style="display:flex; align-items:center; gap: 15px;">
                        <span style="font-size:0.8rem; color:var(--danger);">${bookings.length} foglalt</span>
                    </div>
                `;
                if (schedule || bookings.length) {
                    const deleteButton = document.createElement('button');
                    deleteButton.type = 'button';
                    deleteButton.className = 'delete-day-btn';
                    deleteButton.textContent = 'Törlés';
                    deleteButton.onclick = event => {
                        event.stopPropagation();
                        this.deleteSchedule(date, loc, !schedule);
                    };
                    header.lastElementChild.appendChild(deleteButton);
                }

                const slotsDiv = document.createElement('div');
                slotsDiv.style.cssText = 'display:none; flex-direction:column; gap:8px; padding:12px 16px; background:transparent; border-top:1px solid #333;';

                if (!bookings.length) {
                    slotsDiv.innerHTML = '<p style="color:#666; font-style:italic;">Nincs időpont erre a napra.</p>';
                }

                bookings.forEach(b => {
                    const item = document.createElement('div');
                    item.className = 'dashboard-item';
                    item.style.cssText = 'margin:0; border-radius:4px;';
                    const deleteButton = document.createElement('button');
                    deleteButton.type = 'button';
                    deleteButton.className = 'delete-btn';
                    deleteButton.style.cssText = 'border:0; background:transparent; font:inherit; font-weight:bold;';
                    deleteButton.textContent = 'Törlés';
                    item.style.borderLeftColor = 'var(--danger)';
                    item.innerHTML = `
                    <div>
                        <span style="color:#fff; font-weight:bold;">${app.escapeHTML(b.start)} – ${app.escapeHTML(b.end)}</span>
                        <span style="color:var(--danger); margin-left:8px; font-size:0.8rem;">[${app.escapeHTML(b.clientName || '')} – ${app.escapeHTML(b.services || '')}]</span>
                    </div>
                    `;
                    deleteButton.onclick = () => this.deleteBooking(b.id);
                    item.appendChild(deleteButton);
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

        const pendingList = document.getElementById('list-pending-users');
        if(pendingList) {
            pendingList.innerHTML = '';
            const pendingUsers = this.users.filter(u => u.status === 'pending');
            if(pendingUsers.length === 0) pendingList.innerHTML = '<p style="color:#666; font-style:italic;">Nincs új jelentkező.</p>';
            pendingUsers.forEach(u => {
                const div = document.createElement('div');
                div.className = 'dashboard-item';
                div.style.borderLeftColor = 'var(--primary)';
                div.innerHTML = `<div><strong style="color:white;">${app.escapeHTML(u.name)}</strong> <br><span style="color:var(--primary);">${app.escapeHTML(u.insta)}</span></div><div style="display:flex; gap:10px;"><button class="btn" style="padding:5px 10px; font-size:0.8rem;" onclick="app.approveUser('${u.id}')">Elfogadás</button><span class="delete-btn" onclick="app.deleteUser('${u.id}')">X</span></div>`;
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
                ? approvedUsers.filter(u => this.normalizeSearchText(u.name).includes(term))
                : approvedUsers;

            if(term && visibleUsers.length === 0) {
                approvedList.innerHTML = '<p style="color:#666; font-style:italic;">Nincs a keresésnek megfelelő vendég.</p>';
            }

            visibleUsers.forEach(u => {
                const div = document.createElement('div');
                div.className = 'dashboard-item';
                div.style.borderLeftColor = 'var(--success)';
                div.innerHTML = `<div><strong style="color:white;">${app.escapeHTML(u.name)}</strong> <br><span style="color:#777;">${app.escapeHTML(u.insta)}</span></div><span class="delete-btn" onclick="app.deleteUser('${u.id}')">Törlés</span>`;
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

