/* ==========================================================================
   GG POP — Customer Storefront Application
   Hash-routed SPA with Playable Intro Mini-Game, Search, Filters, Details,
   Cart Drawer, Wishlist, Demo Auth, Demo Checkout & Live Admin Sync.
   ========================================================================== */

(function () {
  'use strict';

  const S = window.GGStorage;
  const P = window.GGProducts;
  const C = window.GGCart;
  const A = window.GGAuth;
  const esc = S.escapeHTML;

  const root = document.getElementById('appRoot');
  const cartDrawer = document.getElementById('cartDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  const state = {
    route: 'home',
    param: null,
    filter: {
      game: 'ALL',
      software: 'ALL',
      figure: 'ALL',
      offer: 'ALL'
    },
    sort: {
      game: 'featured',
      software: 'featured',
      figure: 'featured',
      offer: 'discount'
    },
    page: {
      game: 1,
      software: 1,
      figure: 1,
      offer: 1
    },
    homeOffsets: { games: 0, software: 0, figures: 0 }
  };

  /* ---------------- Utilities ---------------- */

  function toast(msg, type = 'ok') {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' error' : '');
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  function updateSoundUI() {
    const muted = S.SFX.isMuted();
    const icon = document.getElementById('soundIcon');
    const introBtn = document.getElementById('introMuteBtn');
    if (icon) icon.textContent = muted ? '🔇' : '🔊';
    if (introBtn) introBtn.textContent = muted ? '🔇 SFX Off' : '🔊 SFX On';
  }

  function updateAnnouncement() {
    const content = S.getContent();
    const el = document.getElementById('announceText');
    if (el && content.announcement) el.textContent = content.announcement;
  }

  function updateBadges(bumpCart = false) {
    const totals = C.getTotals();
    const wishCount = C.getWishlist().length;
    const cartBadge = document.getElementById('cartBadge');
    const wishBadge = document.getElementById('wishBadge');
    if (cartBadge) {
      cartBadge.textContent = totals.count;
      if (bumpCart) {
        cartBadge.classList.remove('bump');
        void cartBadge.offsetWidth;
        cartBadge.classList.add('bump');
      }
    }
    if (wishBadge) {
      wishBadge.textContent = wishCount;
      wishBadge.style.display = wishCount > 0 ? 'inline-flex' : 'none';
    }
    const accBtn = document.getElementById('accountBtn');
    const session = A.getCustomerSession();
    if (accBtn) {
      accBtn.href = session ? '#account' : '#login';
      accBtn.title = session ? `Account (${session.name})` : 'Log in / Sign up';
    }
  }

  function productImgHTML(p, extraClass = '') {
    const fallback = esc(p.fallbackImage || P.getFallbackFor(p.type));
    const ultimate = esc(P.getFallbackFor(p.type));
    return `<img src="${esc(p.image)}" alt="${esc(p.name)}" class="${extraClass}" loading="lazy"
      onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallback}';}else{this.onerror=null;this.src='${ultimate}';}" />`;
  }

  function badgeHTML(p) {
    if (p.stock <= 0) return '<span class="card-badge badge-soldout">SOLD OUT</span>';
    if (p.badge) {
      const cls = /NEW|LIMITED/i.test(p.badge) ? 'badge-lilac' : 'badge-lime';
      return `<span class="card-badge ${cls}">${esc(p.badge)}</span>`;
    }
    if (p.discount > 0) return `<span class="card-badge badge-discount">-${p.discount}%</span>`;
    return '';
  }

  function renderCard(p) {
    const wished = C.isWishlisted(p.id);
    const isSvgFigure = p.type === 'figure' && String(p.image || '').toLowerCase().endsWith('.svg');
    const mediaCls = p.type === 'software' ? 'is-software' : isSvgFigure ? 'is-svg-figure' : p.type === 'figure' ? 'is-figure' : '';
    const bgStyle = p.type === 'software' && p.accentBg
      ? `style="background:radial-gradient(circle at 50% 45%, ${p.accentBg}, #151028 76%);"`
      : '';
    const storeLink = p.stores && p.stores[0]
      ? `<a class="card-store-link" href="${esc(p.stores[0].url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Official on ${esc(p.stores[0].name)} ↗</a>`
      : '';
    const priceLabel = Number(p.price) === 0 ? 'FREE' : S.formatMoney(p.price);
    const oldLabel = p.originalPrice > p.price ? `<span class="price-old">${S.formatMoney(p.originalPrice)}</span>` : '';

    return `
      <article class="product-card">
        <div class="card-media ${mediaCls}" ${bgStyle} data-open-product="${esc(p.id)}">
          ${badgeHTML(p)}
          <button class="wish-btn ${wished ? 'active' : ''}" type="button" data-toggle-wish="${esc(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">
            <svg viewBox="0 0 24 24" fill="${wished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2"><path d="M12 21s-7-4.5-9.5-9C.7 8.4 3 4.5 7 4.5c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 4 0 6.3 3.9 4.5 7.5-2.5 4.5-9.5 9-9.5 9z"/></svg>
          </button>
          ${productImgHTML(p)}
        </div>
        <div class="card-body">
          <div class="card-cat-row">
            <span class="card-cat">${esc(p.category)}</span>
            <span class="card-rating">★ ${Number(p.rating).toFixed(1)}</span>
          </div>
          <h3 class="card-title" data-open-product="${esc(p.id)}">${esc(p.name)}</h3>
          <p class="card-meta">${esc(p.type === 'figure' ? (p.collection || p.platform) : p.platform)}</p>
          <div class="card-bottom">
            <div class="price-wrap">
              <span class="price-current">${priceLabel}</span>
              ${oldLabel}
            </div>
            <button class="add-plus-btn" type="button" data-add-cart="${esc(p.id)}" ${p.stock <= 0 ? 'disabled' : ''} aria-label="Add ${esc(p.name)} to bag">+</button>
          </div>
          ${storeLink}
        </div>
      </article>
    `;
  }

  function sortList(list, mode) {
    const arr = list.slice();
    if (mode === 'price-asc') arr.sort((a, b) => a.price - b.price);
    else if (mode === 'price-desc') arr.sort((a, b) => b.price - a.price);
    else if (mode === 'popular') arr.sort((a, b) => (b.rating * b.reviews) - (a.rating * a.reviews));
    else if (mode === 'discount') arr.sort((a, b) => b.discount - a.discount);
    else arr.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return arr;
  }

  function sparkleHTML() {
    return `
      <span class="sparkle" style="top:16%;left:7%;">+</span>
      <span class="sparkle" style="top:24%;right:9%;animation-delay:.9s;">+</span>
      <span class="sparkle" style="bottom:20%;left:14%;animation-delay:1.8s;">+</span>
      <span class="sparkle" style="bottom:26%;right:16%;animation-delay:.4s;">+</span>
    `;
  }

  /* ---------------- Routing ---------------- */

  function navigate(hash) {
    if (window.location.hash === '#' + hash) {
      renderRoute();
    } else {
      window.location.hash = '#' + hash;
    }
  }

  function parseHash() {
    const raw = (window.location.hash || '#home').replace(/^#\/?/, '').trim();
    const [route, param] = raw.split('/');
    state.route = route || 'home';
    state.param = param ? decodeURIComponent(param) : null;
  }

  function setActiveNav() {
    document.querySelectorAll('.nav-link').forEach((link) => {
      const target = link.dataset.nav;
      const isMatch = target === state.route || (state.route === 'product' && (() => {
        const p = P.getById(state.param);
        return p && ((p.type === 'game' && target === 'games') || (p.type === 'software' && target === 'software') || (p.type === 'figure' && target === 'figures'));
      })());
      link.classList.toggle('active', !!isMatch);
    });
  }

  /* ---------------- Views ---------------- */

  function renderHome() {
    const content = S.getContent();
    const games = P.getActiveByType('game');
    const software = P.getActiveByType('software');
    const figures = P.getActiveByType('figure');
    const allActive = [...games, ...software, ...figures];

    const pick4 = (arr, offset) => {
      if (arr.length <= 4) return arr;
      const res = [];
      for (let i = 0; i < 4; i++) res.push(arr[(offset + i) % arr.length]);
      return res;
    };

    const trendingGames = pick4(games.filter((g) => g.trending).length >= 4 ? games.filter((g) => g.trending) : games, state.homeOffsets.games);
    const featSoft = pick4(software, state.homeOffsets.software);
    const popFigs = pick4(figures, state.homeOffsets.figures);
    const bestSellers = allActive.slice().sort((a, b) => (b.reviews || 0) - (a.reviews || 0)).slice(0, 4);
    const newArrivals = allActive.filter((x) => x.newArrival || /NEW/i.test(x.badge)).slice(0, 4);
    const offers = games.filter((g) => g.discount >= 25).sort((a, b) => b.discount - a.discount).slice(0, 4);

    const heroLines = esc(content.heroTitle || 'GET THE\nGOOD GAMES.').replace(/\n/g, '<br/>');

    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container home-hero-inner">
          <div>
            <span class="eyebrow-pill">${esc(content.heroEyebrow)}</span>
            <h1 class="hero-title">${heroLines}</h1>
            <p class="hero-desc">${esc(content.heroDesc)}</p>
            <div class="hero-cta-row">
              <a class="btn btn-lime" href="#games">${esc(content.heroPrimaryCta)} ↗</a>
              <a class="btn btn-outline" href="#figures">${esc(content.heroSecondaryCta)}</a>
            </div>
            <div class="hero-meta-strip">
              <span><span class="status-dot"></span>Instant keys</span>
              <span>/</span>
              <span>Official store links</span>
              <span>/</span>
              <span>Real-world loot</span>
            </div>
          </div>

          <div class="mascot-stage">
            <div class="stage-top">
              <span>GG POP / PLAYER 01</span>
              <span class="online">● ONLINE</span>
            </div>
            <div class="stage-viewport">
              <span class="corner-bl"></span>
              <span class="corner-br"></span>
              <img class="mascot-float" src="assets/characters/ggpop-mascot-wave.svg" alt="GG POP Waving Mascot" />
            </div>
            <div class="stage-bottom">
              <span>POP / ARCADE SIDEKICK</span>
              <button class="stage-mini-btn" type="button" data-open-intro>PLAY MINI-GAME ▶</button>
            </div>
          </div>
        </div>
      </section>

      <!-- 1. Trending Games -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="eyebrow">01 / VIDEO GAMES</span>
              <h2>Your next high score.</h2>
            </div>
            <div class="carousel-arrows">
              <button class="arrow-btn" type="button" data-slide="games:-1" aria-label="Previous games">←</button>
              <button class="arrow-btn" type="button" data-slide="games:1" aria-label="Next games">→</button>
            </div>
          </div>
          <div class="product-grid">${trendingGames.map(renderCard).join('')}</div>
          <div class="section-foot-cta">
            <a class="btn btn-dark" href="#games">Shop all games ↗</a>
          </div>
        </div>
      </section>

      <!-- 2. Featured Software -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="eyebrow">02 / SOFTWARE</span>
              <h2>Power up your setup.</h2>
            </div>
            <div class="carousel-arrows">
              <button class="arrow-btn" type="button" data-slide="software:-1" aria-label="Previous software">←</button>
              <button class="arrow-btn" type="button" data-slide="software:1" aria-label="Next software">→</button>
            </div>
          </div>
          <div class="product-grid">${featSoft.map(renderCard).join('')}</div>
          <div class="section-foot-cta">
            <a class="btn btn-dark" href="#software">Shop all software ↗</a>
          </div>
        </div>
      </section>

      <!-- 3. Popular Pop Figures -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="eyebrow">03 / POP FIGURES</span>
              <h2>Loot worth displaying.</h2>
            </div>
            <div class="carousel-arrows">
              <button class="arrow-btn" type="button" data-slide="figures:-1" aria-label="Previous figures">←</button>
              <button class="arrow-btn" type="button" data-slide="figures:1" aria-label="Next figures">→</button>
            </div>
          </div>
          <div class="product-grid">${popFigs.map(renderCard).join('')}</div>
          <div class="section-foot-cta">
            <a class="btn btn-dark" href="#figures">Shop all figures ↗</a>
          </div>
        </div>
      </section>

      <!-- 4. Best Sellers -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="eyebrow">04 / BEST SELLERS</span>
              <h2>Player favorites right now.</h2>
            </div>
            <a class="btn btn-dark btn-sm" href="#games">View catalog ↗</a>
          </div>
          <div class="product-grid">${bestSellers.map(renderCard).join('')}</div>
        </div>
      </section>

      <!-- 5. New Arrivals -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="eyebrow">05 / NEW ARRIVALS</span>
              <h2>Freshly dropped.</h2>
            </div>
          </div>
          <div class="product-grid">${newArrivals.map(renderCard).join('')}</div>
        </div>
      </section>

      <!-- 6. Special Offers & Promo Banner -->
      <section class="section section-alt">
        <div class="container">
          <div class="promo-banner">
            <div style="display:flex;align-items:center;gap:20px;">
              <img class="promo-mascot" src="assets/characters/ggpop-mascot.svg" alt="" />
              <div>
                <span class="eyebrow">${esc(content.promoEyebrow)}</span>
                <h3>${esc(content.promoTitle)}</h3>
                <p>${esc(content.promoDesc)}</p>
              </div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn btn-lime" type="button" data-copy-code="${esc(content.promoCode || 'PLAY10')}">Copy ${esc(content.promoCode || 'PLAY10')}</button>
              <a class="btn btn-outline" href="#offers">See offers</a>
            </div>
          </div>

          <div class="section-head" style="margin-top:34px;">
            <div>
              <span class="eyebrow">06 / SPECIAL OFFERS</span>
              <h2>Biggest arcade deals.</h2>
            </div>
            <a class="btn btn-dark btn-sm" href="#offers">All deals ↗</a>
          </div>
          <div class="product-grid">${offers.map(renderCard).join('')}</div>
        </div>
      </section>

      <!-- 7. Gaming Platforms -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="eyebrow">07 / OFFICIAL PLATFORMS</span>
              <h2>Verified external storefronts.</h2>
              <p>Direct links to official publishers and stores. GG POP is an independent demo catalog.</p>
            </div>
          </div>
          <div class="platforms-grid">
            <a class="platform-card" href="https://store.steampowered.com/" target="_blank" rel="noopener noreferrer">
              <span class="eyebrow">PC GAMING</span>
              <h3>Steam</h3>
              <p>Valve's official digital store for PC classics and new releases.</p>
              <span class="ext">store.steampowered.com ↗</span>
            </a>
            <a class="platform-card" href="https://store.epicgames.com/" target="_blank" rel="noopener noreferrer">
              <span class="eyebrow">PC &amp; INDIE</span>
              <h3>Epic Games Store</h3>
              <p>Official storefront for blockbuster titles and weekly free games.</p>
              <span class="ext">store.epicgames.com ↗</span>
            </a>
            <a class="platform-card" href="https://www.gog.com/" target="_blank" rel="noopener noreferrer">
              <span class="eyebrow">DRM-FREE</span>
              <h3>GOG.com</h3>
              <p>DRM-free PC classics, RPG icons, and curated modern indies.</p>
              <span class="ext">gog.com ↗</span>
            </a>
            <a class="platform-card" href="https://www.blender.org/" target="_blank" rel="noopener noreferrer">
              <span class="eyebrow">OFFICIAL SOFTWARE</span>
              <h3>Adobe · Autodesk · Blender</h3>
              <p>Legitimate creative licenses direct from official software makers.</p>
              <span class="ext">Browse software →</span>
            </a>
          </div>
        </div>
      </section>
    `;
  }

  function renderCatalog(config) {
    const { key, type, theme, eyebrow, title, subtitle, categories } = config;
    let items = type === 'offer'
      ? P.getAll().filter((p) => p.status !== 'Archived' && p.status !== 'Draft' && p.discount > 0)
      : P.getActiveByType(type);

    const activeCat = state.filter[key] || 'ALL';
    if (activeCat !== 'ALL') {
      items = items.filter((p) => p.category.toLowerCase() === activeCat.toLowerCase() || (type === 'offer' && p.type === activeCat));
    }

    const sorted = sortList(items, state.sort[key]);
    const perPage = 8;
    const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
    const currentPage = Math.min(state.page[key] || 1, totalPages);
    state.page[key] = currentPage;
    const paged = sorted.slice((currentPage - 1) * perPage, currentPage * perPage);

    const pills = ['ALL', ...categories].map((cat) => {
      const label = cat === 'ALL' ? `All ${title}` : cat;
      return `<button class="pill-btn ${activeCat === cat ? 'active' : ''}" type="button" data-filter-key="${key}" data-filter-val="${esc(cat)}">${esc(label)}</button>`;
    }).join('');

    const pagesHTML = totalPages > 1 ? `
      <div class="pagination">
        <button class="page-btn" type="button" data-page-key="${key}" data-page-val="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>← Prev</button>
        ${Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => `
          <button class="page-btn ${n === currentPage ? 'active' : ''}" type="button" data-page-key="${key}" data-page-val="${n}">${n}</button>
        `).join('')}
        <button class="page-btn" type="button" data-page-key="${key}" data-page-val="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Next →</button>
      </div>
    ` : '';

    return `
      <section class="grid-hero ${theme}">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">${esc(eyebrow)}</span>
          <h1>${esc(title)}</h1>
          <p>${esc(subtitle)}</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="catalog-toolbar">
            <div class="filter-pills">${pills}</div>
            <div class="toolbar-right">
              <label class="sr-only" for="sort-${key}">Sort products</label>
              <select id="sort-${key}" class="select-control" data-sort-key="${key}">
                <option value="featured" ${state.sort[key] === 'featured' ? 'selected' : ''}>Sort: Featured</option>
                <option value="popular" ${state.sort[key] === 'popular' ? 'selected' : ''}>Sort: Popularity</option>
                <option value="price-asc" ${state.sort[key] === 'price-asc' ? 'selected' : ''}>Price: Low → High</option>
                <option value="price-desc" ${state.sort[key] === 'price-desc' ? 'selected' : ''}>Price: High → Low</option>
                <option value="discount" ${state.sort[key] === 'discount' ? 'selected' : ''}>Biggest Discount</option>
              </select>
            </div>
          </div>

          ${paged.length ? `<div class="product-grid">${paged.map(renderCard).join('')}</div>` : `
            <div class="empty-state">
              <img src="assets/characters/ggpop-mascot.svg" alt="" />
              <h3>No items match this filter</h3>
              <p>Try switching categories to explore the rest of the catalog.</p>
              <button class="btn btn-lime btn-sm" type="button" data-filter-key="${key}" data-filter-val="ALL">Show all</button>
            </div>
          `}
          ${pagesHTML}
        </div>
      </section>
    `;
  }

  function renderProductDetail(id) {
    const p = P.getById(id);
    if (!p) {
      return `
        <section class="section"><div class="container empty-state">
          <img src="assets/characters/ggpop-mascot.svg" alt="" />
          <h3>Product not found</h3>
          <p>This listing may have been removed in the admin console.</p>
          <a class="btn btn-lime" href="#home">Back to arcade</a>
        </div></section>
      `;
    }

    const theme = p.type === 'game' ? 'theme-games' : p.type === 'software' ? 'theme-software' : 'theme-figures';
    const typeLabel = p.type === 'game' ? 'Games' : p.type === 'software' ? 'Software' : 'Pop Figures';
    const typeRoute = p.type === 'game' ? 'games' : p.type === 'software' ? 'software' : 'figures';
    const mediaCls = p.type === 'software' ? 'is-software' : '';
    const bgStyle = p.type === 'software' && p.accentBg
      ? `style="background:radial-gradient(circle at 50% 45%, ${p.accentBg}, #151028 76%);"`
      : '';

    const gallery = p.gallery && p.gallery.length ? p.gallery : [{ label: '01 / COVER ART', url: p.image }];
    const bullets = p.type === 'game'
      ? [p.licenseType || 'Digital key', p.os || 'Windows 10/11', p.stock > 0 ? `${p.stock} keys available (demo)` : 'Out of stock']
      : p.type === 'software'
        ? [p.licenseType || 'Official license', p.os || 'Windows / macOS', `Publisher: ${p.vendor || 'Official'}`]
        : [p.edition || 'Series 01 · Window Box', '4-inch glossy collector vinyl', p.stock > 7 ? 'In stock · Ships in 2–4 days' : p.stock > 0 ? `Low stock (${p.stock} left)` : 'Out of stock'];

    const specs = p.type === 'game'
      ? [['Developer', p.developer || 'Official Studio'], ['Platform', p.platform], ['Genre', p.category], ['Release Year', p.releaseYear || '—']]
      : p.type === 'software'
        ? [['Vendor', p.vendor || 'Official'], ['Operating System', p.os], ['License Type', p.licenseType], ['Category', p.category]]
        : [['Collection', p.collection || 'GG POP Series'], ['Material', 'Collector Vinyl (4 in.)'], ['Category', p.category], ['SKU', p.sku]];

    const related = P.getActiveByType(p.type).filter((x) => x.id !== p.id).slice(0, 4);
    const wished = C.isWishlisted(p.id);
    const priceLabel = Number(p.price) === 0 ? 'FREE' : S.formatMoney(p.price);

    const storeBtns = (p.stores || []).map((st) => `
      <a class="btn btn-outline" href="${esc(st.url)}" target="_blank" rel="noopener noreferrer">${esc(st.name)} ↗</a>
    `).join('');

    return `
      <section class="grid-hero ${theme}">
        ${sparkleHTML()}
        <div class="container detail-hero">
          <div class="detail-cover ${mediaCls}" ${bgStyle}>
            <img id="detailMainImg" src="${esc(p.image)}" alt="${esc(p.name)}"
              onerror="this.onerror=null;this.src='${esc(p.fallbackImage || P.getFallbackFor(p.type))}';" />
          </div>
          <div>
            <div class="detail-breadcrumb">
              <a href="#${typeRoute}">${typeLabel}</a> / ${esc(p.category)}
            </div>
            <h1 class="detail-title">${esc(p.name)}</h1>
            <p class="detail-sub">${esc(p.platform)} · ${esc(p.licenseType || p.collection || 'Instant info')}</p>
            <div class="detail-stars">${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5 - Math.round(p.rating))} ${Number(p.rating).toFixed(1)} (${p.reviews} reviews)</div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">01 / OVERVIEW</span>
          <h2 style="font-family:var(--font-display);font-size:32px;margin:6px 0 10px;">About ${esc(p.name)}</h2>
          <p style="color:#D4CDE6;max-width:740px;font-size:16px;margin:0 0 22px;">${esc(p.description)}</p>

          <div class="gallery-grid">
            ${gallery.map((g, idx) => `
              <button class="gallery-thumb ${mediaCls} ${idx === 0 ? 'active' : ''}" type="button" data-gallery-src="${esc(g.url)}" ${bgStyle}>
                <img src="${esc(g.url)}" alt="${esc(g.label)}" onerror="this.onerror=null;this.src='${esc(p.fallbackImage || P.getFallbackFor(p.type))}';" />
                <span class="gallery-label">${esc(g.label)}</span>
              </button>
            `).join('')}
          </div>

          <div class="purchase-bar">
            <div>
              <span class="eyebrow">${p.stock > 0 ? 'READY TO ORDER' : 'OUT OF STOCK'}</span>
              <div class="purchase-bullets">
                ${bullets.map((b) => `<span>${esc(b)}</span>`).join('')}
              </div>
            </div>
            <div class="purchase-right">
              <div class="price-wrap">
                <span class="purchase-price">${priceLabel}</span>
                ${p.originalPrice > p.price ? `<span class="price-old" style="font-size:18px;">${S.formatMoney(p.originalPrice)}</span>` : ''}
              </div>
              <div class="purchase-actions">
                <button class="btn btn-lime" type="button" data-add-cart="${esc(p.id)}" ${p.stock <= 0 ? 'disabled' : ''}>Add to bag +</button>
                <button class="btn btn-dark" type="button" data-toggle-wish="${esc(p.id)}">${wished ? '♥ Saved' : '♡ Wishlist'}</button>
                ${storeBtns}
              </div>
            </div>
          </div>

          <div class="specs-grid">
            ${specs.map(([k, v]) => `<div class="spec-card"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join('')}
          </div>

          ${p.stores && p.stores.length ? `
            <p style="font-size:12px;color:var(--muted-2);margin:-18px 0 38px;">
              External store links open official vendor pages in a new tab. GG POP is an independent demo marketplace and is not officially affiliated with these platforms.
            </p>
          ` : ''}

          <h2 style="font-family:var(--font-display);font-size:28px;margin:12px 0 20px;">You might also like</h2>
          <div class="product-grid">${related.map(renderCard).join('')}</div>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">GG POP / ORIGIN STORY</span>
          <h1>About us</h1>
          <p>A little nostalgia. A whole lot of play.</p>
        </div>
      </section>
      <section class="section">
        <div class="container split-about">
          <div>
            <span class="eyebrow">01 / WHO WE ARE</span>
            <h2>A shop for people who love to play.</h2>
            <p>GG POP brings video games, legitimate creative tools, and shelf-worthy vinyl collectibles together in one arcade-inspired marketplace. Every game links to its official store, every software listing points to genuine vendor licensing, and every collectible is curated for your desk.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <a class="btn btn-lime" href="#games">Browse the arcade ↗</a>
              <button class="btn btn-outline" type="button" data-open-intro>Play intro mini-game</button>
            </div>
          </div>
          <div class="mascot-stage">
            <div class="stage-viewport">
              <span class="corner-bl"></span><span class="corner-br"></span>
              <img class="mascot-float" src="assets/characters/ggpop-mascot-wave.svg" alt="GG POP Mascot" />
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderSupport() {
    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">GG POP / PLAYER HELP</span>
          <h1>Support</h1>
          <p>Stuck on a level? We'll help you get back in the game.</p>
        </div>
      </section>
      <section class="section">
        <div class="container" style="max-width:860px;">
          <div class="panel-card">
            <span class="eyebrow">01 / OPEN A SUPPORT TICKET</span>
            <h2 style="font-family:var(--font-display);font-size:28px;margin:8px 0 22px;">Tell us what happened.</h2>
            <div id="supportFeedback" class="form-feedback"></div>
            <form id="supportForm">
              <div class="form-row">
                <div class="form-group">
                  <label for="supName">Name</label>
                  <input id="supName" class="form-control" type="text" placeholder="Player name" required />
                </div>
                <div class="form-group">
                  <label for="supEmail">Email</label>
                  <input id="supEmail" class="form-control" type="email" placeholder="player@example.com" required />
                </div>
              </div>
              <div class="form-group">
                <label for="supTopic">Topic</label>
                <select id="supTopic" class="form-control" required>
                  <option value="">Select a topic</option>
                  <option value="Digital Key / Order">Digital key or order issue</option>
                  <option value="Software Licensing">Software licensing question</option>
                  <option value="Collectible Shipping">Pop figure shipping</option>
                  <option value="Account Help">Account or demo feedback</option>
                </select>
              </div>
              <div class="form-group">
                <label for="supMsg">Message</label>
                <textarea id="supMsg" class="form-control" placeholder="Tell us what you need help with..." required></textarea>
              </div>
              <button class="btn btn-lime" type="submit">Send message ↗</button>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function renderWishlist() {
    const ids = C.getWishlist();
    const items = ids.map((id) => P.getById(id)).filter(Boolean);
    return `
      <section class="grid-hero theme-figures">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">PLAYER / SAVED LOOT</span>
          <h1>Wishlist</h1>
          <p>${items.length} saved item${items.length === 1 ? '' : 's'} waiting in your vault.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          ${items.length ? `<div class="product-grid">${items.map(renderCard).join('')}</div>` : `
            <div class="empty-state">
              <img src="assets/characters/ggpop-mascot.svg" alt="" />
              <h3>Your wishlist is empty</h3>
              <p>Tap the heart icon on any game, software license, or figure to save it for later.</p>
              <a class="btn btn-lime" href="#games">Explore games</a>
            </div>
          `}
        </div>
      </section>
    `;
  }

  function renderSummaryBox(ctaHTML) {
    const t = C.getTotals();
    return `
      <div class="panel-card">
        <span class="eyebrow">ORDER SUMMARY</span>
        <h3 style="font-family:var(--font-display);font-size:22px;margin:8px 0 14px;">${t.count} item${t.count === 1 ? '' : 's'}</h3>

        <form id="couponForm" class="coupon-row">
          <input id="couponInput" class="form-control" style="padding:9px 12px;" type="text" placeholder="Coupon code (e.g. PLAY10)" value="${t.coupon ? esc(t.coupon.code) : ''}" />
          <button class="btn btn-dark btn-sm" type="submit">Apply</button>
        </form>
        <div id="couponMsg" style="font-size:12px;margin-bottom:10px;color:${t.coupon ? 'var(--lime)' : 'var(--muted)'};">
          ${t.coupon ? `Applied ${esc(t.coupon.code)} (${t.coupon.type === 'percent' ? t.coupon.value + '% off' : S.formatMoney(t.coupon.value) + ' off'}) · <button type="button" id="removeCouponBtn" class="remove-link" style="margin:0;">Remove</button>` : 'Tip: Try promo code PLAY10 or LOOT15'}
        </div>

        <div class="summary-row"><span>Subtotal</span><strong>${S.formatMoney(t.subtotal)}</strong></div>
        ${t.discountAmount > 0 ? `<div class="summary-row" style="color:var(--lime);"><span>Discount</span><strong>-${S.formatMoney(t.discountAmount)}</strong></div>` : ''}
        <div class="summary-row"><span>Delivery</span><strong>${t.shippingLabel}</strong></div>
        <div class="summary-row"><span>Taxes (demo)</span><strong>$0.00</strong></div>
        <div class="summary-row total"><span>Total (USD)</span><span class="amount">${S.formatMoney(t.total)}</span></div>
        <div style="margin-top:16px;">${ctaHTML(t)}</div>
        <p style="font-size:12px;color:var(--muted-2);margin:12px 0 0;">Demo checkout only — no real card or payment is processed.</p>
      </div>
    `;
  }

  function renderCheckout() {
    const t = C.getTotals();
    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">CHECKOUT / 01 · REVIEW</span>
          <h1>Checkout</h1>
          <p>Check your loot before you continue.</p>
        </div>
      </section>
      <section class="container">
        ${t.items.length === 0 ? `
          <div class="empty-state" style="padding:72px 20px;">
            <img src="assets/characters/ggpop-mascot.svg" alt="" />
            <h3>Your bag is empty</h3>
            <p>Add a game, software app, or pop figure to start checkout.</p>
            <a class="btn btn-lime" href="#games">Shop games</a>
          </div>
        ` : `
          <div class="checkout-grid">
            <div class="panel-card">
              <span class="eyebrow">01 / YOUR BAG</span>
              <h2 style="font-family:var(--font-display);font-size:28px;margin:6px 0 14px;">Your loot</h2>
              ${t.items.map(({ product, qty, lineTotal }) => `
                <div class="checkout-item">
                  <img class="${product.type === 'software' ? 'is-software' : ''}" src="${esc(product.image)}" alt="${esc(product.name)}"
                    onerror="this.onerror=null;this.src='${esc(P.getFallbackFor(product.type))}';" />
                  <div class="checkout-item-info">
                    <h4>${esc(product.name)}</h4>
                    <p>${esc(product.licenseType || product.collection || product.platform)}</p>
                    <div class="qty-controls">
                      <button class="qty-btn" type="button" data-qty-id="${esc(product.id)}" data-qty-val="${qty - 1}">−</button>
                      <span style="font-family:var(--font-mono);font-size:12px;">${qty}</span>
                      <button class="qty-btn" type="button" data-qty-id="${esc(product.id)}" data-qty-val="${qty + 1}">+</button>
                      <button class="remove-link" type="button" data-remove-cart="${esc(product.id)}">Remove</button>
                    </div>
                  </div>
                  <strong style="font-family:var(--font-mono);color:var(--lime);">${S.formatMoney(lineTotal)}</strong>
                </div>
              `).join('')}
              <div style="margin-top:20px;">
                <a class="btn btn-dark btn-sm" href="#games">← Continue shopping</a>
              </div>
            </div>
            ${renderSummaryBox(() => `<a class="btn btn-lime btn-block" href="#payment">Continue to payment →</a>`)}
          </div>
        `}
      </section>
    `;
  }

  function renderPayment() {
    const t = C.getTotals();
    if (t.items.length === 0) return renderCheckout();
    const session = A.getCustomerSession();

    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">CHECKOUT / 02 · DEMO PAYMENT</span>
          <h1>Checkout</h1>
          <p>Simulated order completion — no real money or card data is stored.</p>
        </div>
      </section>
      <section class="container">
        <div class="checkout-grid">
          <div class="panel-card">
            <span class="eyebrow">02 / BILLING (DEMONSTRATION)</span>
            <h2 style="font-family:var(--font-display);font-size:28px;margin:6px 0 18px;">Order details</h2>
            <div class="demo-notice">⚠ DEMO MODE: Do not enter real credit card details. Mock numbers like 4242 4242 4242 4242 are fine.</div>
            <div id="payFeedback" class="form-feedback"></div>
            <form id="paymentForm">
              <div class="form-group">
                <label for="payName">Full name</label>
                <input id="payName" class="form-control" type="text" placeholder="Full name" value="${session ? esc(session.name) : ''}" required />
              </div>
              <div class="form-group">
                <label for="payEmail">Email address</label>
                <input id="payEmail" class="form-control" type="email" placeholder="player@example.com" value="${session ? esc(session.email) : ''}" required />
              </div>
              <div class="form-group">
                <label for="payCard">Demo card number (not stored)</label>
                <input id="payCard" class="form-control" type="text" inputmode="numeric" placeholder="0000 0000 0000 0000" value="4242 4242 4242 4242" required />
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="payExp">Expiration</label>
                  <input id="payExp" class="form-control" type="text" placeholder="MM / YY" value="12 / 28" required />
                </div>
                <div class="form-group">
                  <label for="payCvc">Security code</label>
                  <input id="payCvc" class="form-control" type="text" placeholder="CVC" value="123" required />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="payCountry">Country</label>
                  <select id="payCountry" class="form-control">
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>Egypt</option>
                    <option>Germany</option>
                    <option>Canada</option>
                    <option>Other</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="payZip">Postal code</label>
                  <input id="payZip" class="form-control" type="text" placeholder="ZIP / Postal code" value="10001" required />
                </div>
              </div>
              <button class="btn btn-lime btn-block" type="submit">Place demo order · ${S.formatMoney(t.total)}</button>
            </form>
          </div>
          ${renderSummaryBox(() => `<a class="btn btn-dark btn-block" href="#checkout">← Back to review</a>`)}
        </div>
      </section>
    `;
  }

  function renderOrderSuccess(orderId) {
    const order = S.getOrders().find((o) => o.id.replace('#', '') === String(orderId || '').replace('#', ''));
    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">STAGE CLEAR / CONFIRMED</span>
          <h1>Order placed!</h1>
          <p>Your demo order has been recorded and synced to the Admin Dashboard.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="form-card" style="max-width:560px;text-align:center;">
            <img src="assets/characters/ggpop-mascot-wave.svg" alt="Success Mascot" style="width:120px;height:120px;margin:0 auto 14px;animation:mascotFloat 2.8s ease-in-out infinite;" />
            <h2 style="margin-bottom:8px;">Thanks for playing${order ? ', ' + esc(order.customer.split(' ')[0]) : ''}!</h2>
            ${order ? `
              <p style="color:var(--muted);margin:0 0 18px;">Order <strong style="color:var(--lime);font-family:var(--font-mono);">${esc(order.id)}</strong> · ${S.formatMoney(order.total)} · ${esc(order.paymentStatus)}</p>
              <div style="text-align:left;background:var(--bg-secondary);border:1px solid var(--border);border-radius:10px;padding:14px 16px;margin-bottom:20px;">
                ${order.items.map((it) => `<div style="display:flex;justify-content:space-between;padding:5px 0;font-size:13px;"><span>${esc(it.name)} × ${it.qty}</span><strong style="color:var(--lime);">${S.formatMoney(it.price * it.qty)}</strong></div>`).join('')}
              </div>
            ` : ''}
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <a class="btn btn-lime" href="#home">Return to Store</a>
              <a class="btn btn-outline" href="admin.html">Inspect in Admin ↗</a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderAuthView(mode) {
    const isSignup = mode === 'signup';
    const isVerify = mode === 'verify';
    const isForgot = mode === 'forgot';
    const eyebrow = isVerify ? 'ACCOUNT / SECURITY CHECK' : isForgot ? 'ACCOUNT / RECOVERY' : isSignup ? 'ACCOUNT / NEW PLAYER' : 'ACCOUNT / PLAYER ONE';
    const heroTitle = isVerify ? 'Verify your email' : isForgot ? 'Reset password' : isSignup ? 'Sign up' : 'Log in';
    const heroSub = isVerify ? 'Enter the six-digit demo code to confirm.' : isForgot ? 'We’ll simulate a reset link.' : isSignup ? 'Your next game starts here.' : 'Good to see you again.';

    let inner = '';
    if (isVerify) {
      inner = `
        <form id="verifyForm">
          <div class="demo-notice">Demo verification accepts any 6 digits (e.g. 123456).</div>
          <div class="form-group">
            <label for="verifyCode">Verification code</label>
            <input id="verifyCode" class="form-control" style="letter-spacing:0.35em;text-align:center;font-family:var(--font-mono);font-size:18px;" maxlength="6" placeholder="000000" required />
          </div>
          <button class="btn btn-lime btn-block" type="submit">Verify email →</button>
          <p style="text-align:center;margin:16px 0 0;font-size:13px;"><a class="form-link" href="#account">Skip to account</a></p>
        </form>
      `;
    } else if (isForgot) {
      inner = `
        <form id="forgotForm">
          <div class="form-group">
            <label for="forgotEmail">Email address</label>
            <input id="forgotEmail" class="form-control" type="email" placeholder="player@example.com" required />
          </div>
          <button class="btn btn-lime btn-block" type="submit">Send reset link →</button>
          <p style="text-align:center;margin:16px 0 0;font-size:13px;"><a class="form-link" href="#login">← Back to log in</a></p>
        </form>
      `;
    } else if (isSignup) {
      inner = `
        <form id="signupForm">
          <div class="demo-notice">Demo account stored locally in your browser. Passwords are never saved.</div>
          <div class="form-row">
            <div class="form-group"><label for="suFirst">First name</label><input id="suFirst" class="form-control" placeholder="First name" required /></div>
            <div class="form-group"><label for="suLast">Last name</label><input id="suLast" class="form-control" placeholder="Last name" required /></div>
          </div>
          <div class="form-group"><label for="suEmail">Email address</label><input id="suEmail" class="form-control" type="email" placeholder="player@example.com" required /></div>
          <div class="form-group"><label for="suPass">Password</label><input id="suPass" class="form-control" type="password" minlength="8" placeholder="At least 8 characters" required /></div>
          <button class="btn btn-lime btn-block" type="submit">Create account →</button>
          <p style="text-align:center;margin:16px 0 0;font-size:13px;"><a class="form-link" href="#login">Already a player? Log in</a></p>
        </form>
      `;
    } else {
      inner = `
        <form id="loginForm">
          <div class="demo-notice">Frontend demo sign-in — use any valid email &amp; 4+ char password.</div>
          <div class="form-group"><label for="liEmail">Email address</label><input id="liEmail" class="form-control" type="email" placeholder="player@example.com" required /></div>
          <div class="form-group"><label for="liPass">Password</label><input id="liPass" class="form-control" type="password" placeholder="Enter your password" required /></div>
          <div style="margin:-6px 0 14px;"><a class="form-link" href="#forgot">Forgot password?</a></div>
          <button class="btn btn-lime btn-block" type="submit">Log in →</button>
          <div class="social-auth-row">
            <button class="btn btn-dark btn-sm" type="button" data-social-login="Google">Google</button>
            <button class="btn btn-dark btn-sm" type="button" data-social-login="Discord">Discord</button>
            <button class="btn btn-dark btn-sm" type="button" data-social-login="Steam">Steam</button>
          </div>
          <p style="text-align:center;margin:0;font-size:13px;"><a class="form-link" href="#signup">New player? Create an account</a></p>
        </form>
      `;
    }

    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">${eyebrow}</span>
          <h1>${heroTitle}</h1>
          <p>${heroSub}</p>
        </div>
      </section>
      <div class="container">
        <div class="form-card">
          <div class="mascot-badge"><img src="assets/characters/ggpop-mascot.svg" alt="" /></div>
          <h2>${isVerify ? "Confirm it's you" : isForgot ? 'Recover access' : isSignup ? 'Create your account' : 'Welcome back'}</h2>
          <div id="authFeedback" class="form-feedback"></div>
          ${inner}
        </div>
      </div>
    `;
  }

  function renderAccount() {
    const session = A.getCustomerSession();
    if (!session) return renderAuthView('login');
    const orders = S.getOrders().filter((o) => o.email.toLowerCase() === session.email.toLowerCase());
    return `
      <section class="grid-hero">
        ${sparkleHTML()}
        <div class="container page-hero">
          <span class="eyebrow-pill">PLAYER PROFILE</span>
          <h1>Welcome, ${esc(session.firstName || session.name)}</h1>
          <p>${esc(session.email)} · ${session.verified ? 'Verified Demo Account' : 'Unverified — <a href="#verify" style="color:var(--lime);">verify now</a>'}</p>
        </div>
      </section>
      <section class="container account-grid">
        <div class="panel-card" style="padding:20px;">
          <button class="account-nav-btn active" type="button">Order history (${orders.length})</button>
          <a class="account-nav-btn" style="display:block;" href="#wishlist">Saved wishlist (${C.getWishlist().length})</a>
          <a class="account-nav-btn" style="display:block;" href="#checkout">Shopping bag (${C.getTotals().count})</a>
          <button class="account-nav-btn" type="button" id="customerLogoutBtn" style="color:var(--coral);">Log out</button>
        </div>
        <div class="panel-card">
          <span class="eyebrow">DEMO ORDERS</span>
          <h2 style="font-family:var(--font-display);font-size:24px;margin:6px 0 18px;">Your purchases</h2>
          ${orders.length ? `
            <div class="dark-table-wrap">
              <table class="dark-table">
                <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th>Total</th></tr></thead>
                <tbody>
                  ${orders.map((o) => `
                    <tr>
                      <td style="font-family:var(--font-mono);color:var(--lime);">${esc(o.id)}</td>
                      <td>${S.formatDate(o.date)}</td>
                      <td>${o.items.map((i) => esc(i.name)).join(', ')}</td>
                      <td>${esc(o.status)}</td>
                      <td style="font-family:var(--font-mono);">${S.formatMoney(o.total)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `<p style="color:var(--muted);">No demo orders placed under this email yet. <a href="#games" style="color:var(--lime);">Browse games →</a></p>`}
        </div>
      </section>
    `;
  }

  function renderRoute() {
    parseHash();
    setActiveNav();
    updateAnnouncement();
    document.getElementById('mobileNav').classList.remove('open');

    let html = '';
    if (state.route === 'home') html = renderHome();
    else if (state.route === 'games') html = renderCatalog({
      key: 'game', type: 'game', theme: 'theme-games', eyebrow: 'THE DIGITAL ARCADE / 01',
      title: 'Games', subtitle: 'Official PC titles across Action, RPG, Racing, Sports, Horror, Strategy & Indie.',
      categories: ['Action', 'Adventure', 'RPG', 'Racing', 'Sports', 'Horror', 'Strategy', 'Indie']
    });
    else if (state.route === 'software') html = renderCatalog({
      key: 'software', type: 'software', theme: 'theme-software', eyebrow: 'THE DIGITAL ARCADE / 02',
      title: 'Software', subtitle: 'Legitimate creative, 3D, productivity & development tools from official vendors.',
      categories: ['3D & Animation', 'Graphic Design', 'Video Editing', 'Productivity', 'Development', 'Office Applications']
    });
    else if (state.route === 'figures') html = renderCatalog({
      key: 'figure', type: 'figure', theme: 'theme-figures', eyebrow: 'THE DIGITAL ARCADE / 03',
      title: 'Pop Figures', subtitle: 'Display-worthy vinyl collectibles for your gaming desk.',
      categories: ['Marvel Figures', 'DC Figures', 'Anime Figures', 'Gaming Figures', 'Movie Characters', 'Funko Pop Collectibles']
    });
    else if (state.route === 'offers') html = renderCatalog({
      key: 'offer', type: 'offer', theme: 'theme-games', eyebrow: 'SPECIAL DEALS / LIMITED',
      title: 'Special Offers', subtitle: 'Discounted games, software plans & vinyl collectibles.',
      categories: ['game', 'software', 'figure']
    });
    else if (state.route === 'product') html = renderProductDetail(state.param);
    else if (state.route === 'about') html = renderAbout();
    else if (state.route === 'support') html = renderSupport();
    else if (state.route === 'wishlist') html = renderWishlist();
    else if (state.route === 'checkout') html = renderCheckout();
    else if (state.route === 'payment') html = renderPayment();
    else if (state.route === 'order-success') html = renderOrderSuccess(state.param);
    else if (['login', 'signup', 'forgot', 'verify'].includes(state.route)) html = renderAuthView(state.route);
    else if (state.route === 'account') html = renderAccount();
    else html = renderHome();

    root.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'instant' });
    bindPageForms();
  }

  /* ---------------- Cart Drawer & Search ---------------- */

  function openCart() {
    renderCartDrawer();
    cartDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
  }

  function renderCartDrawer() {
    const t = C.getTotals();
    const body = document.getElementById('cartDrawerBody');
    const foot = document.getElementById('cartDrawerFoot');
    if (t.items.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <img src="assets/characters/ggpop-mascot.svg" alt="" />
          <h3>Your bag is empty</h3>
          <p>Drop a few games, creative apps, or figures in here.</p>
          <a class="btn btn-lime btn-sm" href="#games" id="drawerShopBtn">Browse games</a>
        </div>
      `;
      foot.innerHTML = '';
      const b = document.getElementById('drawerShopBtn');
      if (b) b.addEventListener('click', closeCart);
      return;
    }

    body.innerHTML = t.items.map(({ product, qty, lineTotal }) => `
      <div class="checkout-item">
        <img class="${product.type === 'software' ? 'is-software' : ''}" src="${esc(product.image)}" alt="${esc(product.name)}"
          onerror="this.onerror=null;this.src='${esc(P.getFallbackFor(product.type))}';" />
        <div class="checkout-item-info">
          <h4>${esc(product.name)}</h4>
          <p>${S.formatMoney(product.price)} each</p>
          <div class="qty-controls">
            <button class="qty-btn" type="button" data-qty-id="${esc(product.id)}" data-qty-val="${qty - 1}">−</button>
            <span style="font-family:var(--font-mono);font-size:12px;">${qty}</span>
            <button class="qty-btn" type="button" data-qty-id="${esc(product.id)}" data-qty-val="${qty + 1}">+</button>
            <button class="remove-link" type="button" data-remove-cart="${esc(product.id)}">Remove</button>
          </div>
        </div>
        <strong style="font-family:var(--font-mono);color:var(--lime);font-size:13px;">${S.formatMoney(lineTotal)}</strong>
      </div>
    `).join('');

    foot.innerHTML = `
      <div class="summary-row" style="padding:4px 0;"><span>Subtotal</span><strong>${S.formatMoney(t.subtotal)}</strong></div>
      ${t.discountAmount > 0 ? `<div class="summary-row" style="padding:4px 0;color:var(--lime);"><span>Coupon (${esc(t.coupon.code)})</span><strong>-${S.formatMoney(t.discountAmount)}</strong></div>` : ''}
      <div class="summary-row total" style="margin-top:6px;padding-top:10px;"><span>Total</span><span class="amount">${S.formatMoney(t.total)}</span></div>
      <div style="display:grid;gap:8px;margin-top:14px;">
        <a class="btn btn-lime btn-block" href="#checkout" id="drawerCheckoutBtn">Proceed to checkout →</a>
      </div>
    `;
    const btn = document.getElementById('drawerCheckoutBtn');
    if (btn) btn.addEventListener('click', closeCart);
  }

  function openSearch() {
    searchOverlay.classList.add('open');
    searchInput.value = '';
    renderSearchResults('');
    setTimeout(() => searchInput.focus(), 40);
  }

  function closeSearch() {
    searchOverlay.classList.remove('open');
  }

  function renderSearchResults(q) {
    const query = q.trim().toLowerCase();
    const list = P.getAll().filter((p) => p.status !== 'Archived' && p.status !== 'Draft');
    const hits = query
      ? list.filter((p) => `${p.name} ${p.category} ${p.platform} ${p.type} ${p.vendor || ''} ${p.collection || ''}`.toLowerCase().includes(query))
      : list.slice(0, 6);

    if (!hits.length) {
      searchResults.innerHTML = `<div style="padding:26px;text-align:center;color:var(--muted);">No matches for "${esc(q)}"</div>`;
      return;
    }

    searchResults.innerHTML = hits.slice(0, 10).map((p) => `
      <div class="search-item" data-search-pick="${esc(p.id)}">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.onerror=null;this.src='${esc(P.getFallbackFor(p.type))}';" />
        <div class="search-item-meta">
          <div class="search-item-title">${esc(p.name)}</div>
          <div class="search-item-sub">${esc(p.type)} · ${esc(p.category)}</div>
        </div>
        <span class="search-item-price">${Number(p.price) === 0 ? 'FREE' : S.formatMoney(p.price)}</span>
      </div>
    `).join('');
  }

  /* ---------------- Form Handlers ---------------- */

  function bindPageForms() {
    const supportForm = document.getElementById('supportForm');
    if (supportForm) {
      supportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fb = document.getElementById('supportFeedback');
        S.addTicket({
          name: document.getElementById('supName').value.trim(),
          email: document.getElementById('supEmail').value.trim(),
          topic: document.getElementById('supTopic').value,
          message: document.getElementById('supMsg').value.trim()
        });
        fb.className = 'form-feedback show success';
        fb.textContent = 'Ticket received! Our demo support log saved your message locally.';
        supportForm.reset();
      });
    }

    const couponForm = document.getElementById('couponForm');
    if (couponForm) {
      couponForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = C.applyCoupon(document.getElementById('couponInput').value);
        toast(res.message, res.ok ? 'ok' : 'error');
        renderRoute();
      });
    }
    const rmCoupon = document.getElementById('removeCouponBtn');
    if (rmCoupon) {
      rmCoupon.addEventListener('click', () => {
        C.clearCoupon();
        toast('Coupon removed.');
        renderRoute();
      });
    }

    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
      paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fb = document.getElementById('payFeedback');
        const name = document.getElementById('payName').value.trim();
        const email = document.getElementById('payEmail').value.trim();
        const card = document.getElementById('payCard').value.replace(/\s+/g, '');
        if (!name || !email.includes('@') || card.length < 12) {
          fb.className = 'form-feedback show error';
          fb.textContent = 'Please enter a valid name, email, and mock card number (12+ digits).';
          return;
        }

        const totals = C.getTotals();
        const orders = S.getOrders();
        const nextNum = orders.reduce((m, o) => Math.max(m, parseInt(String(o.id).replace(/\D/g, ''), 10) || 1052), 1052) + 1;
        const orderId = '#' + nextNum;

        const newOrder = {
          id: orderId,
          customer: name,
          email,
          date: S.todayISO(),
          items: totals.items.map((i) => ({ productId: i.product.id, name: i.product.name, qty: i.qty, price: i.product.price })),
          total: Number(totals.total.toFixed(2)),
          paymentStatus: 'Paid',
          status: 'Processing',
          coupon: totals.coupon ? totals.coupon.code : null
        };
        orders.unshift(newOrder);
        S.setOrders(orders);

        // Decrement inventory live
        const allProds = P.getAll();
        totals.items.forEach((it) => {
          const target = allProds.find((x) => x.id === it.product.id);
          if (target) target.stock = Math.max(0, (Number(target.stock) || 0) - it.qty);
        });
        P.saveAll(allProds);

        // Increment coupon usage
        if (totals.coupon) {
          const coupons = S.getDiscounts();
          const c = coupons.find((x) => x.code.toUpperCase() === totals.coupon.code.toUpperCase());
          if (c) c.used = (Number(c.used) || 0) + 1;
          S.setDiscounts(coupons);
        }

        // Update customer record
        const customers = S.getCustomers();
        const existingCust = customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
        if (existingCust) {
          existingCust.orders = (Number(existingCust.orders) || 0) + 1;
          existingCust.spent = Number(((Number(existingCust.spent) || 0) + newOrder.total).toFixed(2));
          existingCust.lastOrder = newOrder.date;
        } else {
          customers.unshift({
            id: 'C' + Math.floor(400 + Math.random() * 599),
            name, email, joined: newOrder.date, lastOrder: newOrder.date,
            orders: 1, spent: newOrder.total, status: 'Active'
          });
        }
        S.setCustomers(customers);
        S.pushNotification(`New order ${orderId}`, `${name} completed a demo order (${S.formatMoney(newOrder.total)}).`);
        S.SFX.play('coin');
        C.clearCart();
        updateBadges(true);
        navigate('order-success/' + nextNum);
      });
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = A.registerCustomer({
          firstName: document.getElementById('suFirst').value,
          lastName: document.getElementById('suLast').value,
          email: document.getElementById('suEmail').value,
          password: document.getElementById('suPass').value
        });
        if (!res.ok) {
          const fb = document.getElementById('authFeedback');
          fb.className = 'form-feedback show error';
          fb.textContent = res.message;
          return;
        }
        updateBadges();
        toast('Account created! Please verify your email (demo).');
        navigate('verify');
      });
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = A.loginCustomer({
          email: document.getElementById('liEmail').value,
          password: document.getElementById('liPass').value
        });
        if (!res.ok) {
          const fb = document.getElementById('authFeedback');
          fb.className = 'form-feedback show error';
          fb.textContent = res.message;
          return;
        }
        updateBadges();
        toast(`Welcome back, ${res.user.name}!`);
        navigate('account');
      });
    }

    const verifyForm = document.getElementById('verifyForm');
    if (verifyForm) {
      verifyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = A.verifyCustomerEmail(document.getElementById('verifyCode').value);
        const fb = document.getElementById('authFeedback');
        if (!res.ok) {
          fb.className = 'form-feedback show error';
          fb.textContent = res.message;
          return;
        }
        toast(res.message);
        navigate('account');
      });
    }

    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) {
      forgotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fb = document.getElementById('authFeedback');
        fb.className = 'form-feedback show success';
        fb.textContent = 'Demo reset link simulated! No real email was sent.';
      });
    }

    const logoutBtn = document.getElementById('customerLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        A.logoutCustomer();
        updateBadges();
        toast('Signed out.');
        navigate('home');
      });
    }
  }

  /* ---------------- Global Click Delegation ---------------- */

  document.addEventListener('click', (e) => {
    const openProd = e.target.closest('[data-open-product]');
    if (openProd && !e.target.closest('[data-toggle-wish]') && !e.target.closest('[data-add-cart]')) {
      navigate('product/' + openProd.dataset.openProduct);
      return;
    }

    const addBtn = e.target.closest('[data-add-cart]');
    if (addBtn) {
      e.stopPropagation();
      const res = C.addItem(addBtn.dataset.addCart, 1);
      if (res.ok) {
        toast(`Added ${res.product.name} to bag!`);
        if (addBtn.classList.contains('add-plus-btn')) {
          addBtn.classList.add('added');
          addBtn.textContent = '✓';
          setTimeout(() => { addBtn.classList.remove('added'); addBtn.textContent = '+'; }, 900);
        }
        updateBadges(true);
      } else {
        toast(res.message, 'error');
      }
      return;
    }

    const wishBtn = e.target.closest('[data-toggle-wish]');
    if (wishBtn) {
      e.stopPropagation();
      const added = C.toggleWishlist(wishBtn.dataset.toggleWish);
      toast(added ? 'Saved to wishlist ♥' : 'Removed from wishlist');
      updateBadges();
      renderRoute();
      return;
    }

    const qtyBtn = e.target.closest('[data-qty-id]');
    if (qtyBtn) {
      C.updateQty(qtyBtn.dataset.qtyId, parseInt(qtyBtn.dataset.qtyVal, 10));
      updateBadges();
      renderCartDrawer();
      if (state.route === 'checkout' || state.route === 'payment') renderRoute();
      return;
    }

    const rmBtn = e.target.closest('[data-remove-cart]');
    if (rmBtn) {
      C.removeItem(rmBtn.dataset.removeCart);
      updateBadges();
      renderCartDrawer();
      if (state.route === 'checkout' || state.route === 'payment') renderRoute();
      return;
    }

    const filterBtn = e.target.closest('[data-filter-key]');
    if (filterBtn) {
      const k = filterBtn.dataset.filterKey;
      state.filter[k] = filterBtn.dataset.filterVal;
      state.page[k] = 1;
      renderRoute();
      return;
    }

    const pageBtn = e.target.closest('[data-page-key]');
    if (pageBtn) {
      const k = pageBtn.dataset.pageKey;
      state.page[k] = parseInt(pageBtn.dataset.pageVal, 10);
      renderRoute();
      return;
    }

    const slideBtn = e.target.closest('[data-slide]');
    if (slideBtn) {
      const [key, dir] = slideBtn.dataset.slide.split(':');
      state.homeOffsets[key] = Math.max(0, (state.homeOffsets[key] + parseInt(dir, 10) + 12) % 12);
      renderRoute();
      return;
    }

    const gThumb = e.target.closest('[data-gallery-src]');
    if (gThumb) {
      document.getElementById('detailMainImg').src = gThumb.dataset.gallerySrc;
      document.querySelectorAll('.gallery-thumb').forEach((t) => t.classList.remove('active'));
      gThumb.classList.add('active');
      return;
    }

    const copyBtn = e.target.closest('[data-copy-code]');
    if (copyBtn) {
      const code = copyBtn.dataset.copyCode;
      if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
      C.applyCoupon(code);
      toast(`Coupon ${code} copied & applied!`);
      return;
    }

    const socialBtn = e.target.closest('[data-social-login]');
    if (socialBtn) {
      const res = A.socialDemoLogin(socialBtn.dataset.socialLogin);
      updateBadges();
      toast(`Signed in as ${res.user.name} (demo).`);
      navigate('account');
      return;
    }

    const searchPick = e.target.closest('[data-search-pick]');
    if (searchPick) {
      closeSearch();
      navigate('product/' + searchPick.dataset.searchPick);
      return;
    }

    if (e.target.closest('[data-open-intro]')) {
      IntroGame.open(true);
    }
  });

  document.addEventListener('change', (e) => {
    const sortEl = e.target.closest('[data-sort-key]');
    if (sortEl) {
      state.sort[sortEl.dataset.sortKey] = sortEl.value;
      renderRoute();
    }
  });

  /* ---------------- Intro Loading Screen & Playable 2D Mini-Game ---------------- */

  const IntroGame = (function () {
    const overlay = document.getElementById('introOverlay');
    const canvas = document.getElementById('arcadeCanvas');
    const ctx = canvas.getContext('2d');
    const progressFill = document.getElementById('introProgressFill');
    const scoreEl = document.getElementById('gameScore');
    const hiEl = document.getElementById('gameHighScore');
    const livesEl = document.getElementById('gameLives');
    const startOverlay = document.getElementById('arcadeStartOverlay');
    const overOverlay = document.getElementById('arcadeGameOverOverlay');
    const overSummary = document.getElementById('gameOverSummary');
    const skipCheckbox = document.getElementById('skipIntroCheckbox');

    let raf = null;
    let bootTimer = null;
    let running = false;
    let interacted = false;
    let bootPct = 0;

    const keys = { left: false, right: false };
    let score = 0;
    let lives = 3;
    let highScore = Number(S.get(S.KEYS.HIGH_SCORE, 0)) || 0;
    let dashTimer = 0;
    let spawnTimer = 0;
    let items = [];
    let particles = [];
    const stars = Array.from({ length: 28 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      s: Math.random() * 2 + 1,
      v: Math.random() * 0.6 + 0.25
    }));

    const player = { x: canvas.width / 2 - 22, y: canvas.height - 54, w: 44, h: 38, vx: 0 };

    function updateHUD() {
      scoreEl.textContent = score;
      hiEl.textContent = highScore;
      livesEl.textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
    }

    function drawMascot(x, y, w, h) {
      // Antenna
      ctx.fillStyle = '#7948D5';
      ctx.fillRect(x + w * 0.46, y - 6, 4, 7);
      ctx.fillStyle = '#FF6B5A';
      ctx.fillRect(x + w * 0.42, y - 11, 8, 6);
      // Side nubs
      ctx.fillStyle = '#C7F53C';
      ctx.fillRect(x - 4, y + 10, 4, 12);
      ctx.fillRect(x + w, y + 10, 4, 12);
      // Main cube
      ctx.fillStyle = '#C7F53C';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#9BCC1F';
      ctx.fillRect(x, y + h - 5, w, 5);
      // Screen
      ctx.fillStyle = '#100D20';
      ctx.fillRect(x + 6, y + 6, w - 12, h - 14);
      // Eyes
      ctx.fillStyle = '#C7F53C';
      ctx.fillRect(x + 12, y + 12, 5, 6);
      ctx.fillRect(x + w - 17, y + 12, 5, 6);
      // Smile
      ctx.fillRect(x + w / 2 - 5, y + 21, 10, 3);
      // Feet
      ctx.fillStyle = '#7948D5';
      ctx.fillRect(x + 6, y + h, 10, 6);
      ctx.fillRect(x + w - 16, y + h, 10, 6);
    }

    function burst(x, y, color) {
      for (let i = 0; i < 8; i++) {
        particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 5,
          vy: (Math.random() - 0.5) * 5 - 1,
          life: 22,
          color
        });
      }
    }

    function spawnItem() {
      const r = Math.random();
      let kind = 'coin';
      if (r > 0.72) kind = 'bomb';
      else if (r > 0.56) kind = 'gem';
      items.push({
        kind,
        x: 24 + Math.random() * (canvas.width - 48),
        y: -18,
        size: kind === 'bomb' ? 20 : 18,
        vy: 2.2 + Math.min(3.5, score / 220) + Math.random() * 1.1
      });
    }

    function drawBackground() {
      ctx.fillStyle = '#0D091B';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(121,72,213,0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < canvas.width; gx += 35) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke();
      }
      for (let gy = 0; gy < canvas.height; gy += 35) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(199,245,60,0.45)';
      stars.forEach((s) => {
        if (running) s.y += s.v;
        if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }
        ctx.fillRect(s.x, s.y, s.s, s.s);
      });
      // Floor line
      ctx.fillStyle = '#5526A8';
      ctx.fillRect(0, canvas.height - 10, canvas.width, 10);
    }

    function loop() {
      drawBackground();
      if (running) {
        const speed = dashTimer > 0 ? 9.5 : 5.4;
        if (dashTimer > 0) dashTimer--;
        if (keys.left) player.x -= speed;
        if (keys.right) player.x += speed;
        player.x = Math.max(8, Math.min(canvas.width - player.w - 8, player.x));

        spawnTimer++;
        const interval = Math.max(24, 48 - Math.floor(score / 80));
        if (spawnTimer >= interval) {
          spawnTimer = 0;
          spawnItem();
        }

        items.forEach((it) => { it.y += it.vy; });

        items = items.filter((it) => {
          const hit = it.x + it.size > player.x && it.x - it.size < player.x + player.w &&
            it.y + it.size > player.y && it.y - it.size < player.y + player.h;
          if (hit) {
            if (it.kind === 'bomb') {
              lives--;
              S.SFX.play('hit');
              burst(it.x, it.y, '#FF6B7A');
              updateHUD();
              if (lives <= 0) {
                endGame();
              }
            } else {
              const pts = it.kind === 'gem' ? 25 : 10;
              score += pts;
              if (score > highScore) {
                highScore = score;
                S.set(S.KEYS.HIGH_SCORE, highScore);
              }
              S.SFX.play('coin');
              burst(it.x, it.y, it.kind === 'gem' ? '#C7F53C' : '#FFC94A');
              updateHUD();
            }
            return false;
          }
          return it.y < canvas.height + 24;
        });
      }

      // Draw falling items
      items.forEach((it) => {
        if (it.kind === 'coin') {
          ctx.fillStyle = '#FFC94A';
          ctx.fillRect(it.x - 8, it.y - 8, 16, 16);
          ctx.fillStyle = '#FFF3B0';
          ctx.fillRect(it.x - 4, it.y - 4, 8, 8);
        } else if (it.kind === 'gem') {
          ctx.fillStyle = '#C7F53C';
          ctx.beginPath();
          ctx.moveTo(it.x, it.y - 10);
          ctx.lineTo(it.x + 9, it.y);
          ctx.lineTo(it.x, it.y + 10);
          ctx.lineTo(it.x - 9, it.y);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = '#FF5D7A';
          ctx.fillRect(it.x - 9, it.y - 9, 18, 18);
          ctx.fillStyle = '#100D20';
          ctx.fillRect(it.x - 5, it.y - 5, 4, 4);
          ctx.fillRect(it.x + 1, it.y - 5, 4, 4);
          ctx.fillRect(it.x - 4, it.y + 2, 8, 3);
        }
      });

      // Draw dash trail
      if (dashTimer > 0) {
        ctx.fillStyle = 'rgba(199, 245, 60, 0.28)';
        ctx.fillRect(player.x - 8, player.y + 6, player.w + 16, player.h - 10);
      }

      drawMascot(player.x, player.y, player.w, player.h);

      // Draw particles
      particles = particles.filter((pt) => {
        pt.x += pt.vx; pt.y += pt.vy; pt.life--;
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.life / 22);
        ctx.fillRect(pt.x, pt.y, 4, 4);
        ctx.globalAlpha = 1;
        return pt.life > 0;
      });

      raf = requestAnimationFrame(loop);
    }

    function startGame() {
      interacted = true;
      clearInterval(bootTimer);
      progressFill.style.width = '100%';
      score = 0;
      lives = 3;
      items = [];
      particles = [];
      player.x = canvas.width / 2 - player.w / 2;
      running = true;
      startOverlay.classList.add('hidden');
      overOverlay.classList.add('hidden');
      S.SFX.play('start');
      updateHUD();
    }

    function endGame() {
      running = false;
      overSummary.textContent = `Final Score: ${score} · High Score: ${highScore}`;
      overOverlay.classList.remove('hidden');
    }

    function close() {
      running = false;
      clearInterval(bootTimer);
      cancelAnimationFrame(raf);
      if (skipCheckbox.checked) S.set(S.KEYS.INTRO_SKIP, true);
      overlay.classList.add('hidden');
      document.body.classList.remove('no-scroll');
    }

    function open(force = false) {
      const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!force && (S.get(S.KEYS.INTRO_SKIP, false) || prefersReduced)) return;

      skipCheckbox.checked = !!S.get(S.KEYS.INTRO_SKIP, false);
      interacted = false;
      bootPct = 0;
      progressFill.style.width = '0%';
      running = false;
      items = [];
      score = 0;
      lives = 3;
      updateHUD();
      startOverlay.classList.remove('hidden');
      overOverlay.classList.add('hidden');
      overlay.classList.remove('hidden');
      document.body.classList.add('no-scroll');

      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);

      // Smooth ~6.5s auto-loading progress if user does not interact
      clearInterval(bootTimer);
      if (!force) {
        bootTimer = setInterval(() => {
          if (interacted) { clearInterval(bootTimer); return; }
          bootPct += 1.5;
          progressFill.style.width = Math.min(100, bootPct) + '%';
          if (bootPct >= 100) {
            clearInterval(bootTimer);
            close();
          }
        }, 105);
      } else {
        progressFill.style.width = '100%';
      }
    }

    // Bind controls
    document.getElementById('pressStartBtn').addEventListener('click', startGame);
    document.getElementById('restartGameBtn').addEventListener('click', startGame);
    document.getElementById('introSkipBtn').addEventListener('click', close);
    document.getElementById('enterStoreQuickBtn').addEventListener('click', close);
    document.getElementById('enterAfterGameBtn').addEventListener('click', close);
    document.getElementById('introMuteBtn').addEventListener('click', () => { S.SFX.toggleMute(); updateSoundUI(); });

    const leftBtn = document.getElementById('touchLeftBtn');
    const rightBtn = document.getElementById('touchRightBtn');
    const dashBtn = document.getElementById('touchDashBtn');

    leftBtn.addEventListener('pointerdown', () => { keys.left = true; if (!running && !overlay.classList.contains('hidden')) startGame(); });
    leftBtn.addEventListener('pointerup', () => keys.left = false);
    leftBtn.addEventListener('pointerleave', () => keys.left = false);

    rightBtn.addEventListener('pointerdown', () => { keys.right = true; if (!running && !overlay.classList.contains('hidden')) startGame(); });
    rightBtn.addEventListener('pointerup', () => keys.right = false);
    rightBtn.addEventListener('pointerleave', () => keys.right = false);

    dashBtn.addEventListener('click', () => { if (!running && !overlay.classList.contains('hidden')) startGame(); dashTimer = 14; });

    canvas.addEventListener('pointermove', (ev) => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const relX = ((ev.clientX - rect.left) / rect.width) * canvas.width;
      player.x = Math.max(8, Math.min(canvas.width - player.w - 8, relX - player.w / 2));
    });

    window.addEventListener('keydown', (ev) => {
      if (overlay.classList.contains('hidden')) return;
      if (['ArrowLeft', 'ArrowRight', 'Space', ' '].includes(ev.key)) ev.preventDefault();
      if (ev.key === 'ArrowLeft' || ev.key.toLowerCase() === 'a') keys.left = true;
      if (ev.key === 'ArrowRight' || ev.key.toLowerCase() === 'd') keys.right = true;
      if (ev.key === ' ') {
        if (!running) startGame();
        else dashTimer = 14;
      }
      if (ev.key === 'Escape') close();
    });

    window.addEventListener('keyup', (ev) => {
      if (ev.key === 'ArrowLeft' || ev.key.toLowerCase() === 'a') keys.left = false;
      if (ev.key === 'ArrowRight' || ev.key.toLowerCase() === 'd') keys.right = false;
    });

    return { open, close };
  })();

  /* ---------------- Chrome Event Bindings ---------------- */

  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', closeCart);
  drawerBackdrop.addEventListener('click', closeCart);

  document.getElementById('openSearchBtn').addEventListener('click', openSearch);
  document.getElementById('closeSearchBtn').addEventListener('click', closeSearch);
  searchOverlay.addEventListener('click', (e) => { if (e.target === searchOverlay) closeSearch(); });
  searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('mobileNav').classList.toggle('open');
  });

  document.getElementById('soundToggleBtn').addEventListener('click', () => {
    S.SFX.toggleMute();
    updateSoundUI();
    toast(S.SFX.isMuted() ? 'Arcade SFX muted' : 'Arcade SFX enabled');
  });

  document.getElementById('replayIntroBtn').addEventListener('click', () => IntroGame.open(true));

  document.getElementById('newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value.trim();
    if (!email) return;
    S.addNewsletter(email);
    const msg = document.getElementById('newsletterMsg');
    msg.style.display = 'block';
    msg.textContent = "You're on the Loot Mail list! Check code PLAY10.";
    document.getElementById('newsletterEmail').value = '';
    S.SFX.play('coin');
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape') {
      closeSearch();
      closeCart();
    }
  });

  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('ggpop:cart-updated', () => updateBadges());
  window.addEventListener('ggpop:wishlist-updated', () => updateBadges());

  // Instant sync when admin dashboard modifies LocalStorage in another tab
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key.startsWith('ggpop_')) {
      updateAnnouncement();
      updateBadges();
      renderRoute();
    }
  });

  // Boot
  updateSoundUI();
  updateBadges();
  renderRoute();
  IntroGame.open(false);
})();
