/* GetYourSauce — ranking.js */
document.addEventListener('DOMContentLoaded', () => {
  const ALBUMS = [
    { rank:1, title:'To Pimp a Butterfly', artist:'Kendrick Lamar', year:2015, score:'9.8', trend:'up',   icon:'🎤' },
    { rank:2, title:'OK Computer',          artist:'Radiohead',       year:1997, score:'9.7', trend:'same', icon:'🎸' },
    { rank:3, title:'Kind of Blue',         artist:'Miles Davis',     year:1959, score:'9.6', trend:'up',   icon:'🎷' },
    { rank:4, title:'The Dark Side of the Moon', artist:'Pink Floyd', year:1973, score:'9.5', trend:'down', icon:'🎸' },
    { rank:5, title:'Illmatic',             artist:'Nas',             year:1994, score:'9.4', trend:'up',   icon:'🎤' },
    { rank:6, title:'Rumours',              artist:'Fleetwood Mac',   year:1977, score:'9.3', trend:'same', icon:'🎵' },
    { rank:7, title:'Purple Rain',          artist:'Prince',          year:1984, score:'9.2', trend:'up',   icon:'🎵' },
    { rank:8, title:'Nevermind',            artist:'Nirvana',         year:1991, score:'9.1', trend:'down', icon:'🎸' },
    { rank:9, title:'Homework',             artist:'Daft Punk',       year:1997, score:'9.0', trend:'same', icon:'🎛️' },
    { rank:10,title:'Abbey Road',           artist:'The Beatles',     year:1969, score:'9.0', trend:'up',   icon:'🎸' },
  ];

  const TREND_ICON = { up:'▲', down:'▼', same:'—' };

  function renderPodium() {
    const podium = document.getElementById('rankingPodium');
    if (!podium) return;
    const top3 = ALBUMS.slice(0,3);
    const order = [top3[1], top3[0], top3[2]]; // 2nd, 1st, 3rd
    podium.innerHTML = order.map(a => `
      <a class="podium-item rank-${a.rank}" href="exp.html?q=${encodeURIComponent(a.title)}">
        <div class="podium-rank">${a.rank === 1 ? '🥇' : a.rank === 2 ? '🥈' : '🥉'}</div>
        <div class="podium-cover">${a.icon}</div>
        <div class="podium-title">${a.title}</div>
        <div class="podium-artist">${a.artist}</div>
        <div class="rank-score">${a.score}</div>
      </a>`).join('');
  }

  function renderList() {
    const list = document.getElementById('rankingList');
    if (!list) return;
    list.innerHTML = ALBUMS.slice(3).map(a => `
      <a class="ranking-row" href="exp.html?q=${encodeURIComponent(a.title)}">
        <div class="rank-num">${a.rank}</div>
        <div class="rank-cover">${a.icon}</div>
        <div class="rank-info">
          <div class="rank-title">${a.title}</div>
          <div class="rank-artist">${a.artist} · ${a.year}</div>
        </div>
        <div class="rank-score">${a.score}</div>
        <div class="rank-trend ${a.trend}">${TREND_ICON[a.trend]}</div>
      </a>`).join('');
  }

  document.querySelectorAll('.filter-btn[data-period]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn[data-period]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // In production: re-fetch from API with period param
      renderPodium(); renderList();
    });
  });

  renderPodium();
  renderList();
});