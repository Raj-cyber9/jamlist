/* ============================================================
   GetYourSauce — home.js
   Handles: slideshow, news feed (RSS), stats counter, search.
   Depends on main.js (GYS global).
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Slideshow ─────────────────────────────────────────── */
  (() => {
    const slides   = [...document.querySelectorAll('.slide')];
    const dots     = [...document.querySelectorAll('.slide-dots span')];
    const wrap     = document.querySelector('.slideshow-wrap');
    if (!slides.length) return;

    let current = 0;
    let timer   = null;

    function goTo(i) {
      slides[current].classList.remove('active');
      dots[current]?.classList.remove('active');
      current = (i + slides.length) % slides.length;
      slides[current].classList.add('active');
      dots[current]?.classList.add('active');
    }

    function startAuto() {
      timer = setInterval(() => goTo(current + 1), 4500);
    }
    function stopAuto() { clearInterval(timer); }

    document.getElementById('nextSlide')?.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });
    document.getElementById('prevSlide')?.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });

    dots.forEach((d, i) => d.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); }));

    wrap?.addEventListener('mouseenter', stopAuto);
    wrap?.addEventListener('mouseleave', startAuto);

    // Touch swipe
    let touchStartX = 0;
    wrap?.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    wrap?.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) { stopAuto(); goTo(current + (diff > 0 ? 1 : -1)); startAuto(); }
    });

    goTo(0);
    startAuto();
  })();

  /* ── Stats counter (fetched from API, fallback to static) ── */
  async function loadStats() {
    const defaults = { albums: 1240, artists: 380, users: 5200 };
    try {
      const data = await GYS.apiFetch('/stats');
      document.getElementById('statAlbums').textContent  = (data.albums  || defaults.albums).toLocaleString();
      document.getElementById('statArtists').textContent = (data.artists || defaults.artists).toLocaleString();
      document.getElementById('statUsers').textContent   = (data.users   || defaults.users).toLocaleString();
    } catch {
      document.getElementById('statAlbums').textContent  = defaults.albums.toLocaleString();
      document.getElementById('statArtists').textContent = defaults.artists.toLocaleString();
      document.getElementById('statUsers').textContent   = defaults.users.toLocaleString();
    }
  }
  loadStats();

  /* ── News feed (NME RSS via rss2json) ────────────────────── */
  const newsContainer = document.getElementById('news-container');
  const newsStatus    = document.getElementById('news-status');

  const modal      = document.getElementById('news-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalImg   = document.getElementById('modal-img');
  const modalBody  = document.getElementById('modal-body');
  const modalLink  = document.getElementById('modal-link');

  function openNewsModal(item) {
    modalTitle.textContent  = item.title || 'Article';
    modalImg.src            = item.enclosure?.link || item.thumbnail || '';
    modalImg.alt            = item.title || '';
    modalBody.innerHTML     = GYS.sanitizeHTML(item.description || item.contentSnippet || 'No preview available.');
    modalLink.href          = item.link || '#';
    GYS.openModal('news-modal');
  }

  GYS.setupModalClose('news-modal');

  async function fetchNews() {
    if (!newsStatus || !newsContainer) return;
    newsStatus.textContent = 'Loading latest music news…';
    newsContainer.innerHTML = '';

    const rssUrl = encodeURIComponent('https://www.nme.com/news/music/feed');
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`;

    try {
      const res = await fetch(apiUrl);
      if (!res.ok) throw new Error('Feed unavailable');
      const data = await res.json();
      if (!data?.items?.length) throw new Error('No items');

      newsStatus.textContent = '';

      data.items.slice(0, 9).forEach(item => {
        const imgSrc = item.enclosure?.link
          || item.thumbnail
          || (item.description?.match(/<img[^>]+src="([^"]+)"/)?.[1])
          || 'https://placehold.co/400x210/2e3b55/fff?text=No+Image';

        const card = document.createElement('article');
        card.className = 'news-card card';
        card.tabIndex  = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', item.title || 'News article');
        card.innerHTML = `
          <img src="${imgSrc}" loading="lazy" alt="${item.title || ''}" />
          <div class="news-card-body">
            <div class="news-card-title">${item.title || 'Untitled'}</div>
            <div class="news-card-date">${item.pubDate ? new Date(item.pubDate).toLocaleDateString() : ''}</div>
          </div>
        `;
        card.addEventListener('click', () => openNewsModal(item));
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter') openNewsModal(item); });
        newsContainer.appendChild(card);
      });
    } catch (err) {
      console.error('News fetch error:', err);
      newsStatus.textContent = 'Unable to load news right now. Try again later.';
    }
  }

  fetchNews();
  setInterval(fetchNews, 10 * 60 * 1000); // refresh every 10 min

  /* ── Hero search ─────────────────────────────────────────── */
  document.getElementById('heroSearchBtn')?.addEventListener('click', () => {
    const q = document.getElementById('heroSearch')?.value.trim();
    if (q) window.location.href = `/pages/exp.html?q=${encodeURIComponent(q)}`;
  });
  document.getElementById('heroSearch')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('heroSearchBtn')?.click();
  });

});