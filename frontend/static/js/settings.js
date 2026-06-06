/* GetYourSauce — settings.js */
document.addEventListener('DOMContentLoaded', () => {

  /* ── Pre-fill account settings from stored user ─────────── */
  const user = GYS.auth.getUser();
  if (user) {
    const set = (id, val) => { const el = document.getElementById(id); if (el && val) el.value = val; };
    set('settingsUsername', user.username);
    set('settingsDisplayName', user.display_name || user.username);
    set('settingsBio', user.bio || '');
    set('settingsEmail', user.email || '');
    set('settingsLocation', user.location || '');
  }

  /* ── Save account ────────────────────────────────────────── */
  document.getElementById('saveAccountBtn')?.addEventListener('click', async () => {
    const username = document.getElementById('settingsUsername')?.value.trim();
    const bio      = document.getElementById('settingsBio')?.value.trim();
    const email    = document.getElementById('settingsEmail')?.value.trim();
    const newPw    = document.getElementById('newPw')?.value;
    const confirmPw= document.getElementById('confirmPw')?.value;

    if (newPw && newPw !== confirmPw) {
      GYS.toast('Passwords do not match.', 'error');
      return;
    }
    if (newPw && newPw.length < 8) {
      GYS.toast('Password must be at least 8 characters.', 'error');
      return;
    }

    try {
      const payload = { username, bio, email };
      if (newPw) payload.password = newPw;
      // In production: await GYS.apiFetch('/users/me', { method: 'PUT', body: JSON.stringify(payload) });
      if (user) { user.username = username; user.bio = bio; GYS.auth.setUser(user); }
      GYS.toast('Account updated successfully!', 'success');
    } catch (err) {
      GYS.toast(err.message || 'Save failed.', 'error');
    }
  });

  /* ── Avatar upload ───────────────────────────────────────── */
  document.getElementById('uploadAvatarBtn')?.addEventListener('click', () => {
    document.getElementById('avatarFileInput')?.click();
  });
  document.getElementById('avatarFileInput')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { GYS.toast('Image must be under 2MB.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const avatar = document.getElementById('settingsAvatar');
      if (avatar) { avatar.style.backgroundImage = `url(${ev.target.result})`; avatar.textContent = ''; }
      GYS.toast('Photo ready. Save to apply.', 'info');
    };
    reader.readAsDataURL(file);
  });

  /* ── Delete account ──────────────────────────────────────── */
  document.getElementById('deleteAccountBtn')?.addEventListener('click', () => {
    GYS.openModal('deleteModal');
    GYS.setupModalClose('deleteModal');
  });
  document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => {
    const input = document.getElementById('deleteConfirmInput')?.value.trim();
    const expected = GYS.auth.getUser()?.username;
    if (input !== expected) { GYS.toast('Username does not match.', 'error'); return; }
    GYS.auth.clear();
    GYS.toast('Account deleted. Goodbye 👋', 'success');
    setTimeout(() => { window.location.href = '/pages/home.html'; }, 1200);
  });

  /* ── Cancel ──────────────────────────────────────────────── */
  document.getElementById('cancelSettingsBtn')?.addEventListener('click', () => {
    window.history.back();
  });

  /* ── Dark mode toggle (general settings) ────────────────── */
  const darkToggle = document.getElementById('darkModeToggle');
  if (darkToggle) {
    darkToggle.checked = GYS.theme.get() === 'dark';
    darkToggle.addEventListener('change', () => {
      GYS.theme.set(darkToggle.checked ? 'dark' : 'light');
    });
  }

  /* ── Save general settings ───────────────────────────────── */
  document.getElementById('saveGeneralBtn')?.addEventListener('click', () => {
    const prefs = {
      publicProfile:  document.getElementById('publicProfile')?.checked,
      publicList:     document.getElementById('publicList')?.checked,
      publicReviews:  document.getElementById('publicReviews')?.checked,
      notifFollow:    document.getElementById('notifFollow')?.checked,
      notifComment:   document.getElementById('notifComment')?.checked,
      notifReleases:  document.getElementById('notifReleases')?.checked,
      fontSize:       document.getElementById('fontSizeSelect')?.value,
    };
    localStorage.setItem('gys_prefs', JSON.stringify(prefs));
    GYS.toast('Settings saved!', 'success');
  });

  /* ── Load saved general prefs ────────────────────────────── */
  try {
    const prefs = JSON.parse(localStorage.getItem('gys_prefs') || '{}');
    const setCheck = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined) el.checked = val; };
    setCheck('publicProfile', prefs.publicProfile);
    setCheck('publicList',    prefs.publicList);
    setCheck('publicReviews', prefs.publicReviews);
    setCheck('notifFollow',   prefs.notifFollow);
    setCheck('notifComment',  prefs.notifComment);
    setCheck('notifReleases', prefs.notifReleases);
    if (prefs.fontSize) { const el = document.getElementById('fontSizeSelect'); if (el) el.value = prefs.fontSize; }
  } catch {}

  /* ── Export data (stub) ──────────────────────────────────── */
  document.getElementById('exportDataBtn')?.addEventListener('click', () => {
    GYS.toast('Export feature coming soon!', 'info');
  });

});