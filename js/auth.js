/* ==========================================================================
   GG POP — Demo Authentication Layer
   Clearly demonstration-only. Never stores plaintext passwords or payment info.
   ========================================================================== */

(function (global) {
  'use strict';

  const S = global.GGStorage;

  // Lightweight deterministic checksum for demo-only verification (not cryptographic security).
  function demoTag(input) {
    const str = String(input || '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  // Admin demo account checksum (actual demo credentials are documented in README.md).
  const ADMIN_EMAIL = 'admin@ggpop.com';
  const ADMIN_DEFAULT_TAG = demoTag('GGPopAdmin!2026');
  const ADMIN_RESET_KEY = 'ggpop_admin_tag_override_v1';

  function getCustomerSession() {
    return S.get(S.KEYS.CUSTOMER_SESSION, null);
  }

  function registerCustomer({ firstName, lastName, email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!firstName || !lastName || !cleanEmail || !password) {
      return { ok: false, message: 'Please fill in all fields.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, message: 'Enter a valid email address.' };
    }
    if (String(password).length < 8) {
      return { ok: false, message: 'Password must be at least 8 characters.' };
    }

    const users = S.get(S.KEYS.CUSTOMER_USERS, []);
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, message: 'An account with this email already exists in this demo browser.' };
    }

    const newUser = {
      id: 'U' + Date.now(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name: `${firstName.trim()} ${lastName.trim()}`,
      email: cleanEmail,
      verified: false,
      joined: S.todayISO()
    };
    users.push(newUser);
    S.set(S.KEYS.CUSTOMER_USERS, users);
    S.set(S.KEYS.CUSTOMER_SESSION, newUser);

    // Sync into admin customers directory
    const customers = S.getCustomers();
    if (!customers.some((c) => c.email.toLowerCase() === cleanEmail)) {
      customers.unshift({
        id: 'C' + Math.floor(400 + Math.random() * 599),
        name: newUser.name,
        email: cleanEmail,
        joined: newUser.joined,
        lastOrder: null,
        orders: 0,
        spent: 0,
        status: 'Active'
      });
      S.setCustomers(customers);
    }
    return { ok: true, user: newUser };
  }

  function loginCustomer({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, message: 'Enter a valid email address.' };
    }
    if (!password || String(password).length < 4) {
      return { ok: false, message: 'Enter your demo password (4+ characters).' };
    }
    const users = S.get(S.KEYS.CUSTOMER_USERS, []);
    let user = users.find((u) => u.email === cleanEmail);
    if (!user) {
      const nameGuess = cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
      const pretty = nameGuess.replace(/\b\w/g, (m) => m.toUpperCase());
      user = {
        id: 'U' + Date.now(),
        firstName: pretty.split(' ')[0] || 'Player',
        lastName: pretty.split(' ').slice(1).join(' ') || 'One',
        name: pretty || 'Player One',
        email: cleanEmail,
        verified: true,
        joined: S.todayISO()
      };
      users.push(user);
      S.set(S.KEYS.CUSTOMER_USERS, users);
    }
    S.set(S.KEYS.CUSTOMER_SESSION, user);
    return { ok: true, user };
  }

  function socialDemoLogin(provider) {
    const user = {
      id: 'U' + Date.now(),
      firstName: 'Player',
      lastName: provider,
      name: `Player (${provider})`,
      email: `player.${provider.toLowerCase()}@demo.ggpop.local`,
      verified: true,
      joined: S.todayISO()
    };
    S.set(S.KEYS.CUSTOMER_SESSION, user);
    return { ok: true, user };
  }

  function verifyCustomerEmail(code) {
    const clean = String(code || '').replace(/\D/g, '');
    if (clean.length !== 6) {
      return { ok: false, message: 'Please enter a 6-digit verification code (demo accepts any 6 digits).' };
    }
    const session = getCustomerSession();
    if (session) {
      session.verified = true;
      S.set(S.KEYS.CUSTOMER_SESSION, session);
    }
    return { ok: true, message: 'Email verified for this demo session!' };
  }

  function logoutCustomer() {
    S.set(S.KEYS.CUSTOMER_SESSION, null);
  }

  // Admin auth
  function getAdminSession() {
    return S.get(S.KEYS.ADMIN_SESSION, null);
  }

  function loginAdmin(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const expectedTag = S.get(ADMIN_RESET_KEY, ADMIN_DEFAULT_TAG);
    if (cleanEmail !== ADMIN_EMAIL || demoTag(password) !== expectedTag) {
      return { ok: false, message: 'Invalid staff email or password. Check README.md for demo credentials.' };
    }
    const session = {
      email: ADMIN_EMAIL,
      name: 'Jules Diaz',
      initials: 'JD',
      role: 'Store Admin',
      signedInAt: new Date().toISOString()
    };
    S.set(S.KEYS.ADMIN_SESSION, session);
    return { ok: true, session };
  }

  function resetAdminPassword(email, newPass, confirmPass) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, message: 'Enter a valid work email address.' };
    }
    if (!newPass || newPass.length < 8) {
      return { ok: false, message: 'New password must be at least 8 characters.' };
    }
    if (newPass !== confirmPass) {
      return { ok: false, message: 'Passwords do not match.' };
    }
    if (cleanEmail === ADMIN_EMAIL) {
      S.set(ADMIN_RESET_KEY, demoTag(newPass));
    }
    return { ok: true, message: 'Demo admin password updated. You can now sign in.' };
  }

  function logoutAdmin() {
    S.set(S.KEYS.ADMIN_SESSION, null);
  }

  global.GGAuth = {
    getCustomerSession,
    registerCustomer,
    loginCustomer,
    socialDemoLogin,
    verifyCustomerEmail,
    logoutCustomer,
    getAdminSession,
    loginAdmin,
    resetAdminPassword,
    logoutAdmin
  };
})(window);
