/* NAVALNYCRAFT — интерактив одностраничника: без библиотек и сборщиков. */
(() => {
  'use strict';

  const CONFIG = window.NC_CONFIG || {};
  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const API_BASE = String(CONFIG.apiBase || '').replace(/\/+$/, '');

  const state = {
    server: null,
    toastTimer: null
  };

  const $ = (selector, scope = doc) => scope.querySelector(selector);
  const $$ = (selector, scope = doc) => Array.from(scope.querySelectorAll(selector));

  /* ---------- Тост ---------- */

  function showToast(message) {
    const toast = $('#toast');
    const text = $('#toastText');
    if (!toast || !text) return;

    text.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  /* ---------- Копирование IP ---------- */

  function getAddress() {
    if (state.server && state.server.address) return state.server.address;
    if (CONFIG.ip) return String(CONFIG.ip);
    const node = $('[data-server="address"]');
    return node ? node.textContent.trim() : '';
  }

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (_) {
        /* пробуем запасной способ ниже */
      }
    }

    const area = doc.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.select();

    let ok = false;
    try {
      ok = doc.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function bindCopyButtons() {
    $$('[data-copy-ip]').forEach((button) => {
      button.addEventListener('click', async () => {
        const address = getAddress();
        const ok = await copyText(address);

        if (!ok) {
          showToast('Не получилось скопировать — выделите IP вручную');
          return;
        }

        showToast(`IP скопирован: ${address}`);

        if (button.classList.contains('copy-btn')) {
          button.classList.add('is-copied');
          window.setTimeout(() => button.classList.remove('is-copied'), 1800);
        }
      });
    });
  }

  /* ---------- Данные сервера из C# API ---------- */

  function setDiscordLinks(url) {
    if (!url) return;
    $$('[data-discord-link]').forEach((link) => {
      link.href = url;
    });
  }

  function applyServerInfo(server) {
    if (!server || typeof server !== 'object') return;

    state.server = server;

    const progress = Number.isFinite(Number(server.progressPercent))
      ? Math.max(0, Math.min(100, Math.round(Number(server.progressPercent))))
      : 0;

    const values = {
      name: server.name,
      address: server.address,
      ip: server.ip,
      port: server.port != null ? String(server.port) : '',
      version: server.version,
      edition: server.edition,
      modsLabel: server.modsLabel,
      modpack: server.modpack,
      modes: server.modes,
      statusLabel: server.statusLabel,
      launchNote: server.launchNote
    };

    $$('[data-server]').forEach((node) => {
      const key = node.getAttribute('data-server');
      if (key && Object.prototype.hasOwnProperty.call(values, key) && values[key] != null) {
        node.textContent = String(values[key]);
      }
    });

    $$('[data-progress-bar]').forEach((bar) => {
      bar.style.width = `${progress}%`;
    });

    $$('[data-progress-label]').forEach((label) => {
      label.textContent = `${progress}%`;
    });

    $$('[data-progress-track]').forEach((track) => {
      track.setAttribute('aria-valuenow', String(progress));
    });

    if (!CONFIG.discordUrl) {
      setDiscordLinks(server.discordUrl);
    }
  }

  async function loadServerInfo() {
    if (CONFIG.discordUrl) {
      setDiscordLinks(CONFIG.discordUrl);
    }

    if (!/^https?:$/.test(window.location.protocol)) return;

    try {
      const response = await fetch(`${API_BASE}/api/server`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });

      if (!response.ok) return;

      const data = await response.json();
      if (data && typeof data.address === 'string') {
        applyServerInfo(data);
      }
    } catch (_) {
      /* Статическая версия без API — оставляем значения из HTML. */
    }
  }

  /* ---------- Карта сервера (BlueMap) ---------- */

  function initServerMap() {
    const widget = document.querySelector('#map .mapapp');
    if (!widget) return;

    const raw = String(CONFIG.mapUrl || '').trim();
    if (!raw) return;

    let url;
    try {
      url = new URL(raw, window.location.href);
    } catch (_) {
      return;
    }
    if (!/^https?:$/.test(url.protocol)) return;

    const viewport = widget.querySelector('.mapapp__viewport');
    if (!viewport) return;

    const frame = doc.createElement('iframe');
    frame.className = 'mapapp__frame';
    frame.src = url.href;
    frame.title = 'Карта мира NAVALNYCRAFT';
    frame.loading = 'lazy';
    frame.allowFullscreen = true;
    frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    viewport.appendChild(frame);
    viewport.classList.add('is-live');

    const soon = widget.querySelector('.mapapp__soon');
    if (soon) {
      soon.innerHTML = '<i aria-hidden="true"></i>Онлайн';
      soon.classList.add('is-live');
    }

    const label = widget.querySelector('.mapapp__label-text');
    if (label) label.textContent = 'Карта мира · онлайн';

    const bar = widget.querySelector('.mapapp__bar');
    if (bar) {
      const open = doc.createElement('a');
      open.className = 'mapapp__open';
      open.href = url.href;
      open.target = '_blank';
      open.rel = 'noopener noreferrer';
      open.innerHTML = 'Во весь экран <span aria-hidden="true">↗</span>';
      bar.appendChild(open);
    }
  }

  /* ---------- Пауза анимаций вне экрана и в свёрнутой вкладке ---------- */

  function initAnimationPause() {
    if (reduceMotion) return;

    const targets = $$('.hero, .ticker, .mapapp');
    if (targets.length && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-anim-paused', !entry.isIntersecting);
          });
        },
        { rootMargin: '80px 0px' }
      );
      targets.forEach((item) => observer.observe(item));
    }

    doc.addEventListener('visibilitychange', () => {
      root.classList.toggle('is-anim-paused', doc.hidden);
    });
  }

  /* ---------- Мобильное меню ---------- */

  function initMobileNav() {
    const toggle = $('#navToggle');
    const panel = $('#mobileNav');
    if (!toggle || !panel) return;

    const setOpen = (open, returnFocus = false) => {
      panel.hidden = !open;
      toggle.classList.toggle('is-active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      doc.body.classList.toggle('nav-open', open);

      if (open) {
        const firstLink = $('a', panel);
        if (firstLink) firstLink.focus({ preventScroll: true });
      } else if (returnFocus) {
        toggle.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener('click', () => setOpen(panel.hidden));

    $$('a', panel).forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.hidden) {
        setOpen(false, true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080 && !panel.hidden) {
        setOpen(false);
      }
    });
  }

  /* ---------- Шапка при скролле ---------- */

  function initHeaderScroll() {
    const header = $('#siteHeader');
    if (!header) return;

    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- Появление блоков и активный пункт меню ---------- */

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.12 }
    );

    items.forEach((item) => observer.observe(item));
  }

  function initActiveNav() {
    const links = $$('.nav__link');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const map = new Map();
    links.forEach((link) => {
      const id = link.getAttribute('href');
      const section = id && id.startsWith('#') ? $(id) : null;
      if (section) map.set(section, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = map.get(entry.target);
          if (!link) return;
          if (entry.isIntersecting) {
            links.forEach((item) => item.classList.toggle('is-active', item === link));
          } else if (link.classList.contains('is-active')) {
            link.classList.remove('is-active');
          }
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );

    map.forEach((_link, section) => observer.observe(section));
  }

  /* ---------- FAQ: открыт только один пункт ---------- */

  function initFaq() {
    doc.addEventListener(
      'toggle',
      (event) => {
        const item = event.target;
        if (!(item instanceof HTMLDetailsElement) || !item.open) return;

        $$('.faq-item').forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      },
      true
    );
  }

  /* ---------- Год в подвале ---------- */

  function initYear() {
    const year = String(new Date().getFullYear());
    $$('[data-year]').forEach((node) => {
      node.textContent = year;
    });
  }

  /* ---------- Старт ---------- */

  bindCopyButtons();
  initServerMap();
  initAnimationPause();
  initMobileNav();
  initHeaderScroll();
  initReveal();
  initActiveNav();
  initFaq();
  initYear();
  loadServerInfo();

  /* На случай, если в разметке остался класс no-js без скрипта в head. */
  if (root.classList.contains('no-js')) {
    root.classList.remove('no-js');
    root.classList.add('js');
  }
})();
