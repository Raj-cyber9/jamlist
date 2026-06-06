/* GetYourSauce — music.js */
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const input  = document.getElementById('exploreInput');
  if (input && params.get('q')) { input.value = params.get('q'); search(params.get('q')); }

  document.getElementById('exploreBtn')?.addEventListener('click', () => search(input?.value.trim()));
  input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') search(input.value.trim()); });

  const MOCK_DB = [
    { id:1, title:'OK Computer',  artist:'Radiohead', year:1997, genre:'Rock', icon:'🎸', rating:5, desc:'A landmark in alternative rock exploring technology and alienation.', tracks:['Airbag','Paranoid Android','Subterranean Homesick Alien','Exit Music','Let Down','Karma Police','Fitter Happier','Electioneering','Climbing Up the Walls','No Surprises','Lucky','The Tourist'] },
    { id:2, title:'To Pimp a Butterfly', artist:'Kendrick Lamar', year:2015, genre:'Hip-Hop', icon:'🎤', rating:5, desc:'A complex, sprawling jazz-rap meditation on Black identity.', tracks:['Wesley\'s Theory','For Free?','King Kunta','Institutionalized','These Walls','u','Alright','For Sale?','Momma','Hood Politics','How Much a Dollar Cost','Complexion','The Blacker the Berry','You Ain\'t Gotta Lie','i','Mortal Man'] },
    { id:3, title:'Kind of Blue', artist:'Miles Davis', year:1959, genre:'Jazz', icon:'🎷', rating:5, desc:'The best-selling jazz album of all time. Modal jazz perfection.', tracks:['So What','Freddie Freeloader','Blue in Green','All Blues','Flamenco Sketches'] },
    { id:4, title:'Rumours', artist:'Fleetwood Mac', year:1977, genre:'Pop/Rock', icon:'🎵', rating:5, desc:'One of the best-selling albums of all time, recorded during band turmoil.', tracks:['Second Hand News','Dreams','Never Going Back Again','Don\'t Stop','Go Your Own Way','Songbird','The Chain','You Make Loving Fun','I Don\'t Want to Know','Oh Daddy','Gold Dust Woman'] },
    { id:5, title:'Illmatic', artist:'Nas', year:1994, genre:'Hip-Hop', icon:'🎤', rating:5, desc:'A perfectly crafted debut and cornerstone of East Coast hip-hop.', tracks:['The Genesis','N.Y. State of Mind','One Love','The Doc\'s da Name','Half Time','Memory Lane','One Love','One Time 4 Your Mind','The World Is Yours','Represent'] },
    { id:6, title:'Homework', artist:'Daft Punk', year:1997, genre:'Electronic', icon:'🎛️', rating:4, desc:'The debut that defined French house music and dance culture.', tracks:['Daftendirekt','WDPK 83.7 FM','Revolution 909','Da Funk','Phoenix','Fresh','Around the World','Rollin & Scratchin','Teachers','High Fidelity','Filter','Ay Ay Ay','Funk Ad'] },
    { id:7, title:'Purple Rain', artist:'Prince', year:1984, genre:'Pop/Rock', icon:'🎵', rating:5, desc:'Genre-defying masterwork blending rock, funk, R&B, and pop.', tracks:['Let\'s Go Crazy','Take Me with U','The Beautiful Ones','Computer Blue','Darling Nikki','When Doves Cry','I Would Die 4 U','Baby I\'m a Star','Purple Rain'] },
    { id:8, title:'Master of Puppets', artist:'Metallica', year:1986, genre:'Metal', icon:'🤘', rating:5, desc:'The pinnacle of thrash metal and one of the greatest metal albums ever.', tracks:['Battery','Master of Puppets','The Thing That Should Not Be','Welcome Home','Disposable Heroes','Leper Messiah','Orion','Damage Inc.'] },
  ];

  const ARTISTS = [
    { name:'Radiohead',       genre:'Rock',       albums:9,  icon:'🎸' },
    { name:'Kendrick Lamar',  genre:'Hip-Hop',    albums:6,  icon:'🎤' },
    { name:'Miles Davis',     genre:'Jazz',       albums:42, icon:'🎷' },
    { name:'Fleetwood Mac',   genre:'Pop/Rock',   albums:17, icon:'🎵' },
    { name:'Daft Punk',       genre:'Electronic', albums:4,  icon:'🎛️' },
  ];

  function search(q) {
    if (!q) return;
    document.getElementById('exploreStatus').textContent = `Results for "${q}"`;
    document.getElementById('emptyState')?.classList.add('hidden');

    const albums  = MOCK_DB.filter(a => a.title.toLowerCase().includes(q.toLowerCase()) || a.artist.toLowerCase().includes(q.toLowerCase()));
    const artists = ARTISTS.filter(a => a.name.toLowerCase().includes(q.toLowerCase()));

    renderAlbums(albums);
    renderArtists(artists);

    if (!albums.length && !artists.length) {
      document.getElementById('emptyState')?.classList.remove('hidden');
    }
  }

  function renderAlbums(albums) {
    const el = document.getElementById('albumResults');
    if (!el) return;
    if (!albums.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<div class="result-section-title">💿 Albums</div>
      <div class="albums-grid">${albums.map(a => `
        <div class="album-card" data-id="${a.id}" role="button" tabindex="0" aria-label="${a.title} by ${a.artist}">
          <div class="album-card-cover">${a.icon}</div>
          <div class="album-card-info">
            <div class="album-card-title">${a.title}</div>
            <div class="album-card-artist">${a.artist}</div>
            <div class="album-card-year">${a.year} · ${a.genre}</div>
            <div class="album-card-rating">${'⭐'.repeat(a.rating)}</div>
          </div>
        </div>`).join('')}
      </div>`;

    el.querySelectorAll('.album-card').forEach(card => {
      const handler = () => openAlbum(parseInt(card.dataset.id));
      card.addEventListener('click', handler);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter') handler(); });
    });
  }

  function renderArtists(artists) {
    const el = document.getElementById('artistResults');
    if (!el) return;
    if (!artists.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<div class="result-section-title">🎤 Artists</div>` +
      artists.map(a => `
        <div class="artist-card">
          <div class="artist-avatar">${a.icon}</div>
          <div class="artist-info">
            <div class="artist-name">${a.name}</div>
            <div class="artist-meta">${a.genre} · ${a.albums} albums</div>
          </div>
          <button class="btn btn-outline btn-sm" style="margin-left:auto;">View →</button>
        </div>`).join('');
  }

  function openAlbum(id) {
    const a = MOCK_DB.find(x => x.id === id);
    if (!a) return;
    document.getElementById('albumModalTitle').textContent = a.title;
    document.getElementById('modalArtist').textContent     = a.artist;
    document.getElementById('modalMeta').textContent       = `${a.year} · ${a.genre}`;
    document.getElementById('modalCover').textContent      = a.icon;
    document.getElementById('modalDesc').textContent       = a.desc;
    document.getElementById('modalRating').innerHTML       = '⭐'.repeat(a.rating) + '☆'.repeat(5 - a.rating);
    document.getElementById('modalTracklist').innerHTML    = a.tracks.map((t, i) =>
      `<li><span>${i+1}. ${t}</span><span class="track-duration">${Math.floor(Math.random()*3+2)}:${String(Math.floor(Math.random()*60)).padStart(2,'0')}</span></li>`
    ).join('');
    GYS.openModal('albumModal');
    GYS.setupModalClose('albumModal');
  }

  document.getElementById('addToListBtn')?.addEventListener('click', () => {
    if (!GYS.auth.isLoggedIn()) { GYS.toast('Log in to save albums.', 'warning'); return; }
    GYS.toast('Added to your list! 🎵', 'success');
  });
});