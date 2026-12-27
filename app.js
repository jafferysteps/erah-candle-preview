(function () {
  const DATA = window.ERAH_DATA;
  const app = document.getElementById('app');

  const state = {
    cart: JSON.parse(localStorage.getItem('erah_cart') || '[]'),
    activeCat: 'all',
    activeScent: 'all',
    sortBy: 'featured'
  };

  // Minimalist Line Icons (for Blush 2x3 PDP Grid & Colish-style 3-Col Perks Bar)
  const ICONS = {
    flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.5 3.5 4.5 5.5 4.5 10.2a4.5 4.5 0 1 1-9 0c0-2.4 1.4-4.2 2.4-5.4.1 1.5.9 2.6 2.1 2.7C11.4 7 11.4 4.5 12 2z"/></svg>`,
    leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    wick: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-8"/><path d="M8 20h8"/><path d="M10 12c0-2 2-3 2-5 0 2 2 3 2 5"/><path d="M12 7V4"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6L12 20l-7.5-7.4a5 5 0 0 1 7.1-7.1l.4.4.4-.4a5 5 0 0 1 7.1 7.1z"/></svg>`,
    gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 1 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 1 1 0 5"/></svg>`,
    truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="5" width="15" height="11" rx="1"/><path d="M16 9h4l3 3v4h-7V9z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/></svg>`,
    card: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M12 6c-1.5-3-4-3-4-1s2 1 4 1c2 0 4 1 4-1s-2.5-2-4 1z"/></svg>`,
    sample: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8"/><path d="M10 10h4v11h-4z"/><path d="M11 6h2v4h-2z"/><path d="M12 3c1 1.5 1.5 2.5 0 3-1.5-.5-1-1.5 0-3z"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 15l2 2 4-4"/></svg>`
  };

  const money = (n) => 'Rs. ' + Number(n).toLocaleString('en-PK');
  const saveCart = () => localStorage.setItem('erah_cart', JSON.stringify(state.cart));

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function badgeClass(badge = '') {
    if (/bulk|20%|verified/i.test(badge)) return 'sage';
    if (/gift|sweet|love|trend|limited|baby/i.test(badge)) return 'blush';
    return '';
  }

  function renderProductCard(p) {
    return `
      <article class="product-card">
        <div class="product-media" data-go="#/product/${p.slug}">
          <img src="${p.image}" alt="${p.title}" />
          ${p.badge ? `<span class="product-badge ${badgeClass(p.badge)}">${p.badge}</span>` : ''}
          <button class="quick-add" type="button" data-quick-add="${p.id}">+ Quick Add to Bag</button>
        </div>
        <div class="product-body">
          <span class="product-meta">${p.scentFamily}</span>
          <h3 class="product-title" data-go="#/product/${p.slug}">${p.title}</h3>
          <p class="product-sub">${p.subtitle}</p>
          <div class="product-footer">
            <div>
              <span class="price">${money(p.price)}</span>
              ${p.compareAt ? `<span class="price-old">${money(p.compareAt)}</span>` : ''}
            </div>
            <span class="rating-mini">&#9733; ${p.rating.toFixed(1)}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderPerksStrip() {
    return `
      <section class="perks-strip">
        <div class="container">
          <div class="perks-grid">
            <div class="perk-item">
              <div class="perk-icon">${ICONS.leaf}</div>
              <h4>Premium Fragrances</h4>
              <p>Cozy, clean-burning scents balanced to warm every room.</p>
            </div>
            <div class="perk-item">
              <div class="perk-icon">${ICONS.heart}</div>
              <h4>Handmade With Care</h4>
              <p>Small-batch poured, trimmed &amp; ribbon-tied in Karachi.</p>
            </div>
            <div class="perk-item">
              <div class="perk-icon">${ICONS.gift}</div>
              <h4>Perfect for Gifting</h4>
              <p>Complimentary care card &amp; handwritten note in every box.</p>
            </div>
            <div class="perk-item">
              <div class="perk-icon">${ICONS.calendar}</div>
              <h4>Candle Workshops</h4>
              <p>Creative bouquet dates &amp; nationwide PK express delivery.</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderHome() {
    const bestsellers = DATA.products.slice(0, 8);
    const cats = DATA.categories.filter(c => c.id !== 'all').slice(0, 4);

    return `
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <span class="eyebrow">Karachi's Home-Poured Candle Studio &middot; Since 2024</span>
            <h1 class="h1">Candles poured with <span class="script-accent">love,</span> light &amp; quiet warmth.</h1>
            <p class="lead">From our cozy home table in Karachi to yours. Discover hand-poured scented jars, sculptural blooms, iced-coffee favorites, and heartfelt gift boxes made to turn ordinary evenings into keepsake moments.</p>
            <div class="hero-actions">
              <a href="#/shop" class="btn btn-primary">Shop All Candles</a>
              <button type="button" class="btn btn-outline" id="heroQuizBtn">Find Your Candle Vibe</button>
              <a href="#/workshops" class="btn btn-soft">Workshop: 7 Feb &rarr;</a>
            </div>
            <div class="hero-stats">
              <div class="hero-stat"><strong>2024</strong><span>Glowing Since</span></div>
              <div class="hero-stat"><strong>100%</strong><span>Small-Batch Handmade</span></div>
              <div class="hero-stat"><strong>Pakistan</strong><span>Nationwide Delivery</span></div>
            </div>
          </div>

          <div class="hero-collage">
            <a href="#/product/olive-sage-ribbed-pillar-candles" class="hero-collage-item tall">
              <img src="images/prod-ribbed-pillars.jpg" alt="Olive Sage Ribbed Pillar Candles" />
              <span class="hero-chip">Ribbed Pillars</span>
            </a>
            <a href="#/product/iced-coffee-glass-candle" class="hero-collage-item">
              <img src="images/ig_22.jpg" alt="Iced Coffee Glass Candle" />
              <span class="hero-chip">Iced Coffee &middot; Best Seller</span>
            </a>
            <a href="#/product/floating-daisy-candles" class="hero-collage-item">
              <img src="images/ig_51.jpg" alt="Floating Daisy Candles" />
              <span class="hero-chip">Floating Daisies</span>
            </a>
          </div>
        </div>
      </section>

      ${renderPerksStrip()}

      <section class="section">
        <div class="container">
          <div class="heading-rule">
            <h2 class="h2">Shop by Category</h2>
          </div>
          <div class="cat-grid">
            ${cats.map(c => `
              <button type="button" class="cat-card" data-go="#/shop?cat=${c.id}">
                <img src="${c.image}" alt="${c.label}" />
                <div class="cat-overlay">
                  <h3>${c.label}</h3>
                  <span>Explore Collection &rarr;</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section section-linen">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Featured Creation</span>
              <h2 class="h2">Shop Tulip Candle Bouquet</h2>
            </div>
            <a href="#/product/tulip-candle-bouquet" class="btn btn-primary btn-sm">View Product</a>
          </div>
          <div class="product-grid">
            ${bestsellers.map(renderProductCard).join('')}
          </div>
        </div>
      </section>

      <!-- FOUNDER STORY SECTION (Sarah Jaffery) -->
      <section class="section section-white" id="founder-story">
        <div class="container founder-grid">
          <div>
            <div class="founder-portrait-frame">
              <img src="images/ig_44.jpg" alt="Sarah Jaffery's handmade Erah Candle studio work" />
              <div class="founder-badge">
                <div>
                  <strong>Sarah Jaffery</strong>
                  <span>Founder &amp; Maker, Erah Candle</span>
                </div>
                <span style="font-family:var(--font-script);font-size:1.7rem;color:#F4D5CC;">with love</span>
              </div>
            </div>
            <p class="portrait-note">Swap this slot with Sarah's real founder portrait for launch.</p>
          </div>
          <div class="story-body">
            <span class="eyebrow">The Woman Behind Every Flame</span>
            <h2 class="h2">Started at a home desk with a single pouring jug &amp; a quiet dream.</h2>
            <blockquote class="story-quote">"I never wanted to make something people just bought and forgot. I wanted to pour a little calm, a little warmth, and a reason to slow down."</blockquote>
            <p>Erah Candle didn't begin in a factory or a corporate studio. It began in 2024 on a small table at home in Karachi, with Sarah melting wax by hand late at night, testing fragrances until the room felt like a warm hug, and tying every single satin ribbon herself.</p>
            <p>From her very first order to crafting <strong>80 hand-poured peony favors</strong> for real weddings, collaborating on baby announcements, hosting creative café workshops, and packing Mother's Day hampers with custom Polaroids — every box still carries the same promise: <strong>made by one pair of caring hands, never rushed, never mass-produced.</strong></p>
            <div class="founder-milestones">
              <div class="milestone-box"><strong>100%</strong><span>Solo woman-led home studio</span></div>
              <div class="milestone-box"><strong>80+</strong><span>Single-event hand-poured favors</span></div>
              <div class="milestone-box"><strong>Every Box</strong><span>Hand-wrapped &amp; card-checked</span></div>
            </div>
            <div style="margin-top:26px;display:flex;gap:12px;flex-wrap:wrap;">
              <a href="#/story" class="btn btn-primary">Read Sarah's Full Story</a>
              <a href="https://www.instagram.com/erahcandle/" target="_blank" rel="noopener" class="btn btn-outline">Follow @erahcandle</a>
            </div>
          </div>
        </div>
      </section>

      <!-- Interactive Scent Quiz Banner -->
      <section class="section section-tight">
        <div class="container">
          <div class="quiz-banner">
            <div>
              <span class="eyebrow" style="color:#F4D5CC;">Interactive Guide</span>
              <h2 class="h2" style="color:#FAF6F0;margin-bottom:12px;">Not sure which candle feels like you?</h2>
              <p class="lead">Tell us the mood or person you're shopping for, and we'll match you with the exact Erah Candle pour in 10 seconds.</p>
            </div>
            <div>
              <p style="font-size:0.78rem;letter-spacing:0.12em;text-transform:uppercase;color:#F4D5CC;font-weight:700;margin-bottom:12px;">Start by picking a vibe:</p>
              <div class="quiz-pill-row">
                <button class="quiz-chip" data-quiz-preset="Gourmand">Cozy Café Morning</button>
                <button class="quiz-chip" data-quiz-preset="Floral">Soft Floral Bloom</button>
                <button class="quiz-chip" data-quiz-preset="Warm & Cozy">Thoughtful Gift</button>
                <button class="quiz-chip" data-quiz-preset="Botanical">Calm Minimal Home</button>
              </div>
              <button class="btn btn-rose" style="margin-top:18px;" id="bannerQuizBtn">Take the 3-Step Quiz &rarr;</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Workshop Highlight -->
      <section class="section section-blush">
        <div class="container">
          <div class="workshop-card">
            <div class="workshop-media">
              <img src="images/ig_17.jpg" alt="Tulip Candle Bouquet Making Workshop" />
            </div>
            <div class="workshop-body">
              <span class="eyebrow">Live Experience &middot; Karachi</span>
              <h2 class="h2">${DATA.brand.workshop.title}</h2>
              <p class="lead" style="margin-top:10px;font-size:0.95rem;">A coffee date with a creative twist. Arrange pastel tulip candles into a signature blush hatbox, tie your satin bow, enjoy café treats, and take your handmade bouquet home.</p>
              <div class="workshop-meta-grid">
                <div class="w-meta"><small>Next Date</small><strong>${DATA.brand.workshop.date}</strong></div>
                <div class="w-meta"><small>Time</small><strong>${DATA.brand.workshop.time}</strong></div>
                <div class="w-meta"><small>Venue</small><strong>Robustica Coffee, Bahadurabad</strong></div>
                <div class="w-meta"><small>Tickets</small><strong>Rs. 3,750 Solo &middot; Rs. 6,500 Duo</strong></div>
              </div>
              <p style="font-size:0.82rem;color:var(--ink-cocoa);margin-bottom:20px;"><strong>Includes:</strong> ${DATA.brand.workshop.perks}.<br/><span style="color:var(--ink-muted);font-size:0.76rem;">Note: flyer artwork above shows the earlier Dec date; website displays the confirmed rescheduled 07 Feb 2027 date.</span></p>
              <div class="workshop-btn-row">
                <a href="https://wa.me/923072858569?text=Hi%20Erah%20Candle!%20I%20want%20to%20book%20a%20seat%20for%20the%20Tulip%20Candle%20Bouquet%20Workshop%20on%207%20Feb%202027." target="_blank" rel="noopener" class="btn btn-whatsapp">Book on WhatsApp</a>
                <a href="${DATA.brand.workshop.ticketUrl}" target="_blank" rel="noopener" class="btn btn-outline">Ticketwala Listing</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Reviews -->
      <section class="section">
        <div class="container">
          <div class="section-header center">
            <span class="eyebrow">Kind Words</span>
            <h2 class="h2">Loved in homes across Karachi</h2>
          </div>
          <div class="review-grid">
            ${DATA.reviews.map(r => `
              <div class="review-card">
                <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                <p>"${r.text}"</p>
                <div class="review-author">
                  <strong>${r.name}</strong>
                  <span>${r.tag}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Instagram Community Grid -->
      <section class="section section-tight section-linen">
        <div class="container">
          <div class="section-header" style="margin-bottom:22px;">
            <div>
              <span class="eyebrow">Real Moments</span>
              <h2 class="h3" style="font-size:1.85rem;">From our table to Instagram &middot; @erahcandle</h2>
            </div>
            <a href="https://www.instagram.com/erahcandle/" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Follow @erahcandle</a>
          </div>
          <div class="ig-grid">
            ${DATA.igGallery.map(g => `
              <a href="https://www.instagram.com/erahcandle/" target="_blank" rel="noopener" class="ig-tile" title="${g.caption}">
                <img src="${g.img}" alt="${g.caption}" loading="lazy" />
              </a>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Stay in the Loop (Sarah's Mockup Touch) -->
      <section class="newsletter-section">
        <div class="container">
          <h2 class="h2">Stay in the Loop</h2>
          <p class="lead" style="margin:8px auto 0;font-size:0.94rem;">Be the first to hear about new seasonal pours, Karachi workshops, and thoughtful gifting drops.</p>
          <form class="newsletter-form" id="newsletterForm">
            <input type="email" required placeholder="Enter your email address" aria-label="Email address" />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </section>
    `;
  }

  function renderShop(queryCat) {
    if (queryCat) state.activeCat = queryCat;
    const catObj = DATA.categories.find(c => c.id === state.activeCat) || DATA.categories[0];

    let list = [...DATA.products];
    if (state.activeCat !== 'all') list = list.filter(p => p.category === state.activeCat);
    if (state.activeScent !== 'all') list = list.filter(p => p.scentFamily === state.activeScent);
    if (state.sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (state.sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (state.sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);

    return `
      <section class="shop-hero">
        <div class="container">
          <span class="eyebrow">Erah Candle Collection</span>
          <h1 class="h2">${catObj.label}</h1>
          <p class="lead" style="margin-top:8px;">${catObj.description}</p>
        </div>
      </section>

      <section class="section section-tight">
        <div class="container">
          <div class="filter-bar">
            <div class="filter-pills">
              ${DATA.categories.map(c => `
                <button type="button" class="filter-pill ${state.activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
              `).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <select class="filter-select" id="scentFilter" aria-label="Filter by scent family">
                <option value="all" ${state.activeScent === 'all' ? 'selected' : ''}>All Scents</option>
                <option value="Gourmand" ${state.activeScent === 'Gourmand' ? 'selected' : ''}>Gourmand &amp; Coffee</option>
                <option value="Floral" ${state.activeScent === 'Floral' ? 'selected' : ''}>Floral</option>
                <option value="Warm & Cozy" ${state.activeScent === 'Warm & Cozy' ? 'selected' : ''}>Warm &amp; Cozy</option>
                <option value="Botanical" ${state.activeScent === 'Botanical' ? 'selected' : ''}>Botanical &amp; Fresh</option>
              </select>
              <select class="filter-select" id="sortFilter" aria-label="Sort products">
                <option value="featured" ${state.sortBy === 'featured' ? 'selected' : ''}>Sort: Featured</option>
                <option value="price-asc" ${state.sortBy === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                <option value="price-desc" ${state.sortBy === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
                <option value="rating" ${state.sortBy === 'rating' ? 'selected' : ''}>Top Rated</option>
              </select>
            </div>
          </div>

          <p style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:20px;">Showing <strong>${list.length}</strong> handcrafted ${list.length === 1 ? 'creation' : 'creations'}</p>

          ${list.length ? `
            <div class="product-grid">
              ${list.map(renderProductCard).join('')}
            </div>
          ` : `
            <div style="text-align:center;padding:60px 20px;background:#fff;border-radius:var(--radius-md);border:1px solid var(--border-soft);">
              <h3 class="h3">No candles match that filter yet.</h3>
              <p style="color:var(--ink-muted);margin:8px 0 18px;">Try resetting filters to explore every hand-poured piece.</p>
              <button class="btn btn-primary btn-sm" id="resetFiltersBtn">Show All Candles</button>
            </div>
          `}

          <div class="quiz-banner" style="margin-top:56px;padding:36px 42px;">
            <div>
              <span class="eyebrow" style="color:#F4D5CC;">Events &amp; Celebrations</span>
              <h3 class="h2" style="font-size:2rem;color:#FAF6F0;">Planning a nikah, baby shower or birthday?</h3>
              <p class="lead" style="font-size:0.92rem;margin-top:8px;">Enjoy flat <strong>20% off</strong> on bulk custom candle favors with your event tag &amp; colour theme.</p>
            </div>
            <div style="text-align:right;">
              <a href="#/bulk" class="btn btn-rose">Request Bulk Quote &rarr;</a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderProduct(slug) {
    const p = DATA.products.find(item => item.slug === slug) || DATA.products[0];
    const related = DATA.products.filter(x => x.id !== p.id).slice(0, 4);

    return `
      <div class="container">
        <div class="pdp-grid">
          <div class="pdp-gallery">
            <div class="pdp-main-img">
              <img src="${p.gallery[0]}" alt="${p.title}" id="pdpMainImg" />
              ${p.badge ? `<span class="product-badge ${badgeClass(p.badge)}">${p.badge}</span>` : ''}
            </div>
            ${p.gallery.length > 1 ? `
              <div class="pdp-thumbs">
                ${p.gallery.map((img, i) => `
                  <button type="button" class="pdp-thumb ${i === 0 ? 'active' : ''}" data-thumb="${img}">
                    <img src="${img}" alt="${p.title} view ${i + 1}" />
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="pdp-info">
            <span class="eyebrow">${p.scentFamily} &middot; Small-Batch Hand-Poured</span>
            <h1>${p.title}</h1>
            <p class="pdp-subtitle">"${p.subtitle}"</p>

            <div class="pdp-price-row">
              <span class="pdp-price">${money(p.price)}</span>
              ${p.compareAt ? `<span class="price-old" style="font-size:1rem;">${money(p.compareAt)}</span>` : ''}
              <span class="pdp-price-note">${p.priceNote}</span>
              <span class="rating-mini" style="margin-left:auto;">&#9733;&#9733;&#9733;&#9733;&#9733; ${p.rating.toFixed(1)} (${p.reviewCount} reviews)</span>
            </div>

            <p class="pdp-desc">${p.shortDesc}</p>

            <!-- Variant Selectors -->
            <div class="option-group">
              <span class="option-label">1. Select Size / Pack</span>
              <div class="pill-options" id="sizeOpts">
                ${p.sizes.map((s, i) => `<button type="button" class="opt-pill ${i === 0 ? 'active' : ''}" data-size="${s}">${s}</button>`).join('')}
              </div>
            </div>

            <div class="option-group">
              <span class="option-label">2. Wax Colour: <strong id="chosenColor" style="color:var(--accent-rose);">${p.colors[0].name}</strong></span>
              <div class="pill-options" id="colorOpts">
                ${p.colors.map((c, i) => `<button type="button" class="opt-pill ${i === 0 ? 'active' : ''}" data-color="${c.name}"><span class="color-dot" style="background:${c.hex};"></span>${c.name}</button>`).join('')}
              </div>
            </div>

            <div class="option-group">
              <span class="option-label">3. Fragrance</span>
              <div class="pill-options" id="scentOpts">
                ${p.scents.map((sc, i) => `<button type="button" class="opt-pill ${i === 0 ? 'active' : ''}" data-scent="${sc}">${sc}</button>`).join('')}
              </div>
            </div>

            <div class="option-group">
              <label class="option-label" for="giftNoteInput">Complimentary Handwritten Gift Note (Optional)</label>
              <textarea id="giftNoteInput" class="gift-note-box" placeholder="e.g. Happy Birthday Ayesha! Hope this brings warmth to your new room."></textarea>
            </div>

            <div class="cta-stack">
              <div class="qty-stepper">
                <button type="button" id="qtyMinus" aria-label="Decrease quantity">&minus;</button>
                <span id="qtyVal">1</span>
                <button type="button" id="qtyPlus" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="btn btn-primary btn-full" id="pdpAddBtn" data-id="${p.id}">Add to Bag &middot; ${money(p.price)}</button>
            </div>

            <button type="button" class="btn btn-whatsapp btn-full" style="margin-top:10px;" id="pdpWaBtn" data-id="${p.id}">
              Order Instantly on WhatsApp
            </button>

            <div class="pdp-trust-line">
              <span>&#10003; Cash on Delivery &amp; Bank Transfer</span>
              <span>&#10003; Nationwide Pakistan Shipping</span>
              <span>&#10003; Free Note &amp; Care Card</span>
            </div>

            <!-- 2x3 BLUSH ICON SPEC GRID (Matching Ali's Attached Reference Screenshot!) -->
            <div class="pdp-blush-grid">
              ${p.specs.map(sp => `
                <div class="blush-spec-item">
                  <div class="blush-spec-icon">${ICONS[sp.icon] || ICONS.sparkles}</div>
                  <div>
                    <strong>${sp.label}</strong>
                    <span>${sp.sub}</span>
                  </div>
                </div>
              `).join('')}
            </div>

            <!-- Scent Pyramid -->
            <div class="scent-pyramid">
              <h4>Fragrance Journey &middot; Scent Notes</h4>
              <div class="scent-row"><strong>Top</strong><span>${p.scentPyramid.top}</span></div>
              <div class="scent-row"><strong>Heart</strong><span>${p.scentPyramid.heart}</span></div>
              <div class="scent-row"><strong>Base</strong><span>${p.scentPyramid.base}</span></div>
            </div>

            <!-- Accordions -->
            <div class="accordion">
              <div class="acc-item open">
                <button class="acc-btn" type="button"><span>The Story Behind This Pour</span><span class="acc-plus">+</span></button>
                <div class="acc-content">${p.storyDesc}</div>
              </div>
              <div class="acc-item">
                <button class="acc-btn" type="button"><span>Dimensions, Weight &amp; Burn Guide</span><span class="acc-plus">+</span></button>
                <div class="acc-content"><strong>Dimensions:</strong> ${p.dimensions}<br/><strong>Weight:</strong> ${p.weight}<br/><strong>Burn Guide:</strong> ${p.burnNote}</div>
              </div>
              <div class="acc-item">
                <button class="acc-btn" type="button"><span>Candle Care &amp; Safety</span><span class="acc-plus">+</span></button>
                <div class="acc-content">${p.care}</div>
              </div>
              <div class="acc-item">
                <button class="acc-btn" type="button"><span>Shipping, COD &amp; Event Bulk Discounts</span><span class="acc-plus">+</span></button>
                <div class="acc-content">Karachi express delivery typically arrives within 1–2 working days. Nationwide delivery takes 3–5 working days. Planning favors for an event? Enjoy flat <strong>20% off</strong> bulk event orders.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      ${renderPerksStrip()}

      ${related.length ? `
      <section class="section section-linen">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Pair It With</span>
              <h2 class="h2">Complete the cozy ritual</h2>
            </div>
            <a href="#/shop" class="btn btn-outline btn-sm">Shop All</a>
          </div>
          <div class="product-grid">
            ${related.map(renderProductCard).join('')}
          </div>
        </div>
      </section>
      ` : ''}
    `;
  }

  function renderStory() {
    return `
      <section class="shop-hero">
        <div class="container" style="max-width:780px;text-align:center;">
          <span class="eyebrow">Since 2024 &middot; Karachi, Pakistan</span>
          <h1 class="h1" style="font-size:clamp(2.4rem,4.5vw,3.8rem);">Built from a home table, poured with <span class="script-accent">pure heart.</span></h1>
          <p class="lead" style="margin:14px auto 0;">The story of Sarah Jaffery and how a quiet creative spark became Erah Candle.</p>
        </div>
      </section>
      <section class="section">
        <div class="container founder-grid">
          <div>
            <div class="founder-portrait-frame">
              <img src="images/ig_21.jpg" alt="Erah Candle studio craft" />
              <div class="founder-badge">
                <div><strong>Sarah Jaffery</strong><span>Founder, Pourer, Designer &amp; Packer</span></div>
              </div>
            </div>
            <p class="portrait-note">Recommended slot for Sarah's real portrait photograph.</p>
          </div>
          <div class="story-body">
            <h2 class="h2" style="margin-bottom:18px;">One woman. Every single step.</h2>
            <p>When Sarah started Erah Candle in 2024, there was no big warehouse, no team of packers, and no investor budget. Just a belief that everyday gifts and home corners deserve to feel warmer, softer, and deeply personal.</p>
            <blockquote class="story-quote">"Every time someone sends a photo of our candle lit in their home, it reminds me why I stayed up late pouring one more batch."</blockquote>
            <p>Every candle you hold passes through Sarah's hands more than six times: mixing wax temperatures, balancing fragrance notes, tinting pastel petals, pouring clean cotton wicks, curing patiently, tying satin bows, and slipping in a personal thank-you card.</p>
            <p>Over the past two years, Erah Candle has grown from single gift orders into market pop-ups, heartfelt Mother's Day hampers, 80-piece wedding favors, baby announcement collaborations, and community workshops across Karachi.</p>
            <div class="founder-milestones" style="margin-bottom:26px;">
              <div class="milestone-box"><strong>2024</strong><span>Founded at home in Karachi</span></div>
              <div class="milestone-box"><strong>80+</strong><span>Favors hand-poured per event</span></div>
              <div class="milestone-box"><strong>All PK</strong><span>Nationwide delivery</span></div>
            </div>
            <a href="#/shop" class="btn btn-primary">Explore Her Creations &rarr;</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderWorkshops() {
    const w = DATA.brand.workshop;
    return `
      <section class="shop-hero">
        <div class="container" style="max-width:780px;">
          <span class="eyebrow">Gather &middot; Create &middot; Take Home</span>
          <h1 class="h2">Creative Candle Workshops in Karachi</h1>
          <p class="lead" style="margin-top:8px;">Slow down over coffee, pastries, and pastel wax blooms. No prior experience needed — just bring yourself, a friend, or family.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="workshop-card">
            <div class="workshop-media"><img src="${w.image}" alt="${w.title}" /></div>
            <div class="workshop-body">
              <span class="eyebrow">Upcoming Session</span>
              <h2 class="h2">${w.title}</h2>
              <p style="color:var(--ink-cocoa);margin-top:12px;">${w.note}</p>
              <div class="workshop-meta-grid">
                <div class="w-meta"><small>Date</small><strong>${w.date}</strong></div>
                <div class="w-meta"><small>Time</small><strong>${w.time}</strong></div>
                <div class="w-meta"><small>Venue</small><strong>${w.venue}</strong></div>
                <div class="w-meta"><small>Pricing</small><strong>Rs. 3,750 Solo / Rs. 6,500 Duo</strong></div>
              </div>
              <p style="font-size:0.86rem;color:var(--ink-cocoa);margin-bottom:20px;"><strong>Refreshments included:</strong> ${w.perks}.</p>
              <div class="workshop-btn-row">
                <a href="https://wa.me/923072858569?text=Hi%20Erah%20Candle!%20I%20would%20like%20to%20reserve%20a%20seat%20for%20the%20Tulip%20Candle%20Bouquet%20Workshop%20on%207%20Feb%202027." target="_blank" rel="noopener" class="btn btn-whatsapp">Book on WhatsApp</a>
                <a href="${w.ticketUrl}" target="_blank" rel="noopener" class="btn btn-outline">Ticketwala Listing</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderPolicies() {
    return `
      <section class="shop-hero">
        <div class="container" style="max-width:780px;">
          <span class="eyebrow">Shipping &amp; Care</span>
          <h1 class="h2">Delivery &amp; Policies</h1>
          <p class="lead" style="margin-top:8px;">Everything you need to know about how your hand-poured Erah Candle order is packed, shipped, and looked after.</p>
        </div>
      </section>
      <section class="section section-tight">
        <div class="container" style="max-width:820px;display:grid;gap:20px;">
          <div style="background:#fff;border:1px solid var(--border-soft);border-radius:var(--radius-md);padding:26px;">
            <h3 class="h3" style="margin-bottom:8px;">Free Delivery* Across Pakistan</h3>
            <p style="font-size:0.94rem;color:var(--ink-cocoa);">We offer complimentary standard shipping on qualifying orders of <strong>Rs. 4,500 or above*</strong> across Pakistan. Standard delivery charges apply on smaller orders and are shown clearly before you confirm your order.</p>
            <p style="font-size:0.8rem;color:var(--ink-muted);margin-top:8px;">*Placeholder threshold — confirm final free-delivery terms with Sarah before launch.</p>
          </div>
          <div style="background:#fff;border:1px solid var(--border-soft);border-radius:var(--radius-md);padding:26px;">
            <h3 class="h3" style="margin-bottom:8px;">Dispatch &amp; Delivery Timelines</h3>
            <ul style="padding-left:18px;font-size:0.94rem;color:var(--ink-cocoa);display:flex;flex-direction:column;gap:6px;">
              <li><strong>Karachi Express:</strong> 1–2 working days after dispatch.</li>
              <li><strong>Nationwide Pakistan:</strong> 3–5 working days via courier.</li>
              <li><strong>Custom &amp; Bulk Event Orders:</strong> Please book 10–14 days before your event date.</li>
            </ul>
          </div>
          <div style="background:#fff;border:1px solid var(--border-soft);border-radius:var(--radius-md);padding:26px;">
            <h3 class="h3" style="margin-bottom:8px;">Payment Methods</h3>
            <p style="font-size:0.94rem;color:var(--ink-cocoa);">We accept <strong>Cash on Delivery (COD)</strong> nationwide, as well as direct <strong>Bank Transfer / JazzCash / EasyPaisa</strong>. Bulk event orders may require a small advance to confirm your batch.</p>
          </div>
          <div style="background:#fff;border:1px solid var(--border-soft);border-radius:var(--radius-md);padding:26px;">
            <h3 class="h3" style="margin-bottom:8px;">Damaged Items &amp; Exchanges</h3>
            <p style="font-size:0.94rem;color:var(--ink-cocoa);">Every candle is carefully cushioned and wrapped by hand before leaving our studio. If your order ever arrives damaged during transit, please share a quick unboxing photo/video on WhatsApp (<strong>+92 307 2858569</strong>) within 24 hours of delivery and we will make it right.</p>
          </div>
          <div style="background:var(--bg-blush);border:1px solid #EACFC8;border-radius:var(--radius-md);padding:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
            <div>
              <strong style="font-family:var(--font-display);font-size:1.35rem;display:block;">Have a quick question about delivery?</strong>
              <span style="font-size:0.86rem;color:var(--ink-cocoa);">Message us directly and we'll be happy to help.</span>
            </div>
            <a href="https://wa.me/923072858569" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">Chat on WhatsApp</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderBulk() {
    return `
      <section class="shop-hero">
        <div class="container" style="max-width:780px;">
          <span class="eyebrow">Flat 20% Off Event Orders</span>
          <h1 class="h2">Bulk &amp; Custom Event Favors</h1>
          <p class="lead" style="margin-top:8px;">From 15 intimate bridal favors to 80+ wedding peonies and baby announcement keepsakes — customized to your colour palette, fragrance &amp; name tags.</p>
        </div>
      </section>
      <section class="section">
        <div class="container founder-grid" style="align-items:start;">
          <div>
            <img src="images/ig_44.jpg" alt="80 handmade peony favors" style="border-radius:var(--radius-lg);box-shadow:var(--shadow-soft);margin-bottom:16px;" />
            <div style="background:var(--bg-blush);padding:20px;border-radius:var(--radius-md);border:1px solid #EACFC8;">
              <h3 class="h3" style="margin-bottom:8px;">Why hosts love Erah favors</h3>
              <ul style="padding-left:18px;font-size:0.9rem;color:var(--ink-cocoa);display:flex;flex-direction:column;gap:6px;">
                <li>Flat <strong>20% event discount</strong> on bulk orders</li>
                <li>Custom wax colours (blush, ivory, sage, peach, cocoa)</li>
                <li>Personalized Urdu or English event name tags</li>
                <li>Reliable packing &amp; Karachi / nationwide dispatch</li>
              </ul>
            </div>
          </div>
          <form id="bulkForm" style="background:#fff;padding:32px;border-radius:var(--radius-lg);border:1px solid var(--border-soft);box-shadow:var(--shadow-soft);">
            <h3 class="h3" style="margin-bottom:18px;">Send Your Event Inquiry</h3>
            <div class="form-grid">
              <div class="field"><label>Your Name</label><input required name="name" placeholder="e.g. Ayesha Khan" /></div>
              <div class="field"><label>WhatsApp Number</label><input required name="phone" placeholder="03xx-xxxxxxx" /></div>
              <div class="field"><label>Occasion</label>
                <select name="occasion">
                  <option>Nikah / Mehndi / Wedding</option>
                  <option>Baby Announcement / Shower</option>
                  <option>Birthday / Bridal Shower</option>
                  <option>Ramadan / Eid Gifting</option>
                  <option>Corporate Event</option>
                </select>
              </div>
              <div class="field"><label>Estimated Quantity</label><input required name="qty" type="number" min="10" value="30" /></div>
              <div class="field field-full"><label>Preferred Candle Style</label>
                <select name="style">
                  <option>Peony Event Favors</option>
                  <option>Heart Vessel Candles</option>
                  <option>Mini Teddy Bear Candles</option>
                  <option>Floating Daisy Candles</option>
                  <option>Custom Gift Boxes</option>
                </select>
              </div>
              <div class="field field-full"><label>Event Date, Colors &amp; Notes</label><textarea name="notes" rows="3" placeholder="Tell us your date, colour theme, and custom tag text..."></textarea></div>
              <div class="field field-full">
                <button type="submit" class="btn btn-whatsapp btn-full">Send Inquiry via WhatsApp &rarr;</button>
              </div>
            </div>
          </form>
        </div>
      </section>
    `;
  }

  // Cart Logic
  function addToCart(productId, opts = {}) {
    const p = DATA.products.find(x => x.id === productId);
    if (!p) return;
    const size = opts.size || p.sizes[0];
    const color = opts.color || p.colors[0].name;
    const scent = opts.scent || p.scents[0];
    const giftNote = (opts.giftNote || '').trim();
    const qty = opts.qty || 1;

    const key = `${p.id}|${size}|${color}|${scent}|${giftNote}`;
    const existing = state.cart.find(c => c.key === key);
    if (existing) existing.qty += qty;
    else state.cart.push({ key, id: p.id, title: p.title, image: p.image, price: p.price, size, color, scent, giftNote, qty });
    saveCart();
    updateCartUI();
    showToast(`Added "${p.title}" to your bag`);
    openCart();
  }

  function updateCartUI() {
    const count = state.cart.reduce((s, x) => s + x.qty, 0);
    const subtotal = state.cart.reduce((s, x) => s + x.price * x.qty, 0);
    document.getElementById('cartCount').textContent = count;
    document.getElementById('drawerCount').textContent = count ? `(${count})` : '';

    const rem = Math.max(0, DATA.brand.freeShippingThreshold - subtotal);
    const pct = Math.min(100, Math.round((subtotal / DATA.brand.freeShippingThreshold) * 100));
    document.getElementById('shippingBar').innerHTML = `
      ${rem > 0 ? `Add <strong>${money(rem)}</strong> more for <strong>Free Nationwide Shipping</strong>` : `You unlocked <strong>Free Nationwide Shipping!</strong>`}
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;

    const itemsEl = document.getElementById('cartItems');
    if (!state.cart.length) {
      itemsEl.innerHTML = `
        <div style="text-align:center;padding:56px 16px;">
          <p style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:8px;">Your bag is empty</p>
          <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px;">Fill it with something hand-poured and warm.</p>
          <button class="btn btn-primary btn-sm" id="emptyShopBtn">Shop Bestsellers</button>
        </div>`;
      document.getElementById('cartFooter').innerHTML = '';
      document.getElementById('emptyShopBtn')?.addEventListener('click', () => { closeCart(); location.hash = '#/shop'; });
      return;
    }

    itemsEl.innerHTML = state.cart.map((c, idx) => `
      <div class="cart-item">
        <img src="${c.image}" alt="${c.title}" />
        <div>
          <h4>${c.title}</h4>
          <div class="cart-item-meta">${c.size} &middot; ${c.color} &middot; ${c.scent}</div>
          ${c.giftNote ? `<div class="cart-item-meta" style="color:var(--accent-rose-dark);font-style:italic;">Note: "${c.giftNote}"</div>` : ''}
          <div class="cart-item-actions">
            <div style="display:flex;align-items:center;gap:8px;border:1px solid var(--border-strong);border-radius:999px;padding:2px 8px;">
              <button type="button" style="border:none;background:none;cursor:pointer;font-size:1rem;" data-cart-dec="${idx}">&minus;</button>
              <span style="font-size:0.82rem;font-weight:700;">${c.qty}</span>
              <button type="button" style="border:none;background:none;cursor:pointer;font-size:1rem;" data-cart-inc="${idx}">+</button>
            </div>
            <strong style="font-size:0.9rem;">${money(c.price * c.qty)}</strong>
          </div>
        </div>
      </div>
    `).join('');

    const waSummary = encodeURIComponent(
      `Assalam o Alaikum Erah Candle! I'd like to place an order:\n` +
      state.cart.map(c => `- ${c.qty}x ${c.title} (${c.size}, ${c.color}, ${c.scent})${c.giftNote ? ` [Note: ${c.giftNote}]` : ''} — ${money(c.price * c.qty)}`).join('\n') +
      `\nSubtotal: ${money(subtotal)}`
    );

    document.getElementById('cartFooter').innerHTML = `
      <div class="subtotal-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <p style="font-size:0.74rem;color:var(--ink-muted);margin-bottom:12px;">Shipping &amp; Cash on Delivery calculated at checkout. Prototype preview.</p>
      <button type="button" class="btn btn-primary btn-full" id="checkoutBtn" style="margin-bottom:8px;">Proceed to Checkout</button>
      <a href="https://wa.me/${DATA.brand.whatsapp}?text=${waSummary}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-full btn-sm">Complete Order on WhatsApp</a>
    `;

    itemsEl.querySelectorAll('[data-cart-dec]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.cartDec);
      state.cart[i].qty--;
      if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
      saveCart(); updateCartUI();
    }));
    itemsEl.querySelectorAll('[data-cart-inc]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.cartInc);
      state.cart[i].qty++;
      saveCart(); updateCartUI();
    }));
    document.getElementById('checkoutBtn')?.addEventListener('click', openCheckoutModal);
  }

  function openCart() {
    document.getElementById('cartDrawer').classList.add('open');
    document.getElementById('cartBackdrop').classList.add('open');
  }
  function closeCart() {
    document.getElementById('cartDrawer').classList.remove('open');
    document.getElementById('cartBackdrop').classList.remove('open');
  }

  function openModal(html) {
    document.getElementById('modalBody').innerHTML = `<button class="modal-close" id="closeModalBtn">&times;</button>` + html;
    document.getElementById('appModal').classList.add('open');
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
  }
  function closeModal() {
    document.getElementById('appModal').classList.remove('open');
  }

  function openQuizModal(preset) {
    if (preset) {
      const matches = DATA.products.filter(p => p.scentFamily === preset).slice(0, 2);
      openModal(`
        <span class="eyebrow">Your Erah Match</span>
        <h3 class="h2" style="font-size:2rem;margin-bottom:10px;">We picked these for you</h3>
        <p style="color:var(--ink-cocoa);font-size:0.9rem;margin-bottom:18px;">Based on your <strong>${preset}</strong> mood, here are Sarah's best matches:</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
          ${matches.map(m => `
            <div style="background:#fff;border:1px solid var(--border-soft);border-radius:var(--radius-md);overflow:hidden;cursor:pointer;" data-quiz-go="#/product/${m.slug}">
              <img src="${m.image}" style="aspect-ratio:1;width:100%;object-fit:cover;" />
              <div style="padding:12px;">
                <strong style="font-family:var(--font-display);font-size:1.15rem;display:block;">${m.title}</strong>
                <span style="font-size:0.84rem;color:var(--accent-rose);font-weight:700;">${money(m.price)}</span>
              </div>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-outline btn-full" style="margin-top:18px;" id="restartQuizBtn">Try another vibe</button>
      `);
      document.querySelectorAll('[data-quiz-go]').forEach(el => el.addEventListener('click', () => { closeModal(); location.hash = el.dataset.quizGo; }));
      document.getElementById('restartQuizBtn')?.addEventListener('click', () => openQuizModal());
      return;
    }

    openModal(`
      <span class="eyebrow">Find Your Candle Vibe</span>
      <h3 class="h2" style="font-size:2rem;margin-bottom:10px;">Who are we lighting up today?</h3>
      <p style="color:var(--ink-cocoa);font-size:0.9rem;margin-bottom:18px;">Choose a mood below and we'll match your ideal hand-poured candle:</p>
      <div style="display:grid;gap:10px;">
        <button class="btn btn-soft btn-full" data-qpick="Gourmand">Cozy Café Morning (Coffee &amp; Vanilla)</button>
        <button class="btn btn-soft btn-full" data-qpick="Floral">Soft Floral Bloom (Daisies, Rose &amp; Peony)</button>
        <button class="btn btn-soft btn-full" data-qpick="Warm & Cozy">Thoughtful Gift or Keepsake Box</button>
        <button class="btn btn-soft btn-full" data-qpick="Botanical">Calm Minimal Home Decor</button>
      </div>
    `);
    document.querySelectorAll('[data-qpick]').forEach(btn => btn.addEventListener('click', () => openQuizModal(btn.dataset.qpick)));
  }

  function openCheckoutModal() {
    closeCart();
    const subtotal = state.cart.reduce((s, x) => s + x.price * x.qty, 0);
    const shipping = subtotal >= DATA.brand.freeShippingThreshold ? 0 : DATA.brand.shippingFeeKarachi;
    openModal(`
      <span class="eyebrow">Demo Checkout (Preview)</span>
      <h3 class="h2" style="font-size:1.95rem;margin-bottom:10px;">Complete your order</h3>
      <p style="font-size:0.84rem;color:var(--ink-muted);margin-bottom:16px;">This is an interactive frontend prototype. In production, this flows straight into WooCommerce checkout.</p>
      <form id="demoCheckoutForm" class="form-grid">
        <div class="field"><label>Full Name</label><input required name="cname" placeholder="Your name" /></div>
        <div class="field"><label>Phone / WhatsApp</label><input required name="cphone" placeholder="03xx-xxxxxxx" /></div>
        <div class="field field-full"><label>Delivery Address (City &amp; Area)</label><input required name="caddr" placeholder="e.g. Clifton Block 5, Karachi" /></div>
        <div class="field field-full"><label>Payment Method</label>
          <select name="cpay">
            <option>Cash on Delivery (COD)</option>
            <option>Bank Transfer / JazzCash / EasyPaisa</option>
          </select>
        </div>
        <div class="field field-full" style="background:var(--bg-linen);padding:12px 14px;border-radius:var(--radius-sm);font-size:0.88rem;">
          Subtotal: <strong>${money(subtotal)}</strong> &middot; Shipping: <strong>${shipping ? money(shipping) : 'FREE'}</strong><br/>
          Total Payable: <strong style="font-size:1.05rem;">${money(subtotal + shipping)}</strong>
        </div>
        <div class="field field-full"><button type="submit" class="btn btn-primary btn-full">Confirm Demo Order &amp; Open WhatsApp</button></div>
      </form>
    `);
    document.getElementById('demoCheckoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const msg = encodeURIComponent(
        `New Erah Candle Order (${fd.get('cpay')})\nName: ${fd.get('cname')}\nPhone: ${fd.get('cphone')}\nAddress: ${fd.get('caddr')}\nItems:\n` +
        state.cart.map(c => `- ${c.qty}x ${c.title} (${c.size}, ${c.color}, ${c.scent})`).join('\n') +
        `\nTotal: ${money(subtotal + shipping)}`
      );
      window.open(`https://wa.me/${DATA.brand.whatsapp}?text=${msg}`, '_blank');
      state.cart = []; saveCart(); updateCartUI(); closeModal();
      showToast('Order preview sent to WhatsApp!');
    });
  }

  function bindDynamicEvents() {
    document.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-quick-add]')) return;
        location.hash = el.dataset.go;
      });
    });

    document.querySelectorAll('[data-quick-add]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(btn.dataset.quickAdd);
      });
    });

    document.getElementById('heroQuizBtn')?.addEventListener('click', () => openQuizModal());
    document.getElementById('bannerQuizBtn')?.addEventListener('click', () => openQuizModal());
    document.querySelectorAll('[data-quiz-preset]').forEach(el => el.addEventListener('click', () => openQuizModal(el.dataset.quizPreset)));

    // Shop filters
    document.querySelectorAll('[data-cat]').forEach(btn => btn.addEventListener('click', () => {
      state.activeCat = btn.dataset.cat;
      location.hash = `#/shop?cat=${state.activeCat}`;
      render();
    }));
    document.getElementById('scentFilter')?.addEventListener('change', (e) => { state.activeScent = e.target.value; render(); });
    document.getElementById('sortFilter')?.addEventListener('change', (e) => { state.sortBy = e.target.value; render(); });
    document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
      state.activeCat = 'all'; state.activeScent = 'all'; state.sortBy = 'featured'; render();
    });

    // PDP Controls
    document.querySelectorAll('[data-thumb]').forEach(btn => btn.addEventListener('click', () => {
      document.getElementById('pdpMainImg').src = btn.dataset.thumb;
      document.querySelectorAll('[data-thumb]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }));
    document.querySelectorAll('#sizeOpts .opt-pill').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#sizeOpts .opt-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }));
    document.querySelectorAll('#colorOpts .opt-pill').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#colorOpts .opt-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lbl = document.getElementById('chosenColor');
      if (lbl) lbl.textContent = btn.dataset.color;
    }));
    document.querySelectorAll('#scentOpts .opt-pill').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#scentOpts .opt-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }));

    let qty = 1;
    const qtyVal = document.getElementById('qtyVal');
    const pdpAdd = document.getElementById('pdpAddBtn');
    const currentProd = pdpAdd ? DATA.products.find(x => x.id === pdpAdd.dataset.id) : null;
    const updateQtyText = () => {
      if (qtyVal) qtyVal.textContent = qty;
      if (pdpAdd && currentProd) pdpAdd.innerHTML = `Add to Bag &middot; ${money(currentProd.price * qty)}`;
    };
    document.getElementById('qtyMinus')?.addEventListener('click', () => { if (qty > 1) { qty--; updateQtyText(); } });
    document.getElementById('qtyPlus')?.addEventListener('click', () => { qty++; updateQtyText(); });

    pdpAdd?.addEventListener('click', () => {
      const size = document.querySelector('#sizeOpts .opt-pill.active')?.dataset.size;
      const color = document.querySelector('#colorOpts .opt-pill.active')?.dataset.color;
      const scent = document.querySelector('#scentOpts .opt-pill.active')?.dataset.scent;
      const giftNote = document.getElementById('giftNoteInput')?.value || '';
      addToCart(pdpAdd.dataset.id, { size, color, scent, giftNote, qty });
    });

    document.getElementById('pdpWaBtn')?.addEventListener('click', () => {
      const p = DATA.products.find(x => x.id === document.getElementById('pdpWaBtn').dataset.id);
      const size = document.querySelector('#sizeOpts .opt-pill.active')?.dataset.size;
      const color = document.querySelector('#colorOpts .opt-pill.active')?.dataset.color;
      const scent = document.querySelector('#scentOpts .opt-pill.active')?.dataset.scent;
      const giftNote = document.getElementById('giftNoteInput')?.value || '';
      const msg = encodeURIComponent(`Assalam o Alaikum Erah Candle! I want to order:\n${qty}x ${p.title}\nSize: ${size}\nColor: ${color}\nScent: ${scent}${giftNote ? `\nGift Note: ${giftNote}` : ''}`);
      window.open(`https://wa.me/${DATA.brand.whatsapp}?text=${msg}`, '_blank');
    });

    document.querySelectorAll('.acc-btn').forEach(btn => btn.addEventListener('click', () => {
      btn.parentElement.classList.toggle('open');
    }));

    document.getElementById('bulkForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const msg = encodeURIComponent(
        `Bulk Event Inquiry — Erah Candle\nName: ${fd.get('name')}\nPhone: ${fd.get('phone')}\nOccasion: ${fd.get('occasion')}\nQuantity: ${fd.get('qty')}\nStyle: ${fd.get('style')}\nNotes: ${fd.get('notes')}`
      );
      window.open(`https://wa.me/${DATA.brand.whatsapp}?text=${msg}`, '_blank');
      showToast('Opening WhatsApp with your bulk inquiry!');
    });

    document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      e.target.reset();
      showToast('Thank you for joining the Erah Candle circle!');
    });
  }

  function render() {
    const raw = location.hash || '#/';
    const [path, qs] = raw.replace(/^#/, '').split('?');
    const params = new URLSearchParams(qs || '');

    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    if (path === '/' || path === '') {
      document.querySelector('[data-nav="home"]')?.classList.add('active');
      app.innerHTML = renderHome();
    } else if (path === '/shop') {
      document.querySelector('[data-nav="shop"]')?.classList.add('active');
      app.innerHTML = renderShop(params.get('cat') || state.activeCat);
    } else if (path.startsWith('/product/')) {
      document.querySelector('[data-nav="shop"]')?.classList.add('active');
      app.innerHTML = renderProduct(path.replace('/product/', ''));
    } else if (path === '/story') {
      document.querySelector('[data-nav="story"]')?.classList.add('active');
      app.innerHTML = renderStory();
    } else if (path === '/workshops') {
      document.querySelector('[data-nav="workshops"]')?.classList.add('active');
      app.innerHTML = renderWorkshops();
    } else if (path === '/bulk') {
      document.querySelector('[data-nav="bulk"]')?.classList.add('active');
      app.innerHTML = renderBulk();
    } else if (path === '/policies') {
      app.innerHTML = renderPolicies();
    } else {
      app.innerHTML = renderHome();
    }

    bindDynamicEvents();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Global Listeners
  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', closeCart);
  document.getElementById('cartBackdrop').addEventListener('click', closeCart);
  document.getElementById('openQuizBtn').addEventListener('click', () => openQuizModal());
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);

  const mDrawer = document.getElementById('mobileNavDrawer');
  const mBackdrop = document.getElementById('mobileNavBackdrop');
  const closeMobile = () => {
    mDrawer.classList.remove('open');
    mDrawer.style.left = '-320px';
    mDrawer.style.visibility = 'hidden';
    mBackdrop.classList.remove('open');
  };
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    mDrawer.classList.add('open');
    mDrawer.style.visibility = 'visible';
    mDrawer.style.left = '0';
    mBackdrop.classList.add('open');
  });
  document.getElementById('closeMobileNav').addEventListener('click', closeMobile);
  mBackdrop.addEventListener('click', closeMobile);
  document.querySelectorAll('.m-nav-link').forEach(a => a.addEventListener('click', closeMobile));

  window.addEventListener('hashchange', render);
  updateCartUI();
  render();
})();
