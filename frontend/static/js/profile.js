/* GetYourSauce — profile.js */
document.addEventListener('DOMContentLoaded', () => {
  const params   = new URLSearchParams(window.location.search);
  const isOwnProfile = !params.get('user');
  const username = params.get('user') || GYS.auth.getUser()?.username || 'You';

  /* ── Populate header ─────────────────────────────────────── */
  const mockUser = {
    name: isOwnProfile ? (GYS.auth.getUser()?.username || 'Your Name') : username,
    handle: '@' + username,
    bio: 'Music lover. Vinyl collector. Always looking for the next great album.',
    reviews: 42, followers: 138, following: 77, albums: 93,
  };

  document.getElementById('profileName')?.textContent && (document.getElementById('profileName').textContent = mockUser.name);
  document.getElementById('profileHandle')?.textContent && (document.getElementById('profileHandle').textContent = mockUser.handle);
  document.getElementById('profileBio')?.textContent && (document.getElementById('profileBio').textContent = mockUser.bio);
  document.getElementById('statReviews')?.textContent && (document.getElementById('statReviews').textContent = mockUser.reviews);
  document.getElementById('statFollowers')?.textContent && (document.getElementById('statFollowers').textContent = mockUser.followers);
  document.getElementById('statFollowing')?.textContent && (document.getElementById('statFollowing').textContent = mockUser.following);
  document.getElementById('statAlbums')?.textContent && (document.getElementById('statAlbums').textContent = mockUser.albums);

  /* ── Tabs ────────────────────────────────────────────────── */
  document.querySelectorAll('.profile-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.profile-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected','true');
      const panel = document.getElementById(`tab-${tab.dataset.tab}`);
      panel?.classList.add('active');
      loadTabContent(tab.dataset.tab);
    });
  });

  /* ── Mock album data ─────────────────────────────────────── */
  const MOCK_ALBUMS = [
    { title:'OK Computer', artist:'Radiohead' },
    { title:'To Pimp a Butterfly', artist:'Kendrick Lamar' },
    { title:'Kind of Blue', artist:'Miles Davis' },
    { title:'Rumours', artist:'Fleetwood Mac' },
    { title:'Purple Rain', artist:'Prince' },
    { title:'Nevermind', artist:'Nirvana' },
  ];

  const MOCK_REVIEWS = [
    { title:'OK Computer', artist:'Radiohead', rating:5, text:'A masterpiece of anxiety and alienation. Every track hits differently.', date:'2 days ago' },
    { title:'Kind of Blue', artist:'Miles Davis', rating:5, text:'The greatest jazz record ever made. Timeless.', date:'1 week ago' },
  ];

  function renderAlbumGrid(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = MOCK_ALBUMS.map(a => `
      <a class="profile-album-card" href="exp.html?q=${encodeURIComponent(a.title)}">
        <div style="width:100%;aspect-ratio:1;background:var(--title-bg);display:flex;align-items:center;justify-content:center;font-size:40px;">💿</div>
        <div class="album-info">
          <div class="album-title">${a.title}</div>
          <div class="album-artist">${a.artist}</div>
        </div>
      </a>`).join('');
  }

  function renderReviews(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = MOCK_REVIEWS.map(r => `
      <div class="review-item">
        <div style="width:64px;height:64px;background:var(--title-bg);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;">💿</div>
        <div class="review-item-body">
          <div class="review-item-title">${r.title}</div>
          <div class="review-item-artist">${r.artist}</div>
          <div class="star-rating">${'⭐'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
          <div class="review-item-text">${r.text}</div>
          <div class="review-item-meta">${r.date}</div>
        </div>
      </div>`).join('');
  }

  function loadTabContent(tab) {
    if (tab === 'mylist' || tab === 'list') renderAlbumGrid(isOwnProfile ? 'myAlbumGrid' : 'userAlbumGrid');
    if (tab === 'reviews') renderReviews(isOwnProfile ? 'myReviewsList' : 'userReviewsList');
  }

  /* ── Follow button (other profile) ──────────────────────── */
  const followBtn = document.getElementById('followBtn');
  if (followBtn) {
    followBtn.addEventListener('click', () => {
      const following = followBtn.classList.toggle('btn-primary');
      followBtn.textContent = following ? '+ Follow' : '✓ Following';
      followBtn.classList.toggle('btn-outline', !following);
    });
  }

  /* ── Share profile ────────────────────────────────────────── */
  document.getElementById('shareProfileBtn')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(window.location.href);
    GYS.toast('Profile link copied!', 'success');
  });

  // Load initial tab
  loadTabContent(isOwnProfile ? 'mylist' : 'list');
});