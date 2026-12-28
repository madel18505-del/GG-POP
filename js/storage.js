/* ==========================================================================
   GG POP — Shared LocalStorage Data Layer
   Connects Customer Storefront (index.html) & Admin Dashboard (admin.html)
   Note: LocalStorage is browser-specific and demo-only (no backend sync).
   ========================================================================== */

(function (global) {
  'use strict';

  const KEYS = {
    PRODUCTS: 'ggpop_products_v2',
    ORDERS: 'ggpop_orders_v2',
    CUSTOMERS: 'ggpop_customers_v2',
    DISCOUNTS: 'ggpop_discounts_v2',
    CONTENT: 'ggpop_content_v2',
    CART: 'ggpop_cart_v2',
    WISHLIST: 'ggpop_wishlist_v2',
    COUPON: 'ggpop_active_coupon_v2',
    CUSTOMER_SESSION: 'ggpop_customer_session_v2',
    CUSTOMER_USERS: 'ggpop_customer_users_v2',
    ADMIN_SESSION: 'ggpop_admin_session_v2',
    NEWSLETTER: 'ggpop_newsletter_v2',
    TICKETS: 'ggpop_tickets_v2',
    INTRO_SKIP: 'ggpop_skip_intro_v1',
    HIGH_SCORE: 'ggpop_arcade_highscore_v1',
    SOUND_MUTED: 'ggpop_sound_muted_v1',
    NOTIFICATIONS: 'ggpop_notifications_v2'
  };

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('LocalStorage write failed:', key, err);
      return false;
    }
  }

  const DEFAULT_CONTENT = {
    announcement: "PLAYER ONE, YOU'RE IN. / INSTANT DELIVERY ON DIGITAL TITLES",
    heroEyebrow: "01 / THE DIGITAL ARCADE",
    heroTitle: "GET THE\nGOOD GAMES.",
    heroDesc: "Digital games, creative software, and collectible loot. One stop for whatever you play next.",
    heroPrimaryCta: "Shop games",
    heroSecondaryCta: "Explore figures",
    promoEyebrow: "WEEKEND DROP / LIMITED CODE",
    promoTitle: "Use code PLAY10 for 10% off your cart",
    promoDesc: "Applies across video games, creative software licenses, and vinyl pop collectibles in demo checkout.",
    promoCode: "PLAY10",
    featuredCollections: [
      { id: "games", title: "Video games", status: "Published", description: "AAA releases, indies, and instant digital keys." },
      { id: "software", title: "Software", status: "Published", description: "Legitimate creative, 3D, and developer tools." },
      { id: "figures", title: "Pop figures", status: "Published", description: "Display-worthy vinyl figures for your desk." }
    ]
  };

  const DEFAULT_DISCOUNTS = [
    {
      id: "D101",
      name: "Welcome bonus",
      code: "PLAY10",
      type: "percent",
      value: 10,
      expires: "2027-01-31",
      usageLimit: 500,
      used: 76,
      status: "Active"
    },
    {
      id: "D102",
      name: "Collector weekend",
      code: "LOOT15",
      type: "percent",
      value: 15,
      expires: "2027-06-30",
      usageLimit: 250,
      used: 52,
      status: "Active"
    },
    {
      id: "D103",
      name: "New year sale",
      code: "NEWYEAR20",
      type: "percent",
      value: 20,
      expires: "2027-12-31",
      usageLimit: 200,
      used: 0,
      status: "Scheduled"
    },
    {
      id: "D104",
      name: "Arcade anniversary",
      code: "ARCADE5",
      type: "fixed",
      value: 5,
      expires: "2026-12-01",
      usageLimit: 100,
      used: 41,
      status: "Expired"
    }
  ];

  const DEFAULT_CUSTOMERS = [
    { id: "C301", name: "Jamie Chen", email: "jamie.chen@example.com", joined: "2025-11-04", lastOrder: "2026-12-27", orders: 8, spent: 312.94, status: "Active" },
    { id: "C302", name: "Alex Rivera", email: "alex.rivera@example.com", joined: "2026-01-18", lastOrder: "2026-12-26", orders: 6, spent: 271.82, status: "Active" },
    { id: "C303", name: "Morgan Lee", email: "morgan.lee@example.com", joined: "2026-02-22", lastOrder: "2026-12-25", orders: 5, spent: 185.87, status: "Active" },
    { id: "C304", name: "Jordan Park", email: "jordan.park@example.com", joined: "2026-04-09", lastOrder: "2026-12-24", orders: 4, spent: 152.88, status: "Active" },
    { id: "C305", name: "Sam Patel", email: "sam.patel@example.com", joined: "2026-05-14", lastOrder: "2026-12-23", orders: 3, spent: 122.91, status: "Active" },
    { id: "C306", name: "Casey Silva", email: "casey.silva@example.com", joined: "2026-07-02", lastOrder: "2026-12-22", orders: 2, spent: 84.96, status: "Active" },
    { id: "C307", name: "Taylor Kim", email: "taylor.kim@example.com", joined: "2026-09-11", lastOrder: "2026-12-21", orders: 2, spent: 72.97, status: "Active" },
    { id: "C308", name: "Riley Brooks", email: "riley.brooks@example.com", joined: "2026-11-30", lastOrder: "2026-12-20", orders: 1, spent: 29.98, status: "Active" }
  ];

  const DEFAULT_ORDERS = [
    {
      id: "#1052",
      customer: "Jamie Chen",
      email: "jamie.chen@example.com",
      date: "2026-12-27",
      items: [{ productId: "g-cp2077", name: "Cyberpunk 2077", qty: 1, price: 29.99 }],
      total: 29.99,
      paymentStatus: "Paid",
      status: "Delivered",
      coupon: null
    },
    {
      id: "#1051",
      customer: "Alex Rivera",
      email: "alex.rivera@example.com",
      date: "2026-12-26",
      items: [{ productId: "s-ps", name: "Adobe Photoshop", qty: 1, price: 22.99 }],
      total: 22.99,
      paymentStatus: "Paid",
      status: "Delivered",
      coupon: null
    },
    {
      id: "#1050",
      customer: "Morgan Lee",
      email: "morgan.lee@example.com",
      date: "2026-12-25",
      items: [{ productId: "f-spartan", name: "Spartan Vanguard Vinyl", qty: 1, price: 24.99 }],
      total: 24.99,
      paymentStatus: "Pending",
      status: "Processing",
      coupon: null
    },
    {
      id: "#1049",
      customer: "Jordan Park",
      email: "jordan.park@example.com",
      date: "2026-12-24",
      items: [{ productId: "g-elden", name: "Elden Ring", qty: 1, price: 41.99 }],
      total: 41.99,
      paymentStatus: "Paid",
      status: "Delivered",
      coupon: null
    },
    {
      id: "#1048",
      customer: "Sam Patel",
      email: "sam.patel@example.com",
      date: "2026-12-23",
      items: [{ productId: "f-vigilante", name: "Nocturnal Vigilante Vinyl", qty: 1, price: 22.99 }],
      total: 22.99,
      paymentStatus: "Refunded",
      status: "Cancelled",
      coupon: null
    },
    {
      id: "#1047",
      customer: "Casey Silva",
      email: "casey.silva@example.com",
      date: "2026-12-22",
      items: [{ productId: "g-bg3", name: "Baldur's Gate 3", qty: 1, price: 47.99 }],
      total: 47.99,
      paymentStatus: "Paid",
      status: "Shipped",
      coupon: null
    },
    {
      id: "#1046",
      customer: "Taylor Kim",
      email: "taylor.kim@example.com",
      date: "2026-12-21",
      items: [{ productId: "g-witcher3", name: "The Witcher 3: Wild Hunt", qty: 1, price: 14.99 }],
      total: 14.99,
      paymentStatus: "Paid",
      status: "Delivered",
      coupon: null
    },
    {
      id: "#1045",
      customer: "Riley Brooks",
      email: "riley.brooks@example.com",
      date: "2026-12-20",
      items: [{ productId: "g-hollow", name: "Hollow Knight", qty: 1, price: 14.99 }],
      total: 14.99,
      paymentStatus: "Paid",
      status: "Delivered",
      coupon: null
    }
  ];

  const DEFAULT_NOTIFICATIONS = [
    { id: "N1", title: "Low stock alert", body: "Nocturnal Vigilante Vinyl has 7 units left.", time: "12m ago", unread: true },
    { id: "N2", title: "New order #1052", body: "Jamie Chen purchased Cyberpunk 2077 ($29.99).", time: "1h ago", unread: true },
    { id: "N3", title: "Promo active", body: "PLAY10 has reached 76 redemptions.", time: "4h ago", unread: false }
  ];

  function ensureSeeded() {
    if (localStorage.getItem(KEYS.CONTENT) === null) safeWrite(KEYS.CONTENT, DEFAULT_CONTENT);
    if (localStorage.getItem(KEYS.DISCOUNTS) === null) safeWrite(KEYS.DISCOUNTS, DEFAULT_DISCOUNTS);
    if (localStorage.getItem(KEYS.CUSTOMERS) === null) safeWrite(KEYS.CUSTOMERS, DEFAULT_CUSTOMERS);
    if (localStorage.getItem(KEYS.ORDERS) === null) safeWrite(KEYS.ORDERS, DEFAULT_ORDERS);
    if (localStorage.getItem(KEYS.NOTIFICATIONS) === null) safeWrite(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    if (localStorage.getItem(KEYS.CART) === null) safeWrite(KEYS.CART, []);
    if (localStorage.getItem(KEYS.WISHLIST) === null) safeWrite(KEYS.WISHLIST, []);
    if (localStorage.getItem(KEYS.NEWSLETTER) === null) safeWrite(KEYS.NEWSLETTER, []);
    if (localStorage.getItem(KEYS.TICKETS) === null) safeWrite(KEYS.TICKETS, []);
    if (localStorage.getItem(KEYS.CUSTOMER_USERS) === null) safeWrite(KEYS.CUSTOMER_USERS, []);
  }

  function formatMoney(num) {
    const n = Number(num) || 0;
    return '$' + n.toFixed(2);
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Tiny optional retro arcade SFX using Web Audio API (no external files)
  const SFX = {
    isMuted() {
      return !!safeRead(KEYS.SOUND_MUTED, false);
    },
    toggleMute() {
      const next = !this.isMuted();
      safeWrite(KEYS.SOUND_MUTED, next);
      return next;
    },
    play(type) {
      if (this.isMuted()) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this._ctx) this._ctx = new AudioCtx();
        const ctx = this._ctx;
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'coin') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.setValueAtTime(990, now + 0.055);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.start(now);
          osc.stop(now + 0.16);
        } else if (type === 'add') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc.start(now);
          osc.stop(now + 0.14);
        } else if (type === 'hit') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(65, now + 0.2);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.22);
        } else if (type === 'start') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(554, now + 0.07);
          osc.frequency.setValueAtTime(659, now + 0.14);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.start(now);
          osc.stop(now + 0.28);
        }
      } catch (e) {
        // Ignore audio errors on restricted devices
      }
    }
  };

  ensureSeeded();

  global.GGStorage = {
    KEYS,
    get: safeRead,
    set: safeWrite,
    formatMoney,
    formatDate,
    todayISO,
    escapeHTML,
    SFX,
    getContent: () => safeRead(KEYS.CONTENT, DEFAULT_CONTENT),
    setContent: (c) => safeWrite(KEYS.CONTENT, c),
    getOrders: () => safeRead(KEYS.ORDERS, DEFAULT_ORDERS),
    setOrders: (o) => safeWrite(KEYS.ORDERS, o),
    getCustomers: () => safeRead(KEYS.CUSTOMERS, DEFAULT_CUSTOMERS),
    setCustomers: (c) => safeWrite(KEYS.CUSTOMERS, c),
    getDiscounts: () => safeRead(KEYS.DISCOUNTS, DEFAULT_DISCOUNTS),
    setDiscounts: (d) => safeWrite(KEYS.DISCOUNTS, d),
    getNotifications: () => safeRead(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS),
    setNotifications: (n) => safeWrite(KEYS.NOTIFICATIONS, n),
    pushNotification(title, body) {
      const list = this.getNotifications();
      list.unshift({ id: 'N' + Date.now(), title, body, time: 'Just now', unread: true });
      this.setNotifications(list.slice(0, 15));
    },
    getNewsletter: () => safeRead(KEYS.NEWSLETTER, []),
    addNewsletter(email) {
      const list = this.getNewsletter();
      if (!list.some((x) => x.email.toLowerCase() === email.toLowerCase())) {
        list.unshift({ email, date: todayISO() });
        safeWrite(KEYS.NEWSLETTER, list);
      }
    },
    getTickets: () => safeRead(KEYS.TICKETS, []),
    addTicket(ticket) {
      const list = this.getTickets();
      list.unshift({ id: 'T' + Math.floor(1000 + Math.random() * 9000), date: todayISO(), status: 'Open', ...ticket });
      safeWrite(KEYS.TICKETS, list);
    }
  };
})(window);
