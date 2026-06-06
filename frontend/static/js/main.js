/* ============================================================
   GetYourSauce — main.js
   Shared across ALL pages.
   Handles: component injection, auth state, theme, toasts,
            dropdown, hamburger menu, global search.
   ============================================================ */

const GYS = (() => {

  /* ── Config ─────────────────────────────────────────────── */
  const API_BASE = 'http://localhost:8000/api/v1';
  const TOKEN_KEY = 'gys_token';
  const USER_KEY  = 'gys_user';

  /* ── Helpers ─────────────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── Auth helpers ─────────────────────────────────────────── */
  const auth = {
    getToken : ()      => localStorage.getItem(TOKEN_KEY),
    getUser  : ()      => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } },
    setToken : (t)     => localStorage.setItem(TOKEN_KEY, t),
    setUser  : (u)     => localStorage.setItem(USER_KEY, JSON.stringify(u)),
    clear    : ()      => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); },
    isLoggedIn: ()     => !!localStorage.getItem(TOKEN_KEY),
    isAdmin  : ()      => { const u = auth.getUser(); return u?.is_admin === true; },
  };

  /* ── API helper ──────────────────────────────────────────── */
  async function apiFetch(path, options = {}) {
    const token = auth.getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    if (res.status === 401) { auth.clear(); window.location.href = '/pages/login.html'; return; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);
    return data;
  }

  /* ── Toast notifications ─────────────────────────────────── */
  function ensureToastContainer() {
    if (!$('#toast-container')) {
      const c = document.createElement('div');
      c.id = 'toast-container';
      document.body.appendChild(c);
    }
    return $('#toast-container');
  }

  function toast(message, type = 'info', duration = 4000) {
    const container = ensureToastContainer();
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-msg">${message}</span>
      <button class="toast-close" aria-label="Close">×</button>
    `;
    const close = () => {
      el.classList.add('hiding');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    };
    el.querySelector('.toast-close').addEventListener('click', close);
    container.appendChild(el);
    setTimeout(close, duration);
  }

  /* ── Theme ───────────────────────────────────────────────── */
  const theme = {
    get: () => localStorage.getItem('gys_theme') || 'light',
    set: (t) => {
      localStorage.setItem('gys_theme', t);
      document.documentElement.setAttribute('data-theme', t);
      const btn = $('#themeToggle');
      if (btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
    },
    toggle: () => theme.set(theme.get() === 'dark' ? 'light' : 'dark'),
    init: () => theme.set(theme.get()),
  };

  /* ── Inject shared components ────────────────────────────── */
  async function injectComponent(targetId, filePath) {
    const target = $(targetId);
    if (!target) return;
    try {
      const res = await fetch(filePath);
      if (!res.ok) throw new Error(`Failed to load ${filePath}`);
      target.innerHTML = await res.text();
    } catch (e) {
      console.warn('Component load failed:', e);
    }
  }

  /* ── Navbar setup (runs after injection) ─────────────────── */
  function setupNavbar() {
    // Theme button
    const themeBtn = $('#themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', theme.toggle);

    // Highlight active page
    const page = document.body.dataset.page;
    if (page) {
      $$('.nav-links a[data-page]').forEach(a => {
        if (a.dataset.page === page) a.classList.add('active');
      });
    }

    // Auth state
    if (auth.isLoggedIn()) {
      const user = auth.getUser();
      $('#navAuth')?.classList.add('hidden');
      $('#navAccount')?.classList.remove('hidden');
      if (user?.avatar) {
        const av = $('#navAvatar');
        if (av) av.src = user.avatar;
      }
      if (auth.isAdmin()) {
        $('#navAdminLink')?.classList.remove('hidden');
      }
    }

    // Account dropdown
    const accountBtn = $('#accountBtn');
    const dropdown   = $('#accountDropdown');
    if (accountBtn && dropdown) {
      const toggleDropdown = (open) => {
        dropdown.classList.toggle('show', open);
        accountBtn.setAttribute('aria-expanded', String(open));
      };
      accountBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDropdown(!dropdown.classList.contains('show'));
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.account-container')) toggleDropdown(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') toggleDropdown(false);
      });
    }

    // Logout
    $('#logoutBtn')?.addEventListener('click', () => {
      auth.clear();
      toast('Logged out successfully.', 'success');
      setTimeout(() => window.location.href = '/pages/login.html', 800);
    });

    // Hamburger
    const hamburger = $('#navHamburger');
    const navLinks  = $('#navLinks');
    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        const open = navLinks.classList.toggle('mobile-open');
        hamburger.setAttribute('aria-expanded', String(open));
      });
    }

    // Global search
    const searchInput = $('#globalSearch');
    if (searchInput) {
      let debounceTimer;
      searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          const q = searchInput.value.trim();
          if (q.length > 1) {
            window.location.href = `/pages/exp.html?q=${encodeURIComponent(q)}`;
          }
        }, 600);
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const q = searchInput.value.trim();
          if (q) window.location.href = `/pages/exp.html?q=${encodeURIComponent(q)}`;
        }
      });
    }
  }

  /* ── Footer setup ────────────────────────────────────────── */
  function setupFooter() {
    const yr = $('#footerYear');
    if (yr) yr.textContent = new Date().getFullYear();
  }

  /* ── Sanitize HTML (lightweight — use DOMPurify in prod) ─── */
  function sanitizeHTML(str) {
    if (!str) return '';
    return str
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '')
      .replace(/\son\w+='[^']*'/gi, '');
    // TODO: replace with DOMPurify.sanitize(str) once CDN is added
  }

  /* ── Modal helpers ───────────────────────────────────────── */
  function openModal(overlayId) {
    const el = $(`#${overlayId}`);
    if (!el) return;
    el.classList.add('show');
    el.setAttribute('aria-hidden', 'false');
    el.querySelector('.modal-close')?.focus();
  }

  function closeModal(overlayId) {
    const el = $(`#${overlayId}`);
    if (!el) return;
    el.classList.remove('show');
    el.setAttribute('aria-hidden', 'true');
  }

  function setupModalClose(overlayId) {
    const el = $(`#${overlayId}`);
    if (!el) return;
    el.querySelector('.modal-close')?.addEventListener('click', () => closeModal(overlayId));
    el.addEventListener('click', (e) => { if (e.target === el) closeModal(overlayId); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.classList.contains('show')) closeModal(overlayId);
    });
  }

  /* ── Page loader (for SPA-like feel) ────────────────────── */
  function showPageLoader(containerId) {
    const el = $(`#${containerId}`);
    if (el) el.innerHTML = '<div class="page-loading"><div class="spinner"></div><p>Loading…</p></div>';
  }

  /* ── Init ────────────────────────────────────────────────── */
  async function init() {
    theme.init();

    // Inject navbar into #navbar-mount if it exists
    const navMount = $('#navbar-mount');
    if (navMount) {
      // Calculate relative path to components
      const depth = (window.location.pathname.match(/\//g) || []).length - 1;
      const base  = '../'.repeat(Math.max(depth - 1, 0));
      await injectComponent('#navbar-mount', `${base}components/navbar.html`);
      setupNavbar();
    } else if ($('#gys-navbar')) {
      // Navbar already in DOM (e.g., during dev)
      setupNavbar();
    }

    const footerMount = $('#footer-mount');
    if (footerMount) {
      const depth = (window.location.pathname.match(/\//g) || []).length - 1;
      const base  = '../'.repeat(Math.max(depth - 1, 0));
      await injectComponent('#footer-mount', `${base}components/footer.html`);
      setupFooter();
    } else if ($('#gys-footer')) {
      setupFooter();
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  /* ── Public API ──────────────────────────────────────────── */
  return { auth, apiFetch, toast, theme, sanitizeHTML, openModal, closeModal, setupModalClose, showPageLoader, $, $$ };

})();