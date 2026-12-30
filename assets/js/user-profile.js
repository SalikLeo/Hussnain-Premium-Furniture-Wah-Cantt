/**
 * ==========================================================================
 * HUSSNAIN. (Hussnain Premium Furniture) — Customer Profile, Auth & Reviews
 * ==========================================================================
 */

const GOOGLE_CLIENT_ID = '868293180259-79ft4odg6rl488578lpp3hio07t9o27s.apps.googleusercontent.com';
const STORAGE_USER_KEY = 'hpf_user';
const STORAGE_PROFILE_KEY = 'hpf_profile';
const STORAGE_REVIEWS_KEY = 'hpf_reviews';
const STORAGE_MY_ORDER_IDS = 'hpf_my_order_ids';

const HPF_DEFAULT_PHONE = '0312-6641104';
const HPF_WHATSAPP_NUMBER = '923126641104';
const HPF_DEFAULT_ADDRESS = 'Wah Cantt, Punjab, Pakistan';
const HPF_DEFAULT_DELIVERY = 2500;

function esc(str) {
  if (typeof escapeHtml === 'function') return escapeHtml(str);
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ── DEFAULT INITIAL REVIEWS ──
const DEFAULT_REVIEWS = [
  {
    id: 'rev-1',
    orderId: 'INV-14',
    customerName: 'Hamza Qureshi',
    rating: 5,
    comment: 'The Miro 3-Seater Walnut Sofa transformed our Islamabad drawing room. Solid walnut plinth and breathable linen cushions are genuinely heirloom quality.',
    date: 'Nov 4, 2026, 2:37 PM',
    createdAt: new Date().toISOString()
  },
  {
    id: 'rev-2',
    orderId: 'INV-13',
    customerName: 'Ayesha Siddiqui',
    rating: 5,
    comment: 'Chiato Boucle Lounge Chair arrived safely packed in Wah Cantt. Extremely comfortable reading pitch and zero wobble.',
    date: 'Nov 4, 2026, 1:15 PM',
    createdAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'rev-3',
    orderId: 'INV-12',
    customerName: 'Bilal Mahmood',
    rating: 5,
    comment: 'Solid Sheesham Dining Set has gorgeous natural grain and clean matte finish. Delivery to Rawalpindi took 5 days as promised.',
    date: 'Nov 4, 2026, 11:40 AM',
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: 'rev-4',
    orderId: 'INV-11',
    customerName: 'Usman Tariq',
    rating: 4,
    comment: 'Margalla Teak Counter Stools look minimal and sturdy at our kitchen island. Brushed brass footrest is a thoughtful detail.',
    date: 'Nov 3, 2026, 6:20 PM',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'rev-5',
    orderId: 'INV-10',
    customerName: 'Zainab Farooq',
    rating: 5,
    comment: 'Travertine & Walnut Coffee Table is stunning in person. Sealed stone top handles daily tea cups effortlessly.',
    date: 'Nov 3, 2026, 2:10 PM',
    createdAt: new Date(Date.now() - 100000000).toISOString()
  }
];

// ── GOOGLE AUTH HELPERS ──
function getStoredCustomerUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY) || localStorage.getItem('revmoto_customer_user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setStoredCustomerUser(user) {
  try {
    if (user && user.email) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
      localStorage.removeItem('revmoto_customer_user');
    }
    window.dispatchEvent(new CustomEvent('hpf_auth_changed', { detail: user }));
    window.dispatchEvent(new CustomEvent('revmoto_auth_changed', { detail: user }));
    updateHeaderUserIcon();
  } catch (e) {
    console.error('Failed to save customer user:', e);
  }
}

function decodeGoogleJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Failed to decode Google JWT:', e);
    return null;
  }
}

function loadGoogleGsiScript() {
  return new Promise((resolve) => {
    if (window.google?.accounts?.id) {
      return resolve(window.google.accounts.id);
    }
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      let count = 0;
      const t = setInterval(() => {
        count++;
        if (window.google?.accounts?.id) {
          clearInterval(t);
          resolve(window.google.accounts.id);
        } else if (count > 50) {
          clearInterval(t);
          resolve(null);
        }
      }, 100);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      resolve(window.google?.accounts?.id || null);
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

function handleGoogleCredentialResponse(response) {
  if (!response?.credential) return;
  const decoded = decodeGoogleJwt(response.credential);
  if (!decoded) return;

  const user = {
    name: decoded.name || 'Customer',
    email: decoded.email,
    picture: decoded.picture || '',
    sub: decoded.sub,
    verified: decoded.email_verified
  };

  setStoredCustomerUser(user);

  const profile = getStoredUserProfile();
  if (!profile.name && user.name) profile.name = user.name;
  if (!profile.email && user.email) profile.email = user.email;
  saveStoredUserProfile(profile);

  renderUserProfileModalContent();
  if (typeof showToast === 'function') showToast(`Signed in as ${user.name}!`, 'success');
}

function initGoogleSignInButton() {
  loadGoogleGsiScript().then(gsi => {
    if (!gsi) return;
    try {
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredentialResponse,
        auto_select: false
      });

      const btnContainer = document.getElementById('googleSignInBtnContainer');
      if (btnContainer && !getStoredCustomerUser()) {
        btnContainer.innerHTML = '';
        gsi.renderButton(btnContainer, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'pill',
          width: 280
        });
      }
    } catch (e) {
      console.warn('GIS button render notice:', e);
    }
  });
}

function signOutCustomer() {
  try {
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem('revmoto_customer_user');
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('hpf_auth_changed', { detail: null }));
  window.dispatchEvent(new CustomEvent('revmoto_auth_changed', { detail: null }));
  updateHeaderUserIcon();
  renderUserProfileModalContent();
  initGoogleSignInButton();
  if (typeof showToast === 'function') showToast('Signed out of Google account.', 'info');
}

// ── USER PROFILE STORAGE ──
function getStoredUserProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY) || localStorage.getItem('hpf_user_profile') || localStorage.getItem('revmoto_user_profile');
    const parsed = raw ? JSON.parse(raw) : {};
    const googleUser = getStoredCustomerUser();
    return {
      name: parsed.name || googleUser?.name || '',
      phone: parsed.phone || '',
      email: parsed.email || googleUser?.email || '',
      address: parsed.address || ''
    };
  } catch (e) {
    return { name: '', phone: '', email: '', address: '' };
  }
}

function saveStoredUserProfile(profile) {
  try {
    const clean = {
      name: String(profile?.name || '').trim(),
      phone: String(profile?.phone || '').trim(),
      email: String(profile?.email || '').trim(),
      address: String(profile?.address || '').trim(),
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent('hpf_profile_updated', { detail: clean }));
    window.dispatchEvent(new CustomEvent('revmoto_profile_updated', { detail: clean }));
    return clean;
  } catch (e) {
    console.error('Error saving user profile:', e);
    return profile;
  }
}

// ── REVIEWS STORAGE ──
function getStoreReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_REVIEWS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(DEFAULT_REVIEWS));
    return DEFAULT_REVIEWS;
  } catch (e) {
    return DEFAULT_REVIEWS;
  }
}

function saveStoreReview(reviewData) {
  try {
    const reviews = getStoreReviews();
    const newReview = {
      id: 'rev-' + Date.now(),
      orderId: reviewData.orderId || null,
      customerName: reviewData.customerName || 'Verified Customer',
      rating: Number(reviewData.rating) || 5,
      comment: reviewData.comment || '',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      createdAt: new Date().toISOString()
    };
    reviews.unshift(newReview);
    localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(reviews));
    window.dispatchEvent(new CustomEvent('hpf_reviews_updated', { detail: reviews }));
    window.dispatchEvent(new CustomEvent('revmoto_reviews_updated', { detail: reviews }));
    return newReview;
  } catch (e) {
    console.error('Failed to save review:', e);
    return null;
  }
}

