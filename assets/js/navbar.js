/**
 * HUSSNAIN. (Hussnain Premium Furniture) — Minimal Header, Cart Drawer, Quick View & Footer
 */

(function () {
  const currentPath = window.location.pathname;
  const cfg = (typeof HPF_CONFIG !== 'undefined') ? HPF_CONFIG : {
    brand: {
      name: 'HUSSNAIN.',
      fullName: 'Hussnain Premium Furniture',
      email: 'info@hussnainpremiumfurniture.store',
      phone: '0312-6641104',
      displayPhone: '0312-6641104',
      address: 'Wah Cantt, Punjab, Pakistan',
      instagram: 'https://www.instagram.com/hussnainpremiumfurniture',
    },
    whatsapp: { number: '923126641104' },
  };

  function safeEsc(val) {
    if (typeof escapeHtml === 'function') return escapeHtml(val);
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function fmtPrice(val) {
    if (typeof formatPrice === 'function') return formatPrice(val);
    return `Rs. ${Number(val || 0).toLocaleString('en-PK')}`;
  }

  function normalizeRoute(path) {
    return String(path || '')
      .split('?')[0]
      .split('#')[0]
      .replace(/\/+$/, '')
      .replace(/\.html$/i, '')
      .replace(/\/index$/i, '');
  }

  function isActive(page) {
    const cur = normalizeRoute(currentPath);
    const target = normalizeRoute(page);
    if (target === 'index' || target === '') {
      return (cur === '' || cur.endsWith('/index')) ? 'active' : '';
    }
    return cur.endsWith('/' + target) || cur === target ? 'active' : '';
  }

  // Minimal Auros-style Header + Drawers + Modals
  const pillHeaderHtml = `
    <div class="pill-header-wrapper">
      <nav class="pill-navbar" id="pillNavbar" aria-label="Main Navigation">
        <!-- Brand Wordmark -->
        <a href="./" class="pill-brand" aria-label="Hussnain Premium Furniture Home">
          <img src="assets/images/logo.png" alt="HUSSNAIN." class="brand-logo-img" width="32" height="32" onerror="this.style.display='none'">
          <div class="brand-logotype">
            HUSSNAIN<span>.</span>
          </div>
        </a>

        <!-- Desktop Navigation Links -->
        <div class="pill-nav-links">
          <a href="./" class="pill-link ${isActive('index')}">Home</a>
          <a href="shop" class="pill-link ${isActive('shop')}">Shop</a>
          <a href="about" class="pill-link ${isActive('about')}">About</a>
          <a href="blog" class="pill-link ${isActive('blog')}">Blog</a>
          <a href="contact" class="pill-link ${isActive('contact')}">Contact</a>
        </div>

        <!-- Right Quick Actions -->
        <div class="pill-actions">
          <button class="pill-action-btn pill-user-btn" id="navUserBtn" onclick="openUserProfileModal()" title="My Account & Orders" aria-label="User Profile">
            <svg id="navUserIcon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="user-icon-svg">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </button>

          <button class="pill-action-btn pill-cart-btn" id="navCartBtn" onclick="openCartDrawer()" title="View Shopping Cart" aria-label="Shopping Cart">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="cart-icon-svg">
              <circle cx="8" cy="21" r="1"></circle>
              <circle cx="19" cy="21" r="1"></circle>
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path>
            </svg>
            <span class="pill-cart-badge cart-count-pill" id="navCartBadge" style="display: none;">0</span>
          </button>

          <a href="https://wa.me/${safeEsc(cfg.whatsapp.number)}" target="_blank" rel="noopener noreferrer" class="pill-action-btn pill-contact-btn pill-whatsapp-btn" title="Chat on WhatsApp" aria-label="Chat on WhatsApp">
            <i class="fab fa-whatsapp"></i>
          </a>

          <button class="pill-hamburger" id="pillHamburgerBtn" onclick="openMobileDrawer()" aria-label="Open Navigation Menu">
            <i class="fas fa-bars"></i>
          </button>
        </div>
      </nav>
    </div>

    <!-- FLOATING EXPANDABLE CART DOCK (Bottom-Right) -->
    <div class="floating-cart-dock" id="floatingCartDock" onclick="openCartDrawer()" title="Click to view shopping bag">
      <div class="cart-dock-pill">
        <div class="cart-dock-icon-wrap">
          <i class="fas fa-shopping-bag"></i>
          <span class="cart-dock-badge" id="floatingCartBadge">0</span>
        </div>
        <div class="cart-dock-details">
          <span class="dock-label">Shopping Bag</span>
          <span class="dock-subtotal" id="floatingCartSubtotal">Rs. 0</span>
        </div>
        <i class="fas fa-chevron-up" style="font-size: 0.75rem; margin-left: 4px;"></i>
      </div>
    </div>

    <!-- MOBILE BOTTOM NAVIGATION BAR (Mobile Only) -->
    <nav class="mobile-bottom-nav" id="mobileBottomNav" aria-label="Mobile quick navigation">
      <a href="./" class="mobile-bottom-item ${isActive('index')}" aria-label="Home">
        <span class="mobile-bottom-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5"></path>
            <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"></path>
            <path d="M9.5 21v-6h5v6"></path>
          </svg>
        </span>
        <span class="mobile-bottom-label">Home</span>
      </a>

      <button type="button" class="mobile-bottom-item" onclick="handleMobileBottomSearch()" aria-label="Search">
        <span class="mobile-bottom-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7.5"></circle>
            <path d="m20 20-3.8-3.8"></path>
          </svg>
        </span>
        <span class="mobile-bottom-label">Search</span>
      </button>

      <a href="shop" class="mobile-bottom-item ${isActive('shop')}" aria-label="Shop">
        <span class="mobile-bottom-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="7.5" height="7.5" rx="1.2"></rect>
            <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.2"></rect>
            <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.2"></rect>
            <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.2"></rect>
          </svg>
        </span>
        <span class="mobile-bottom-label">Shop</span>
      </a>

      <button type="button" class="mobile-bottom-item" onclick="openUserProfileModal()" aria-label="Account">
        <span class="mobile-bottom-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4"></circle>
            <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"></path>
          </svg>
        </span>
        <span class="mobile-bottom-label">Account</span>
      </button>

      <button type="button" class="mobile-bottom-item" onclick="openCartDrawer()" aria-label="Cart">
        <span class="mobile-bottom-icon mobile-bottom-cart-wrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 8h12l1 12H5L6 8Z"></path>
            <path d="M9 8V6a3 3 0 0 1 6 0v2"></path>
          </svg>
          <span class="mobile-bottom-cart-badge cart-count-pill" id="mobileBottomCartBadge" style="display: none;">0</span>
        </span>
        <span class="mobile-bottom-label">Cart</span>
      </button>
    </nav>

    <!-- Mobile Drawer Overlay & Menu -->
    <div class="drawer-overlay" id="mobileDrawerOverlay" onclick="closeMobileDrawer()"></div>
    <div class="cart-drawer mobile-nav-drawer" id="mobileDrawer" style="left: 0; right: auto; transform: translateX(-100%); width: 280px;">
      <div class="cart-drawer-header">
        <div class="pill-brand">
          <img src="assets/images/logo.png" alt="HUSSNAIN." class="brand-logo-img" width="24" height="24" style="height: 24px;" onerror="this.style.display='none'">
          <div class="brand-logotype">HUSSNAIN<span>.</span></div>
        </div>
        <button class="drawer-close-btn" onclick="closeMobileDrawer()" aria-label="Close Menu"><i class="fas fa-times"></i></button>
      </div>
      <div class="cart-drawer-body" style="display: flex; flex-direction: column; padding: 12px 16px;">
        <!-- Customer Profile Quick Access inside Menu -->
        <div style="margin-bottom: 8px;">
          <button class="pill-link" style="width: 100%; text-align: left; padding: 9px 12px; font-size: 0.92rem; background: rgba(17,17,17,0.04); border: 1px solid rgba(17,17,17,0.12); border-radius: 10px; display: flex; align-items: center; justify-content: space-between; cursor: pointer;" onclick="closeMobileDrawer(); openUserProfileModal();">
            <div style="display: flex; align-items: center; gap: 9px;">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span id="drawerUserName" style="font-weight: 700; color: var(--text-pure);">My Account &amp; Orders</span>
            </div>
            <i class="fas fa-chevron-right" style="font-size: 0.72rem;"></i>
          </button>
        </div>

        <div class="mobile-menu-links" style="display: flex; flex-direction: column; gap: 3px;">
          <a href="./" class="pill-link ${isActive('index')}" style="padding: 8px 12px; min-height: 38px; font-size: 0.94rem;" onclick="closeMobileDrawer()">
            <i class="fas fa-home" style="width: 20px;"></i> Home
          </a>
          <a href="shop" class="pill-link ${isActive('shop')}" style="padding: 8px 12px; min-height: 38px; font-size: 0.94rem;" onclick="closeMobileDrawer()">
            <i class="fas fa-th-large" style="width: 20px;"></i> Shop
          </a>
          <div id="mobileMenuTopCats" style="display: flex; flex-direction: column; gap: 3px;"></div>
          <a href="about" class="pill-link ${isActive('about')}" style="padding: 8px 12px; min-height: 38px; font-size: 0.94rem;" onclick="closeMobileDrawer()">
            <i class="fas fa-compass" style="width: 20px;"></i> About
          </a>
          <a href="blog" class="pill-link ${isActive('blog')}" style="padding: 8px 12px; min-height: 38px; font-size: 0.94rem;" onclick="closeMobileDrawer()">
            <i class="fas fa-book-open" style="width: 20px;"></i> Blog
          </a>
          <a href="contact" class="pill-link ${isActive('contact')}" style="padding: 8px 12px; min-height: 38px; font-size: 0.94rem;" onclick="closeMobileDrawer()">
            <i class="fas fa-headset" style="width: 20px;"></i> Contact
          </a>
        </div>

        <div class="drawer-bottom-cta" style="margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border-subtle);">
          <a href="https://wa.me/${safeEsc(cfg.whatsapp.number)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-full" style="height: 42px; font-size: 0.88rem;">
            <i class="fab fa-whatsapp"></i> Chat On WhatsApp
          </a>
          <div class="drawer-bottom-info" style="font-size: 0.7rem; color: var(--text-muted); text-align: center; margin-top: 8px; line-height: 1.35;">
            ${safeEsc(cfg.brand.displayPhone)} &bull; ${safeEsc(cfg.brand.address)}
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Search Modal -->
    <div class="modal-overlay" id="searchModalOverlay" onclick="closeSearchModal()"></div>
    <div class="search-modal" id="searchModal">
      <div class="search-modal-header">
        <div class="search-input-wrap">
          <i class="fas fa-search"></i>
          <input type="text" id="searchModalInput" placeholder="Search solid-wood sofas, dining sets, chairs, beds, or lamps..." autocomplete="off">
        </div>
        <button class="drawer-close-btn" onclick="closeSearchModal()" aria-label="Close Search"><i class="fas fa-times"></i></button>
      </div>
      <div class="search-modal-body" id="searchResultsContainer">
        <!-- Rendered by store.js -->
      </div>
    </div>

    <!-- Slide-in Cart Drawer -->
    <div class="drawer-overlay" id="cartDrawerOverlay" onclick="closeCartDrawer()"></div>
    <div class="cart-drawer" id="cartDrawer">
      <div class="cart-drawer-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <h3 class="cart-drawer-title">Your Bag</h3>
        </div>
        <button class="drawer-close-btn" onclick="closeCartDrawer()" aria-label="Close Cart"><i class="fas fa-times"></i></button>
      </div>
      <div class="cart-drawer-body" id="cartDrawerBody">
        <!-- Rendered by store.js -->
      </div>
      <div class="cart-drawer-foot" id="cartDrawerFoot">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px;">
          <span style="color: var(--text-secondary); font-size: 0.88rem; letter-spacing: 0.04em; text-transform: uppercase;">Subtotal</span>
          <span class="cart-drawer-subtotal-val" id="drawerSubtotalVal">Rs. 0</span>
        </div>
        <p style="font-size: 0.76rem; color: var(--text-muted); margin-bottom: 16px;">Cash on Delivery &middot; Safe delivery across Pakistan in 5&ndash;7 days.</p>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          <a href="checkout" class="btn btn-primary btn-full">
            <i class="fas fa-lock"></i> Proceed to Checkout
          </a>
          <a href="cart" class="btn btn-glass btn-full" onclick="closeCartDrawer()">
            View Full Bag &amp; Summary
          </a>
        </div>
      </div>
    </div>

    <!-- Unified Quick View Modal -->
    <div class="qv-modal-overlay" id="qvModalOverlay" onclick="closeQuickView()"></div>
    <div class="qv-modal" id="qvModal">
      <div class="qv-modal-header" style="display: flex; justify-content: space-between; align-items: center; padding: 18px 24px; border-bottom: 1px solid var(--border-subtle); background: #ffffff;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span class="brand-tag-dot"></span>
          <span style="font-size: 0.85rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--text-pure);">Quick View</span>
        </div>
        <button class="drawer-close-btn" onclick="closeQuickView()" aria-label="Close Quick View"><i class="fas fa-times"></i></button>
      </div>
      <div class="qv-modal-body" id="qvModalContent">
        <!-- Populated dynamically -->
      </div>
    </div>
  `;

  // Clean 4-Column Auros-Inspired Footer
  const footerCategories = (typeof getStoreCategories === 'function' ? getStoreCategories() : (cfg.categories || [])).slice(0, 6);
  const footerCatLinksHtml = footerCategories.length > 0
    ? footerCategories.map(c => `<li><a href="shop?cat=${encodeURIComponent(c.id)}">${safeEsc(c.label)}</a></li>`).join('')
    : `
        <li><a href="shop?cat=sofas">Sofas &amp; Loungers</a></li>
        <li><a href="shop?cat=dining">Dining Tables &amp; Consoles</a></li>
        <li><a href="shop?cat=chairs">Chairs &amp; Stools</a></li>
        <li><a href="shop?cat=beds">Bedroom &amp; Storage</a></li>
        <li><a href="shop?cat=lighting">Lighting &amp; Accents</a></li>
      `;

  const footerHtml = `
    <footer class="site-footer">
      <div class="footer-ambient-glow" aria-hidden="true"></div>
      <div class="footer-watermark" aria-hidden="true">HUSSNAIN.</div>
      <div class="site-container" style="position: relative; z-index: 2;">
        <!-- Editorial Brand Header Band -->
        <div class="footer-editorial-top">
          <div>
            <span class="footer-eyebrow">WAH CANTT WORKSHOP &middot; EST. 2026</span>
            <h3 class="footer-editorial-title">Solid Pakistani Wood, Built for Generations.</h3>
          </div>
          <a href="shop" class="footer-explore-link">
            <span>Explore Collection</span>
            <i class="fas fa-arrow-right" aria-hidden="true"></i>
          </a>
        </div>

        <div class="footer-grid">
          <!-- Column 1: Brand & Contact -->
          <div class="footer-col-brand">
            <a href="./" class="footer-brand-lockup">
              <span class="footer-brand-mark">H.</span>
              <span class="brand-logotype">HUSSNAIN<span>.</span></span>
            </a>
            <p class="footer-brand-desc">
              Strong solid-wood furniture handmade in Wah Cantt and delivered all over Pakistan.
            </p>
            <div class="footer-info-item">
              <div class="footer-info-icon"><i class="fas fa-location-dot"></i></div>
              <span>${safeEsc(cfg.brand.address)}</span>
            </div>
            <div class="footer-info-item">
              <div class="footer-info-icon"><i class="fas fa-phone"></i></div>
              <a href="tel:${safeEsc(cfg.brand.phone)}">${safeEsc(cfg.brand.displayPhone)}</a>
            </div>
            <div class="footer-info-item">
              <div class="footer-info-icon"><i class="fas fa-envelope"></i></div>
              <a href="mailto:${safeEsc(cfg.brand.email)}">${safeEsc(cfg.brand.email)}</a>
            </div>
            <div class="footer-social-row">
              <a href="${safeEsc(cfg.brand.instagram)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" aria-label="Instagram" title="Instagram"><i class="fab fa-instagram"></i></a>
              <a href="https://wa.me/${safeEsc(cfg.whatsapp.number)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" aria-label="WhatsApp" title="Chat on WhatsApp"><i class="fab fa-whatsapp"></i></a>
              <a href="mailto:${safeEsc(cfg.brand.email)}" class="social-icon-btn" aria-label="Email" title="Email Us"><i class="fas fa-envelope"></i></a>
            </div>
          </div>

          <!-- Column 2: Our Furniture -->
          <div>
            <h4 class="footer-heading">Our Furniture</h4>
            <ul class="footer-nav-list">
              ${footerCatLinksHtml}
            </ul>
          </div>

          <!-- Column 3: Useful Links -->
          <div>
            <h4 class="footer-heading">Useful Links</h4>
            <ul class="footer-nav-list">
              <li><a href="about">About Us</a></li>
              <li><a href="blog">Our Blog</a></li>
              <li><a href="contact">Contact &amp; Custom Orders</a></li>
              <li><a href="terms">Delivery &amp; Terms</a></li>
              <li><a href="privacy">Privacy Policy</a></li>
            </ul>
          </div>

          <!-- Column 4: Showroom & Direct Order Card -->
          <div class="footer-cta-card rb-spotlight">
            <span class="footer-card-eyebrow">DIRECT SHOWROOM CONCIERGE</span>
            <h4 class="footer-heading">Visit or Order Direct</h4>
            <p class="footer-cta-text">
              Open Mon – Sat, 10:00 AM – 9:00 PM at our Wah Cantt showroom. Cash on Delivery across Pakistan in 5–7 days.
            </p>
            <a href="https://wa.me/${safeEsc(cfg.whatsapp.number)}?text=${encodeURIComponent("Hello Hussnain Premium Furniture! I would like to place an order or ask about custom sizes.")}"
               target="_blank" rel="noopener noreferrer" class="footer-wa-cta btn-whatsapp">
              <i class="fab fa-whatsapp" aria-hidden="true"></i>
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>

        <div class="footer-bottom">
          <div>
            <div>&copy; 2026 Hussnain Premium Furniture.</div>
            <div style="margin-top: 4px;"><strong class="footer-credit">Designed by PrimeSoft: <a href="https://wa.me/923095369472" target="_blank" rel="noopener noreferrer" style="color: #7bf0a5; text-decoration: underline; white-space: nowrap;">0309-5369472</a></strong></div>
          </div>
          <div class="footer-bottom-links">
            <a href="terms">Terms &amp; Conditions</a>
            <span class="footer-sep">&bull;</span>
            <a href="privacy">Privacy</a>
            <span class="footer-sep">&bull;</span>
            <a href="contact">Support</a>
          </div>
        </div>
      </div>
    </footer>
  `;

  window.handleFooterNewsletter = function (e) {
    e.preventDefault();
    const input = document.getElementById('footerNewsletterEmail');
    const msg = document.getElementById('footerNewsletterMsg');
    if (input) input.value = '';
    if (msg) {
      msg.style.display = 'block';
      setTimeout(() => { msg.style.display = 'none'; }, 4000);
    }
    if (typeof showToast === 'function') {
      showToast('Subscribed to HUSSNAIN. updates!', 'success');
    }
  };

  // Scroll Reveal Observer
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-zoom, .reveal-zoom-up');
    if (typeof window !== 'undefined' && window.innerWidth <= 991) {
      reveals.forEach(el => el.classList.add('revealed'));
      return;
    }
    if ('IntersectionObserver' in window) {
      if (!window.__hpfScrollObserver) {
        window.__hpfScrollObserver = new IntersectionObserver((entries, obs) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              obs.unobserve(entry.target);
            }
          });
        }, {
          threshold: 0.05,
          rootMargin: '100px 0px 100px 0px',
        });
      }
      reveals.forEach(el => {
        if (!el.classList.contains('revealed')) {
          window.__hpfScrollObserver.observe(el);
        }
      });
    } else {
      reveals.forEach(el => el.classList.add('revealed'));
    }
  }

  function injectComponents() {
    if (document.getElementById('pillNavbar')) return;
    document.body.insertAdjacentHTML('afterbegin', pillHeaderHtml);
    if (typeof updateBadges === 'function') {
      try { updateBadges(); } catch (e) {}
    }
    document.body.insertAdjacentHTML('beforeend', footerHtml);

    const waNumber = (cfg.whatsapp && cfg.whatsapp.number) || '923126641104';
    const waFloatHtml = `
      <a href="https://wa.me/${safeEsc(waNumber)}?text=${encodeURIComponent("Hello Hussnain Premium Furniture! I would like to ask about your furniture.")}"
         target="_blank"
         rel="noopener noreferrer"
         class="floating-whatsapp-btn"
         aria-label="Chat with us on WhatsApp"
         title="Chat on WhatsApp">
        <svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor" aria-hidden="true">
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.348.613 4.64 1.778 6.66L2.56 29.44l6.95-1.823a13.28 13.28 0 0 0 6.494 1.693h.006c7.36 0 13.333-5.973 13.333-13.333 0-3.56-1.387-6.907-3.906-9.427a13.24 13.24 0 0 0-9.433-3.883zm0 24.39a11.04 11.04 0 0 1-5.633-1.542l-.404-.24-4.124 1.082 1.1-4.02-.263-.418a11.02 11.02 0 0 1-1.693-5.887c0-6.104 4.966-11.07 11.073-11.07 2.957 0 5.737 1.153 7.827 3.245a10.99 10.99 0 0 1 3.243 7.832c-.003 6.104-4.97 11.07-11.126 11.07zm6.07-8.29c-.333-.167-1.968-.971-2.273-1.082-.305-.11-.527-.167-.75.167-.222.333-.86 1.082-1.055 1.304-.194.222-.389.25-.722.083-.333-.167-1.406-.518-2.678-1.653-.99-.883-1.659-1.974-1.853-2.307-.194-.333-.02-.513.146-.679.15-.15.333-.389.5-.583.167-.194.222-.333.333-.555.111-.222.056-.417-.028-.583-.083-.167-.75-1.805-1.028-2.472-.27-.649-.545-.56-.75-.571-.194-.01-.417-.012-.639-.012-.222 0-.583.083-.889.417-.305.333-1.166 1.139-1.166 2.778 0 1.639 1.194 3.222 1.361 3.444.167.222 2.35 3.588 5.694 5.032.796.344 1.417.549 1.901.703.799.254 1.526.218 2.1.132.641-.096 1.968-.805 2.246-1.582.278-.778.278-1.444.194-1.583-.083-.139-.305-.222-.639-.389z"/>
        </svg>
      </a>
    `;
    document.body.insertAdjacentHTML('beforeend', waFloatHtml);

    const nav = document.getElementById('pillNavbar');
    let navScrollRaf = false;
    let navIsScrolled = false;
    const syncNavScroll = () => {
      navScrollRaf = false;
      const shouldBeScrolled = window.scrollY > 30;
      if (shouldBeScrolled !== navIsScrolled) {
        navIsScrolled = shouldBeScrolled;
        nav?.classList.toggle('scrolled', shouldBeScrolled);
      }
    };
    window.addEventListener('scroll', () => {
      if (!navScrollRaf) {
        navScrollRaf = true;
        requestAnimationFrame(syncNavScroll);
      }
    }, { passive: true });
    syncNavScroll();

    initScrollReveal();
    initAppAnimations();
    setTimeout(initScrollReveal, 300);
    setTimeout(initAppAnimations, 320);
    window.addEventListener('hpf:products-reloaded', () => setTimeout(() => { initScrollReveal(); initAppAnimations(); }, 100));
    window.addEventListener('rev:products-loaded', () => setTimeout(() => { initScrollReveal(); initAppAnimations(); }, 100));

    // Smooth Anchor Navigation
    document.addEventListener('click', (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#' || hash.startsWith('#!')) return;
      if (hash === '#sizing' || anchor.classList.contains('pdp-size-guide-btn') || anchor.closest('.modal') || anchor.closest('.size-guide-modal')) {
        return;
      }
      let targetEl = null;
      try { targetEl = document.querySelector(hash); } catch (err) { return; }
      if (targetEl && !targetEl.closest('.size-guide-modal') && !targetEl.closest('.modal-overlay')) {
        e.preventDefault();
        const navOffset = 90;
        const targetY = targetEl.getBoundingClientRect().top + window.scrollY - navOffset;
        if (typeof window.smoothScrollTo === 'function') {
          window.smoothScrollTo(targetY, 750);
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      }
    });
  }

  if (!window.SmoothScroll && !document.querySelector('script[src*="smooth-scroll.js"]')) {
    const sc = document.createElement('script');
    sc.src = 'assets/js/smooth-scroll.js';
    sc.async = true;
    document.head.appendChild(sc);
  }

  if (document.body) {
    injectComponents();
  } else {
    document.addEventListener('DOMContentLoaded', injectComponents);
  }

  // Lightweight App-Wide Animations (React Bits-inspired: FadeContent, SpotlightCard, ClickSpark, Magnet, Scroll Progress)
  function initAppAnimations() {
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    const isMobileView = window.innerWidth <= 768;

    // 1. Subtle 2px top scroll progress bar (desktop only — zero scroll overhead on mobile)
    if (!isMobileView && !document.getElementById('rbScrollProgress')) {
      const bar = document.createElement('div');
      bar.id = 'rbScrollProgress';
      bar.className = 'rb-scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);

      let ticking = false;
      const updateProgress = () => {
        ticking = false;
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateProgress);
        }
      }, { passive: true });
      updateProgress();
    }

    // 2. React Bits FadeContent staggered reveal for cards & sections (desktop only; instant on mobile)
    const animTargets = document.querySelectorAll(
      '.auros-cat-card, .auros-product-card, .product-card, .auros-blog-card, .auros-promo-banner, .feature-card, .contact-info-card, .auros-testimonial-box'
    );
    if (reducedMotion || isMobileView || !('IntersectionObserver' in window)) {
      animTargets.forEach(el => el.classList.add('rb-visible'));
    } else {
      if (!window.__rbFadeObserver) {
        window.__rbFadeObserver = new IntersectionObserver((entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('rb-visible');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.06, rootMargin: '40px 0px -20px 0px' });
      }
      let batchIdx = 0;
      animTargets.forEach((el) => {
        if (el.dataset.rbObserved) return;
        el.dataset.rbObserved = '1';
        el.classList.add('rb-fade-item');
        el.style.setProperty('--rb-stagger', `${(batchIdx % 4) * 55}ms`);
        batchIdx++;
        window.__rbFadeObserver.observe(el);
      });
    }

    // 3. React Bits SpotlightCard subtle radial light on desktop cards
    if (!reducedMotion && isFinePointer) {
      document.querySelectorAll('.auros-cat-card, .auros-blog-card, .feature-card, .contact-info-card, .footer-cta-card').forEach((card) => {
        if (card.dataset.rbSpotBound) return;
        card.dataset.rbSpotBound = '1';
        card.classList.add('rb-spotlight');
        let spotRaf = false;
        let spotX = 0;
        let spotY = 0;
        card.addEventListener('mousemove', (e) => {
          spotX = e.clientX;
          spotY = e.clientY;
          if (spotRaf) return;
          spotRaf = true;
          requestAnimationFrame(() => {
            spotRaf = false;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--rb-mx', `${spotX - rect.left}px`);
            card.style.setProperty('--rb-my', `${spotY - rect.top}px`);
          });
        }, { passive: true });
      });

      // Gentle Magnet on floating WhatsApp button
      const waBtn = document.querySelector('.floating-whatsapp-btn');
      if (waBtn && !waBtn.dataset.rbMagBound) {
        waBtn.dataset.rbMagBound = '1';
        let magRaf = false;
        let magX = 0;
        let magY = 0;
        waBtn.addEventListener('mousemove', (e) => {
          magX = e.clientX;
          magY = e.clientY;
          if (magRaf) return;
          magRaf = true;
          requestAnimationFrame(() => {
            magRaf = false;
            const rect = waBtn.getBoundingClientRect();
            const dx = Math.max(-7, Math.min(7, (magX - (rect.left + rect.width / 2)) * 0.25));
            const dy = Math.max(-7, Math.min(7, (magY - (rect.top + rect.height / 2)) * 0.25));
            waBtn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0) scale(1.04)`;
          });
        }, { passive: true });
        waBtn.addEventListener('mouseleave', () => {
          waBtn.style.transform = '';
        });
      }
    }

    // 4. React Bits ClickSpark micro-burst + Tactile Ripple on desktop (mobile keeps lightweight cart badge pop only)
    if (!reducedMotion && !window.__rbSparkBound) {
      window.__rbSparkBound = true;
      document.addEventListener('click', (e) => {
        const mobileNow = window.innerWidth <= 768;

        // Pop cart badge on add-to-cart (desktop & mobile)
        const addTrigger = e.target.closest('.auros-add-bar, .product-card-add-btn, #pdpAddToCartBtn, .pdp-sticky-add-btn');
        if (addTrigger) {
          document.querySelectorAll('#navCartBadge, #mobileBottomCartBadge, .cart-badge, .pill-badge').forEach((badge) => {
            badge.classList.remove('rb-badge-pop');
            void badge.offsetWidth;
            badge.classList.add('rb-badge-pop');
          });
        }

        if (mobileNow) return;

        // 4a. Tactile Ripple Wave on buttons, filter tabs, pills & arrows (desktop)
        const rippleBtn = e.target.closest(
          '.btn, .auros-hero-btn, .auros-add-bar, .auros-filter-tab, .shop-sidebar-btn, .blog-filter-pill, .ms-arrow-btn, .review-nav-btn'
        );
        if (rippleBtn && !rippleBtn.disabled) {
          const rect = rippleBtn.getBoundingClientRect();
          const size = Math.max(rect.width, rect.height) * 1.45;
          const rx = (e.clientX ? e.clientX - rect.left : rect.width / 2) - size / 2;
          const ry = (e.clientY ? e.clientY - rect.top : rect.height / 2) - size / 2;
          rippleBtn.classList.add('rb-ripple-host');
          const wave = document.createElement('span');
          wave.className = 'rb-ripple-wave';
          wave.style.width = `${size}px`;
          wave.style.height = `${size}px`;
          wave.style.left = `${rx}px`;
          wave.style.top = `${ry}px`;
          rippleBtn.appendChild(wave);
          setTimeout(() => wave.remove(), 540);
        }

        // 4b. React Bits ClickSpark burst on key interactive triggers (desktop)
        const trigger = e.target.closest(
          '.auros-add-bar, .product-card-action-btn, .auros-wish-btn, .product-card-wish, #pdpAddToCartBtn, .pdp-sticky-add-btn, .auros-hero-btn, .ms-arrow-btn, .ms-tab, .btn-primary'
        );
        if (!trigger) return;
        const x = e.clientX || (trigger.getBoundingClientRect().left + trigger.offsetWidth / 2);
        const y = e.clientY || (trigger.getBoundingClientRect().top + trigger.offsetHeight / 2);
        const container = document.createElement('span');
        container.className = 'rb-spark-burst';
        container.style.left = `${x}px`;
        container.style.top = `${y}px`;
        const isWish = trigger.classList.contains('auros-wish-btn') || trigger.classList.contains('product-card-wish');
        if (isWish) container.classList.add('rb-spark-warm');
        for (let i = 0; i < 6; i++) {
          const ray = document.createElement('i');
          ray.style.setProperty('--rb-angle', `${i * 60}deg`);
          container.appendChild(ray);
        }
        document.body.appendChild(container);
        setTimeout(() => container.remove(), 460);
      }, { passive: true });
    }
  }

  window.initScrollReveal = initScrollReveal;
  window.initAppAnimations = initAppAnimations;

  window.openMobileDrawer = function () {
    const drawer = document.getElementById('mobileDrawer');
    const overlay = document.getElementById('mobileDrawerOverlay');
    if (drawer && overlay) {
      drawer.style.transform = 'translateX(0)';
      overlay.classList.add('open');
      document.body.classList.add('modal-open');
    }
  };

  window.closeMobileDrawer = function () {
    const drawer = document.getElementById('mobileDrawer');
    const overlay = document.getElementById('mobileDrawerOverlay');
    if (drawer && overlay) {
      drawer.style.transform = 'translateX(-100%)';
      overlay.classList.remove('open');
      document.body.classList.remove('modal-open');
    }
  };

  /* ── Unified Quick View Modal Handlers ── */
  window.openQuickView = function (productId, e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const products = (typeof STORE_PRODUCTS !== 'undefined' && STORE_PRODUCTS.length)
      ? STORE_PRODUCTS
      : (typeof MASTER_PRODUCTS !== 'undefined' ? MASTER_PRODUCTS : []);
    const product = products.find(p => String(p.id) === String(productId));
    if (!product) return;

    const modal = document.getElementById('qvModal');
    const overlay = document.getElementById('qvModalOverlay');
    const content = document.getElementById('qvModalContent');
    if (!modal || !overlay || !content) return;

    const variants = (product.variants && product.variants.length > 0)
      ? product.variants
      : (product.sizes && product.sizes.length > 0 ? product.sizes : ['Standard']).map(s => ({
          size: s,
          price: product.price,
          oldPrice: product.oldPrice,
        }));
    const firstStock = typeof getProductVariantStock === 'function' ? getProductVariantStock(product, variants[0].size) : (product.inStock === false ? 0 : 1);
    const firstOut = product.inStock === false || firstStock <= 0;

    const safeImgSrc = (typeof sanitizeAssetUrl === 'function')
      ? sanitizeAssetUrl(product.img, 'assets/images/hero-chair.webp')
      : (product.img || 'assets/images/hero-chair.webp');

    content.innerHTML = `
      <div class="qv-media-col" style="border-radius: var(--radius-md); overflow: hidden; background: #f6f6f6; aspect-ratio: 1; border: 1px solid var(--border-subtle);">
        <img src="${safeEsc(safeImgSrc)}" alt="${safeEsc(product.name)}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/images/hero-chair.webp'">
      </div>
      <div class="qv-info-col" style="display: flex; flex-direction: column; gap: 14px;">
        <span class="qv-category" style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">${safeEsc(product.categoryLabel || product.category)}</span>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
          <h2 class="qv-title" style="font-size: 1.6rem; line-height: 1.2; margin: 0;">${safeEsc(product.name)}</h2>
          <span id="qvStockBadge" class="pdp-stock-status ${firstOut ? 'out-of-stock' : 'in-stock'}">
            <i class="fas ${firstOut ? 'fa-circle-xmark' : 'fa-circle-check'}"></i>
            ${firstOut ? 'Out of Stock' : 'In Stock'}
          </span>
        </div>
        <div class="qv-price-row" style="display: flex; align-items: baseline; gap: 12px;">
          <span id="qvCurrentPrice" class="qv-price-val" style="font-family: var(--font-display); font-size: 1.8rem; font-weight: 800; color: var(--text-pure);">${fmtPrice(variants[0].price)}</span>
          <span id="qvOldPrice" class="qv-old-price" style="color: var(--text-muted); text-decoration: line-through; ${variants[0].oldPrice ? '' : 'display:none;'}">${variants[0].oldPrice ? fmtPrice(variants[0].oldPrice) : ''}</span>
        </div>
        <p class="qv-desc" style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.6;">${safeEsc(product.desc)}</p>

        <div class="qv-options-wrap" style="margin: 8px 0;">
          <label style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700; display: block; margin-bottom: 6px;">Select Wood Finish / Size:</label>
          <div class="qv-size-grid" style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${variants.map((v, i) => `
              <button type="button" class="size-option-btn ${i === 0 ? 'active' : ''}" data-product-id="${safeEsc(product.id)}" data-index="${i}" onclick="selectQuickViewVariant(this.dataset.productId, Number(this.dataset.index), this)">
                <span class="size-name">${safeEsc(v.size)}</span>
                <span class="size-price-tag">${fmtPrice(v.price)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="qv-actions-row" style="display: flex; gap: 12px; margin-top: auto; padding-top: 14px;">
          <button id="qvAddBtn" class="btn btn-primary ${firstOut ? 'btn-out-of-stock' : ''}" data-product-id="${safeEsc(product.id)}" ${firstOut ? 'disabled' : `onclick="addFromQuickView(this.dataset.productId)"`} style="flex: 1.35; white-space: nowrap;">
            <i class="fas ${firstOut ? 'fa-ban' : 'fa-shopping-bag'}"></i> ${firstOut ? 'Out of Stock' : 'Add to Bag'}
          </button>
          <a href="product?id=${encodeURIComponent(product.id)}" class="btn btn-glass" style="flex: 1; white-space: nowrap; justify-content: center;">
            Full Details <i class="fas fa-arrow-right"></i>
          </a>
        </div>
      </div>
    `;

    modal.classList.add('open');
    overlay.classList.add('open');
    document.body.classList.add('modal-open');
  };

  window.selectQuickViewVariant = function (productId, idx, btnEl) {
    const products = (typeof STORE_PRODUCTS !== 'undefined' && STORE_PRODUCTS.length)
      ? STORE_PRODUCTS
      : (typeof MASTER_PRODUCTS !== 'undefined' ? MASTER_PRODUCTS : []);
    const product = products.find(p => String(p.id) === String(productId));
    if (!product) return;
    const variants = (product.variants && product.variants.length > 0)
      ? product.variants
      : (product.sizes || ['Standard']).map(s => ({ size: s, price: product.price, oldPrice: product.oldPrice }));
    const v = variants[idx];
    if (!v) return;

    if (btnEl && btnEl.parentElement) {
      btnEl.parentElement.querySelectorAll('.size-option-btn').forEach(b => b.classList.remove('active'));
      btnEl.classList.add('active');
    }

    const qvPrice = document.getElementById('qvCurrentPrice');
    const qvOld = document.getElementById('qvOldPrice');
    if (qvPrice) qvPrice.textContent = fmtPrice(v.price);
    if (qvOld) {
      if (v.oldPrice) {
        qvOld.textContent = fmtPrice(v.oldPrice);
        qvOld.style.display = 'inline';
      } else {
        qvOld.style.display = 'none';
      }
    }

    const vStock = typeof getProductVariantStock === 'function' ? getProductVariantStock(product, v.size) : (product.inStock === false ? 0 : 1);
    const vOut = product.inStock === false || vStock <= 0;
    const stockBadge = document.getElementById('qvStockBadge');
    if (stockBadge) {
      stockBadge.className = `pdp-stock-status ${vOut ? 'out-of-stock' : 'in-stock'}`;
      stockBadge.innerHTML = `<i class="fas ${vOut ? 'fa-circle-xmark' : 'fa-circle-check'}"></i> ${vOut ? 'Out of Stock' : 'In Stock'}`;
    }
    const qvAddBtn = document.getElementById('qvAddBtn');
    if (qvAddBtn) {
      qvAddBtn.disabled = vOut;
      qvAddBtn.classList.toggle('btn-out-of-stock', vOut);
      qvAddBtn.innerHTML = vOut ? '<i class="fas fa-ban"></i> Out of Stock' : '<i class="fas fa-shopping-bag"></i> Add to Bag';
      qvAddBtn.onclick = vOut ? null : function () { window.addFromQuickView(product.id); };
    }
  };

  window.addFromQuickView = function (productId) {
    const products = (typeof STORE_PRODUCTS !== 'undefined' && STORE_PRODUCTS.length)
      ? STORE_PRODUCTS
      : (typeof MASTER_PRODUCTS !== 'undefined' ? MASTER_PRODUCTS : []);
    const product = products.find(p => String(p.id) === String(productId));
    if (!product) return;
    if (product.inStock === false) {
      if (typeof showToast === 'function') {
        showToast(`"${product.name}" is currently out of stock.`, 'info');
      }
      return;
    }

    const activeSizeBtn = document.querySelector('.qv-modal-body .size-option-btn.active');
    const variantIdx = activeSizeBtn ? Number(activeSizeBtn.dataset.index || 0) : 0;
    const variants = (product.variants && product.variants.length > 0)
      ? product.variants
      : (product.sizes || ['Standard']).map(s => ({ size: s, price: product.price, oldPrice: product.oldPrice }));
    const selectedVariant = variants[variantIdx] || variants[0];

    let added = false;
    if (typeof addToCart === 'function') {
      added = addToCart(product, {
        size: selectedVariant.size,
        price: selectedVariant.price,
        forceOpenDrawer: false,
      });
    }
    if (added) closeQuickView();
  };

  window.handleMobileBottomSearch = function () {
    const shopInput = document.getElementById('shopSearchInput');
    if (shopInput) {
      shopInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => shopInput.focus(), 260);
    } else if (typeof openSearchModal === 'function') {
      openSearchModal();
    } else {
      window.location.href = 'shop';
    }
  };

  window.closeQuickView = function () {
    document.getElementById('qvModal')?.classList.remove('open');
    document.getElementById('qvModalOverlay')?.classList.remove('open');
    document.body.classList.remove('modal-open');
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeQuickView();
      window.closeMobileDrawer();
    }
  });

  function renderMobileMenuTopCategories() {
    const container = document.getElementById('mobileMenuTopCats');
    if (!container) return;
    if (typeof getStoreCategories !== 'function' || typeof getCatalogProducts !== 'function') return;

    const products = getCatalogProducts().filter(Boolean);
    const cats = getStoreCategories().filter(c => c && c.id && c.id !== 'all' && c.id !== 'wishlist');
    const ranked = cats
      .map(cat => ({
        cat,
        count: products.filter(p => p.category === cat.id || p.subcategory === cat.id).length
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);

    const iconMap = {
      sofas: 'fa-couch',
      dining: 'fa-utensils',
      chairs: 'fa-chair',
      beds: 'fa-bed',
      bedroom: 'fa-bed',
      lighting: 'fa-lightbulb',
      tables: 'fa-table',
      consoles: 'fa-box-archive'
    };

    container.innerHTML = ranked.map(({ cat }) => {
      const iconCls = cat.icon ? String(cat.icon).replace(/^fas\s+/, '') : (iconMap[cat.id] || 'fa-tag');
      const label = safeEsc(cat.name || cat.label || cat.id);
      const href = `shop?cat=${encodeURIComponent(cat.id)}`;
      return `
        <a href="${href}" class="pill-link" style="padding: 8px 12px; min-height: 38px; font-size: 0.94rem;" onclick="closeMobileDrawer()">
          <i class="fas ${safeEsc(iconCls)}" style="width: 20px;"></i> ${label}
        </a>
      `;
    }).join('');
  }

  function initMobileBottomNavHeroToggle() {
    const hero = document.getElementById('msHero');
    if (!hero) {
      document.body.classList.remove('in-home-hero');
      return;
    }
    if ('IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        document.body.classList.toggle('in-home-hero', entry.isIntersecting && entry.intersectionRatio >= 0.3);
      }, { threshold: [0, 0.3, 0.6] });
      heroObs.observe(hero);
    } else {
      let heroRaf = false;
      const updateHeroState = () => {
        heroRaf = false;
        const rect = hero.getBoundingClientRect();
        document.body.classList.toggle('in-home-hero', rect.bottom > window.innerHeight * 0.35);
      };
      updateHeroState();
      window.addEventListener('scroll', () => {
        if (!heroRaf) {
          heroRaf = true;
          requestAnimationFrame(updateHeroState);
        }
      }, { passive: true });
    }
  }

  function initPageTransitionCurtain() {
    // Strip .html and /index from the address bar over HTTP/HTTPS while preserving query & hash
    if (/^https?:$/.test(window.location.protocol) && window.history && window.history.replaceState) {
      const cleanPath = window.location.pathname
        .replace(/\/index(?:\.html)?$/i, '/')
        .replace(/\.html$/i, '');
      if (cleanPath && cleanPath !== window.location.pathname) {
        window.history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
      }
    }

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsViewTransition = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('view-transition-name: hpf-nav');

    const PAGE_ORDER = {
      '': 0,
      'index': 0,
      'shop': 1,
      'product': 2,
      'about': 3,
      'blog': 4,
      'blog-post': 5,
      'contact': 6,
      'cart': 7,
      'checkout': 8,
      'privacy': 9,
      'terms': 10
    };

    const getPageRank = (urlStr) => {
      try {
        const u = new URL(urlStr, window.location.href);
        const file = (u.pathname.replace(/\/+$/, '').split('/').pop() || '')
          .toLowerCase()
          .replace(/\.html$/i, '');
        return Object.prototype.hasOwnProperty.call(PAGE_ORDER, file) ? PAGE_ORDER[file] : 1;
      } catch (e) {
        return 1;
      }
    };

    // Apply direction immediately on arrival so View Transition & fallback match seamlessly
    let storedDir = 'forward';
    try {
      storedDir = sessionStorage.getItem('hpf_nav_dir') || 'forward';
    } catch (e) {}
    document.documentElement.dataset.navDir = storedDir;

    const triggerFallbackSwap = (dir) => {
      if (reducedMotion || !document.body) return;
      const cls = dir === 'back' ? 'hpf-fallback-enter-back' : 'hpf-fallback-enter-forward';
      document.body.classList.remove('hpf-fallback-enter-forward', 'hpf-fallback-enter-back');
      void document.body.offsetWidth;
      document.body.classList.add(cls);
      setTimeout(() => document.body.classList.remove(cls), 620);
    };

    // Sync direction for browser Back/Forward & cross-document View Transitions
    window.addEventListener('pageswap', (e) => {
      if (!e.activation || !e.activation.entry) return;
      const fromRank = getPageRank(window.location.href);
      const toRank = getPageRank(e.activation.entry.url);
      const dir = toRank < fromRank ? 'back' : 'forward';
      document.documentElement.dataset.navDir = dir;
      try { sessionStorage.setItem('hpf_nav_dir', dir); } catch (err) {}
    });

    window.addEventListener('pagereveal', (e) => {
      let dir = 'forward';
      try { dir = sessionStorage.getItem('hpf_nav_dir') || 'forward'; } catch (err) {}
      if (window.navigation && window.navigation.activation && window.navigation.activation.from) {
        const fromRank = getPageRank(window.navigation.activation.from.url);
        const curRank = getPageRank(window.location.href);
        if (curRank !== fromRank) dir = curRank < fromRank ? 'back' : 'forward';
      }
      document.documentElement.dataset.navDir = dir;
      if (!e.viewTransition) {
        triggerFallbackSwap(dir);
      }
    });

    // Fallback directional 3D swap for browsers or file:// where native @view-transition doesn't fire
    if (!reducedMotion && (!supportsViewTransition || !('onpagereveal' in window) || window.location.protocol === 'file:')) {
      triggerFallbackSwap(storedDir);
    }

    // Sleek non-blocking 2.5px hairline top bar (only visible if network takes a moment)
    let bar = document.getElementById('hpfNavProgress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'hpfNavProgress';
      bar.className = 'hpf-nav-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }

    window.addEventListener('pageshow', () => {
      bar.classList.remove('is-active');
    });

    if (!window.__hpfNavPerfBound) {
      window.__hpfNavPerfBound = true;
      const prefetched = new Set();

      const getInternalUrl = (link) => {
        if (!link) return null;
        const href = link.getAttribute('href') || '';
        if (
          !href ||
          href.startsWith('#') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:') ||
          href.startsWith('javascript:') ||
          link.target === '_blank' ||
          link.hasAttribute('download')
        ) return null;
        let dest;
        try { dest = new URL(href, window.location.href); } catch (err) { return null; }
        if (dest.origin !== window.location.origin) return null;
        if (dest.pathname === window.location.pathname && dest.search === window.location.search) return null;
        return dest;
      };

      const prefetchLink = (e) => {
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (conn && (conn.saveData || /(^|-)2g/.test(conn.effectiveType || ''))) return;
        const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        const dest = getInternalUrl(link);
        if (!dest || prefetched.has(dest.href)) return;
        prefetched.add(dest.href);
        const hint = document.createElement('link');
        hint.rel = 'prefetch';
        hint.href = dest.href;
        hint.as = 'document';
        document.head.appendChild(hint);
      };

      // Preload target page on hover (desktop) or touchstart (mobile) for instant switching
      document.addEventListener('pointerenter', prefetchLink, true);
      document.addEventListener('touchstart', prefetchLink, { passive: true, capture: true });

      // Never block or delay navigation — record direction & trigger hairline bar
      document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const link = e.target.closest('a[href]');
        const dest = getInternalUrl(link);
        if (!dest) return;
        const fromRank = getPageRank(window.location.href);
        const toRank = getPageRank(dest.href);
        const dir = toRank < fromRank ? 'back' : 'forward';
        document.documentElement.dataset.navDir = dir;
        try { sessionStorage.setItem('hpf_nav_dir', dir); } catch (err) {}
        bar.classList.add('is-active');
      });
    }
  }

  function initScrollParallax() {
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !isFinePointer) return;

    const targets = Array.from(document.querySelectorAll('.auros-promo-banner, .lookbook-stage'));
    if (!targets.length) return;

    let rafPending = false;
    const updateParallax = () => {
      rafPending = false;
      const vh = window.innerHeight || 800;
      targets.forEach((box) => {
        const img = box.querySelector('.auros-promo-media img, .lookbook-photo');
        if (!img) return;
        const rect = box.getBoundingClientRect();
        if (rect.bottom < -40 || rect.top > vh + 40) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
        const offsetY = Math.max(-22, Math.min(22, progress * 24));
        img.style.setProperty('--parallax-y', `${offsetY.toFixed(1)}px`);
        img.classList.add('has-scroll-parallax');
      });
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  // Shared Private Showroom Visit / Video Walkthrough Concierge Booking (About & Contact)
  window.selectConciergeMode = function (btn, modeVal) {
    const card = btn.closest('.concierge-card');
    if (!card) return;
    card.querySelectorAll('.concierge-mode-btn').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    const modeInput = card.querySelector('input[name="conciergeMode"]');
    if (modeInput) modeInput.value = modeVal;
  };

  window.handleConciergeBooking = function (e) {
    e.preventDefault();
    const form = e.target;
    const mode = form.querySelector('input[name="conciergeMode"]')?.value || 'Private Wah Cantt Showroom Visit';
    const name = (form.querySelector('.concierge-name')?.value || '').trim();
    const date = (form.querySelector('.concierge-date')?.value || '').trim();
    const slot = (form.querySelector('.concierge-slot')?.value || '').trim();
    const piece = (form.querySelector('.concierge-piece')?.value || '').trim();

    if (!name) {
      if (typeof showToast === 'function') showToast('Please enter your name to book.', 'warning');
      return;
    }

    const lines = [
      `Hello Hussnain Premium Furniture!`,
      `I would like to book a *${mode}*.`,
      `• Name: ${name}`,
      date ? `• Preferred Date: ${date}` : '',
      slot ? `• Time Slot: ${slot}` : '',
      piece ? `• Pieces to See: ${piece}` : ''
    ].filter(Boolean).join('\n');

    const waNum = (cfg.whatsapp && cfg.whatsapp.number) || '923126641104';
    window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(lines)}`, '_blank', 'noopener,noreferrer');
  };

  function initConciergeDateDefaults() {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    document.querySelectorAll('.concierge-date').forEach((inp) => {
      if (!inp.min) inp.min = new Date().toISOString().slice(0, 10);
      if (!inp.value) inp.value = tomorrow;
    });
  }

  // Bind view-transition direction & listeners immediately (before first paint / pagereveal)
  initPageTransitionCurtain();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      renderMobileMenuTopCategories();
      initMobileBottomNavHeroToggle();
      initScrollParallax();
      initConciergeDateDefaults();
    });
  } else {
    renderMobileMenuTopCategories();
    initMobileBottomNavHeroToggle();
    initScrollParallax();
    initConciergeDateDefaults();
  }
  window.addEventListener('hpf:products-reloaded', renderMobileMenuTopCategories);
  window.addEventListener('rev:products-loaded', renderMobileMenuTopCategories);
  window.addEventListener('rev:products-reloaded', renderMobileMenuTopCategories);

  if (!document.querySelector('script[src*="user-profile.js"]')) {
    const userScript = document.createElement('script');
    userScript.src = 'assets/js/user-profile.js?v=2.2';
    document.head.appendChild(userScript);
  }
})();
