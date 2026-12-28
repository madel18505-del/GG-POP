# GG POP — Retro Gaming E-Commerce Storefront & Admin Dashboard

A complete, responsive, zero-backend static e-commerce storefront (`index.html`) and connected admin command center (`admin.html`) built with **HTML5, CSS3, Vanilla JavaScript (ES6+), SVG graphics, and LocalStorage persistence**.

---

## Project Structure

```text
GG-POP/
├── index.html                  # Customer-facing storefront entry point
├── admin.html                  # Connected store admin console
├── css/
│   ├── style.css               # Storefront retro-arcade dark purple + neon lime theme
│   └── admin.css               # Admin dashboard dark sidebar + light workspace theme
├── js/
│   ├── storage.js              # Shared LocalStorage data layer + optional Web Audio SFX
│   ├── products.js             # Centralized catalog (20 games, 12 software apps, 8 figures)
│   ├── cart.js                 # Cart, wishlist & live coupon code manager
│   ├── auth.js                 # Demo customer & admin authentication helper
│   ├── app.js                  # Storefront SPA router, playable Coin Catch intro game & checkout
│   └── admin.js                # Full admin CRUD, SVG chart, orders, inventory, coupons & CMS
├── assets/
│   ├── images/
│   │   ├── figures/            # Studio-lit vinyl collectible figure photography
│   │   └── placeholder-*.svg   # Offline category fallback graphics
│   ├── logos/                  # GG POP SVG logo
│   ├── characters/             # GG POP pixel-art cube mascot (idle & waving SVGs)
│   └── icons/                  # Reusable SVG icons
└── README.md
```

---

## How to Run Locally

No build tools, Node.js, Python, or backend servers are required.

1. Double-click **`index.html`** to open the storefront in your browser.
2. Open **`admin.html`** (or click **Admin Console** in the footer) to access the admin dashboard.

> Tip: For the cleanest testing experience across `index.html` and `admin.html` with live `storage` event syncing between tabs, keep both files open on the same origin (for example, using VS Code Live Server or `npx serve .` or any static host).

---

## Admin Dashboard Demo Credentials

Open `admin.html` and sign in with:

- **Work email:** `admin@ggpop.com`
- **Password:** `GGPopAdmin!2026`

*(These credentials are intentionally documented here and NOT displayed on the customer storefront. You can also test the demo **Reset password** flow from the admin login screen.)*

---

## Features Overview

### Storefront (`index.html`)
- **Playable Intro Mini-Game (`COIN CATCH`)**: Control the pixel-art GG POP mascot using Arrow keys / `A` & `D` / touch buttons / pointer drag, press `Spacebar` to dash, catch coins (+10) & neon gems (+25), dodge red glitches. Features high-score persistence, SFX mute toggle, auto-progress bar (~6.5s if untouched), **Skip Intro**, and "Skip on future visits" saved in LocalStorage. Respects `prefers-reduced-motion`.
- **Homepage**: Hero with GG POP waving mascot (editable from Admin), Trending Games, Featured Software, Popular Pop Figures, Best Sellers, New Arrivals, Special Offers promo banner, Official Platforms strip, and Loot Mail newsletter signup.
- **Catalogs & Filters**:
  - **Games** (20 titles): Action, Adventure, RPG, Racing, Sports, Horror, Strategy, Indie — with real Steam CDN cover artwork & official external links to Steam, Epic Games Store, and GOG.
  - **Software** (12 titles): Autodesk Maya, 3ds Max, Adobe Photoshop, Illustrator, Premiere Pro, After Effects, Substance 3D, Microsoft Office, Microsoft 365, Visual Studio, Blender, Cinema 4D — with official Wikimedia Commons SVG logos and vendor website links.
  - **Pop Figures** (8 vinyl collectibles): Marvel Figures, DC Figures, Anime Figures, Gaming Figures, Movie Characters, Funko Pop Collectibles — with cohesive studio-lit vinyl product photography on `#1D1536` dark purple backdrops plus the signature GG POP Sidekick Edition.