// ── CUSTOMER RECENT ORDERS ──
function getCustomerOrders() {
  const allOrders = [];
  try {
    const raw = localStorage.getItem('hpf_orders') || localStorage.getItem('rm_orders');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) allOrders.push(...parsed);
    }
  } catch (e) {}

  try {
    const rawLocks = localStorage.getItem('hpf_order_status_locks') || localStorage.getItem('rm_order_status_locks');
    if (rawLocks) {
      const locks = JSON.parse(rawLocks);
      allOrders.forEach(o => {
        if (!o) return;
        const key = String(o.id || o.orderId || '');
        const legKey = o.legacy_id ? String(o.legacy_id) : null;
        const isLegacyInv = /^(?:inv-)?\d+$/i.test(key);
        const numMatch = isLegacyInv ? key.match(/\d+/) : null;
        const numKey = numMatch ? numMatch[0] : null;
        const invKey = numMatch ? ('INV-' + numMatch[0]) : null;

        const lock = (key && locks[key]) ||
                     (legKey && locks[legKey]) ||
                     (invKey && locks[invKey]) ||
                     (numKey && locks[numKey]);
        if (lock && lock.status) {
          o.status = lock.status;
        }
      });
    }
  } catch (e) {}

  const googleUser = getStoredCustomerUser();
  const profile = getStoredUserProfile();
  const myIds = [];
  try {
    const rawIds = localStorage.getItem(STORAGE_MY_ORDER_IDS) || localStorage.getItem('revmoto_my_order_ids');
    if (rawIds) myIds.push(...JSON.parse(rawIds));
  } catch (e) {}

  const profilePhoneDigits = (profile.phone || '').replace(/\D/g, '');
  return allOrders.filter(o => {
    if (!o) return false;
    if (myIds.includes(String(o.id || o.orderId)) || (o.legacy_id && myIds.includes(String(o.legacy_id)))) return true;
    if (googleUser?.email && (o.email || '').toLowerCase() === googleUser.email.toLowerCase()) return true;
    if (profilePhoneDigits.length >= 10 && (o.phone || '').replace(/\D/g, '') === profilePhoneDigits) return true;
    return false;
  });
}

// ── REAL-TIME INSTANT STATUS SYNC ──
function updateCustomerOrderInstantly(orderId, newStatus, legacyId) {
  if (!orderId || !newStatus) return;
  const normStatus = String(newStatus).toLowerCase();
  const idStr = String(orderId).toLowerCase();
  const legStr = legacyId ? String(legacyId).toLowerCase() : null;
  const isLegacyInv = /^(?:inv-)?\d+$/i.test(idStr);
  const numMatch = isLegacyInv ? idStr.match(/\d+/) : null;
  const numOnly = numMatch ? numMatch[0] : null;

  try {
    const storageKey = localStorage.getItem('hpf_orders') ? 'hpf_orders' : (localStorage.getItem('rm_orders') ? 'rm_orders' : 'hpf_orders');
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const orders = JSON.parse(raw);
      let changed = false;
      orders.forEach(o => {
        if (!o) return;
        const oId = String(o.id || o.orderId || '').toLowerCase();
        const oLeg = o.legacy_id ? String(o.legacy_id).toLowerCase() : null;
        const oIsLegacy = /^(?:inv-)?\d+$/i.test(oId);
        const oNum = (oIsLegacy && oId.match(/\d+/)) ? oId.match(/\d+/)[0] : null;

        const isMatch = (
          oId === idStr ||
          (legStr && oId === legStr) ||
          (oLeg && (oLeg === idStr || oLeg === legStr)) ||
          (numOnly && oNum === numOnly)
        );

        if (isMatch && String(o.status).toLowerCase() !== normStatus) {
          o.status = normStatus;
          changed = true;
        }
      });
      if (changed) {
        localStorage.setItem('hpf_orders', JSON.stringify(orders));
      }
    }

    const rawLocks = localStorage.getItem('hpf_order_status_locks') || localStorage.getItem('rm_order_status_locks');
    const locks = rawLocks ? JSON.parse(rawLocks) : {};
    locks[String(orderId)] = { status: normStatus, lockedAt: new Date().toISOString() };
    if (legacyId) locks[String(legacyId)] = { status: normStatus, lockedAt: new Date().toISOString() };
    if (numOnly) {
      locks['INV-' + numOnly] = { status: normStatus, lockedAt: new Date().toISOString() };
      locks[numOnly] = { status: normStatus, lockedAt: new Date().toISOString() };
    }
    localStorage.setItem('hpf_order_status_locks', JSON.stringify(locks));

    if (document.getElementById('userProfileOverlay')?.classList.contains('open')) {
      if (activeUserTab === 'orders') {
        renderUserProfileModalContent();
      }
    }
  } catch (e) {
    console.warn('Real-time order status update notice:', e);
  }
}

// 1. Instant cross-tab sync via BroadcastChannel
try {
  const customerSyncChannel = new BroadcastChannel('hpf_order_sync');
  customerSyncChannel.onmessage = (event) => {
    if (event.data && (event.data.type === 'ORDER_STATUS_CHANGED' || event.data.type === 'ORDER_STATUS_UPDATED')) {
      const { orderId, status, legacyId } = event.data;
      updateCustomerOrderInstantly(orderId, status, legacyId);
    }
  };
} catch (e) {}

// 2. Instant cross-tab sync via storage events
window.addEventListener('storage', (e) => {
  if (
    e.key === 'hpf_orders' || e.key === 'hpf_order_status_locks' || e.key === 'hpf_last_order_status_event' ||
    e.key === 'rm_orders' || e.key === 'rm_order_status_locks' || e.key === 'revmoto_last_order_status_event'
  ) {
    if ((e.key === 'hpf_last_order_status_event' || e.key === 'revmoto_last_order_status_event') && e.newValue) {
      try {
        const ev = JSON.parse(e.newValue);
        if (ev && ev.orderId && ev.status) {
          updateCustomerOrderInstantly(ev.orderId, ev.status, ev.legacyId);
          return;
        }
      } catch (err) {}
    }
    if (document.getElementById('userProfileOverlay')?.classList.contains('open') && activeUserTab === 'orders') {
      renderUserProfileModalContent();
    }
  }
});

// 3. Cross-device active cloud sync via Supabase REST
let customerOrderSyncTimer = null;

