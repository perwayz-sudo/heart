(function() {
  const qs = (sel, el=document) => el.querySelector(sel);
  const qsa = (sel, el=document) => Array.from(el.querySelectorAll(sel));

  const LS = {
    intro: 'loveapp:intro', // { name, bg }
    memories: 'loveapp:memories', // [ { id, date, title, note, photoDataUrl } ]
    journal: 'loveapp:journal', // [ { id, text, isPublic, ts } ]
    secret: 'loveapp:secret', // { code, message }
    dreams: 'loveapp:dreams', // [ { id, text, done } ]
    customNoteByDay: 'loveapp:customNoteByDay', // { yyyy-mm-dd: text }
  };

  const state = {
    playlist: [
      { title: 'Soft Breeze', url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_0b3cb01a96.mp3?filename=soft-breeze-143152.mp3' },
      { title: 'Tenderness', url: 'https://cdn.pixabay.com/download/audio/2021/09/07/audio_26fba56a48.mp3?filename=tenderness-11062.mp3' },
      { title: 'Romantic', url: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_0806dbe2c4.mp3?filename=romantic-141746.mp3' },
    ],
    currentTrackIndex: 0,
  };

  function loadLS(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  }
  function saveLS(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

  // Landing: hearts and personalization
  function setupHearts() {
    const layer = qs('.hearts-layer');
    if (!layer) return;
    const count = 28;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      const left = Math.random() * 100;
      const delay = Math.random() * 6;
      const duration = 8 + Math.random() * 8;
      h.style.left = left + '%';
      h.style.bottom = (-10 - Math.random() * 20) + 'px';
      h.style.animationDuration = duration + 's';
      h.style.animationDelay = delay + 's';
      h.style.opacity = String(0.5 + Math.random() * 0.5);
      layer.appendChild(h);
    }
    // Recycle hearts
    layer.addEventListener('animationend', (e) => {
      const el = e.target;
      if (el.classList.contains('heart')) {
        el.style.animation = 'none';
        // reset
        el.style.left = (Math.random() * 100) + '%';
        el.style.bottom = (-10 - Math.random() * 20) + 'px';
        el.style.animationDuration = (8 + Math.random() * 8) + 's';
        el.style.animationDelay = (Math.random() * 6) + 's';
        requestAnimationFrame(() => { el.style.animation = ''; });
      }
    });
  }

  function initIntro() {
    const intro = loadLS(LS.intro, { name: 'Love', bg: '' });
    const landing = qs('#landing');
    const nameInput = qs('#loveNameInput');
    const nameDisplay = qs('#loveNameDisplay');
    const nameFooter = qs('#loveNameFooter');
    const upload = qs('#bgUpload');
    const save = qs('#saveIntro');

    function applyIntro() {
      nameDisplay.textContent = intro.name || 'Love';
      nameFooter.textContent = intro.name || 'you';
      if (intro.bg) landing.style.backgroundImage = `url(${intro.bg})`;
    }
    applyIntro();
    if (nameInput) nameInput.value = intro.name || '';

    save?.addEventListener('click', () => {
      intro.name = nameInput.value.trim() || 'Love';
      saveLS(LS.intro, intro);
      applyIntro();
    });

    upload?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        intro.bg = String(reader.result);
        saveLS(LS.intro, intro);
        applyIntro();
      };
      reader.readAsDataURL(file);
    });
  }

  // Daily Quote
  const QUOTES = [
    'Every love story is beautiful, but ours is my favorite.',
    'You are my sun, my moon, and all my stars.',
    'I still fall for you every day.',
    'In a sea of people, my eyes will always search for you.',
    'Home is wherever I’m with you.',
    'I love you more than yesterday, but less than tomorrow.',
    'You are my today and all of my tomorrows.',
  ];

  function initDaily() {
    const quoteEl = qs('#dailyQuote');
    const refresh = qs('#refreshQuote');
    const customInput = qs('#customTodayNote');
    const dayKey = new Date().toISOString().slice(0,10);
    const map = loadLS(LS.customNoteByDay, {});

    function setQuote(text) { if (quoteEl) quoteEl.textContent = text; }

    if (map[dayKey]) setQuote(map[dayKey]);
    else setQuote(QUOTES[new Date().getDate() % QUOTES.length]);

    refresh?.addEventListener('click', () => {
      const next = QUOTES[Math.floor(Math.random()*QUOTES.length)];
      setQuote(next);
    });

    customInput?.addEventListener('change', () => {
      const val = customInput.value.trim();
      if (val) map[dayKey] = val; else delete map[dayKey];
      saveLS(LS.customNoteByDay, map);
      if (val) setQuote(val);
    });
  }

  // Music Player
  function initMusic() {
    const audio = qs('#audio');
    const title = qs('#trackTitle');
    const playBtn = qs('#playPause');
    const prevBtn = qs('#prevTrack');
    const nextBtn = qs('#nextTrack');
    const seek = qs('#seek');

    function loadTrack(i) {
      state.currentTrackIndex = (i + state.playlist.length) % state.playlist.length;
      const track = state.playlist[state.currentTrackIndex];
      if (title) title.textContent = track.title;
      audio.src = track.url;
      audio.play().catch(()=>{});
      if (playBtn) playBtn.textContent = '⏸';
    }

    playBtn?.addEventListener('click', () => {
      if (audio.paused) { audio.play(); playBtn.textContent = '⏸'; }
      else { audio.pause(); playBtn.textContent = '▶'; }
    });
    prevBtn?.addEventListener('click', () => loadTrack(state.currentTrackIndex - 1));
    nextBtn?.addEventListener('click', () => loadTrack(state.currentTrackIndex + 1));

    audio.addEventListener('timeupdate', () => {
      if (!audio.duration) return;
      seek.value = String(Math.floor((audio.currentTime / audio.duration) * 100));
    });
    seek?.addEventListener('input', () => {
      if (!audio.duration) return;
      const pct = Number(seek.value) / 100;
      audio.currentTime = pct * audio.duration;
    });
    audio.addEventListener('ended', () => nextBtn?.click());

    if (state.playlist.length) loadTrack(0);
  }

  // Memories Timeline
  function renderTimeline(items) {
    const list = qs('#timeline');
    if (!list) return;
    list.innerHTML = '';
    const sorted = [...items].sort((a,b) => (a.date||'').localeCompare(b.date));
    for (const m of sorted) {
      const li = document.createElement('li');
      li.className = 'timeline-item';
      li.innerHTML = `
        <div class="date">${m.date || ''}</div>
        <div class="content">
          <div class="title">${escapeHtml(m.title)}</div>
          <div class="note">${escapeHtml(m.note)}</div>
          ${m.photoDataUrl ? `<img src="${m.photoDataUrl}" alt="memory photo" />` : ''}
          <div class="actions">
            <button class="btn subtle" data-act="del" data-id="${m.id}">Delete</button>
          </div>
        </div>`;
      list.appendChild(li);
    }
    list.addEventListener('click', (e) => {
      const t = e.target;
      if (t.matches('button[data-act="del"]')) {
        const id = t.getAttribute('data-id');
        const items = loadLS(LS.memories, []);
        const next = items.filter(x => x.id !== id);
        saveLS(LS.memories, next);
        renderTimeline(next);
      }
    }, { once: true });
  }

  function initMemories() {
    const form = qs('#memoryForm');
    const list = loadLS(LS.memories, []);
    renderTimeline(list);

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const obj = {
        id: uid(),
        date: fd.get('date') || '',
        title: String(fd.get('title') || ''),
        note: String(fd.get('note') || ''),
        photoDataUrl: '',
      };
      const file = fd.get('photo');
      if (file && file instanceof File && file.size > 0) {
        obj.photoDataUrl = await fileToDataUrl(file);
      }
      const items = loadLS(LS.memories, []);
      items.push(obj);
      saveLS(LS.memories, items);
      form.reset();
      renderTimeline(items);
    });

    qs('#exportMemories')?.addEventListener('click', () => {
      const items = loadLS(LS.memories, []);
      const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'memories.json'; a.click();
      URL.revokeObjectURL(url);
    });

    qs('#importMemories')?.addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = 'application/json';
      input.onchange = async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        const text = await file.text();
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            saveLS(LS.memories, parsed);
            renderTimeline(parsed);
          }
        } catch {}
      };
      input.click();
    });
  }

  // Journal
  function renderJournal(items) {
    const pubEl = qs('#publicNotes');
    const privEl = qs('#privateNotes');
    if (!pubEl || !privEl) return;
    pubEl.innerHTML = ''; privEl.innerHTML = '';
    const sorted = [...items].sort((a,b) => b.ts - a.ts);
    for (const n of sorted) {
      const host = n.isPublic ? pubEl : privEl;
      const card = document.createElement('div');
      card.className = 'note-card';
      const time = new Date(n.ts).toLocaleString();
      card.innerHTML = `
        <div class="note-text">${escapeHtml(n.text)}</div>
        <div class="note-meta">
          <span>${n.isPublic ? 'Public' : 'Private'} • ${time}</span>
          <span>
            <button class="icon-btn" data-act="del" data-id="${n.id}">Delete</button>
          </span>
        </div>`;
      host.appendChild(card);
    }
    function clickHandler(e) {
      const t = e.target;
      if (t.matches('button[data-act="del"]')) {
        const id = t.getAttribute('data-id');
        const items = loadLS(LS.journal, []);
        const next = items.filter(x => x.id !== id);
        saveLS(LS.journal, next);
        renderJournal(next);
      }
    }
    pubEl.addEventListener('click', clickHandler, { once: true });
    privEl.addEventListener('click', clickHandler, { once: true });
  }

  function initJournal() {
    const form = qs('#journalForm');
    const items = loadLS(LS.journal, []);
    renderJournal(items);
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const text = String(fd.get('text') || '').trim();
      const isPublic = fd.get('isPublic') === 'on';
      if (!text) return;
      const items = loadLS(LS.journal, []);
      items.push({ id: uid(), text, isPublic, ts: Date.now() });
      saveLS(LS.journal, items);
      form.reset();
      renderJournal(items);
    });
  }

  // Secret unlock
  function initSecret() {
    const form = qs('#secretForm');
    const input = qs('#secretCodeInput');
    const content = qs('#secretContent');
    const msgEl = qs('#secretMessage');
    const editBtn = qs('#editSecret');
    const lockBtn = qs('#lockSecret');
    const setBtn = qs('#setCodeBtn');

    const data = loadLS(LS.secret, { code: 'forever', message: msgEl?.textContent || '' });
    if (!data.message && msgEl) data.message = msgEl.textContent;
    if (msgEl) msgEl.textContent = data.message;
    hide(content);

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value;
      if (val === data.code) show(content); else { hide(content); alert('Wrong code'); }
      input.value = '';
    });
    editBtn?.addEventListener('click', () => {
      const next = prompt('Edit secret message:', data.message || '') || '';
      data.message = next;
      saveLS(LS.secret, data);
      if (msgEl) msgEl.textContent = next;
    });
    lockBtn?.addEventListener('click', () => hide(content));
    setBtn?.addEventListener('click', () => {
      const next = prompt('Set/change secret code:', data.code || '') || '';
      if (next) {
        data.code = next;
        saveLS(LS.secret, data);
        alert('Code updated.');
      }
    });
  }

  // Dreams
  function renderDreams(items) {
    const ul = qs('#dreamList');
    ul.innerHTML = '';
    for (const d of items) {
      const li = document.createElement('li');
      li.className = 'dream-item' + (d.done ? ' completed' : '');
      li.innerHTML = `
        <input type="checkbox" data-act="toggle" data-id="${d.id}" ${d.done ? 'checked' : ''} />
        <div class="text">${escapeHtml(d.text)}</div>
        <button class="icon-btn" data-act="del" data-id="${d.id}">✕</button>`;
      ul.appendChild(li);
    }
    ul.addEventListener('click', (e) => {
      const t = e.target;
      if (t.matches('button[data-act="del"]')) {
        const id = t.getAttribute('data-id');
        const items = loadLS(LS.dreams, []);
        saveLS(LS.dreams, items.filter(x => x.id !== id));
        renderDreams(loadLS(LS.dreams, []));
      }
    }, { once: true });
    ul.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('input[type="checkbox"][data-act="toggle"]')) {
        const id = t.getAttribute('data-id');
        const items = loadLS(LS.dreams, []);
        const d = items.find(x => x.id === id);
        if (d) d.done = !d.done;
        saveLS(LS.dreams, items);
        renderDreams(items);
      }
    }, { once: true });
  }

  function initDreams() {
    const form = qs('#dreamForm');
    const clearBtn = qs('#clearCompleted');
    const items = loadLS(LS.dreams, []);
    renderDreams(items);

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const text = String(fd.get('text') || '').trim();
      if (!text) return;
      const items = loadLS(LS.dreams, []);
      items.push({ id: uid(), text, done: false });
      saveLS(LS.dreams, items);
      form.reset();
      renderDreams(items);
    });
    clearBtn?.addEventListener('click', () => {
      const items = loadLS(LS.dreams, []);
      saveLS(LS.dreams, items.filter(x => !x.done));
      renderDreams(loadLS(LS.dreams, []));
    });
  }

  // Utils
  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  function show(el) { if (el) el.classList.remove('hidden'); }
  function hide(el) { if (el) el.classList.add('hidden'); }
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    setupHearts();
    initIntro();
    initDaily();
    initMusic();
    initMemories();
    initJournal();
    initSecret();
    initDreams();
  });
})();

