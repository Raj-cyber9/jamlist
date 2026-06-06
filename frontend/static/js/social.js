/* GetYourSauce — social.js */
document.addEventListener('DOMContentLoaded', () => {
  const feedContainer = document.getElementById('feedContainer');
  const feedStatus    = document.getElementById('feedStatus');
  let   currentFilter = 'all';
  let   page          = 1;

  /* ── Mock posts (replaced by API later) ─────────────────── */
  const MOCK_POSTS = [
    { id:1, username:'vinyl_vampire', avatar:'', time:'2m ago', body:'Just spun the new Arctic Monkeys record for the 4th time. Still discovering new layers. #indierock', likes:14, comments:3, liked:false },
    { id:2, username:'beatdigger99', avatar:'', time:'18m ago', body:'Hot take: Kind of Blue is still the greatest jazz album ever recorded. Change my mind. #jazz', likes:31, comments:7, liked:false, album:{ name:'Kind of Blue', artist:'Miles Davis' } },
    { id:3, username:'riff_lord', avatar:'', time:'1h ago', body:'The production on the new release this week is absolutely insane. Headphones in, world out. #newrelease #electronic', likes:9, comments:1, liked:false },
    { id:4, username:'groovemaster_k', avatar:'', time:'3h ago', body:'Made a new list: "Perfect Albums for Rainy Days" — check it out if you want something melancholy and beautiful. #lists', likes:22, comments:5, liked:false },
    { id:5, username:'crate_digger', avatar:'', time:'5h ago', body:'Found a mint condition copy of Reasonable Doubt at a car boot sale for £2. My hands are literally shaking. #hiphop', likes:47, comments:12, liked:false },
  ];

  function renderPost(post) {
    const initials = post.username.slice(0,2).toUpperCase();
    const albumRef = post.album ? `
      <a class="post-album-ref" href="../pages/exp.html?q=${encodeURIComponent(post.album.name)}">
        <div style="width:44px;height:44px;background:var(--border);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;">💿</div>
        <div class="album-ref-info">
          <div class="album-ref-name">${post.album.name}</div>
          <div class="album-ref-artist">${post.album.artist}</div>
        </div>
      </a>` : '';

    const div = document.createElement('article');
    div.className = 'post-card';
    div.dataset.id = post.id;
    div.innerHTML = `
      <div class="post-header">
        <div class="post-avatar" style="background:var(--title-bg);display:flex;align-items:center;justify-content:center;color:#fff;font-size:16px;">${initials}</div>
        <div class="post-user-info">
          <a class="post-username" href="socialprofile.html?user=${post.username}">@${post.username}</a>
          <div class="post-time">${post.time}</div>
        </div>
        <button class="post-menu-btn" aria-label="Post options">⋯</button>
      </div>
      <div class="post-body">${linkifyTags(post.body)}</div>
      ${albumRef}
      <div class="post-actions">
        <button class="post-action-btn like-btn ${post.liked?'liked':''}" data-id="${post.id}">
          ${post.liked?'❤️':'🤍'} <span class="like-count">${post.likes}</span>
        </button>
        <button class="post-action-btn comment-toggle-btn" data-id="${post.id}">
          💬 <span>${post.comments}</span>
        </button>
        <button class="post-action-btn">🔁 Repost</button>
        <button class="post-action-btn">🔗 Share</button>
      </div>
      <div class="post-comments" id="comments-${post.id}">
        <div class="comment-item">
          <div class="comment-avatar" style="background:var(--border);display:flex;align-items:center;justify-content:center;font-size:12px;">US</div>
          <div class="comment-bubble">
            <div class="comment-user">@user123</div>
            <div class="comment-text">Totally agree with this take 🔥</div>
          </div>
        </div>
        <div class="comment-input-row">
          <input type="text" placeholder="Add a comment…" aria-label="Comment" />
          <button>Send</button>
        </div>
      </div>
    `;

    div.querySelector('.like-btn').addEventListener('click', () => toggleLike(div, post));
    div.querySelector('.comment-toggle-btn').addEventListener('click', () => {
      div.querySelector(`#comments-${post.id}`).classList.toggle('show');
    });
    return div;
  }

  function linkifyTags(text) {
    return text.replace(/#(\w+)/g, '<span class="tag">#$1</span>');
  }

  function toggleLike(card, post) {
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;
    const btn = card.querySelector('.like-btn');
    btn.classList.toggle('liked', post.liked);
    btn.querySelector('.like-count').textContent = post.likes;
    btn.innerHTML = `${post.liked?'❤️':'🤍'} <span class="like-count">${post.likes}</span>`;
  }

  function loadFeed() {
    feedStatus.textContent = '';
    feedContainer.innerHTML = '';
    const posts = MOCK_POSTS;
    if (!posts.length) { feedStatus.textContent = 'No posts yet. Be the first!'; return; }
    posts.forEach(p => feedContainer.appendChild(renderPost(p)));
    document.getElementById('loadMoreBtn').classList.remove('hidden');
  }

  /* ── Compose ─────────────────────────────────────────────── */
  const composeText = document.getElementById('composeText');
  const composeChar = document.getElementById('composeChar');
  composeText?.addEventListener('input', () => {
    const left = 280 - composeText.value.length;
    composeChar.textContent = `${left} left`;
    composeChar.classList.toggle('over', left < 0);
  });

  document.getElementById('postBtn')?.addEventListener('click', () => {
    const text = composeText?.value.trim();
    if (!text) { GYS.toast('Write something first!', 'warning'); return; }
    if (text.length > 280) { GYS.toast('Post too long!', 'error'); return; }
    if (!GYS.auth.isLoggedIn()) { GYS.toast('Log in to post.', 'warning'); return; }
    const newPost = { id: Date.now(), username: GYS.auth.getUser()?.username || 'you', avatar:'', time:'just now', body:text, likes:0, comments:0, liked:false };
    feedContainer.prepend(renderPost(newPost));
    composeText.value = '';
    composeChar.textContent = '280 left';
    GYS.toast('Posted!', 'success');
  });

  /* ── Filters ─────────────────────────────────────────────── */
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      loadFeed();
    });
  });

  /* ── Who to follow ───────────────────────────────────────── */
  const mockUsers = [
    { username:'vinyl_vampire', bio:'Vinyl collector & critic' },
    { username:'beatdigger99',  bio:'Jazz & soul enthusiast' },
    { username:'riff_lord',     bio:'Metal never dies 🤘' },
  ];
  const wtf = document.getElementById('whoToFollow');
  if (wtf) {
    wtf.innerHTML = mockUsers.map(u => `
      <div class="who-to-follow-item">
        <div class="follow-avatar" style="background:var(--title-bg);display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;">${u.username.slice(0,2).toUpperCase()}</div>
        <div class="follow-info">
          <div class="follow-name">@${u.username}</div>
          <div class="follow-meta">${u.bio}</div>
        </div>
        <button class="follow-btn" data-user="${u.username}">Follow</button>
      </div>`).join('');

    wtf.querySelectorAll('.follow-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const following = btn.classList.toggle('following');
        btn.textContent = following ? 'Following' : 'Follow';
      });
    });
  }

  loadFeed();
});