async function syncCustomerOrdersFromSupabase() {
  if (document.hidden || activeUserTab !== 'orders') return;
  const sbCfg = typeof getSupabaseConfig === 'function'
    ? getSupabaseConfig()
    : {
        url: localStorage.getItem('hpf_supabase_url') || localStorage.getItem('rm_supabase_url') || '',
        anonKey: localStorage.getItem('hpf_supabase_anon_key') || localStorage.getItem('rm_supabase_anon_key') || ''
      };
  const sbUrl = (typeof sanitizeHttpsUrl === 'function')
    ? sanitizeHttpsUrl(sbCfg.url)
    : (String(sbCfg.url || '').startsWith('https://') ? String(sbCfg.url).replace(/\/+$/, '') : '');
  const sbKey = String(sbCfg.anonKey || '').trim();
  if (!sbUrl || !sbKey) return;

  const orders = getCustomerOrders();
  if (orders.length === 0) return;

  const safeIdRe = /^[a-zA-Z0-9_-]{1,64}$/;
  const orderIds = [];
  orders.forEach(o => {
    [o.id, o.orderId, o.legacy_id].forEach(rawId => {
      if (!rawId) return;
      const clean = String(rawId).trim();
      if (safeIdRe.test(clean) && !orderIds.includes(clean)) orderIds.push(clean);
    });
  });
  if (orderIds.length === 0) return;

  try {
    const query = orderIds.slice(0, 25).map(id => `id.eq.${encodeURIComponent(id)}`).join(',');
    const url = `${sbUrl}/rest/v1/orders?select=id,status,legacy_id&or=(${query})`;
    const res = await fetch(url, {
      headers: {
        apikey: sbKey,
        Authorization: `Bearer ${sbKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) return;
    const cloudOrders = await res.json();
    if (!Array.isArray(cloudOrders) || cloudOrders.length === 0) return;

    let hasChanges = false;
    cloudOrders.forEach(co => {
      if (co && co.id && co.status) {
        const localMatch = orders.find(lo =>
          String(lo.id || lo.orderId).toLowerCase() === String(co.id).toLowerCase() ||
          (lo.legacy_id && String(lo.legacy_id).toLowerCase() === String(co.id).toLowerCase())
        );
        if (localMatch && String(localMatch.status).toLowerCase() !== String(co.status).toLowerCase()) {
          updateCustomerOrderInstantly(co.id, co.status.toLowerCase(), co.legacy_id);
          hasChanges = true;
        }
      }
    });

    if (hasChanges && document.getElementById('userProfileOverlay')?.classList.contains('open') && activeUserTab === 'orders') {
      renderUserProfileModalContent();
    }
  } catch (e) {}
}

function startCustomerOrderSync() {
  stopCustomerOrderSync();
  if (activeUserTab === 'orders') syncCustomerOrdersFromSupabase();
  customerOrderSyncTimer = setInterval(syncCustomerOrdersFromSupabase, 8000);
}

function stopCustomerOrderSync() {
  if (customerOrderSyncTimer) {
    clearInterval(customerOrderSyncTimer);
    customerOrderSyncTimer = null;
  }
}

// ── MODAL HTML INJECTION ──
function injectUserProfileModal() {
  if (document.getElementById('userProfileModal')) return;

  const modalHtml = `
    <!-- User Profile Modal Overlay -->
    <div class="user-modal-overlay" id="userProfileOverlay" onclick="if(event.target===this) closeUserProfileModal()">
      <div class="user-modal-card" id="userProfileModal">
        <!-- Header -->
        <div class="user-modal-header">
          <div class="user-modal-title">
            <div class="user-modal-avatar-preview" id="userModalHeaderAvatar">
              <i class="fas fa-user-circle"></i>
            </div>
            <div>
              <h3 style="margin: 0; font-size: 1.15rem; font-weight: 800; color: #111111;" id="userModalHeaderName">Customer Account</h3>
              <div style="font-size: 0.75rem; color: #64748b;" id="userModalHeaderSub">Manage delivery details, orders &amp; reviews</div>
            </div>
          </div>
          <button class="user-modal-close" onclick="closeUserProfileModal()" aria-label="Close Profile">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <!-- Navigation Tabs -->
        <div class="user-modal-tabs">
          <button class="user-tab-btn active" id="userTabBtnProfile" onclick="switchUserTab('profile')">
            <i class="fas fa-id-card"></i> Profile
          </button>
          <button class="user-tab-btn" id="userTabBtnOrders" onclick="switchUserTab('orders')">
            <i class="fas fa-boxes-stacked"></i> Recent Orders <span class="tab-count-badge" id="userOrdersCountBadge">0</span>
          </button>
          <button class="user-tab-btn" id="userTabBtnReviews" onclick="switchUserTab('reviews')">
            <i class="fas fa-star"></i> Reviews
          </button>
        </div>

        <!-- Body Content -->
        <div class="user-modal-body" id="userModalBody">
          <!-- Rendered dynamically -->
        </div>
      </div>
    </div>

    <!-- 80mm Customer Thermal Receipt Preview Modal -->
    <div class="user-modal-overlay" id="userReceiptOverlay" onclick="if(event.target===this) closeUserReceiptModal()">
      <div class="user-modal-card" style="max-width: 390px; padding: 0; overflow: hidden; background: #ffffff; border-radius: 16px; box-shadow: 0 25px 60px rgba(0,0,0,0.3);">
        <div style="padding: 10px 16px 4px 16px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; position: relative;">
          <div style="width: 36px; height: 4px; background: #cbd5e1; border-radius: 4px; margin: 0 auto; position: absolute; left: 50%; transform: translateX(-50%);"></div>
          <div style="width: 1px;"></div>
          <button class="user-modal-close" onclick="closeUserReceiptModal()" style="width: 28px; height: 28px; border-radius: 50%;" aria-label="Close Receipt"><i class="fas fa-times"></i></button>
        </div>

        <div style="padding: 8px 20px 14px 20px; max-height: 76vh; overflow-y: auto;" id="userReceiptContent">
          <!-- Rendered by user-profile.js -->
        </div>

        <div style="padding: 12px 16px; background: #ffffff; border-top: 1px dashed #cbd5e1; display: flex; gap: 8px; justify-content: center;">
          <button type="button" class="btn-receipt-action btn-receipt-download" onclick="downloadCustomerReceiptImage()" style="flex: 1; height: 40px; background: #111111; color: #ffffff; border: none; border-radius: 10px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.76rem; font-weight: 800; letter-spacing: 0.04em; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; text-transform: uppercase;">
            <i class="fas fa-download"></i> DOWNLOAD
          </button>
          <button type="button" class="btn-receipt-action btn-receipt-wa" onclick="shareCustomerReceiptWhatsApp()" style="flex: 1.1; height: 40px; background: #1f4d46; color: #ffffff; border: none; border-radius: 10px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.76rem; font-weight: 700; letter-spacing: 0.04em; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; text-transform: uppercase;">
            <i class="fab fa-whatsapp"></i> WHATSAPP
          </button>
          <button type="button" class="btn-receipt-action btn-receipt-print" onclick="printUserReceipt()" style="flex: 1; height: 40px; background: #374151; color: #ffffff; border: none; border-radius: 10px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.76rem; font-weight: 800; letter-spacing: 0.04em; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; text-transform: uppercase;">
            <i class="fas fa-print"></i> PRINT
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// ── TAB CONTROLLERS ──
let activeUserTab = 'profile';

function switchUserTab(tabName) {
  activeUserTab = tabName;
  document.querySelectorAll('.user-tab-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById('userTabBtn' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
  if (activeBtn) activeBtn.classList.add('active');
  renderUserProfileModalContent();
  if (tabName === 'orders') {
    syncCustomerOrdersFromSupabase();
  }
}

function openUserProfileModal(defaultTab = 'profile') {
  injectUserProfileModal();
  activeUserTab = defaultTab;
  document.querySelectorAll('.user-tab-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById('userTabBtn' + defaultTab.charAt(0).toUpperCase() + defaultTab.slice(1));
  if (activeBtn) activeBtn.classList.add('active');

  renderUserProfileModalContent();
  document.getElementById('userProfileOverlay').classList.add('open');
  initGoogleSignInButton();
  startCustomerOrderSync();
}

function closeUserProfileModal() {
  const el = document.getElementById('userProfileOverlay');
  if (el) el.classList.remove('open');
  stopCustomerOrderSync();
}

// ── MODAL CONTENT RENDERING ──
function renderUserProfileModalContent() {
  const body = document.getElementById('userModalBody');
  if (!body) return;

  const googleUser = getStoredCustomerUser();
  const profile = getStoredUserProfile();
  const orders = getCustomerOrders();

  const headerAvatar = document.getElementById('userModalHeaderAvatar');
  const headerName = document.getElementById('userModalHeaderName');
  const headerSub = document.getElementById('userModalHeaderSub');
  const ordersBadge = document.getElementById('userOrdersCountBadge');

  if (ordersBadge) ordersBadge.textContent = orders.length;

  if (googleUser) {
    if (headerAvatar) {
      headerAvatar.innerHTML = googleUser.picture
        ? `<img src="${esc(googleUser.picture)}" alt="${esc(googleUser.name)}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`
        : `<i class="fas fa-user-circle"></i>`;
    }
    if (headerName) headerName.textContent = googleUser.name;
    if (headerSub) headerSub.textContent = googleUser.email;
  } else {
    if (headerAvatar) headerAvatar.innerHTML = `<i class="fas fa-user-circle" style="color: #111111;"></i>`;
    if (headerName) headerName.textContent = profile.name || 'Guest Customer';
    if (headerSub) headerSub.textContent = 'Sign in with Google to sync furniture orders';
  }

  // 1. PROFILE TAB
  if (activeUserTab === 'profile') {
    body.innerHTML = `
      <!-- Google Auth Card -->
      <div class="user-auth-card">
        ${googleUser ? `
          <div class="user-google-profile">
            <div style="display: flex; align-items: center; gap: 12px;">
              ${googleUser.picture
                ? `<img src="${esc(googleUser.picture)}" alt="${esc(googleUser.name)}" class="google-user-avatar">`
                : `<div class="google-user-avatar-placeholder"><i class="fas fa-user"></i></div>`
              }
              <div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <strong style="font-size: 0.95rem; color: #111111;">${esc(googleUser.name)}</strong>
                  <span class="user-badge-verified"><i class="fas fa-check-circle"></i> Google Verified</span>
                </div>
                <div style="font-size: 0.78rem; color: #64748b;">${esc(googleUser.email)}</div>
              </div>
            </div>
            <button type="button" class="btn-user-signout" onclick="signOutCustomer()" title="Sign out of Google">
              <i class="fas fa-sign-out-alt"></i> Sign Out
            </button>
          </div>
        ` : `
          <div style="text-align: center; padding: 6px 0;">
            <div style="font-size: 0.88rem; font-weight: 700; color: #111111; margin-bottom: 3px;">Sign In with Google</div>
            <div style="font-size: 0.76rem; color: #64748b; margin-bottom: 12px;">Sync your furniture orders, saved delivery addresses, and verified reviews.</div>
            <div id="googleSignInBtnContainer" style="display: flex; justify-content: center; min-height: 44px;">
              <button type="button" class="btn-google-fallback" onclick="initGoogleSignInButton()">
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width="18" height="18" alt="Google">
                <span>Continue with Google</span>
              </button>
            </div>
          </div>
        `}
      </div>

      <!-- Saved Delivery Info Form -->
      <div class="user-form-card">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
          <div>
            <div style="font-size: 0.88rem; font-weight: 800; color: #111111; text-transform: uppercase; letter-spacing: 0.04em;">
              <i class="fas fa-truck-fast"></i> Saved Delivery Details
            </div>
            <div style="font-size: 0.74rem; color: #64748b;">Auto-fills on checkout for faster nationwide furniture delivery.</div>
          </div>
        </div>

        <form id="userProfileForm" onsubmit="handleSaveProfileForm(event)">
          <div class="user-field-group">
            <label class="user-field-label">Full Name *</label>
            <input type="text" id="upFullName" class="user-field-input" placeholder="e.g. Hamza Qureshi" value="${esc(profile.name)}" required>
          </div>

          <div class="user-field-group">
            <label class="user-field-label">WhatsApp / Phone Number *</label>
            <input type="tel" id="upPhone" class="user-field-input" placeholder="e.g. 0312-6641104" value="${esc(profile.phone)}" required>
          </div>

          <div class="user-field-group">
            <label class="user-field-label">Delivery Address *</label>
            <textarea id="upAddress" class="user-field-input" rows="2" placeholder="House #, Street, Sector / Phase, City" required>${esc(profile.address)}</textarea>
          </div>

          <div id="profileSaveNotice" style="display: none; padding: 8px 12px; background: #dcfce7; border: 1px solid #bbf7d0; border-radius: 8px; color: #166534; font-size: 0.8rem; margin-bottom: 12px;">
            <i class="fas fa-check-circle"></i> Profile details saved! Checkout will auto-fill with these details.
          </div>

          <button type="submit" class="btn btn-primary btn-full" style="height: 42px; font-weight: 700;">
            <i class="fas fa-save"></i> Save Profile Details
          </button>
        </form>
      </div>
    `;
    initGoogleSignInButton();
  }

  // 2. RECENT ORDERS TAB
  else if (activeUserTab === 'orders') {
    if (orders.length === 0) {
      body.innerHTML = `
        <div class="user-empty-state">
          <i class="fas fa-box-open user-empty-icon"></i>
          <h4 style="margin: 0 0 6px 0; color: #111111; font-size: 1rem;">No Recent Orders Yet</h4>
          <p style="margin: 0 0 16px 0; font-size: 0.8rem; color: #64748b;">You haven't placed any furniture orders on this device yet.</p>
          <a href="shop.html" class="btn btn-primary" onclick="closeUserProfileModal()">
            <i class="fas fa-th-large"></i> Explore Furniture Collection
          </a>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="user-orders-list">
          ${orders.map(order => {
            const orderId = String(order.id || order.orderId || '');
            const items = order.items || [];
            const itemsText = items.map(i => `${i.name} (${i.size || 'Standard'}) x${i.qty}`).join(', ');
            const rawStatus = (order.status || 'pending').toLowerCase();
            const allowedStatuses = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
            const status = allowedStatuses.includes(rawStatus) ? rawStatus : 'pending';
            const statusIcons = {
              pending: '<i class="fas fa-clock" style="font-size: 0.60rem;"></i>',
              confirmed: '<i class="fas fa-check" style="font-size: 0.60rem;"></i>',
              dispatched: '<i class="fas fa-truck-fast" style="font-size: 0.60rem;"></i>',
              delivered: '<i class="fas fa-circle-check" style="font-size: 0.60rem;"></i>',
              cancelled: '<i class="fas fa-ban" style="font-size: 0.60rem;"></i>'
            };
            const statusIcon = statusIcons[status] || statusIcons.pending;
            const dateStr = formatUserOrderDate(order.created_at || order.createdAt);
            const total = order.total_amount || order.totalAmount || order.total || 0;

            const safeOrderIdAttr = esc(orderId.replace(/[^a-zA-Z0-9_#-]/g, ''));
            return `
              <div class="user-order-card">
                <div class="user-order-top">
                  <div>
                    <span class="user-order-num">${esc(orderId.startsWith('#') || orderId.startsWith('INV-') || orderId.startsWith('HPF-') ? orderId : '#' + orderId)}</span>
                    <span class="user-order-date">&bull; ${esc(dateStr)}</span>
                  </div>
                  <span class="status-badge ${status}">${statusIcon} ${esc(status.toUpperCase())}</span>
                </div>

                <div class="user-order-items">
                  <div style="font-size: 0.82rem; font-weight: 600; color: #111111;">${esc(itemsText || 'Furniture Pieces')}</div>
                  <div style="font-size: 0.74rem; color: #64748b; margin-top: 3px;">
                    Payment: ${esc(order.payment_method || order.paymentMethod || 'COD')}
                  </div>
                </div>

                <div class="user-order-bottom">
                  <div class="user-order-total">
                    <span style="font-size: 0.72rem; color: #64748b; display: block;">Total Amount:</span>
                    <strong style="font-size: 0.96rem; color: #111111;">Rs. ${Number(total).toLocaleString('en-PK')}</strong>
                  </div>

                  <div class="user-order-actions" style="display: flex; gap: 8px;">
                    <button type="button" class="btn-user-action" onclick="openUserReceiptModal('${safeOrderIdAttr}')" title="View 80mm Receipt" style="background: #111111; color: #ffffff; border-color: #111111; padding: 7px 14px; font-weight: 700;">
                      <i class="fas fa-receipt"></i> Receipt
                    </button>
                    <button type="button" class="btn-user-action" onclick="openUserWhatsAppSupport('${safeOrderIdAttr}')" title="Track via WhatsApp" style="background: #1f4d46; color: #ffffff; border-color: #1f4d46; padding: 7px 14px; font-weight: 600;">
                      <i class="fab fa-whatsapp"></i> Track
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
  }

  // 3. REVIEWS TAB
  else if (activeUserTab === 'reviews') {
    const storeReviews = getStoreReviews();

    const myReviews = storeReviews.filter(r => {
      const matchOrder = orders.some(o => String(o.id || o.orderId) === String(r.orderId));
      const matchName = profile.name && r.customerName && (r.customerName.toLowerCase() === profile.name.toLowerCase());
      return matchOrder || matchName;
    });

    if (orders.length === 0) {
      body.innerHTML = `
        <div class="user-empty-state" style="padding: 32px 16px;">
          <div style="width: 52px; height: 52px; border-radius: 50%; background: #fef3c7; color: #d97706; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; margin: 0 auto 14px;">
            <i class="fas fa-star"></i>
          </div>
          <h4 style="margin: 0 0 6px 0; color: #111111; font-size: 1.05rem;">No Orders to Review Yet</h4>
          <p style="margin: 0 0 16px 0; font-size: 0.82rem; color: #64748b; line-height: 1.5; max-width: 320px; margin-left: auto; margin-right: auto;">
            Reviews can only be submitted on verified Hussnain Premium Furniture orders. Once you place an order, you can share your feedback here.
          </p>
          <a href="shop.html" class="btn btn-primary" onclick="closeUserProfileModal()">
            <i class="fas fa-th-large"></i> Explore Furniture Collection
          </a>
        </div>
      `;
      return;
    }

    const unreviewedOrders = orders.filter(o => {
      const oid = String(o.id || o.orderId);
      return !myReviews.some(r => String(r.orderId) === oid);
    });

    let formHtml = '';
    if (unreviewedOrders.length > 0) {
      const defaultOrder = unreviewedOrders[0];
      const defaultOrderId = String(defaultOrder.id || defaultOrder.orderId);
      const itemsText = (defaultOrder.items || []).map(i => `${i.name}${i.size ? ' (' + i.size + ')' : ''}`).join(', ') || 'Furniture Order';

      formHtml = `
        <div class="user-form-card" style="margin-bottom: 18px;">
          <div style="font-size: 0.88rem; font-weight: 800; color: #111111; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 4px;">
            <i class="fas fa-star" style="color: #f59e0b;"></i> Submit Review on Your Order
          </div>
          <div style="font-size: 0.76rem; color: #64748b; margin-bottom: 12px;">Share your verified experience with craftsmanship, finish, and delivery.</div>

          <form id="userReviewForm" onsubmit="handleCustomerReviewSubmit(event)">
            <div class="user-field-group">
              <label class="user-field-label">Order To Review *</label>
              ${unreviewedOrders.length === 1 ? `
                <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; display: flex; align-items: center; justify-content: space-between;">
                  <div>
                    <span style="font-size: 0.85rem; font-weight: 800; color: #111111;">ORDER #${esc(defaultOrderId)}</span>
                    <div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(itemsText)}</div>
                  </div>
                  <input type="hidden" id="selectedReviewOrderId" value="${esc(defaultOrderId)}">
                </div>
              ` : `
                <select id="selectedReviewOrderId" class="user-field-input" style="font-weight: 600;">
                  ${unreviewedOrders.map(o => {
                    const oid = String(o.id || o.orderId);
                    const it = (o.items || []).map(i => i.name).join(', ') || 'Furniture';
                    return `<option value="${esc(oid)}">Order #${esc(oid)} (${esc(it)})</option>`;
                  }).join('')}
                </select>
              `}
            </div>

            <div class="user-field-group">
              <label class="user-field-label">Your Rating *</label>
              <div class="star-rating-select" id="starRatingSelect">
                ${[1, 2, 3, 4, 5].map(star => `
                  <button type="button" class="star-btn ${star <= 5 ? 'active' : ''}" data-star="${star}" onclick="setReviewStarRating(${star})">
                    <i class="fas fa-star"></i>
                  </button>
                `).join('')}
                <input type="hidden" id="selectedStarRating" value="5">
                <span id="starRatingLabel" style="font-size: 0.8rem; font-weight: 700; color: #f59e0b; margin-left: 8px;">5 - Excellent</span>
              </div>
            </div>

            <div class="user-field-group">
              <label class="user-field-label">Your Name *</label>
              <input type="text" id="reviewAuthorName" class="user-field-input" placeholder="e.g. Hamza Qureshi" value="${esc(profile.name || googleUser?.name || '')}" required>
            </div>

            <div class="user-field-group">
              <label class="user-field-label">Your Review &amp; Craft Feedback *</label>
              <textarea id="reviewCommentText" class="user-field-input" rows="3" placeholder="Tell others about wood finish, upholstery comfort, joinery, and freight delivery..." required></textarea>
            </div>

            <div id="reviewSuccessNotice" style="display: none; padding: 8px 12px; background: #dcfce7; border: 1px solid #bbf7d0; border-radius: 8px; color: #166534; font-size: 0.8rem; margin-bottom: 12px;">
              <i class="fas fa-check-circle"></i> Thank you! Your review for this order has been submitted.
            </div>

            <button type="submit" class="btn btn-primary btn-full" style="height: 42px; font-weight: 700;">
              <i class="fas fa-paper-plane"></i> Submit Order Review
            </button>
          </form>
        </div>
      `;
    }

    let myReviewsHtml = '';
    if (myReviews.length > 0) {
      myReviewsHtml = `
        <div style="font-size: 0.85rem; font-weight: 800; color: #111111; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: baseline;">
          <span>Your Submitted Reviews (${myReviews.length})</span>
          <span style="font-size: 0.72rem; color: #16a34a; font-weight: 700;"><i class="fas fa-shield-check"></i> Verified Buyer</span>
        </div>
        <div class="user-reviews-stream">
          ${myReviews.map(rev => {
            const stars = Math.min(5, Math.max(1, Number(rev.rating) || 5));
            return `
              <div class="user-review-item" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 14px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <strong style="font-size: 0.88rem; color: #111111;">${esc(rev.customerName || profile.name || 'You')}</strong>
                      ${rev.orderId ? `<span style="font-size: 0.68rem; background: #f3f4f6; color: #111111; border: 1px solid #d1d5db; padding: 1px 6px; border-radius: 6px; font-weight: 800;">Order #${esc(rev.orderId)}</span>` : ''}
                    </div>
                    <div class="review-stars-rendered" style="color: #f59e0b; font-size: 0.75rem; margin-top: 3px;">
                      ${Array(stars).fill('<i class="fas fa-star"></i>').join('')}
                      <span style="font-size: 0.72rem; color: #64748b; margin-left: 4px;">${stars} Stars</span>
                    </div>
                  </div>
                  <span style="font-size: 0.72rem; color: #94a3b8;">${esc(rev.date || 'Recent')}</span>
                </div>
                <p style="margin: 6px 0 0 0; font-size: 0.82rem; color: #334155; line-height: 1.45;">
                  ${esc(rev.comment || '')}
                </p>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (unreviewedOrders.length === 0 && orders.length > 0) {
      myReviewsHtml = `
        <div class="user-empty-state" style="padding: 24px 14px;">
          <i class="fas fa-check-double user-empty-icon" style="color: #10b981; font-size: 1.8rem; margin-bottom: 8px;"></i>
          <h4 style="margin: 0 0 4px 0; color: #111111; font-size: 0.95rem;">All Orders Reviewed</h4>
          <p style="margin: 0; font-size: 0.8rem; color: #64748b;">You have submitted reviews for all your placed orders. Thank you!</p>
        </div>
      `;
    }

    body.innerHTML = formHtml + myReviewsHtml;
  }
}

// ── STAR RATING INTERACTION ──
function setReviewStarRating(rating) {
  const hiddenInput = document.getElementById('selectedStarRating');
  if (hiddenInput) hiddenInput.value = rating;

  const labels = ['', '1 - Poor', '2 - Fair', '3 - Good', '4 - Very Good', '5 - Excellent'];
  const labelEl = document.getElementById('starRatingLabel');
  if (labelEl) labelEl.textContent = labels[rating] || (rating + ' Stars');

  document.querySelectorAll('#starRatingSelect .star-btn').forEach(btn => {
    const star = Number(btn.getAttribute('data-star'));
    if (star <= rating) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function handleCustomerReviewSubmit(e) {
  e.preventDefault();
  const orderIdInput = document.getElementById('selectedReviewOrderId');
  const orderId = orderIdInput ? orderIdInput.value.trim() : null;
  const profile = getStoredUserProfile();
  const name = document.getElementById('reviewAuthorName')?.value || profile.name || 'Verified Customer';
  const comment = document.getElementById('reviewCommentText')?.value || '';
  const rating = Number(document.getElementById('selectedStarRating')?.value || 5);

  saveStoreReview({
    orderId,
    customerName: name,
    comment,
    rating
  });

  const notice = document.getElementById('reviewSuccessNotice');
  if (notice) notice.style.display = 'block';

  setTimeout(() => {
    renderUserProfileModalContent();
    if (typeof showToast === 'function') {
      showToast('Review submitted for Order #' + (orderId || '') + '! Thank you.', 'love');
    }
  }, 900);
}

// ── SAVE PROFILE FORM ──
function handleSaveProfileForm(e) {
  e.preventDefault();
  const name = document.getElementById('upFullName')?.value || '';
  const phone = document.getElementById('upPhone')?.value || '';
  const address = document.getElementById('upAddress')?.value || '';
  const googleUser = getStoredCustomerUser();

  saveStoredUserProfile({
    name,
    phone,
    email: googleUser?.email || '',
    address
  });

  const notice = document.getElementById('profileSaveNotice');
  if (notice) {
    notice.style.display = 'block';
    setTimeout(() => { notice.style.display = 'none'; }, 3500);
  }

  if (typeof showToast === 'function') {
    showToast('Profile saved! Details will auto-fill on checkout.', 'success');
  }
}

// ── ORDER ACTIONS (RECEIPT, REORDER, WHATSAPP) ──
let currentCustomerReceiptOrder = null;

function openUserReceiptModal(orderId) {
  const orders = getCustomerOrders();
  const order = orders.find(o => String(o.id || o.orderId) === String(orderId));
  if (!order) return;

  currentCustomerReceiptOrder = order;

  const content = document.getElementById('userReceiptContent');
  if (!content) return;

  const items = order.items || [];
  const itemsHtml = items.map((it, idx) => `
    <tr>
      <td style="border: 1.2px solid #000; padding: 4px 3px; text-align: center; vertical-align: top; font-weight: 600; color: #000;">${idx + 1}</td>
      <td style="border: 1.2px solid #000; padding: 4px 6px; text-align: left; vertical-align: top;">
        <div style="font-weight: 700; font-size: 11.5px; color: #000; line-height: 1.25;">${esc(it.name)}</div>
        <div style="font-size: 10px; font-weight: 600; color: #3f3f46; margin-top: 1px;">Finish: ${esc(it.size || 'Standard')}</div>
      </td>
      <td style="border: 1.2px solid #000; padding: 4px 3px; text-align: center; vertical-align: top; font-weight: 700; color: #000;">${Number(it.qty) || 1}</td>
      <td style="border: 1.2px solid #000; padding: 4px 5px; text-align: right; vertical-align: top; font-weight: 600; color: #000;">${Number(it.price || 0).toLocaleString('en-PK')}</td>
      <td style="border: 1.2px solid #000; padding: 4px 5px; text-align: right; vertical-align: top; font-weight: 700; color: #000;">${Number((it.price || 0) * (it.qty || 1)).toLocaleString('en-PK')}</td>
    </tr>
  `).join('');

  const subtotal = items.reduce((sum, i) => sum + (Number(i.price || 0) * Number(i.qty || 1)), 0);
  const discountAmt = Number(order.discount_amount ?? order.discountAmount ?? 0) || 0;
  const delivery = order.delivery_cost ?? order.deliveryCost ?? HPF_DEFAULT_DELIVERY;
  const total = order.total_amount ?? order.totalAmount ?? (Math.max(0, subtotal - discountAmt) + Number(delivery));

  content.innerHTML = `
    <div id="customerReceiptPaper" style="font-family: 'Plus Jakarta Sans', 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #fff; color: #000; padding: 22px 20px 24px 20px; box-sizing: border-box; width: 100%; max-width: 390px; margin: 0 auto;">
      <div style="text-align: center;">
        <h2 style="font-size: 16px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; margin: 0; color: #000; line-height: 1.2;">HUSSNAIN.</h2>
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: #000; margin-top: 3px;">HUSSNAIN PREMIUM FURNITURE</div>
        <div style="font-size: 10.5px; font-weight: 600; color: #000; margin-top: 3px; line-height: 1.35;">
          ${esc(HPF_DEFAULT_ADDRESS)}<br>
          Phone: ${esc(HPF_DEFAULT_PHONE)}
        </div>
        <div style="margin-top: 7px;">
          <span style="display: inline-block; border: 1.2px solid #000; padding: 2px 10px; font-weight: 800; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #000;">
            ${esc(order.payment_method || order.paymentMethod || 'CASH ON DELIVERY')}
          </span>
        </div>
      </div>

      <div style="border-top: 1px dashed #71717a; margin: 10px 0;"></div>

      <div style="font-size: 11.5px; line-height: 1.6; color: #000;">
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 700;">Order ID:</span>
          <span style="font-weight: 800;">#${esc(order.id || order.orderId)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 700;">Date &amp; Time:</span>
          <span style="font-weight: 700;">${esc(formatUserOrderDate(order.created_at || order.createdAt))}</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 700;">Customer:</span>
          <span style="font-weight: 700;">${esc(order.customer_name || order.customerName || 'Customer')}</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 700;">Phone:</span>
          <span style="font-weight: 700;">${esc(order.phone || HPF_DEFAULT_PHONE)}</span>
        </div>
        <div style="margin-top: 2px;">
          <span style="font-weight: 700; display: block;">Delivery Address:</span>
          <span style="display: block; font-size: 11px; font-weight: 500; color: #3f3f46; line-height: 1.35; margin-top: 1px;">
            ${esc(order.address || 'Standard Freight Delivery')}
          </span>
        </div>
      </div>

      <div style="border-top: 1px dashed #71717a; margin: 10px 0;"></div>

      <table style="width: 100%; border-collapse: collapse; border: 1.2px solid #000; font-size: 11px; color: #000; margin: 4px 0; background: #fff;">
        <thead>
          <tr style="background: #fff; color: #000;">
            <th style="border: 1.2px solid #000; padding: 4px 3px; text-align: center; width: 24px; font-weight: 800; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em;">#</th>
            <th style="border: 1.2px solid #000; padding: 4px 6px; text-align: left; font-weight: 800; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em;">ITEM</th>
            <th style="border: 1.2px solid #000; padding: 4px 3px; text-align: center; width: 34px; font-weight: 800; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em;">QTY</th>
            <th style="border: 1.2px solid #000; padding: 4px 5px; text-align: right; width: 56px; font-weight: 800; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em;">RATE</th>
            <th style="border: 1.2px solid #000; padding: 4px 5px; text-align: right; width: 64px; font-weight: 800; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em;">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div style="margin-top: 8px; font-size: 11.5px; line-height: 1.6; color: #000;">
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 600;">Subtotal</span>
          <span style="font-weight: 700;">Rs. ${subtotal.toLocaleString('en-PK')}</span>
        </div>
        ${discountAmt > 0 ? `
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 600;">Promo Discount${order.promo_code ? ' (' + esc(order.promo_code) + ')' : ''}</span>
          <span style="font-weight: 700;">- Rs. ${discountAmt.toLocaleString('en-PK')}</span>
        </div>
        ` : ''}
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 600;">Freight Charges</span>
          <span style="font-weight: 700;">Rs. ${Number(delivery).toLocaleString('en-PK')}</span>
        </div>
        <div style="height: 1.5px; background: #000; width: 100%; margin: 4px 0;"></div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 800; font-size: 13.5px; letter-spacing: 0.03em;">TOTAL AMOUNT</span>
          <span style="font-weight: 800; font-size: 13.5px;">Rs. ${Number(total).toLocaleString('en-PK')}</span>
        </div>
      </div>

      <div style="border-top: 1px dashed #71717a; margin: 10px 0;"></div>

      <div style="text-align: center;">
        <div style="font-size: 10.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #000;">THANK YOU FOR CHOOSING HUSSNAIN.</div>
        <div style="font-size: 10px; color: #71717a; margin-top: 4px; font-family: monospace;">&#9986; - - - - - - - - - - - - - - - - - - - - -</div>
      </div>
    </div>
  `;

  document.getElementById('userReceiptOverlay').classList.add('open');
}

function closeUserReceiptModal() {
  const el = document.getElementById('userReceiptOverlay');
  if (el) el.classList.remove('open');
  currentCustomerReceiptOrder = null;
}

function printUserReceipt() {
  const paper = document.getElementById('customerReceiptPaper');
  if (!paper) return;
  const printWin = window.open('', '_blank', 'width=420,height=600');
  if (!printWin) {
    if (typeof showToast === 'function') showToast('Please allow pop-ups to print your receipt.', 'warning');
    return;
  }
  printWin.opener = null;
  printWin.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>HUSSNAIN. Order Receipt</title>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
        <style>
          @page { size: 80mm auto; margin: 0; }
          body {
            font-family: 'Plus Jakarta Sans', 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            margin: 0; padding: 2mm 3mm 4mm 3mm; width: 74mm; max-width: 80mm;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
        </style>
      </head>
      <body>
        ${paper.innerHTML}
        <script>
          window.addEventListener('load', function() {
            setTimeout(function() {
              window.print();
            }, 250);
          });
          window.addEventListener('afterprint', function() {
            window.close();
          });
        <\/script>
      </body>
    </html>
  `);
  printWin.document.close();
}

function drawHpfReceiptCanvas(order, scale = 2) {
  if (!order) return '';
  const baseWidth = 760;
  const width = baseWidth;
  const padX = 48;
  let curY = 48;

  const items = order.items || [];
  const estimatedHeight = 760 + (items.length * 68) + (order.address ? 60 : 0);
  const baseHeight = Math.max(800, estimatedHeight);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(baseWidth * scale);
  canvas.height = Math.round(baseHeight * scale);
  const ctx = canvas.getContext('2d');

  ctx.scale(scale, scale);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, baseWidth, baseHeight);

  const fontSans = '"Plus Jakarta Sans", "Montserrat", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.font = `800 32px ${fontSans}`;
  ctx.fillText('HUSSNAIN.', width / 2, curY);
  curY += 28;

  ctx.font = `800 20px ${fontSans}`;
  ctx.fillText('HUSSNAIN PREMIUM FURNITURE', width / 2, curY);
  curY += 26;

  ctx.font = `600 18px ${fontSans}`;
  ctx.fillText(HPF_DEFAULT_ADDRESS, width / 2, curY);
  curY += 24;
  ctx.fillText(`Phone: ${HPF_DEFAULT_PHONE}`, width / 2, curY);
  curY += 26;

  const payMethod = (order.payment_method || order.paymentMethod || 'CASH ON DELIVERY (COD)').toUpperCase();
  ctx.font = `800 18px ${fontSans}`;
  const badgeTextW = ctx.measureText(payMethod).width;
  const badgeW = badgeTextW + 44;
  const badgeH = 38;
  const badgeX = (width - badgeW) / 2;
  const badgeY = curY;

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(payMethod, width / 2, badgeY + (badgeH / 2) - 1);
  curY = badgeY + badgeH + 26;

  const drawDashedDivider = (y) => {
    ctx.save();
    ctx.strokeStyle = '#71717a';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(width - padX, y);
    ctx.stroke();
    ctx.restore();
  };

  drawDashedDivider(curY);
  curY += 30;

  ctx.textBaseline = 'alphabetic';
  const drawMetaLine = (label, val) => {
    ctx.textAlign = 'left';
    ctx.font = `700 20px ${fontSans}`;
    ctx.fillStyle = '#000000';
    ctx.fillText(label, padX, curY);

    ctx.textAlign = 'right';
    ctx.font = `800 20px ${fontSans}`;
    ctx.fillStyle = '#000000';
    ctx.fillText(String(val || '-'), width - padX, curY);
    curY += 30;
  };

  const rawId = String(order.id || order.orderId || '0');
  const cleanOrderId = rawId.startsWith('#') ? rawId : `#${rawId}`;
  const dateStr = formatUserOrderDate(order.created_at || order.createdAt);
  const custName = order.customer_name || order.customerName || 'Customer';
  const custPhone = order.phone || HPF_DEFAULT_PHONE;
  const custAddr = order.address || (order.city ? `${order.city}, Pakistan` : 'Standard Freight Delivery');

  drawMetaLine('Order ID:', cleanOrderId);
  drawMetaLine('Date & Time:', dateStr);
  drawMetaLine('Customer:', custName);
  drawMetaLine('Phone:', custPhone);

  if (custAddr) {
    ctx.textAlign = 'left';
    ctx.font = `700 20px ${fontSans}`;
    ctx.fillStyle = '#000000';
    ctx.fillText('Delivery Address:', padX, curY);
    curY += 26;
    ctx.font = `500 18px ${fontSans}`;
    ctx.fillStyle = '#3f3f46';
    ctx.fillText(custAddr, padX, curY);
    curY += 30;
  }

  drawDashedDivider(curY);
  curY += 28;

  const tableX = padX;
  const tableW = width - (2 * padX);
  const colW = { idx: 52, qty: 72, rate: 110, amt: 120 };
  const colItemW = tableW - colW.idx - colW.qty - colW.rate - colW.amt;
  const colLeft = {
    idx: tableX,
    item: tableX + colW.idx,
    qty: tableX + colW.idx + colItemW,
    rate: tableX + colW.idx + colItemW + colW.qty,
    amt: tableX + colW.idx + colItemW + colW.qty + colW.rate
  };

  const headerH = 42;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(tableX, curY, tableW, headerH);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tableX, curY, tableW, headerH);

  [colLeft.item, colLeft.qty, colLeft.rate, colLeft.amt].forEach(x => {
    ctx.beginPath();
    ctx.moveTo(x, curY);
    ctx.lineTo(x, curY + headerH);
    ctx.stroke();
  });

  ctx.fillStyle = '#000000';
  ctx.font = `800 18px ${fontSans}`;
  ctx.textBaseline = 'middle';
  const headMidY = curY + (headerH / 2);

  ctx.textAlign = 'center';
  ctx.fillText('#', colLeft.idx + (colW.idx / 2), headMidY);
  ctx.textAlign = 'left';
  ctx.fillText('ITEM', colLeft.item + 12, headMidY);
  ctx.textAlign = 'center';
  ctx.fillText('QTY', colLeft.qty + (colW.qty / 2), headMidY);
  ctx.textAlign = 'right';
  ctx.fillText('RATE', colLeft.rate + colW.rate - 12, headMidY);
  ctx.fillText('AMOUNT', colLeft.amt + colW.amt - 12, headMidY);

  curY += headerH;

  items.forEach((it, i) => {
    const hasSize = Boolean(it.size);
    const rowH = hasSize ? 60 : 46;
    const midY = curY + (hasSize ? 22 : rowH / 2);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tableX, curY, tableW, rowH);

    [colLeft.item, colLeft.qty, colLeft.rate, colLeft.amt].forEach(x => {
      ctx.beginPath();
      ctx.moveTo(x, curY);
      ctx.lineTo(x, curY + rowH);
      ctx.stroke();
    });

    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000000';
    ctx.font = `700 19px ${fontSans}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), colLeft.idx + (colW.idx / 2), midY);

    ctx.textAlign = 'left';
    ctx.font = `700 19px ${fontSans}`;
    ctx.fillText(it.name || 'Item', colLeft.item + 12, midY);

    if (hasSize) {
      ctx.font = `600 16px ${fontSans}`;
      ctx.fillStyle = '#3f3f46';
      ctx.fillText(`Finish: ${it.size}`, colLeft.item + 12, curY + 44);
    }

    ctx.fillStyle = '#000000';
    ctx.font = `700 19px ${fontSans}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(it.qty || 1), colLeft.qty + (colW.qty / 2), midY);

    ctx.textAlign = 'right';
    ctx.font = `600 19px ${fontSans}`;
    ctx.fillText(Number(it.price || 0).toLocaleString('en-PK'), colLeft.rate + colW.rate - 12, midY);

    ctx.font = `700 19px ${fontSans}`;
    ctx.fillText(Number((it.price || 0) * (it.qty || 1)).toLocaleString('en-PK'), colLeft.amt + colW.amt - 12, midY);

    curY += rowH;
  });

  curY += 24;

  const subtotal = items.reduce((acc, it) => acc + (Number(it.price || 0) * Number(it.qty || 1)), 0);
  const discountAmt = Number(order.discount_amount ?? order.discountAmount ?? 0) || 0;
  const delivery = Number(order.delivery_cost ?? order.deliveryCost ?? HPF_DEFAULT_DELIVERY);
  const total = Number(order.total_amount ?? order.totalAmount ?? (Math.max(0, subtotal - discountAmt) + delivery));

  ctx.textBaseline = 'alphabetic';
  const drawTotalLine = (label, val, isBold = false) => {
    ctx.textAlign = 'left';
    ctx.font = `600 20px ${fontSans}`;
    ctx.fillStyle = '#000000';
    ctx.fillText(label, padX, curY);

    ctx.textAlign = 'right';
    ctx.font = isBold ? `800 20px ${fontSans}` : `700 20px ${fontSans}`;
    ctx.fillStyle = '#000000';
    ctx.fillText(val, width - padX, curY);
    curY += 30;
  };

  drawTotalLine('Subtotal', `Rs. ${subtotal.toLocaleString('en-PK')}`);
  if (discountAmt > 0) {
    drawTotalLine('Promo Discount', `- Rs. ${discountAmt.toLocaleString('en-PK')}`);
  }
  drawTotalLine('Freight Charges', `Rs. ${delivery.toLocaleString('en-PK')}`);

  curY += 4;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, curY);
  ctx.lineTo(width - padX, curY);
  ctx.stroke();

  curY += 32;
  ctx.font = `800 24px ${fontSans}`;
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  ctx.fillText('TOTAL AMOUNT', padX, curY);

  ctx.textAlign = 'right';
  ctx.fillText(`Rs. ${total.toLocaleString('en-PK')}`, width - padX, curY);
  curY += 26;

  drawDashedDivider(curY);
  curY += 30;

  ctx.textAlign = 'center';
  ctx.font = `800 19px ${fontSans}`;
  ctx.fillStyle = '#000000';
  ctx.fillText('THANK YOU FOR CHOOSING HUSSNAIN.', width / 2, curY);
  curY += 26;

  ctx.font = `18px monospace`;
  ctx.fillStyle = '#71717a';
  ctx.fillText('✂ - - - - - - - - - - - - - - - - - - - - -', width / 2, curY);
  curY += 48;

  const trimmed = document.createElement('canvas');
  trimmed.width = Math.round(baseWidth * scale);
  trimmed.height = Math.round(curY * scale);
  const tCtx = trimmed.getContext('2d');
  tCtx.drawImage(canvas, 0, 0);

  return trimmed.toDataURL('image/png', 1.0);
}

const drawRevMotoReceiptCanvas = drawHpfReceiptCanvas;

function downloadCustomerReceiptImage() {
  if (!currentCustomerReceiptOrder) return;
  try {
    if (typeof showToast === 'function') showToast('Generating 80mm receipt image...', 'info');
    const dataUrl = drawHpfReceiptCanvas(currentCustomerReceiptOrder);
    const link = document.createElement('a');
    link.download = `Hussnain-Receipt-${currentCustomerReceiptOrder.id || currentCustomerReceiptOrder.orderId}.png`;
    link.href = dataUrl;
    link.click();
    if (typeof showToast === 'function') showToast('Receipt image downloaded!', 'success');
  } catch (e) {
    console.error('Canvas download error:', e);
    printUserReceipt();
  }
}

function shareCustomerReceiptWhatsApp() {
  if (!currentCustomerReceiptOrder) return;
  const o = currentCustomerReceiptOrder;
  const itemsText = (o.items || []).map(i => `• ${i.name} (${i.size || 'Standard'}) x${i.qty} - Rs. ${((i.price || 0) * (i.qty || 1)).toLocaleString('en-PK')}`).join('\n');
  const msg = `*HUSSNAIN. ORDER RECEIPT*\n` +
    `*Order ID:* #${o.id || o.orderId}\n` +
    `*Customer:* ${o.customer_name || o.customerName || 'Customer'}\n` +
    `*Phone:* ${o.phone || ''}\n` +
    `*Delivery Address:* ${o.address || ''}\n\n` +
    `*Items:*\n${itemsText}\n\n` +
    `*TOTAL:* Rs. ${(o.total_amount || o.totalAmount || 0).toLocaleString('en-PK')}\n` +
    `Thank you for choosing Hussnain Premium Furniture!`;

  window.open(`https://wa.me/${HPF_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
}

function reorderCustomerOrder(orderId) {
  const orders = getCustomerOrders();
  const order = orders.find(o => String(o.id || o.orderId) === String(orderId));
  if (!order || !order.items) return;

  let addedAny = false;
  if (typeof addToCart === 'function') {
    order.items.forEach(it => {
      const ok = addToCart(it.id, { size: it.size || 'Standard', qty: Number(it.qty) || 1, forceOpenDrawer: false });
      if (ok) addedAny = true;
    });
  }
  closeUserProfileModal();
  if (addedAny) {
    if (typeof openCartDrawer === 'function') openCartDrawer();
    if (typeof showToast === 'function') showToast('Available pieces added to shopping bag!', 'success');
  } else if (typeof showToast === 'function') {
    showToast('These pieces are currently unavailable in our catalog.', 'warning');
  }
}

function openUserWhatsAppSupport(orderId) {
  const msg = `Hello Hussnain Premium Furniture! I am inquiring about my Order #${orderId}. Please provide a dispatch update.`;
  const url = `https://wa.me/${HPF_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ── HEADER USER ICON & AUTO-FILL HELPERS ──
function updateHeaderUserIcon() {
  const navBtn = document.getElementById('navUserBtn');
  const googleUser = getStoredCustomerUser();

  if (navBtn) {
    if (googleUser && googleUser.picture) {
      navBtn.innerHTML = `<img src="${esc(googleUser.picture)}" id="navUserIcon" alt="${esc(googleUser.name)}" style="width: 24px; height: 24px; border-radius: 50%; object-fit: cover; border: 1.5px solid #111111;">`;
    } else {
      navBtn.innerHTML = `
        <svg id="navUserIcon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="user-icon-svg">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      `;
    }
  }

  const drawerName = document.getElementById('drawerUserName');
  if (drawerName) {
    drawerName.textContent = googleUser ? googleUser.name : 'My Account & Orders';
  }
}

function autoFillCheckoutFields(forceOverwrite = false) {
  const profile = getStoredUserProfile();
  const googleUser = getStoredCustomerUser();

  const nameInput = document.getElementById('coFullName');
  if (nameInput && (profile.name || googleUser?.name)) {
    if (forceOverwrite || !nameInput.value.trim()) {
      nameInput.value = profile.name || googleUser?.name || '';
    }
  }

  const phoneInput = document.getElementById('coPhone');
  if (phoneInput && profile.phone) {
    if (forceOverwrite || !phoneInput.value.trim()) {
      phoneInput.value = profile.phone;
    }
  }

  const emailInput = document.getElementById('coEmail');
  if (emailInput && (profile.email || googleUser?.email)) {
    if (forceOverwrite || !emailInput.value.trim()) {
      emailInput.value = profile.email || googleUser?.email || '';
    }
  }

  const addressInput = document.getElementById('coAddress') || document.getElementById('coStreetAddress');
  if (addressInput && profile.address) {
    if (forceOverwrite || !addressInput.value.trim()) {
      addressInput.value = profile.address;
    }
  }
}

function escapeUserHtml(str) {
  return esc(str);
}

function formatUserOrderDate(dateVal) {
  if (!dateVal) return 'Recent';
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ', ' +
      d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  } catch (e) {
    return 'Recent';
  }
}

// ── INITIALIZATION ──
document.addEventListener('DOMContentLoaded', () => {
  injectUserProfileModal();
  updateHeaderUserIcon();
  autoFillCheckoutFields();

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeUserProfileModal();
      closeUserReceiptModal();
    }
  });

  window.addEventListener('hpf_auth_changed', updateHeaderUserIcon);
  window.addEventListener('revmoto_auth_changed', updateHeaderUserIcon);
  window.addEventListener('hpf_profile_updated', () => autoFillCheckoutFields(true));
  window.addEventListener('revmoto_profile_updated', () => autoFillCheckoutFields(true));
});
