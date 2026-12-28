/* ==========================================================================
   GG POP — Connected Admin Dashboard
   Manages the SAME LocalStorage product catalog, orders, customers,
   inventory, discount coupons, and storefront hero/promo content as index.html.
   ========================================================================== */

(function () {
  'use strict';

  const S = window.GGStorage;
  const P = window.GGProducts;
  const A = window.GGAuth;
  const esc = S.escapeHTML;

  const app = document.getElementById('adminApp');
  const modalBackdrop = document.getElementById('adminModalBackdrop');
  const modalEl = document.getElementById('adminModal');

  const state = {
    view: 'overview', // overview | orders | products | customers | inventory | discounts | content | analytics | settings | help | 404
    authView: 'signin', // signin | reset
    prodCollection: 'all',
    prodQuery: '',
    orderFilter: 'ALL',
    orderQuery: '',
    custQuery: '',
    searchQuery: '',
    sidebarOpen: false,
    notifOpen: false
  };

  function toast(msg) {
    const stack = document.getElementById('adminToastStack');
    const el = document.createElement('div');
    el.className = 'a-toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, 2600);
  }

  function statusPill(label) {
    const l = String(label || '').toLowerCase();
    let cls = 'pill-violet';
    if (['paid', 'active', 'delivered', 'in stock', 'published'].includes(l)) cls = 'pill-green';
    else if (['pending', 'processing', 'low stock', 'scheduled', 'shipped'].includes(l)) cls = 'pill-amber';
    else if (['refunded', 'cancelled', 'out of stock', 'suspended'].includes(l)) cls = 'pill-red';
    return `<span class="status-pill ${cls}">${esc(label)}</span>`;
  }

  function openModal(title, bodyHTML, footHTML) {
    modalEl.innerHTML = `
      <div class="a-modal-head">
        <h3>${esc(title)}</h3>
        <button class="a-btn a-btn-outline a-btn-sm" type="button" id="closeAdminModal">✕</button>
      </div>
      <div class="a-modal-body">${bodyHTML}</div>
      ${footHTML ? `<div class="a-modal-foot">${footHTML}</div>` : ''}
    `;
    modalBackdrop.classList.add('open');
    document.getElementById('closeAdminModal').addEventListener('click', closeModal);
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
  }

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  /* ---------------- Auth & 404 Screens ---------------- */

  function renderAuthScreen() {
    const isReset = state.authView === 'reset';
    app.innerHTML = `
      <div class="admin-auth-screen">
        <div class="admin-auth-card">
          <div class="admin-auth-brand">
            <img src="assets/characters/ggpop-mascot.svg" alt="GG POP" />
            <span>GG POP</span>
          </div>
          <p class="admin-eyebrow">ADMIN CONSOLE / SECURE ACCESS</p>
          <h1>${isReset ? 'Reset your password' : 'Sign in to GG POP'}</h1>
          <p class="admin-auth-sub">${isReset ? 'Choose a new demo password for your staff account.' : 'Use your staff account to manage the store.'}</p>
          <div id="adminAuthFeedback" class="a-feedback"></div>
          ${isReset ? `
            <form id="adminResetForm">
              <div class="a-group"><label for="arEmail">Work email</label><input id="arEmail" class="a-input" type="email" placeholder="name@ggpop.com" required /></div>
              <div class="a-group"><label for="arPass">New password</label><input id="arPass" class="a-input" type="password" minlength="8" placeholder="At least 8 characters" required /></div>
              <div class="a-group"><label for="arConfirm">Confirm new password</label><input id="arConfirm" class="a-input" type="password" minlength="8" placeholder="Repeat password" required /></div>
              <button class="a-btn a-btn-primary a-btn-block" type="submit" style="margin-top:8px;">Update password →</button>
              <div style="margin-top:14px;"><button class="a-link" type="button" id="backToSignInBtn">← Back to sign in</button></div>
            </form>
          ` : `
            <form id="adminLoginForm">
              <div class="a-group"><label for="alEmail">Work email</label><input id="alEmail" class="a-input" type="email" placeholder="name@ggpop.com" required /></div>
              <div class="a-group"><label for="alPass">Password</label><input id="alPass" class="a-input" type="password" placeholder="••••••••••" required /></div>
              <button class="a-btn a-btn-primary a-btn-block" type="submit" style="margin-top:8px;">Sign in →</button>
              <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
                <button class="a-link" type="button" id="goResetBtn">Forgot password?</button>
                <a class="a-link" href="index.html">← Storefront</a>
              </div>
            </form>
          `}
        </div>
      </div>
    `;

    const lf = document.getElementById('adminLoginForm');
    if (lf) {
      lf.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = A.loginAdmin(document.getElementById('alEmail').value, document.getElementById('alPass').value);
        if (!res.ok) {
          const fb = document.getElementById('adminAuthFeedback');
          fb.className = 'a-feedback show error';
          fb.textContent = res.message;
          return;
        }
        toast('Welcome to GG POP Admin!');
        render();
      });
    }
    const rf = document.getElementById('adminResetForm');
    if (rf) {
      rf.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = A.resetAdminPassword(
          document.getElementById('arEmail').value,
          document.getElementById('arPass').value,
          document.getElementById('arConfirm').value
        );
        const fb = document.getElementById('adminAuthFeedback');
        fb.className = `a-feedback show ${res.ok ? 'success' : 'error'}`;
        fb.textContent = res.message;
      });
    }
    const goReset = document.getElementById('goResetBtn');
    if (goReset) goReset.addEventListener('click', () => { state.authView = 'reset'; render(); });
    const backBtn = document.getElementById('backToSignInBtn');
    if (backBtn) backBtn.addEventListener('click', () => { state.authView = 'signin'; render(); });
  }

  function render404() {
    app.innerHTML = `
      <div class="admin-auth-screen">
        <div class="admin-auth-card">
          <div class="admin-auth-brand">
            <img src="assets/characters/ggpop-mascot.svg" alt="GG POP" />
            <span>GG POP</span>
          </div>
          <p class="admin-eyebrow">ADMIN CONSOLE / ERROR</p>
          <div class="admin-404-banner">404</div>
          <h1>Page not found</h1>
          <p class="admin-auth-sub">This page may have moved or no longer exists.</p>
          <button class="a-btn a-btn-primary a-btn-block" type="button" id="returnDashBtn">Return to dashboard →</button>
        </div>
      </div>
    `;
    document.getElementById('returnDashBtn').addEventListener('click', () => {
      state.view = 'overview';
      window.location.hash = '#overview';
      render();
    });
  }

  /* ---------------- Icons ---------------- */

  const ICONS = {
    overview: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>',
    products: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/></svg>',
    customers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>',
    inventory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 3H8l-2 4h12l-2-4zM12 12v5M9.5 14.5h5"/></svg>',
    discounts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><circle cx="7" cy="7" r="1.5" fill="currentColor"/></svg>',
    content: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
    analytics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>'
  };

  /* ---------------- Charts & Views ---------------- */

  function buildRevenueChartSVG(orders) {
    // Combine baseline historical curve + real order totals
    const points = [420, 610, 540, 890, 760, 1120, 980, 1340, 1180, 1520, 1410, 1680];
    const extra = orders.slice(0, 6).reduce((s, o) => s + Number(o.total || 0), 0);
    points[points.length - 1] = Math.round(points[points.length - 1] + extra * 1.4);

    const w = 780, h = 210, padX = 40, padY = 22;
    const maxV = Math.max(2000, ...points) * 1.1;
    const stepX = (w - padX * 2) / (points.length - 1);
    const coords = points.map((v, i) => [
      padX + i * stepX,
      h - padY - (v / maxV) * (h - padY * 2)
    ]);
    const lineD = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${coords[coords.length - 1][0].toFixed(1)},${h - padY} L${padX},${h - padY} Z`;
    const labels = ['DEC 1', 'DEC 6', 'DEC 11', 'DEC 16', 'DEC 21', 'DEC 27'];

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" aria-label="Net sales over time">
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6032D8" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#6032D8" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${[0.25, 0.5, 0.75, 1].map((f) => {
          const y = h - padY - f * (h - padY * 2);
          return `<line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="#EAE5F4" stroke-width="1"/>
                  <text x="6" y="${y + 4}" font-size="10" fill="#797092" font-family="monospace">$${Math.round(maxV * f / 100) / 10}k</text>`;
        }).join('')}
        <path d="${areaD}" fill="url(#revGrad)"/>
        <path d="${lineD}" fill="none" stroke="#6032D8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
        ${coords.map(([x, y], i) => `
          <circle cx="${x}" cy="${y}" r="${i === coords.length - 1 ? 5.5 : 3}" fill="${i === coords.length - 1 ? '#6032D8' : '#FFFFFF'}" stroke="#6032D8" stroke-width="2">
            <title>Sales: $${points[i]}</title>
          </circle>
        `).join('')}
        ${labels.map((lb, i) => `
          <text x="${padX + i * ((w - padX * 2) / (labels.length - 1))}" y="${h - 4}" text-anchor="middle" font-size="10" fill="#797092" font-family="monospace">${lb}</text>
        `).join('')}
      </svg>
    `;
  }

  function exportCSV(filename, rows) {
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${filename}`);
  }

  function viewOverview() {
    const orders = S.getOrders();
    const products = P.getAll();
    const customers = S.getCustomers();
    const paidOrders = orders.filter((o) => o.paymentStatus !== 'Refunded');
    const liveRevenue = paidOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const displayRev = 18200 + liveRevenue;
    const avgVal = paidOrders.length ? liveRevenue / paidOrders.length : 0;
    const lowStock = products.filter((p) => p.stock <= 10 && p.status !== 'Archived');

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Overview</h1>
          <p>Sales, fulfillment, and catalog activity at a glance.</p>
        </div>
        <div style="display:flex;gap:10px;">
          <a class="a-btn a-btn-outline" href="index.html" target="_blank">Preview storefront ↗</a>
          <button class="a-btn a-btn-primary" type="button" data-open-prod-modal="new">Add product +</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span>Net sales</span><span>↗</span></div>
          <div class="kpi-value">$${Math.round(displayRev).toLocaleString()}</div>
          <div class="kpi-delta">+12.4% vs. prior period</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span>Orders</span><span>▤</span></div>
          <div class="kpi-value">${634 + orders.length}</div>
          <div class="kpi-delta">${orders.length} live demo orders</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span>Customers</span><span>◇</span></div>
          <div class="kpi-value">${customers.length}</div>
          <div class="kpi-delta">+6.8% vs. prior period</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span>Total products</span><span>◉</span></div>
          <div class="kpi-value">${products.length}</div>
          <div class="kpi-delta ${lowStock.length ? 'warn' : ''}">Avg order ${S.formatMoney(avgVal)} · ${lowStock.length} low stock</div>
        </div>
      </div>

      <div class="a-card">
        <div class="a-card-head">
          <div>
            <h2>Net sales over time</h2>
            <p>Daily sales in USD (demo baseline + live LocalStorage orders)</p>
          </div>
          <span class="status-pill pill-violet">● Net sales</span>
        </div>
        <div class="a-card-body">
          <div class="chart-wrap">${buildRevenueChartSVG(orders)}</div>
        </div>
      </div>

      <div class="overview-split">
        <div class="a-card" style="margin:0;">
          <div class="a-card-head">
            <h2>Recent orders</h2>
            <button class="a-btn a-btn-outline a-btn-sm" type="button" data-nav-view="orders">View all →</button>
          </div>
          <div class="table-scroll">
            <table class="a-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Payment</th><th>Total</th></tr></thead>
              <tbody>
                ${orders.slice(0, 5).map((o) => `
                  <tr>
                    <td><span class="sku-id">${esc(o.id)}</span></td>
                    <td><strong>${esc(o.customer)}</strong></td>
                    <td>${S.formatDate(o.date)}</td>
                    <td>${statusPill(o.paymentStatus)}</td>
                    <td><strong>${S.formatMoney(o.total)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="a-card" style="margin:0;">
          <div class="a-card-head">
            <h2>Low inventory alerts</h2>
            <button class="a-btn a-btn-outline a-btn-sm" type="button" data-nav-view="inventory">Manage →</button>
          </div>
          <div class="a-card-body">
            ${lowStock.length ? lowStock.map((p) => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border);">
                <div class="prod-cell">
                  <img class="prod-thumb ${p.type === 'software' ? 'is-software' : ''}" src="${esc(p.image)}" alt="" onerror="this.onerror=null;this.src='${esc(P.getFallbackFor(p.type))}';" />
                  <div>
                    <div style="font-size:13px;">${esc(p.name)}</div>
                    <div style="font-size:11px;color:var(--ink-muted);">${esc(p.sku)}</div>
                  </div>
                </div>
                ${statusPill(p.stock <= 0 ? 'Out of stock' : `${p.stock} left`)}
              </div>
            `).join('') : '<p style="color:var(--ink-muted);margin:0;">All products are well stocked!</p>'}
          </div>
        </div>
      </div>

      <div class="overview-split" style="margin-top:20px;">
        <div class="a-card" style="margin:0;">
          <div class="a-card-head"><h2>Best-selling products</h2></div>
          <div class="table-scroll">
            <table class="a-table">
              <thead><tr><th>Product</th><th>Type</th><th>Rating</th><th>Price</th></tr></thead>
              <tbody>
                ${products.slice().sort((a, b) => (b.reviews || 0) - (a.reviews || 0)).slice(0, 4).map((p) => `
                  <tr>
                    <td><div class="prod-cell"><img class="prod-thumb ${p.type === 'software' ? 'is-software' : ''}" src="${esc(p.image)}" alt="" onerror="this.onerror=null;this.src='${esc(P.getFallbackFor(p.type))}';" />${esc(p.name)}</div></td>
                    <td>${esc(p.type)}</td>
                    <td>★ ${Number(p.rating).toFixed(1)}</td>
                    <td><strong>${S.formatMoney(p.price)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="a-card" style="margin:0;">
          <div class="a-card-head"><h2>Latest customers</h2></div>
          <div class="table-scroll">
            <table class="a-table">
              <thead><tr><th>Customer</th><th>Orders</th><th>Spent</th></tr></thead>
              <tbody>
                ${customers.slice(0, 4).map((c) => `
                  <tr>
                    <td><strong>${esc(c.name)}</strong><div style="font-size:11px;color:var(--ink-muted);">${esc(c.email)}</div></td>
                    <td>${c.orders}</td>
                    <td><strong>${S.formatMoney(c.spent)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function viewProducts() {
    let list = P.getAll();
    if (state.prodCollection === 'game') list = list.filter((p) => p.type === 'game');
    else if (state.prodCollection === 'software') list = list.filter((p) => p.type === 'software');
    else if (state.prodCollection === 'figure') list = list.filter((p) => p.type === 'figure');
    else if (state.prodCollection === 'draft') list = list.filter((p) => p.status === 'Draft');
    else if (state.prodCollection === 'archived') list = list.filter((p) => p.status === 'Archived');

    const q = (state.prodQuery || state.searchQuery).trim().toLowerCase();
    if (q) list = list.filter((p) => `${p.name} ${p.sku} ${p.category} ${p.type}`.toLowerCase().includes(q));

    const cols = [
      ['all', 'All products'],
      ['game', 'Video games'],
      ['software', 'Software'],
      ['figure', 'Pop figures'],
      ['draft', 'Drafts'],
      ['archived', 'Archived']
    ];

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Products</h1>
          <p>Maintain your digital catalog and collectible listings. Changes sync immediately to index.html.</p>
        </div>
        <div style="display:flex;gap:10px;">
          <button class="a-btn a-btn-outline" type="button" id="exportProductsBtn">Export ↓</button>
          <button class="a-btn a-btn-primary" type="button" data-open-prod-modal="new">Add product +</button>
        </div>
      </div>

      <div class="products-layout">
        <div class="collections-card">
          <h3>Collections</h3>
          ${cols.map(([id, label]) => `
            <button class="col-btn ${state.prodCollection === id ? 'active' : ''}" type="button" data-prod-col="${id}">${label}</button>
          `).join('')}
        </div>

        <div class="a-card" style="margin:0;">
          <div class="a-card-head">
            <input id="prodSearchInput" class="a-input" style="max-width:280px;" type="search" placeholder="Search products or SKU..." value="${esc(state.prodQuery)}" />
            <span style="font-size:12.5px;color:var(--ink-muted);">Showing ${list.length} listings</span>
          </div>
          <div class="table-scroll">
            <table class="a-table">
              <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                ${list.map((p) => `
                  <tr>
                    <td><span class="sku-id">${esc(p.sku)}</span></td>
                    <td>
                      <div class="prod-cell">
                        <img class="prod-thumb ${p.type === 'software' ? 'is-software' : ''}" src="${esc(p.image)}" alt="" onerror="this.onerror=null;this.src='${esc(P.getFallbackFor(p.type))}';" />
                        <span>${esc(p.name)}</span>
                      </div>
                    </td>
                    <td>${esc(p.category)}</td>
                    <td><strong>${Number(p.price) === 0 ? 'FREE' : S.formatMoney(p.price)}</strong>${p.discount ? `<div style="font-size:11px;color:var(--green-ink);">-${p.discount}%</div>` : ''}</td>
                    <td>${statusPill(p.status)}</td>
                    <td>${p.stock}</td>
                    <td style="white-space:nowrap;">
                      <button class="a-btn a-btn-outline a-btn-sm" type="button" data-open-prod-modal="${esc(p.id)}">Edit</button>
                      <button class="a-btn a-btn-danger a-btn-sm" type="button" data-delete-prod="${esc(p.id)}">Delete</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="table-foot"><span>Showing ${list.length} results</span><span>Synced via LocalStorage</span></div>
        </div>
      </div>
    `;
  }

  function viewOrders() {
    let orders = S.getOrders();
    if (state.orderFilter !== 'ALL') {
      orders = orders.filter((o) => o.paymentStatus === state.orderFilter || o.status === state.orderFilter);
    }
    const q = (state.orderQuery || state.searchQuery).trim().toLowerCase();
    if (q) orders = orders.filter((o) => `${o.id} ${o.customer} ${o.email} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase().includes(q));

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Orders</h1>
          <p>Track purchases, demo payments, and fulfillment status.</p>
        </div>
        <button class="a-btn a-btn-outline" type="button" id="exportOrdersBtn">Export ↓</button>
      </div>

      <div class="toolbar-row">
        <input id="orderSearchInput" class="a-input" style="max-width:240px;" type="search" placeholder="Search order ID or customer..." value="${esc(state.orderQuery)}" />
        ${['ALL', 'Paid', 'Pending', 'Refunded', 'Processing', 'Shipped', 'Delivered'].map((f) => `
          <button class="a-btn a-btn-sm ${state.orderFilter === f ? 'a-btn-primary' : 'a-btn-outline'}" type="button" data-order-filter="${f}">${f === 'ALL' ? 'All orders' : f}</button>
        `).join('')}
      </div>

      <div class="a-card">
        <div class="table-scroll">
          <table class="a-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Products</th><th>Date</th><th>Payment</th><th>Fulfillment</th><th>Total</th><th>Actions</th></tr></thead>
            <tbody>
              ${orders.map((o) => `
                <tr>
                  <td><span class="sku-id">${esc(o.id)}</span></td>
                  <td><strong>${esc(o.customer)}</strong><div style="font-size:11px;color:var(--ink-muted);">${esc(o.email)}</div></td>
                  <td>${esc(o.items.map((i) => `${i.name} ×${i.qty}`).join(', '))}</td>
                  <td>${S.formatDate(o.date)}</td>
                  <td>${statusPill(o.paymentStatus)}</td>
                  <td>${statusPill(o.status)}</td>
                  <td><strong>${S.formatMoney(o.total)}</strong></td>
                  <td style="white-space:nowrap;">
                    <button class="a-btn a-btn-outline a-btn-sm" type="button" data-view-order="${esc(o.id)}">Manage</button>
                    <button class="a-btn a-btn-danger a-btn-sm" type="button" data-delete-order="${esc(o.id)}">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span>Showing ${orders.length} orders</span></div>
      </div>
    `;
  }

  function viewCustomers() {
    let list = S.getCustomers();
    const q = (state.custQuery || state.searchQuery).trim().toLowerCase();
    if (q) list = list.filter((c) => `${c.name} ${c.email} ${c.id}`.toLowerCase().includes(q));

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Customers</h1>
          <p>View customer activity and demo purchase history.</p>
        </div>
        <button class="a-btn a-btn-outline" type="button" id="exportCustomersBtn">Export ↓</button>
      </div>
      <div class="a-card">
        <div class="a-card-head">
          <h2>Customer directory</h2>
          <input id="custSearchInput" class="a-input" style="max-width:250px;" type="search" placeholder="Search customers..." value="${esc(state.custQuery)}" />
        </div>
        <div class="table-scroll">
          <table class="a-table">
            <thead><tr><th>ID</th><th>Customer</th><th>Email</th><th>Joined</th><th>Orders</th><th>Total spent</th><th>Status</th><th></th></tr></thead>
            <tbody>
              ${list.map((c) => `
                <tr>
                  <td><span class="sku-id">${esc(c.id)}</span></td>
                  <td><strong>${esc(c.name)}</strong></td>
                  <td>${esc(c.email)}</td>
                  <td>${S.formatDate(c.joined)}</td>
                  <td>${c.orders}</td>
                  <td><strong>${S.formatMoney(c.spent)}</strong></td>
                  <td>${statusPill(c.status)}</td>
                  <td><button class="a-btn a-btn-outline a-btn-sm" type="button" data-toggle-cust="${esc(c.id)}">${c.status === 'Active' ? 'Suspend' : 'Activate'}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span>Showing ${list.length} customers</span></div>
      </div>
    `;
  }

  function viewInventory() {
    const prods = P.getAll().filter((p) => p.status !== 'Archived');
    const digital = prods.filter((p) => p.type !== 'figure');
    const physical = prods.filter((p) => p.type === 'figure');
    const invStatus = (stock) => stock <= 0 ? 'Out of stock' : stock <= 10 ? 'Low stock' : 'In stock';

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Inventory</h1>
          <p>Monitor digital keys, software licenses, and physical pop figure stock.</p>
        </div>
      </div>

      <div class="a-card">
        <div class="a-card-head"><h2>Digital licenses</h2><span style="font-size:12.5px;color:var(--ink-muted);">${digital.length} SKUs</span></div>
        <div class="table-scroll">
          <table class="a-table">
            <thead><tr><th>SKU</th><th>Product</th><th>License type</th><th>Available</th><th>Reserved</th><th>Status</th><th>Adjust</th></tr></thead>
            <tbody>
              ${digital.map((p) => `
                <tr>
                  <td><span class="sku-id">${esc(p.sku)}</span></td>
                  <td><strong>${esc(p.name)}</strong></td>
                  <td>${esc(p.licenseType)}</td>
                  <td>${p.stock}</td>
                  <td>${p.reserved || 0}</td>
                  <td>${statusPill(invStatus(p.stock))}</td>
                  <td style="white-space:nowrap;">
                    <button class="a-btn a-btn-outline a-btn-sm" type="button" data-stock-delta="${esc(p.id)}:-5">-5</button>
                    <button class="a-btn a-btn-outline a-btn-sm" type="button" data-stock-delta="${esc(p.id)}:+10">+10</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="a-card">
        <div class="a-card-head"><h2>Physical inventory (Pop figures)</h2><span style="font-size:12.5px;color:var(--ink-muted);">${physical.length} SKUs</span></div>
        <div class="table-scroll">
          <table class="a-table">
            <thead><tr><th>SKU</th><th>Product</th><th>Collection</th><th>Available</th><th>Reserved</th><th>Status</th><th>Adjust</th></tr></thead>
            <tbody>
              ${physical.map((p) => `
                <tr>
                  <td><span class="sku-id">${esc(p.sku)}</span></td>
                  <td><div class="prod-cell"><img class="prod-thumb" src="${esc(p.image)}" alt="" onerror="this.onerror=null;this.src='${esc(P.getFallbackFor('figure'))}';" />${esc(p.name)}</div></td>
                  <td>${esc(p.collection || p.category)}</td>
                  <td>${p.stock}</td>
                  <td>${p.reserved || 0}</td>
                  <td>${statusPill(invStatus(p.stock))}</td>
                  <td style="white-space:nowrap;">
                    <button class="a-btn a-btn-outline a-btn-sm" type="button" data-stock-delta="${esc(p.id)}:-1">-1</button>
                    <button class="a-btn a-btn-outline a-btn-sm" type="button" data-stock-delta="${esc(p.id)}:+5">+5</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function viewDiscounts() {
    const list = S.getDiscounts();
    const active = list.filter((d) => d.status === 'Active').length;
    const sched = list.filter((d) => d.status === 'Scheduled').length;
    const used = list.reduce((s, d) => s + Number(d.used || 0), 0);

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Discounts</h1>
          <p>Create coupon codes usable instantly in the storefront demo checkout.</p>
        </div>
        <button class="a-btn a-btn-primary" type="button" data-open-coupon-modal="new">Create discount +</button>
      </div>

      <div class="kpi-grid cols-3">
        <div class="kpi-card"><div class="kpi-top">Active promotions</div><div class="kpi-value">${String(active).padStart(2, '0')}</div></div>
        <div class="kpi-card"><div class="kpi-top">Scheduled</div><div class="kpi-value">${String(sched).padStart(2, '0')}</div></div>
        <div class="kpi-card"><div class="kpi-top">Redemptions</div><div class="kpi-value">${used}</div></div>
      </div>

      <div class="a-card">
        <div class="a-card-head"><h2>Discount codes</h2></div>
        <div class="table-scroll">
          <table class="a-table">
            <thead><tr><th>Code</th><th>Promotion</th><th>Discount</th><th>Expires</th><th>Used / Limit</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${list.map((d) => `
                <tr>
                  <td><span class="sku-id">${esc(d.code)}</span></td>
                  <td><strong>${esc(d.name)}</strong></td>
                  <td>${d.type === 'percent' ? `${d.value}% off` : `${S.formatMoney(d.value)} off`}</td>
                  <td>${S.formatDate(d.expires)}</td>
                  <td>${d.used} / ${d.usageLimit || '∞'}</td>
                  <td>${statusPill(d.status)}</td>
                  <td style="white-space:nowrap;">
                    <button class="a-btn a-btn-outline a-btn-sm" type="button" data-open-coupon-modal="${esc(d.id)}">Edit</button>
                    <button class="a-btn a-btn-danger a-btn-sm" type="button" data-delete-coupon="${esc(d.id)}">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function viewContent() {
    const content = S.getContent();
    const games = P.getActiveByType('game');
    const soft = P.getActiveByType('software');
    const figs = P.getActiveByType('figure');
    const samples = [
      { id: 'games', title: 'Video games', img: games[0] ? games[0].image : P.FALLBACKS.game, count: games.length },
      { id: 'software', title: 'Software', img: soft[0] ? soft[0].image : P.FALLBACKS.software, count: soft.length, isSoft: true },
      { id: 'figures', title: 'Pop figures', img: figs[0] ? figs[0].image : P.FALLBACKS.figure, count: figs.length }
    ];

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Store content</h1>
          <p>Manage homepage hero messaging, promotional banners, and featured collections.</p>
        </div>
        <a class="a-btn a-btn-outline" href="index.html" target="_blank">Preview storefront ↗</a>
      </div>

      <div class="content-hero-preview">
        <div>
          <span style="font-family:var(--font-mono);font-size:10px;font-weight:800;color:var(--lime);letter-spacing:0.08em;">${esc(content.heroEyebrow)}</span>
          <h2>${esc(content.heroTitle).replace(/\n/g, ' ')}</h2>
          <p>${esc(content.heroDesc)}</p>
          <button class="a-btn a-btn-lime" type="button" id="editHeroBtn">Edit hero &amp; banner ↗</button>
        </div>
        <img src="assets/characters/ggpop-mascot-wave.svg" alt="Mascot" />
      </div>

      <div class="collections-grid">
        ${samples.map((s) => `
          <div class="collection-tile">
            <img src="${esc(s.img)}" alt="${esc(s.title)}" style="${s.isSoft ? 'object-fit:contain;padding:24px;' : ''}" onerror="this.onerror=null;this.src='${esc(P.FALLBACKS[s.id === 'games' ? 'game' : s.id === 'software' ? 'software' : 'figure'])}';" />
            <h3>${esc(s.title)}</h3>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;">
              ${statusPill('Published')}
              <span style="font-size:12px;color:var(--ink-muted);">${s.count} items</span>
            </div>
            <button class="a-btn a-btn-outline a-btn-sm" style="margin-top:12px;" type="button" data-manage-col="${s.id === 'games' ? 'game' : s.id === 'software' ? 'software' : 'figure'}">Manage collection ↗</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function viewAnalytics() {
    const prods = P.getAll();
    const byType = ['game', 'software', 'figure'].map((t) => ({
      type: t === 'game' ? 'Video Games' : t === 'software' ? 'Software' : 'Pop Figures',
      count: prods.filter((p) => p.type === t).length,
      stock: prods.filter((p) => p.type === t).reduce((s, p) => s + Number(p.stock || 0), 0)
    }));
    const newsletter = S.getNewsletter();
    const tickets = S.getTickets();

    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Analytics</h1>
          <p>Catalog mix, newsletter signups, and support queue.</p>
        </div>
      </div>
      <div class="kpi-grid cols-3">
        ${byType.map((b) => `<div class="kpi-card"><div class="kpi-top">${b.type}</div><div class="kpi-value">${b.count}</div><div class="kpi-delta">${b.stock} units / keys in stock</div></div>`).join('')}
      </div>
      <div class="overview-split">
        <div class="a-card" style="margin:0;">
          <div class="a-card-head"><h2>Loot Mail signups (${newsletter.length})</h2></div>
          <div class="a-card-body">
            ${newsletter.length ? newsletter.map((n) => `<div style="padding:8px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;font-size:13px;"><span>${esc(n.email)}</span><span style="color:var(--ink-muted);">${esc(n.date)}</span></div>`).join('') : '<p style="color:var(--ink-muted);margin:0;">No newsletter signups yet in this browser.</p>'}
          </div>
        </div>
        <div class="a-card" style="margin:0;">
          <div class="a-card-head"><h2>Support tickets (${tickets.length})</h2></div>
          <div class="a-card-body">
            ${tickets.length ? tickets.map((t) => `<div style="padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;"><strong>${esc(t.topic)}</strong> — ${esc(t.name)}<div style="color:var(--ink-muted);font-size:12px;">${esc(t.message)}</div></div>`).join('') : '<p style="color:var(--ink-muted);margin:0;">No support tickets submitted yet.</p>'}
          </div>
        </div>
      </div>
    `;
  }

  function viewSettings() {
    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Settings</h1>
          <p>Demo persistence controls and storefront preferences.</p>
        </div>
      </div>
      <div class="a-card">
        <div class="a-card-head"><h2>LocalStorage Demo Data</h2></div>
        <div class="a-card-body">
          <p style="font-size:14px;color:var(--ink-2);margin:0 0 16px;">All changes in this dashboard are stored locally in your browser's LocalStorage. Resetting restores the original 40 products (20 real games, 12 official software apps, 8 collectible figures), orders, coupons, and hero content.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="a-btn a-btn-danger" type="button" id="resetDemoBtn">Reset Demo Data</button>
            <button class="a-btn a-btn-outline" type="button" id="show404DemoBtn">Preview 404 Page</button>
          </div>
        </div>
      </div>
    `;
  }

  function viewHelp() {
    return `
      <div class="page-header">
        <div>
          <p class="admin-eyebrow">GG POP / COMMAND CENTER</p>
          <h1>Help center</h1>
          <p>Quick reference for managing the static GG POP storefront.</p>
        </div>
      </div>
      <div class="a-card">
        <div class="a-card-body" style="font-size:14px;line-height:1.7;color:var(--ink-2);">
          <p><strong>Adding or editing products:</strong> Open <em>Products</em> → <em>Add product +</em>. You can paste an image URL or upload a local image file (converted to a DataURL preview stored in LocalStorage).</p>
          <p><strong>Live synchronization:</strong> Both <code>index.html</code> and <code>admin.html</code> share the same LocalStorage keys. Open them side by side to watch edits appear instantly.</p>
          <p><strong>Limitations:</strong> LocalStorage is browser-specific and capped (~5 MB). For multi-device sync, connect a backend API as described in <code>README.md</code>.</p>
        </div>
      </div>
    `;
  }

  /* ---------------- Modals ---------------- */

  function openProductModal(id) {
    const isNew = id === 'new';
    const p = isNew ? {
      id: 'p-' + Date.now(),
      sku: 'X' + Math.floor(400 + Math.random() * 599),
      type: 'game',
      name: '',
      category: 'Action',
      platform: 'PC · Steam',
      price: 19.99,
      originalPrice: 19.99,
      discount: 0,
      rating: 4.8,
      reviews: 10,
      stock: 50,
      reserved: 0,
      status: 'Active',
      badge: 'NEW DROP',
      licenseType: 'Steam key',
      os: 'Windows 10/11',
      image: '',
      description: '',
      stores: []
    } : P.getById(id);
    if (!p) return;

    const body = `
      <form id="prodEditForm">
        <div class="a-form-grid">
          <div class="a-group"><label>Product Name *</label><input id="pfName" class="a-input" value="${esc(p.name)}" required /></div>
          <div class="a-group"><label>SKU *</label><input id="pfSku" class="a-input" value="${esc(p.sku)}" required /></div>
          <div class="a-group"><label>Type</label>
            <select id="pfType" class="a-select">
              <option value="game" ${p.type === 'game' ? 'selected' : ''}>Game</option>
              <option value="software" ${p.type === 'software' ? 'selected' : ''}>Software</option>
              <option value="figure" ${p.type === 'figure' ? 'selected' : ''}>Pop Figure</option>
            </select>
          </div>
          <div class="a-group"><label>Category</label><input id="pfCat" class="a-input" value="${esc(p.category)}" required /></div>
          <div class="a-group"><label>Price (USD)</label><input id="pfPrice" class="a-input" type="number" step="0.01" min="0" value="${p.price}" required /></div>
          <div class="a-group"><label>Original Price (USD)</label><input id="pfOrig" class="a-input" type="number" step="0.01" min="0" value="${p.originalPrice || p.price}" /></div>
          <div class="a-group"><label>Stock Qty</label><input id="pfStock" class="a-input" type="number" min="0" value="${p.stock}" required /></div>
          <div class="a-group"><label>Status</label>
            <select id="pfStatus" class="a-select">
              <option ${p.status === 'Active' ? 'selected' : ''}>Active</option>
              <option ${p.status === 'Draft' ? 'selected' : ''}>Draft</option>
              <option ${p.status === 'Archived' ? 'selected' : ''}>Archived</option>
            </select>
          </div>
          <div class="a-group"><label>Platform / OS / Size</label><input id="pfPlatform" class="a-input" value="${esc(p.platform || '')}" /></div>
          <div class="a-group"><label>Badge (optional)</label><input id="pfBadge" class="a-input" value="${esc(p.badge || '')}" placeholder="EDITOR'S PICK / NEW DROP" /></div>
        </div>
        <div class="a-group"><label>Image URL</label><input id="pfImg" class="a-input" value="${esc(p.image || '')}" placeholder="https://..." /></div>
        <div class="a-group"><label>Or upload local image preview</label><input id="pfFile" class="a-input" type="file" accept="image/*" /></div>
        <div class="img-preview-box"><img id="pfPreview" src="${esc(p.image || P.getFallbackFor(p.type))}" alt="Preview" onerror="this.onerror=null;this.src='${esc(P.getFallbackFor(p.type))}';" /></div>
        <div class="a-group" style="margin-top:14px;"><label>Official Store Link (optional)</label><input id="pfStoreUrl" class="a-input" value="${esc(p.stores && p.stores[0] ? p.stores[0].url : '')}" placeholder="https://store.steampowered.com/..." /></div>
        <div class="a-group"><label>Description</label><textarea id="pfDesc" class="a-textarea">${esc(p.description || '')}</textarea></div>
      </form>
    `;

    openModal(
      isNew ? 'Add new product' : `Edit ${p.name}`,
      body,
      `<button class="a-btn a-btn-outline" type="button" id="cancelProdModal">Cancel</button>
       <button class="a-btn a-btn-primary" type="button" id="saveProdModal">Save product</button>`
    );

    const imgInput = document.getElementById('pfImg');
    const preview = document.getElementById('pfPreview');
    imgInput.addEventListener('input', () => { preview.src = imgInput.value || P.getFallbackFor(p.type); });
    document.getElementById('pfFile').addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        imgInput.value = reader.result;
        preview.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
    document.getElementById('cancelProdModal').addEventListener('click', closeModal);
    document.getElementById('saveProdModal').addEventListener('click', () => {
      const name = document.getElementById('pfName').value.trim();
      const sku = document.getElementById('pfSku').value.trim();
      if (!name || !sku) { toast('Name and SKU are required.'); return; }
      const price = Number(document.getElementById('pfPrice').value) || 0;
      const originalPrice = Number(document.getElementById('pfOrig').value) || price;
      const type = document.getElementById('pfType').value;
      const storeUrl = document.getElementById('pfStoreUrl').value.trim();
      const image = imgInput.value.trim() || P.getFallbackFor(type);

      const updated = {
        ...p,
        name, sku, type,
        category: document.getElementById('pfCat').value.trim() || 'General',
        price, originalPrice,
        discount: originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0,
        stock: parseInt(document.getElementById('pfStock').value, 10) || 0,
        status: document.getElementById('pfStatus').value,
        platform: document.getElementById('pfPlatform').value.trim() || 'PC',
        badge: document.getElementById('pfBadge').value.trim(),
        image,
        fallbackImage: P.getFallbackFor(type),
        gallery: [{ label: '01 / COVER ART', url: image }],
        description: document.getElementById('pfDesc').value.trim(),
        stores: storeUrl ? [{ name: 'Official Store', url: storeUrl }] : (p.stores || [])
      };

      const all = P.getAll();
      if (isNew) all.unshift(updated);
      else {
        const idx = all.findIndex((x) => x.id === p.id);
        if (idx >= 0) all[idx] = updated;
      }
      P.saveAll(all);
      closeModal();
      toast(isNew ? `Added "${name}" to storefront!` : `Updated "${name}"!`);
      render();
    });
  }

  function openOrderModal(orderId) {
    const orders = S.getOrders();
    const o = orders.find((x) => x.id === orderId);
    if (!o) return;
    openModal(
      `Order ${o.id}`,
      `
        <p style="margin:0 0 12px;font-size:13.5px;"><strong>${esc(o.customer)}</strong> · ${esc(o.email)} · ${S.formatDate(o.date)}</p>
        <div style="background:var(--surface-tint);border-radius:8px;padding:12px 14px;margin-bottom:16px;">
          ${o.items.map((it) => `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px;"><span>${esc(it.name)} × ${it.qty}</span><strong>${S.formatMoney(it.price * it.qty)}</strong></div>`).join('')}
          <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border);margin-top:6px;font-weight:800;"><span>Total</span><span>${S.formatMoney(o.total)}</span></div>
        </div>
        <div class="a-form-grid">
          <div class="a-group"><label>Payment Status</label>
            <select id="omPay" class="a-select">
              <option ${o.paymentStatus === 'Paid' ? 'selected' : ''}>Paid</option>
              <option ${o.paymentStatus === 'Pending' ? 'selected' : ''}>Pending</option>
              <option ${o.paymentStatus === 'Refunded' ? 'selected' : ''}>Refunded</option>
            </select>
          </div>
          <div class="a-group"><label>Fulfillment Status</label>
            <select id="omStatus" class="a-select">
              <option ${o.status === 'Processing' ? 'selected' : ''}>Processing</option>
              <option ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
              <option ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
              <option ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </div>
        </div>
      `,
      `<button class="a-btn a-btn-outline" type="button" id="cancelOrd">Close</button>
       <button class="a-btn a-btn-primary" type="button" id="saveOrd">Update order</button>`
    );
    document.getElementById('cancelOrd').addEventListener('click', closeModal);
    document.getElementById('saveOrd').addEventListener('click', () => {
      o.paymentStatus = document.getElementById('omPay').value;
      o.status = document.getElementById('omStatus').value;
      S.setOrders(orders);
      closeModal();
      toast(`Order ${o.id} updated.`);
      render();
    });
  }

  function openCouponModal(id) {
    const isNew = id === 'new';
    const list = S.getDiscounts();
    const d = isNew ? { id: 'D' + Date.now(), name: '', code: '', type: 'percent', value: 10, expires: '2027-12-31', usageLimit: 100, used: 0, status: 'Active' } : list.find((x) => x.id === id);
    if (!d) return;
    openModal(
      isNew ? 'Create discount code' : `Edit ${d.code}`,
      `
        <div class="a-form-grid">
          <div class="a-group"><label>Promotion Name</label><input id="cfName" class="a-input" value="${esc(d.name)}" placeholder="Summer Sale" /></div>
          <div class="a-group"><label>Code</label><input id="cfCode" class="a-input" value="${esc(d.code)}" placeholder="GG20" /></div>
          <div class="a-group"><label>Type</label>
            <select id="cfType" class="a-select">
              <option value="percent" ${d.type === 'percent' ? 'selected' : ''}>Percentage (%)</option>
              <option value="fixed" ${d.type === 'fixed' ? 'selected' : ''}>Fixed USD ($)</option>
            </select>
          </div>
          <div class="a-group"><label>Value</label><input id="cfVal" class="a-input" type="number" min="1" value="${d.value}" /></div>
          <div class="a-group"><label>Expires</label><input id="cfExp" class="a-input" type="date" value="${esc(d.expires)}" /></div>
          <div class="a-group"><label>Usage Limit</label><input id="cfLimit" class="a-input" type="number" min="1" value="${d.usageLimit}" /></div>
          <div class="a-group"><label>Status</label>
            <select id="cfStatus" class="a-select">
              <option ${d.status === 'Active' ? 'selected' : ''}>Active</option>
              <option ${d.status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
              <option ${d.status === 'Expired' ? 'selected' : ''}>Expired</option>
            </select>
          </div>
        </div>
      `,
      `<button class="a-btn a-btn-outline" type="button" id="cancelCpn">Cancel</button>
       <button class="a-btn a-btn-primary" type="button" id="saveCpn">Save coupon</button>`
    );
    document.getElementById('cancelCpn').addEventListener('click', closeModal);
    document.getElementById('saveCpn').addEventListener('click', () => {
      const code = document.getElementById('cfCode').value.trim().toUpperCase();
      if (!code) { toast('Coupon code is required.'); return; }
      const obj = {
        ...d,
        name: document.getElementById('cfName').value.trim() || code,
        code,
        type: document.getElementById('cfType').value,
        value: Number(document.getElementById('cfVal').value) || 10,
        expires: document.getElementById('cfExp').value,
        usageLimit: parseInt(document.getElementById('cfLimit').value, 10) || 100,
        status: document.getElementById('cfStatus').value
      };
      if (isNew) list.unshift(obj);
      else {
        const i = list.findIndex((x) => x.id === d.id);
        if (i >= 0) list[i] = obj;
      }
      S.setDiscounts(list);
      closeModal();
      toast(`Saved coupon ${code}!`);
      render();
    });
  }

  function openHeroModal() {
    const c = S.getContent();
    openModal(
      'Edit storefront hero & promo banner',
      `
        <div class="a-group"><label>Announcement bar text</label><input id="hcAnnounce" class="a-input" value="${esc(c.announcement)}" /></div>
        <div class="a-group"><label>Hero eyebrow</label><input id="hcEye" class="a-input" value="${esc(c.heroEyebrow)}" /></div>
        <div class="a-group"><label>Hero headline (use Enter for line break)</label><textarea id="hcTitle" class="a-textarea" style="min-height:64px;">${esc(c.heroTitle)}</textarea></div>
        <div class="a-group"><label>Hero description</label><textarea id="hcDesc" class="a-textarea" style="min-height:68px;">${esc(c.heroDesc)}</textarea></div>
        <div class="a-form-grid">
          <div class="a-group"><label>Primary CTA label</label><input id="hcCta1" class="a-input" value="${esc(c.heroPrimaryCta)}" /></div>
          <div class="a-group"><label>Secondary CTA label</label><input id="hcCta2" class="a-input" value="${esc(c.heroSecondaryCta)}" /></div>
        </div>
        <div class="a-form-grid">
          <div class="a-group"><label>Promo banner title</label><input id="hcPromoTitle" class="a-input" value="${esc(c.promoTitle)}" /></div>
          <div class="a-group"><label>Promo code</label><input id="hcPromoCode" class="a-input" value="${esc(c.promoCode)}" /></div>
        </div>
      `,
      `<button class="a-btn a-btn-outline" type="button" id="cancelHero">Cancel</button>
       <button class="a-btn a-btn-primary" type="button" id="saveHero">Publish changes</button>`
    );
    document.getElementById('cancelHero').addEventListener('click', closeModal);
    document.getElementById('saveHero').addEventListener('click', () => {
      S.setContent({
        ...c,
        announcement: document.getElementById('hcAnnounce').value.trim(),
        heroEyebrow: document.getElementById('hcEye').value.trim(),
        heroTitle: document.getElementById('hcTitle').value.trim(),
        heroDesc: document.getElementById('hcDesc').value.trim(),
        heroPrimaryCta: document.getElementById('hcCta1').value.trim(),
        heroSecondaryCta: document.getElementById('hcCta2').value.trim(),
        promoTitle: document.getElementById('hcPromoTitle').value.trim(),
        promoCode: document.getElementById('hcPromoCode').value.trim().toUpperCase()
      });
      closeModal();
      toast('Storefront content updated live!');
      render();
    });
  }

  /* ---------------- Shell Render ---------------- */

  function render() {
    const activeEl = document.activeElement;
    const focusId = activeEl && activeEl.id ? activeEl.id : null;
    const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;

    const session = A.getAdminSession();
    if (window.location.hash === '#404' || state.view === '404') {
      render404();
      return;
    }
    if (!session) {
      renderAuthScreen();
      return;
    }

    const navItems = [
      ['overview', 'Overview'],
      ['orders', 'Orders'],
      ['products', 'Products'],
      ['customers', 'Customers'],
      ['inventory', 'Inventory'],
      ['discounts', 'Discounts'],
      ['content', 'Store content'],
      ['analytics', 'Analytics']
    ];

    const viewTitles = {
      overview: 'Overview', orders: 'Orders', products: 'Products', customers: 'Customers',
      inventory: 'Inventory', discounts: 'Discounts', content: 'Store content',
      analytics: 'Analytics', settings: 'Settings', help: 'Help center'
    };

    let mainHTML = '';
    if (state.view === 'overview') mainHTML = viewOverview();
    else if (state.view === 'orders') mainHTML = viewOrders();
    else if (state.view === 'products') mainHTML = viewProducts();
    else if (state.view === 'customers') mainHTML = viewCustomers();
    else if (state.view === 'inventory') mainHTML = viewInventory();
    else if (state.view === 'discounts') mainHTML = viewDiscounts();
    else if (state.view === 'content') mainHTML = viewContent();
    else if (state.view === 'analytics') mainHTML = viewAnalytics();
    else if (state.view === 'settings') mainHTML = viewSettings();
    else if (state.view === 'help') mainHTML = viewHelp();
    else { render404(); return; }

    const notifs = S.getNotifications();
    const unread = notifs.filter((n) => n.unread).length;

    app.innerHTML = `
      <div class="admin-shell">
        <div class="sidebar-backdrop ${state.sidebarOpen ? 'open' : ''}" id="sidebarBackdrop"></div>
        <aside class="admin-sidebar ${state.sidebarOpen ? 'open' : ''}">
          <div class="sidebar-brand">
            <div class="sidebar-brand-row">
              <img src="assets/characters/ggpop-mascot.svg" alt="GG POP" />
              <span>GG POP</span>
            </div>
            <div class="sidebar-brand-sub">STORE ADMIN</div>
          </div>

          <div class="sidebar-label">Workspace</div>
          <nav class="sidebar-nav">
            ${navItems.map(([id, label]) => `
              <button class="sidebar-item ${state.view === id ? 'active' : ''}" type="button" data-nav-view="${id}">
                ${ICONS[id]}<span>${label}</span>
              </button>
            `).join('')}
          </nav>

          <div class="sidebar-divider"></div>
          <nav class="sidebar-nav">
            <button class="sidebar-item ${state.view === 'settings' ? 'active' : ''}" type="button" data-nav-view="settings">${ICONS.settings}<span>Settings</span></button>
            <button class="sidebar-item ${state.view === 'help' ? 'active' : ''}" type="button" data-nav-view="help">${ICONS.help}<span>Help center</span></button>
          </nav>

          <div class="sidebar-footer">
            <a class="sidebar-item" href="index.html">↗ <span>View storefront</span></a>
            <button class="sidebar-item" type="button" id="adminLogoutBtn">${ICONS.logout}<span>Log out</span></button>
          </div>
        </aside>

        <div class="admin-main">
          <header class="admin-topbar">
            <div class="topbar-left">
              <button class="hamburger-btn" type="button" id="sidebarToggleBtn" aria-label="Toggle sidebar">☰</button>
              <span class="breadcrumb-muted">Workspace</span>
              <span class="breadcrumb-muted">/</span>
              <span class="breadcrumb-current">${esc(viewTitles[state.view] || state.view)}</span>
            </div>
            <div class="topbar-right">
              <div class="topbar-search">
                <span>🔍</span>
                <input id="workspaceSearch" type="search" placeholder="Search workspace" value="${esc(state.searchQuery)}" />
                <span class="kbd-hint">⌘K</span>
              </div>
              <button class="notif-btn" type="button" id="notifBtn" aria-label="Notifications">
                🔔 ${unread ? '<span class="notif-dot"></span>' : ''}
              </button>
              <div class="avatar-pill">
                <span class="avatar-circle">${esc(session.initials || 'JD')}</span>
                <span>${esc(session.name || 'Jules Diaz')}</span>
              </div>
            </div>
          </header>

          <div class="notif-popover ${state.notifOpen ? 'open' : ''}" id="notifPopover">
            <div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:13px;">Notifications</strong>
              <button class="a-link" type="button" id="clearNotifBtn">Mark all read</button>
            </div>
            ${notifs.slice(0, 5).map((n) => `
              <div class="notif-item" style="${n.unread ? 'background:#F6F2FF;' : ''}">
                <strong>${esc(n.title)}</strong>
                <div style="color:var(--ink-muted);margin-top:2px;">${esc(n.body)}</div>
                <div style="font-size:10.5px;color:var(--ink-muted);margin-top:4px;">${esc(n.time)}</div>
              </div>
            `).join('')}
          </div>

          <main class="admin-content">${mainHTML}</main>
        </div>
      </div>
    `;

    bindShellEvents();
    if (focusId) {
      const next = document.getElementById(focusId);
      if (next) {
        next.focus();
        if (selStart !== null && next.setSelectionRange) {
          try { next.setSelectionRange(selStart, selStart); } catch (e) {}
        }
      }
    }
  }

  function bindShellEvents() {
    document.querySelectorAll('[data-nav-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.navView;
        state.sidebarOpen = false;
        window.location.hash = '#' + state.view;
        render();
      });
    });

    const toggle = document.getElementById('sidebarToggleBtn');
    const bd = document.getElementById('sidebarBackdrop');
    if (toggle) toggle.addEventListener('click', () => { state.sidebarOpen = !state.sidebarOpen; render(); });
    if (bd) bd.addEventListener('click', () => { state.sidebarOpen = false; render(); });

    const logout = document.getElementById('adminLogoutBtn');
    if (logout) logout.addEventListener('click', () => { A.logoutAdmin(); toast('Signed out.'); render(); });

    const notifBtn = document.getElementById('notifBtn');
    if (notifBtn) notifBtn.addEventListener('click', () => { state.notifOpen = !state.notifOpen; render(); });
    const clearNotif = document.getElementById('clearNotifBtn');
    if (clearNotif) clearNotif.addEventListener('click', () => {
      S.setNotifications(S.getNotifications().map((n) => ({ ...n, unread: false })));
      state.notifOpen = false;
      render();
    });

    const ws = document.getElementById('workspaceSearch');
    if (ws) ws.addEventListener('change', (e) => {
      state.searchQuery = e.target.value;
      if (state.view === 'overview') state.view = 'products';
      render();
    });

    const prodS = document.getElementById('prodSearchInput');
    if (prodS) prodS.addEventListener('input', (e) => { state.prodQuery = e.target.value; render(); });
    const ordS = document.getElementById('orderSearchInput');
    if (ordS) ordS.addEventListener('input', (e) => { state.orderQuery = e.target.value; render(); });
    const custS = document.getElementById('custSearchInput');
    if (custS) custS.addEventListener('input', (e) => { state.custQuery = e.target.value; render(); });

    document.querySelectorAll('[data-prod-col]').forEach((b) => b.addEventListener('click', () => {
      state.prodCollection = b.dataset.prodCol; render();
    }));
    document.querySelectorAll('[data-manage-col]').forEach((b) => b.addEventListener('click', () => {
      state.view = 'products'; state.prodCollection = b.dataset.manageCol; render();
    }));
    document.querySelectorAll('[data-open-prod-modal]').forEach((b) => b.addEventListener('click', () => {
      openProductModal(b.dataset.openProdModal);
    }));
    document.querySelectorAll('[data-delete-prod]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.deleteProd;
      const target = P.getById(id);
      if (!target || !confirm(`Delete "${target.name}" from the catalog?`)) return;
      P.saveAll(P.getAll().filter((x) => x.id !== id));
      toast(`Deleted "${target.name}".`);
      render();
    }));

    document.querySelectorAll('[data-order-filter]').forEach((b) => b.addEventListener('click', () => {
      state.orderFilter = b.dataset.orderFilter; render();
    }));
    document.querySelectorAll('[data-view-order]').forEach((b) => b.addEventListener('click', () => openOrderModal(b.dataset.viewOrder)));
    document.querySelectorAll('[data-delete-order]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.deleteOrder;
      if (!confirm(`Delete demo order ${id}?`)) return;
      S.setOrders(S.getOrders().filter((o) => o.id !== id));
      toast(`Deleted order ${id}.`);
      render();
    }));

    document.querySelectorAll('[data-toggle-cust]').forEach((b) => b.addEventListener('click', () => {
      const list = S.getCustomers();
      const c = list.find((x) => x.id === b.dataset.toggleCust);
      if (c) { c.status = c.status === 'Active' ? 'Suspended' : 'Active'; S.setCustomers(list); toast(`${c.name} marked ${c.status}.`); render(); }
    }));

    document.querySelectorAll('[data-stock-delta]').forEach((b) => b.addEventListener('click', () => {
      const [id, delta] = b.dataset.stockDelta.split(':');
      const all = P.getAll();
      const p = all.find((x) => x.id === id);
      if (p) {
        p.stock = Math.max(0, (Number(p.stock) || 0) + parseInt(delta, 10));
        P.saveAll(all);
        toast(`${p.name} stock updated to ${p.stock}.`);
        render();
      }
    }));

    document.querySelectorAll('[data-open-coupon-modal]').forEach((b) => b.addEventListener('click', () => openCouponModal(b.dataset.openCouponModal)));
    document.querySelectorAll('[data-delete-coupon]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.deleteCoupon;
      S.setDiscounts(S.getDiscounts().filter((d) => d.id !== id));
      toast('Discount code deleted.');
      render();
    }));

    const editHero = document.getElementById('editHeroBtn');
    if (editHero) editHero.addEventListener('click', openHeroModal);

    const expP = document.getElementById('exportProductsBtn');
    if (expP) expP.addEventListener('click', () => exportCSV('ggpop-products.csv', [['SKU', 'Name', 'Type', 'Category', 'Price', 'Stock', 'Status'], ...P.getAll().map((p) => [p.sku, p.name, p.type, p.category, p.price, p.stock, p.status])]));
    const expO = document.getElementById('exportOrdersBtn');
    if (expO) expO.addEventListener('click', () => exportCSV('ggpop-orders.csv', [['Order', 'Customer', 'Email', 'Date', 'Payment', 'Status', 'Total'], ...S.getOrders().map((o) => [o.id, o.customer, o.email, o.date, o.paymentStatus, o.status, o.total])]));
    const expC = document.getElementById('exportCustomersBtn');
    if (expC) expC.addEventListener('click', () => exportCSV('ggpop-customers.csv', [['ID', 'Name', 'Email', 'Joined', 'Orders', 'Spent', 'Status'], ...S.getCustomers().map((c) => [c.id, c.name, c.email, c.joined, c.orders, c.spent, c.status])]));

    const resetBtn = document.getElementById('resetDemoBtn');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      if (!confirm('Reset all GG POP products, orders, discounts, and store content to defaults?')) return;
      Object.values(S.KEYS).forEach((k) => { if (k !== S.KEYS.ADMIN_SESSION) localStorage.removeItem(k); });
      toast('Demo data reset to factory defaults!');
      setTimeout(() => location.reload(), 300);
    });
    const p404 = document.getElementById('show404DemoBtn');
    if (p404) p404.addEventListener('click', () => { state.view = '404'; window.location.hash = '#404'; render(); });
  }

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const ws = document.getElementById('workspaceSearch');
      if (ws) { e.preventDefault(); ws.focus(); }
    }
    if (e.key === 'Escape') closeModal();
  });

  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('ggpop_')) render();
  });

  // Initial route from hash
  const hashView = window.location.hash.replace(/^#\/?/, '');
  if (hashView && ['overview', 'orders', 'products', 'customers', 'inventory', 'discounts', 'content', 'analytics', 'settings', 'help', '404'].includes(hashView)) {
    state.view = hashView;
  }
  render();
})();