- **Shopping & Search**: Instant search overlay (`Ctrl/Cmd + K`), sorting (Featured, Popularity, Price, Discount), pagination, slide-out bag drawer, wishlist, live coupon codes (`PLAY10`, `LOOT15`), and two-step demo checkout.
- **Product Detail Views**: Tailored layouts per product type (Game, Software, Pop Figure) with interactive 3-thumbnail gallery, specs, stock status, wishlist toggle, external store links, and related items.
- **Customer Demo Auth & Support**: Log in, Sign up, Forgot password, Verify email, Account order history, and Support ticket form.

### Admin Dashboard (`admin.html`)
- **Overview**: KPI cards (Net Sales, Orders, Customers, Products, Avg. Order Value), interactive SVG revenue chart, recent orders, best sellers, latest customers, and low-inventory alerts.
- **Products (CRUD)**: Add, edit, delete, filter by collection, search, upload local image preview (DataURL) or paste image URLs, export CSV. Changes sync immediately to `index.html`.
- **Orders**: Search/filter orders, inspect order details, update payment & fulfillment status, delete demo orders, export CSV. New storefront demo checkout orders appear automatically.
- **Customers**: Synced with demo sign-ups and checkouts, status toggle (Active/Suspended), export CSV.
- **Inventory**: Split into Digital Licenses & Physical Inventory with instant stock adjustment buttons (`-5/+10` or `-1/+5`).
- **Discounts**: Create, edit, and delete coupon codes usable directly inside `index.html` checkout.
- **Store Content**: Edit announcement bar, hero headline, description, CTAs, and promo banner/code live.
- **Analytics, Settings & 404 Page**: Catalog breakdown, newsletter signups, support tickets, Reset Demo Data button, and styled 404 preview (`admin.html#404`).

---

## How to Edit Products & Images

Open **`js/products.js`**. All product data, image URLs, fallback URLs, and official store links are centralized inside `DEFAULT_PRODUCTS`.

- **Video Games**: Uses official Steam CDN artwork (`capsule_616x353.jpg`, `header.jpg`, `library_hero.jpg`) with automatic fallback to `assets/images/placeholder-game.svg`.
- **Software**: Uses official Wikimedia Commons SVG logos with fallback to `assets/images/placeholder-software.svg`.
- **Pop Figures**: Uses local studio photos inside `assets/images/figures/`.
- **Runtime Editing**: Any product added or updated in `admin.html` is saved to LocalStorage and overrides the initial defaults automatically.

---

## How LocalStorage Persistence Works (Important Limitation)

All dynamic data (catalog edits, orders, inventory counts, coupons, cart, wishlist, customer accounts, newsletter signups, tickets, arcade high score, and intro preference) is stored in the user's **browser LocalStorage**.

- **Browser-specific**: Changes made on one browser or device do **not** sync to other visitors or devices.
- **Storage limit**: LocalStorage is typically capped around 5 MB per origin — keep uploaded local image previews reasonably small or prefer hosted HTTPS image URLs.
- **Demo Reset**: Go to `admin.html` → **Settings** → **Reset Demo Data** to restore factory defaults.

---

## Demo-Only Features

- Customer and admin authentication (no server sessions or cryptographic password storage).
- Email verification (accepts any 6-digit code).
- Checkout payment form (**never enter real credit card information**; no payment gateway is connected and card numbers are never stored).
- Support ticket submission and newsletter signup (stored locally for admin preview).

---

## Deploying to Free Static Hosting

Because GG POP uses only relative paths and zero server dependencies, it deploys in seconds:

- **GitHub Pages**: Push the `GG-POP/` folder contents to a repository → **Settings → Pages** → deploy from `main` branch root (`/`).
- **Netlify**: Drag and drop the `GG-POP/` folder into Netlify Drop (`app.netlify.com/drop`).
- **Cloudflare Pages**: Connect your repo or upload the folder directly in **Workers & Pages → Create → Upload assets**.

---

## Disclaimer

GG POP is an independent demonstration e-commerce project. It is **not officially affiliated with, endorsed by, or sponsored by** Valve/Steam, Epic Games, GOG, Autodesk, Adobe, Microsoft, Blender Foundation, Maxon, or Funko. All trademarks and logos belong to their respective owners.
