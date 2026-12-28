/* ==========================================================================
   GG POP — Centralized Product Catalog
   All image URLs, official store links, and product specs live here so they
   can be updated easily or modified live from admin.html (LocalStorage).
   ========================================================================== */

(function (global) {
  'use strict';

  function steamHero(id) {
    return `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/header.jpg`;
  }
  function steamCapsule(id) {
    return `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${id}/capsule_616x353.jpg`;
  }
  function steamLibrary(id) {
    return `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_hero.jpg`;
  }
  function steamStore(id) {
    return `https://store.steampowered.com/app/${id}/`;
  }

  const FALLBACKS = {
    game: 'assets/images/placeholder-game.svg',
    software: 'assets/images/placeholder-software.svg',
    figure: 'assets/images/placeholder-figure.svg'
  };

  function makeGame(g) {
    const cover = g.image || steamCapsule(g.steamId);
    const header = g.header || (g.steamId ? steamHero(g.steamId) : cover);
    const wide = g.wide || (g.steamId ? steamLibrary(g.steamId) : cover);
    const stores = [];
    if (g.steamId) stores.push({ name: 'Steam', url: steamStore(g.steamId) });
    if (g.epicUrl) stores.push({ name: 'Epic Games', url: g.epicUrl });
    if (g.gogUrl) stores.push({ name: 'GOG', url: g.gogUrl });
    if (g.officialUrl) stores.push({ name: g.officialLabel || 'Official Site', url: g.officialUrl });

    return {
      id: g.id,
      sku: g.sku,
      type: 'game',
      name: g.name,
      category: g.category,
      platform: g.platform || 'PC',
      price: g.price,
      originalPrice: g.originalPrice || g.price,
      discount: g.originalPrice && g.originalPrice > g.price
        ? Math.round((1 - g.price / g.originalPrice) * 100)
        : 0,
      rating: g.rating || 4.8,
      reviews: g.reviews || 120,
      stock: g.stock ?? 85,
      reserved: g.reserved ?? 8,
      status: g.status || 'Active',
      badge: g.badge || '',
      featured: !!g.featured,
      trending: !!g.trending,
      newArrival: !!g.newArrival,
      licenseType: g.licenseType || (g.steamId ? 'Steam key' : 'Digital key'),
      os: g.os || 'Windows 10/11',
      image: cover,
      fallbackImage: header !== cover ? header : FALLBACKS.game,
      gallery: [
        { label: '01 / COVER ART', url: cover },
        { label: '02 / STORE HEADER', url: header },
        { label: '03 / KEY ART', url: wide }
      ],
      description: g.description,
      developer: g.developer || 'Official Studio',
      releaseYear: g.releaseYear || '2024',
      stores
    };
  }

  function makeSoftware(s) {
    return {
      id: s.id,
      sku: s.sku,
      type: 'software',
      name: s.name,
      category: s.category,
      platform: s.os,
      os: s.os,
      price: s.price,
      originalPrice: s.originalPrice || s.price,
      discount: s.originalPrice && s.originalPrice > s.price
        ? Math.round((1 - s.price / s.originalPrice) * 100)
        : 0,
      rating: s.rating || 4.8,
      reviews: s.reviews || 84,
      stock: s.stock ?? 100,
      reserved: s.reserved ?? 6,
      status: s.status || 'Active',
      badge: s.badge || '',
      featured: !!s.featured,
      trending: !!s.trending,
      newArrival: !!s.newArrival,
      licenseType: s.licenseType,
      vendor: s.vendor,
      accentBg: s.accentBg || 'rgba(121, 72, 213, 0.3)',
      image: s.image,
      fallbackImage: FALLBACKS.software,
      gallery: [
        { label: '01 / OFFICIAL LOGO', url: s.image },
        { label: '02 / LICENSE BADGE', url: s.image },
        { label: '03 / DESKTOP ICON', url: s.image }
      ],
      description: s.description,
      stores: [{ name: `${s.vendor} Official`, url: s.officialUrl }]
    };
  }

  function makeFigure(f) {
    return {
      id: f.id,
      sku: f.sku,
      type: 'figure',
      name: f.name,
      category: f.category,
      collection: f.collection,
      platform: '4-inch Vinyl',
      os: 'Display Collectible',
      price: f.price,
      originalPrice: f.originalPrice || f.price,
      discount: f.originalPrice && f.originalPrice > f.price
        ? Math.round((1 - f.price / f.originalPrice) * 100)
        : 0,
      rating: f.rating || 4.9,
      reviews: f.reviews || 42,
      stock: f.stock ?? 28,
      reserved: f.reserved ?? 3,
      status: f.status || 'Active',
      badge: f.badge || '',
      featured: !!f.featured,
      trending: !!f.trending,
      newArrival: !!f.newArrival,
      licenseType: 'Physical vinyl figure',
      image: f.image,
      fallbackImage: FALLBACKS.figure,
      gallery: [
        { label: '01 / STUDIO VIEW', url: f.image },
        { label: '02 / DETAIL CROP', url: f.image },
        { label: '03 / COLLECTOR ANGLE', url: f.image }
      ],
      description: f.description,
      edition: f.edition || 'Series 01 · Window Box',
      stores: []
    };
  }

  const DEFAULT_PRODUCTS = [
    // ======================= VIDEO GAMES (20 real titles) =======================
    makeGame({
      id: 'g-gtav', sku: 'G101', steamId: '271590',
      name: 'Grand Theft Auto V', category: 'Action', platform: 'PC · Steam / Epic',
      price: 19.99, originalPrice: 29.99, rating: 4.8, reviews: 1420,
      stock: 180, reserved: 19, badge: "EDITOR'S PICK", featured: true, trending: true,
      developer: 'Rockstar Games', releaseYear: '2015',
      epicUrl: 'https://store.epicgames.com/en-US/p/grand-theft-auto-v',
      description: 'Experience the interwoven stories of Franklin, Michael, and Trevor across Los Santos and Blaine County, plus full access to GTA Online.'
    }),
    makeGame({
      id: 'g-rdr2', sku: 'G102', steamId: '1174180',
      name: 'Red Dead Redemption 2', category: 'Adventure', platform: 'PC · Steam / Epic',
      price: 23.99, originalPrice: 59.99, rating: 4.9, reviews: 1180,
      stock: 130, reserved: 14, badge: 'NEW DROP', featured: true, trending: true,
      developer: 'Rockstar Games', releaseYear: '2019',
      epicUrl: 'https://store.epicgames.com/en-US/p/red-dead-redemption-2',
      description: 'An epic tale of honor and loyalty at the dawn of the modern age. Ride across a sweeping American frontier in Rockstar’s acclaimed open-world Western.'
    }),
    makeGame({
      id: 'g-cp2077', sku: 'G103', steamId: '1091500',
      name: 'Cyberpunk 2077', category: 'RPG', platform: 'PC · Steam / Epic / GOG',
      price: 29.99, originalPrice: 59.99, rating: 4.8, reviews: 980,
      stock: 142, reserved: 16, badge: "EDITOR'S PICK", featured: true, trending: true,
      developer: 'CD PROJEKT RED', releaseYear: '2020',
      epicUrl: 'https://store.epicgames.com/en-US/p/cyberpunk-2077',
      gogUrl: 'https://www.gog.com/en/game/cyberpunk_2077',
      description: 'Explore Night City as V, a mercenary outlaw going after a one-of-a-kind implant that is the key to immortality in this open-world action RPG.'
    }),
    makeGame({
      id: 'g-witcher3', sku: 'G104', steamId: '292030',
      name: 'The Witcher 3: Wild Hunt', category: 'RPG', platform: 'PC · Steam / GOG',
      price: 14.99, originalPrice: 39.99, rating: 4.9, reviews: 2104,
      stock: 165, reserved: 12, featured: true, trending: true,
      developer: 'CD PROJEKT RED', releaseYear: '2015',
      gogUrl: 'https://www.gog.com/en/game/the_witcher_3_wild_hunt',
      description: 'Become Geralt of Rivia, a professional monster slayer tasked with finding a child of prophecy in a vast open world rich with merchant cities and dangerous passes.'
    }),
    makeGame({
      id: 'g-elden', sku: 'G105', steamId: '1245620',
      name: 'Elden Ring', category: 'RPG', platform: 'PC · Steam',
      price: 41.99, originalPrice: 59.99, rating: 4.9, reviews: 1640,
      stock: 96, reserved: 15, badge: "EDITOR'S PICK", trending: true,
      developer: 'FromSoftware', releaseYear: '2022',
      description: 'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring in the Lands Between—crafted by Hidetaka Miyazaki and George R. R. Martin.'
    }),
    makeGame({
      id: 'g-minecraft', sku: 'G106',
      name: 'Minecraft: Java & Bedrock', category: 'Adventure', platform: 'PC · Windows / macOS',
      price: 29.99, originalPrice: 29.99, rating: 4.9, reviews: 3200,
      stock: 220, reserved: 28, badge: 'NEW DROP', newArrival: true,
      image: 'https://upload.wikimedia.org/wikipedia/commons/3/37/Minecraft_Key-art.png',
      header: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Minecraft_Trails_and_Tales_Art.png',
      wide: 'https://upload.wikimedia.org/wikipedia/commons/3/37/Minecraft_Key-art.png',
      licenseType: 'Microsoft key',
      developer: 'Mojang Studios', releaseYear: '2011',
      officialUrl: 'https://www.minecraft.net/', officialLabel: 'Minecraft.net',
      description: 'Explore infinite worlds and build everything from the simplest of homes to the grandest of castles in Creative or Survival mode.'
    }),
    makeGame({
      id: 'g-hogwarts', sku: 'G107', steamId: '990080',
      name: 'Hogwarts Legacy', category: 'Adventure', platform: 'PC · Steam / Epic',
      price: 29.99, originalPrice: 59.99, rating: 4.7, reviews: 870,
      stock: 112, reserved: 9, newArrival: true,
      developer: 'Avalanche Software', releaseYear: '2023',
      epicUrl: 'https://store.epicgames.com/en-US/p/hogwarts-legacy',
      description: 'Experience Hogwarts in the 1800s as a student holding the key to an ancient secret. Craft potions, cast spells, and forge your own wizarding legacy.'
    }),
    makeGame({
      id: 'g-forza5', sku: 'G108', steamId: '1551360',
      name: 'Forza Horizon 5', category: 'Racing', platform: 'PC · Steam',
      price: 29.99, originalPrice: 59.99, rating: 4.8, reviews: 760,
      stock: 108, reserved: 10, badge: "EDITOR'S PICK", trending: true,
      developer: 'Playground Games', releaseYear: '2021',
      description: 'Lead breathtaking expeditions across the vibrant, ever-evolving open-world landscapes of Mexico in hundreds of the world’s greatest cars.'
    }),
    makeGame({
      id: 'g-fc25', sku: 'G109', steamId: '2669320',
      name: 'EA Sports FC 25', category: 'Sports', platform: 'PC · Steam / Epic',
      price: 34.99, originalPrice: 69.99, rating: 4.4, reviews: 510,
      stock: 94, reserved: 12, badge: 'NEW DROP', newArrival: true,
      developer: 'EA Sports', releaseYear: '2024',
      epicUrl: 'https://store.epicgames.com/en-US/p/ea-sports-fc-25-standard-edition',
      description: 'More ways to win for the club with 5v5 Rush, FC IQ tactical control, and authentic global football across Ultimate Team and Career modes.'
    }),
    makeGame({
      id: 'g-gow', sku: 'G110', steamId: '1593500',
      name: 'God of War', category: 'Action', platform: 'PC · Steam / Epic',
      price: 24.99, originalPrice: 49.99, rating: 4.9, reviews: 1090,
      stock: 120, reserved: 8,
      developer: 'Santa Monica Studio', releaseYear: '2022',
      epicUrl: 'https://store.epicgames.com/en-US/p/god-of-war',
      description: 'With vengeance against the gods of Olympus behind him, Kratos now lives as a man in the realm of Norse gods and monsters alongside his son Atreus.'
    }),
    makeGame({
      id: 'g-spidey', sku: 'G111', steamId: '1817070',
      name: "Marvel's Spider-Man Remastered", category: 'Action', platform: 'PC · Steam / Epic',
      price: 35.99, originalPrice: 59.99, rating: 4.8, reviews: 880,
      stock: 76, reserved: 7,
      developer: 'Insomniac Games', releaseYear: '2022',
      epicUrl: 'https://store.epicgames.com/en-US/p/marvels-spider-man-remastered',
      description: 'Swing through Marvel’s New York as an experienced Peter Parker fighting iconic villains and balancing life in a crisp PC remaster.'
    }),
    makeGame({
      id: 'g-re4', sku: 'G112', steamId: '2050650',
      name: 'Resident Evil 4', category: 'Horror', platform: 'PC · Steam',
      price: 29.99, originalPrice: 39.99, rating: 4.9, reviews: 920,
      stock: 64, reserved: 6, badge: 'NEW DROP',
      developer: 'Capcom', releaseYear: '2023',
      description: 'Survival is just the beginning. Leon S. Kennedy’s harrowing rescue mission is reimagined with modernized gameplay and stunning visual fidelity.'
    }),
    makeGame({
      id: 'g-revillage', sku: 'G113', steamId: '1196590',
      name: 'Resident Evil Village', category: 'Horror', platform: 'PC · Steam',
      price: 15.99, originalPrice: 39.99, rating: 4.8, reviews: 740,
      stock: 58, reserved: 4,
      developer: 'Capcom', releaseYear: '2021',
      description: 'Experience survival horror like never before in the eighth major installment of the Resident Evil franchise.'
    }),
    makeGame({
      id: 'g-cod', sku: 'G114', steamId: '1938090',
      name: 'Call of Duty', category: 'Action', platform: 'PC · Steam',
      price: 49.99, originalPrice: 69.99, rating: 4.3, reviews: 690,
      stock: 110, reserved: 14,
      developer: 'Activision', releaseYear: '2024',
      description: 'Drop into high-intensity multiplayer, Warzone, and cinematic campaign operations from the unified Call of Duty headquarters.'
    }),
    makeGame({
      id: 'g-wukong', sku: 'G115', steamId: '2358720',
      name: 'Black Myth: Wukong', category: 'RPG', platform: 'PC · Steam / Epic',
      price: 53.99, originalPrice: 59.99, rating: 4.9, reviews: 1340,
      stock: 82, reserved: 18, badge: "EDITOR'S PICK", newArrival: true,
      developer: 'Game Science', releaseYear: '2024',
      epicUrl: 'https://store.epicgames.com/en-US/p/black-myth-wukong-8f80f3',
      description: 'An action RPG rooted in Chinese mythology. Set out as the Destined One to uncover the obscured truth beneath a glorious legend.'
    }),
    makeGame({
      id: 'g-bg3', sku: 'G116', steamId: '1086940',
      name: "Baldur's Gate 3", category: 'Strategy', platform: 'PC · Steam / GOG',
      price: 47.99, originalPrice: 59.99, rating: 5.0, reviews: 1890,
      stock: 91, reserved: 11, badge: "EDITOR'S PICK",
      developer: 'Larian Studios', releaseYear: '2023',
      gogUrl: 'https://www.gog.com/en/game/baldurs_gate_3',
      description: 'Gather your party and return to the Forgotten Realms in a tale of fellowship and betrayal, sacrifice and survival, and the lure of absolute power.'
    }),
    makeGame({
      id: 'g-civ6', sku: 'G117', steamId: '289070',
      name: "Sid Meier's Civilization VI", category: 'Strategy', platform: 'PC · Steam',
      price: 11.99, originalPrice: 59.99, rating: 4.6, reviews: 640,
      stock: 150, reserved: 5,
      developer: 'Firaxis Games', releaseYear: '2016',
      description: 'Build an empire to stand the test of time in this landmark turn-based strategy classic featuring expansive cities and active diplomacy.'
    }),
    makeGame({
      id: 'g-hollow', sku: 'G118', steamId: '367520',
      name: 'Hollow Knight', category: 'Indie', platform: 'PC · Steam / GOG',
      price: 14.99, originalPrice: 14.99, rating: 4.9, reviews: 1710,
      stock: 200, reserved: 9,
      developer: 'Team Cherry', releaseYear: '2017',
      gogUrl: 'https://www.gog.com/en/game/hollow_knight',
      description: 'Forge your own path in Hallownest, a vast ruined kingdom of insects and heroes rendered in hand-drawn 2D artistry.'
    }),
    makeGame({
      id: 'g-hades', sku: 'G119', steamId: '1145360',
      name: 'Hades', category: 'Indie', platform: 'PC · Steam / Epic',
      price: 12.49, originalPrice: 24.99, rating: 4.9, reviews: 1430,
      stock: 140, reserved: 7, badge: 'NEW DROP',
      developer: 'Supergiant Games', releaseYear: '2020',
      epicUrl: 'https://store.epicgames.com/en-US/p/hades',
      description: 'Defy the god of the dead as you hack and slash out of the Underworld in this award-winning rogue-like dungeon crawler.'
    }),
    makeGame({
      id: 'g-stardew', sku: 'G120', steamId: '413150',
      name: 'Stardew Valley', category: 'Indie', platform: 'PC · Steam / GOG',
      price: 14.99, originalPrice: 14.99, rating: 5.0, reviews: 2340,
      stock: 240, reserved: 14,
      developer: 'ConcernedApe', releaseYear: '2016',
      gogUrl: 'https://www.gog.com/en/game/stardew_valley',
      description: 'You inherited your grandfather’s old farm plot in Stardew Valley. Turn overgrown fields into a thriving homestead with friends.'
    }),

    // ======================= SOFTWARE (12 official apps) =======================
    makeSoftware({
      id: 's-maya', sku: 'S201', name: 'Autodesk Maya', category: '3D & Animation',
      vendor: 'Autodesk', os: 'Windows / macOS / Linux', licenseType: 'Official annual subscription',
      price: 235.00, originalPrice: 235.00, badge: "EDITOR'S PICK", featured: true,
      accentBg: 'rgba(55, 165, 179, 0.28)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Autodesk_Maya_logo.svg',
      officialUrl: 'https://www.autodesk.com/products/maya/overview',
      description: 'Industry-standard 3D animation, modeling, simulation, and rendering software for film, TV, and game development pipelines.'
    }),
    makeSoftware({
      id: 's-3dsmax', sku: 'S202', name: 'Autodesk 3ds Max', category: '3D & Animation',
      vendor: 'Autodesk', os: 'Windows', licenseType: 'Official annual subscription',
      price: 235.00, originalPrice: 235.00, featured: true,
      accentBg: 'rgba(54, 152, 168, 0.25)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/9/9e/Autodesk_3ds_Max_Logo.svg',
      officialUrl: 'https://www.autodesk.com/products/3ds-max/overview',
      description: 'Powerful 3D modeling, texturing, and rendering software for architectural visualization, games, and visual effects.'
    }),
    makeSoftware({
      id: 's-ps', sku: 'S203', name: 'Adobe Photoshop', category: 'Graphic Design',
      vendor: 'Adobe', os: 'Windows / macOS / iPad', licenseType: 'Creative Cloud monthly plan',
      price: 22.99, originalPrice: 22.99, badge: "EDITOR'S PICK", featured: true, trending: true,
      accentBg: 'rgba(49, 168, 255, 0.28)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Adobe_Photoshop_CC_icon.svg',
      officialUrl: 'https://www.adobe.com/products/photoshop.html',
      description: 'The world’s leading image editing, compositing, and digital painting application for designers, photographers, and creators.'
    }),
    makeSoftware({
      id: 's-ai', sku: 'S204', name: 'Adobe Illustrator', category: 'Graphic Design',
      vendor: 'Adobe', os: 'Windows / macOS / iPad', licenseType: 'Creative Cloud monthly plan',
      price: 22.99, originalPrice: 22.99, featured: true,
      accentBg: 'rgba(255, 154, 0, 0.24)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Adobe_Illustrator_CC_icon.svg',
      officialUrl: 'https://www.adobe.com/products/illustrator.html',
      description: 'Create crisp vector logos, icons, typography, and scalable illustrations for web, print, and motion projects.'
    }),
    makeSoftware({
      id: 's-pr', sku: 'S205', name: 'Adobe Premiere Pro', category: 'Video Editing',
      vendor: 'Adobe', os: 'Windows / macOS', licenseType: 'Creative Cloud monthly plan',
      price: 22.99, originalPrice: 22.99, badge: 'NEW DROP', newArrival: true,
      accentBg: 'rgba(153, 153, 255, 0.28)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/4/40/Adobe_Premiere_Pro_CC_icon.svg',
      officialUrl: 'https://www.adobe.com/products/premiere.html',
      description: 'Professional timeline video editing software for filmmakers, YouTubers, and post-production studios.'
    }),
    makeSoftware({
      id: 's-ae', sku: 'S206', name: 'Adobe After Effects', category: 'Video Editing',
      vendor: 'Adobe', os: 'Windows / macOS', licenseType: 'Creative Cloud monthly plan',
      price: 22.99, originalPrice: 22.99,
      accentBg: 'rgba(153, 153, 255, 0.28)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Adobe_After_Effects_CC_icon.svg',
      officialUrl: 'https://www.adobe.com/products/aftereffects.html',
      description: 'Design cinematic movie titles, motion graphics, kinetic typography, and seamless visual effects.'
    }),
    makeSoftware({
      id: 's-substance', sku: 'S207', name: 'Adobe Substance 3D', category: '3D & Animation',
      vendor: 'Adobe', os: 'Windows / macOS / Linux', licenseType: 'Substance 3D Texturing plan',
      price: 19.99, originalPrice: 24.99, newArrival: true,
      accentBg: 'rgba(153, 232, 60, 0.22)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Adobe_Substance_3D_icon.svg',
      officialUrl: 'https://www.adobe.com/creativecloud/3d-ar.html',
      description: 'Industry-standard procedural material authoring and 3D texturing tools used by AAA game studios.'
    }),
    makeSoftware({
      id: 's-office', sku: 'S208', name: 'Microsoft Office', category: 'Office Applications',
      vendor: 'Microsoft', os: 'Windows / macOS', licenseType: 'One-time Home license',
      price: 149.99, originalPrice: 149.99,
      accentBg: 'rgba(235, 60, 0, 0.22)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/5/5f/Microsoft_Office_logo_%282019%E2%80%93present%29.svg',
      officialUrl: 'https://www.microsoft.com/en-us/microsoft-365',
      description: 'Classic desktop suite featuring Word, Excel, and PowerPoint for dependable offline and online document work.'
    }),
    makeSoftware({
      id: 's-m365', sku: 'S209', name: 'Microsoft 365', category: 'Productivity',
      vendor: 'Microsoft', os: 'Windows / macOS / Web / Mobile', licenseType: 'Official monthly subscription',
      price: 9.99, originalPrice: 9.99,
      accentBg: 'rgba(91, 95, 199, 0.28)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Microsoft_365_%282022%29.svg',
      officialUrl: 'https://www.microsoft.com/en-us/microsoft-365',
      description: 'Cloud-connected productivity apps with 1 TB OneDrive storage, Outlook, Teams, Word, Excel, and PowerPoint.'
    }),
    makeSoftware({
      id: 's-vs', sku: 'S210', name: 'Visual Studio', category: 'Development',
      vendor: 'Microsoft', os: 'Windows', licenseType: 'Community (Free) / Pro',
      price: 0.00, originalPrice: 0.00, badge: 'FREE EDITION',
      accentBg: 'rgba(133, 76, 200, 0.30)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/2/2c/Visual_Studio_Icon_2022.svg',
      officialUrl: 'https://visualstudio.microsoft.com/',
      description: 'Comprehensive IDE for C++, C#, .NET, Unity game scripting, debugging, and cross-platform development.'
    }),
    makeSoftware({
      id: 's-blender', sku: 'S211', name: 'Blender', category: '3D & Animation',
      vendor: 'Blender Foundation', os: 'Windows / macOS / Linux', licenseType: 'Open Source (GPL · Free)',
      price: 0.00, originalPrice: 0.00, badge: 'FREE EDITION',
      accentBg: 'rgba(232, 125, 13, 0.24)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Blender_logo_no_text.svg',
      officialUrl: 'https://www.blender.org/',
      description: 'Free and open-source 3D creation suite supporting modeling, sculpting, rigging, animation, Cycles rendering, and compositing.'
    }),
    makeSoftware({
      id: 's-c4d', sku: 'S212', name: 'Cinema 4D', category: '3D & Animation',
      vendor: 'Maxon', os: 'Windows / macOS', licenseType: 'Official monthly subscription',
      price: 94.00, originalPrice: 94.00,
      accentBg: 'rgba(40, 120, 230, 0.26)',
      image: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Maxon_Cinema_4D_Logo.svg',
      officialUrl: 'https://www.maxon.net/en/cinema-4d',
      description: 'Renowned 3D motion graphics, modeling, and rendering toolkit favored by broadcast designers and creative studios.'
    }),

    // ======================= POP FIGURES (8 vinyl collectibles) =======================
    makeFigure({
      id: 'f-spartan', sku: 'F301', name: 'Spartan Vanguard Vinyl',
      category: 'Gaming Figures', collection: 'Arena Legends',
      price: 24.99, originalPrice: 29.99, stock: 38, reserved: 4,
      badge: "EDITOR'S PICK", featured: true, trending: true,
      image: 'assets/images/figures/space-marine.jpg',
      description: 'Glossy 4-inch vinyl collectible armored space marine featuring a metallic gold visor and circular display base.'
    }),
    makeFigure({
      id: 'f-webhero', sku: 'F302', name: 'Web-Slinger Hero Vinyl',
      category: 'Marvel Figures', collection: 'Hero Squad',
      price: 19.99, originalPrice: 19.99, stock: 42, reserved: 5,
      badge: 'LIMITED DROP', featured: true,
      image: 'assets/images/figures/web-hero.jpg',
      description: 'Stylized red-and-blue acrobatic superhero vinyl figurine captured in a dynamic crouched ready stance.'
    }),
    makeFigure({
      id: 'f-warrior', sku: 'F303', name: 'Power Martial Warrior',
      category: 'Anime Figures', collection: 'Dojo Series',
      price: 21.99, originalPrice: 24.99, stock: 31, reserved: 3,
      badge: 'NEW DROP', featured: true, newArrival: true,
      image: 'assets/images/figures/anime-warrior.jpg',
      description: 'Spiky-haired orange-and-blue anime martial arts fighter crafted in hand-finished collector vinyl.'
    }),
    makeFigure({
      id: 'f-vigilante', sku: 'F304', name: 'Nocturnal Vigilante Vinyl',
      category: 'DC Figures', collection: 'Gotham Shelf',
      price: 22.99, originalPrice: 22.99, stock: 7, reserved: 2,
      badge: 'LIMITED DROP', featured: true,
      image: 'assets/images/figures/dark-vigilante.jpg',
      description: 'Matte black and gunmetal caped detective collectible with pointed cowl silhouette. Low stock!'
    }),
    makeFigure({
      id: 'f-mech', sku: 'F305', name: 'Crimson Arc Mech Vinyl',
      category: 'Marvel Figures', collection: 'Tech Heroes',
      price: 24.99, originalPrice: 29.99, stock: 26, reserved: 3,
      image: 'assets/images/figures/mech-hero.jpg',
      description: 'Red-and-gold armored flying mech figurine featuring a luminous cyan chest core and glossy studio finish.'
    }),
    makeFigure({
      id: 'f-bounty', sku: 'F306', name: 'Galactic Bounty Hunter',
      category: 'Movie Characters', collection: 'Star Frontier',
      price: 23.99, originalPrice: 23.99, stock: 19, reserved: 2,
      badge: 'NEW DROP', newArrival: true,
      image: 'assets/images/figures/bounty-hunter.jpg',
      description: 'Chrome-armored cosmic tracker complete with dark T-visor helmet and cape on a weighted stand.'
    }),
    makeFigure({
      id: 'f-cosmic', sku: 'F307', name: 'Cosmic Child Vinyl',
      category: 'Funko Pop Collectibles', collection: 'Outer Rim',
      price: 18.99, originalPrice: 18.99, stock: 49, reserved: 6,
      badge: "EDITOR'S PICK",
      image: 'assets/images/figures/cosmic-child.jpg',
      description: 'Adorable big-eared green cosmic alien child holding a tiny silver cup in a cozy sculpted robe.'
    }),
    makeFigure({
      id: 'f-sidekick', sku: 'F308', name: 'GG POP Sidekick Edition',
      category: 'Gaming Figures', collection: 'GG POP Originals',
      price: 18.99, originalPrice: 22.99, stock: 24, reserved: 4,
      badge: 'EXCLUSIVE',
      image: 'assets/characters/ggpop-mascot-wave.svg',
      description: 'Official GG POP mascot collectible featuring neon-lime CRT cabinet shell, waving arms, and antenna topper.'
    })
  ];

  function loadProducts() {
    const stored = global.GGStorage.get(global.GGStorage.KEYS.PRODUCTS, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      global.GGStorage.set(global.GGStorage.KEYS.PRODUCTS, DEFAULT_PRODUCTS);
      return DEFAULT_PRODUCTS.slice();
    }
    return stored;
  }

  function saveProducts(list) {
    return global.GGStorage.set(global.GGStorage.KEYS.PRODUCTS, list);
  }

  function getById(id) {
    return loadProducts().find((p) => p.id === id) || null;
  }

  function getActiveByType(type) {
    return loadProducts().filter((p) => p.type === type && p.status !== 'Archived' && p.status !== 'Draft');
  }

  function getFallbackFor(type) {
    return FALLBACKS[type] || FALLBACKS.game;
  }

  // Expose API
  global.GGProducts = {
    DEFAULT_PRODUCTS,
    FALLBACKS,
    getAll: loadProducts,
    saveAll: saveProducts,
    getById,
    getActiveByType,
    getFallbackFor,
    resetDefaults() {
      saveProducts(DEFAULT_PRODUCTS);
      return DEFAULT_PRODUCTS.slice();
    }
  };
})(window);
