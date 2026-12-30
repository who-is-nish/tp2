/* ================================================================
   SPOTIFY-STYLE SYNCED TOP LYRICS BAR
   - Embedded SRT timestamps for "Tera Naam Doon" (works over file://)
   - Live rolling 3-line preview + expandable full lyrics drawer
   - Click any lyric line in the drawer to jump to that timestamp
   - Synced seamlessly across all 5 pages via shared #bgMusic element
================================================================ */
(function () {
  'use strict';

  const INSTRUMENTAL_TEXT = '♪ • • • ♪';

  // Exact timestamps parsed from youtube-UVv54QTxyeQ.srt
  const LYRICS = [
    { start: 41.8, end: 45.5, text: 'Koi jaage soye mujh mein' },
    { start: 45.5, end: 48.8, text: 'Meri raatein aur mere din' },
    { start: 48.8, end: 53.0, text: 'Saare khoye usmein' },
    { start: 53.7, end: 57.5, text: 'Koi itna apna laage' },
    { start: 57.5, end: 60.5, text: 'Mera nadaan yeh dil' },
    { start: 60.5, end: 65.6, text: 'Jaise dhadke usmein' },
    { start: 65.6, end: 68.6, text: 'Mujhe jo hua hai' },
    { start: 68.6, end: 71.6, text: 'Iski na dawa hai' },
    { start: 71.6, end: 74.3, text: 'Kisi ne chhua hai dil yeh' },
    { start: 74.3, end: 77.5, text: 'Kiski nazar ka hai asar' },
    { start: 77.5, end: 83.3, text: 'Poochhe jo koi toh tera naam doon' },
    { start: 83.3, end: 89.5, text: 'Poochhe jo koi toh tera naam doon' },
    { start: 89.5, end: 96.0, text: 'Main keh doon sabhi ko ke tera hi hai yeh asar' },
    { start: 96.0, end: 101.8, text: 'Poochhe jo koi toh tera naam doon' },
    { start: 101.8, end: 107.5, text: 'Poochhe jo koi toh tera naam doon' },
    { start: 125.5, end: 129.4, text: 'Koi dastak deke dil pe' },
    { start: 129.4, end: 133.2, text: 'Milne ko aata hai' },
    { start: 133.2, end: 137.3, text: 'Mujh mein reh jaata hai' },
    { start: 137.3, end: 141.4, text: 'Koi qismat jaisa laage' },
    { start: 141.4, end: 144.5, text: 'Khushiyaan in haatho pe' },
    { start: 144.5, end: 149.5, text: 'Likhta hi jaata hai' },
    { start: 149.5, end: 152.6, text: 'Ye kaisi khata hai' },
    { start: 152.6, end: 155.5, text: 'Jiski na saza hai' },
    { start: 155.5, end: 158.3, text: 'Kisi ne chhuwa hai dil yeh' },
    { start: 158.3, end: 161.6, text: 'Kiski dua ka hai asar' },
    { start: 161.6, end: 167.5, text: 'Poochhe jo koi toh tera naam doon' },
    { start: 167.5, end: 173.5, text: 'Poochhe jo koi toh tera naam doon' },
    { start: 186.2, end: 192.0, text: 'Zari wale kaagazon mein lipta hua' },
    { start: 192.0, end: 197.5, text: 'Kitne haseen rangon mein ranga hua' },
    { start: 197.5, end: 203.5, text: 'Yeh kya tohfa khuda ne mujhe hai de diya' },
    { start: 203.5, end: 210.0, text: 'Yeh kya tohfa khuda ne mujhe hai de diya' },
    { start: 212.5, end: 218.5, text: 'Labon se raaz yeh phisal na jaaye' },
    { start: 218.5, end: 224.6, text: 'Labon se raaz yeh phisal na jaaye' },
    { start: 224.6, end: 227.5, text: 'Pighalne laga hai' },
    { start: 227.5, end: 230.5, text: 'Iske liye mera sabar' },
    { start: 230.5, end: 236.5, text: 'Poochhe jo koi toh tera naam doon' },
    { start: 236.5, end: 242.6, text: 'Poochhe jo koi toh tera naam doon' }
  ];

  function ensureStylesheet() {
    if (document.querySelector('link[href="css/lyrics.css"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'css/lyrics.css';
    document.head.appendChild(link);
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function findLyricState(t) {
    let activeIdx = -1;
    let nextIdx = -1;
    let lastPassedIdx = -1;

    for (let i = 0; i < LYRICS.length; i++) {
      const line = LYRICS[i];
      if (t >= line.start && t < line.end) {
        activeIdx = i;
        nextIdx = i + 1 < LYRICS.length ? i + 1 : -1;
        return { activeIdx, prevIdx: i - 1, nextIdx };
      }
      if (t >= line.end) {
        lastPassedIdx = i;
      } else if (nextIdx === -1) {
        nextIdx = i;
        break;
      }
    }

    return { activeIdx: -1, prevIdx: lastPassedIdx, nextIdx };
  }

  function initLyricsUI() {
    const audio = document.getElementById('bgMusic');
    if (!audio || document.getElementById('spotifyLyricsWrap')) return;

    ensureStylesheet();

    const wrap = document.createElement('section');
    wrap.id = 'spotifyLyricsWrap';
    wrap.className = 'spotify-lyrics-wrap';
    wrap.setAttribute('aria-label', 'Synced song lyrics');
    wrap.innerHTML = `
      <button
        type="button"
        class="spotify-lyrics-bar"
        id="spotifyLyricsBar"
        aria-expanded="false"
        aria-controls="spotifyLyricsDrawer"
        title="Tap to expand full synced lyrics"
      >
        <span class="lyrics-eq" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="lyrics-stage" aria-live="polite">
          <span class="lyrics-line-prev" id="lyricsPrev">&nbsp;</span>
          <span class="lyrics-line-current is-instrumental" id="lyricsCurrent">${INSTRUMENTAL_TEXT}</span>
          <span class="lyrics-line-next" id="lyricsNext">${LYRICS[0].text}</span>
        </span>
        <span class="lyrics-chevron" aria-hidden="true">⌄</span>
        <span class="lyrics-progress" aria-hidden="true">
          <span class="lyrics-progress-fill" id="lyricsProgressFill"></span>
        </span>
      </button>

      <div class="spotify-lyrics-drawer" id="spotifyLyricsDrawer" aria-hidden="true">
        <div class="lyrics-drawer-header">
          <span class="lyrics-time-badge" id="lyricsTimeBadge">0:00 / 0:00</span>
        </div>
        <ul class="lyrics-drawer-list" id="lyricsDrawerList"></ul>
      </div>
    `;

    document.body.appendChild(wrap);

    const barBtn = document.getElementById('spotifyLyricsBar');
    const drawer = document.getElementById('spotifyLyricsDrawer');
    const listEl = document.getElementById('lyricsDrawerList');
    const prevEl = document.getElementById('lyricsPrev');
    const currentEl = document.getElementById('lyricsCurrent');
    const nextEl = document.getElementById('lyricsNext');
    const progressFill = document.getElementById('lyricsProgressFill');
    const timeBadge = document.getElementById('lyricsTimeBadge');

    const lineButtons = LYRICS.map((line, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lyrics-drawer-item';
      btn.textContent = line.text;
      btn.addEventListener('click', () => {
        audio.currentTime = line.start;
        if (audio.paused) {
          audio.play().then(() => {
            if (typeof window.setMusicUI === 'function') window.setMusicUI(true);
            if (typeof window.saveMusicState === 'function') window.saveMusicState();
          }).catch(() => { });
        } else if (typeof window.saveMusicState === 'function') {
          window.saveMusicState();
        }
        syncLyrics(true);
      });
      li.appendChild(btn);
      listEl.appendChild(li);
      return btn;
    });

    const isBouquetPage = document.body.classList.contains('bouquet-page');
    let lastCurrentText = '';
    let lastActiveIdx = -999;
    let isOpen = false;
    let textSwapTimer = null;

    function isLeftCardMode() {
      return isBouquetPage && window.innerWidth > 900;
    }

    function setOpen(open, instantScroll) {
      isOpen = open;
      wrap.classList.toggle('is-open', open);
      barBtn.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      if (open) {
        scrollActiveIntoView(Boolean(instantScroll));
      }
    }

    function syncBouquetCardTop() {
      if (!isBouquetPage) return;
      if (!isLeftCardMode()) {
        wrap.style.removeProperty('--lyrics-card-top');
        return;
      }
      const header = document.querySelector('.bouquet-header');
      if (!header) return;
      const bottom = Math.ceil(header.getBoundingClientRect().bottom);
      wrap.style.setProperty('--lyrics-card-top', `${bottom + 16}px`);
    }

    function syncLayoutMode(instant) {
      if (!isBouquetPage) return;
      syncBouquetCardTop();
      if (isLeftCardMode()) {
        setOpen(true, instant);
      } else {
        setOpen(false, instant);
      }
    }

    function scrollActiveIntoView(instant) {
      const targetIdx = lastActiveIdx >= 0 ? lastActiveIdx : Math.max(0, findLyricState(audio.currentTime).nextIdx);
      const targetBtn = lineButtons[targetIdx];
      if (!targetBtn) return;
      const top = targetBtn.offsetTop - listEl.clientHeight * 0.42 + targetBtn.offsetHeight * 0.5;
      listEl.scrollTo({
        top: Math.max(0, top),
        behavior: instant ? 'auto' : 'smooth'
      });
    }

    function updateCurrentText(text, isInstrumental) {
      if (text === lastCurrentText) return;
      lastCurrentText = text;
      clearTimeout(textSwapTimer);
      currentEl.classList.add('is-changing');
      textSwapTimer = setTimeout(() => {
        currentEl.textContent = text;
        currentEl.classList.toggle('is-instrumental', isInstrumental);
        currentEl.classList.remove('is-changing');
      }, 110);
    }

    function syncLyrics(forceScroll) {
      const t = audio.currentTime || 0;
      const dur = audio.duration || 0;
      const pct = dur > 0 ? Math.min(100, (t / dur) * 100) : 0;

      wrap.classList.toggle('is-playing', !audio.paused);
      progressFill.style.width = `${pct.toFixed(2)}%`;
      timeBadge.textContent = `${formatTime(t)} / ${formatTime(dur)}`;

      const { activeIdx, prevIdx, nextIdx } = findLyricState(t);

      const prevText = prevIdx >= 0 ? LYRICS[prevIdx].text : '\u00A0';
      const nextText = nextIdx >= 0 ? LYRICS[nextIdx].text : '\u00A0';
      const isInstrumental = activeIdx === -1;
      const mainText = activeIdx >= 0 ? LYRICS[activeIdx].text : INSTRUMENTAL_TEXT;

      prevEl.textContent = prevText;
      nextEl.textContent = nextText;
      updateCurrentText(mainText, isInstrumental);

      if (activeIdx !== lastActiveIdx || forceScroll) {
        const highlightCutoff = activeIdx >= 0 ? activeIdx : prevIdx;
        lineButtons.forEach((btn, i) => {
          btn.classList.toggle('is-active', i === activeIdx);
          btn.classList.toggle('is-past', activeIdx >= 0 ? i < activeIdx : i <= highlightCutoff);
        });
        lastActiveIdx = activeIdx;
        if (isOpen) {
          scrollActiveIntoView(false);
        }
      }
    }

    barBtn.addEventListener('click', () => setOpen(!isOpen, true));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen && !isLeftCardMode()) {
        setOpen(false);
      }
    });

    document.addEventListener('click', (e) => {
      if (isOpen && !isLeftCardMode() && !wrap.contains(e.target)) {
        setOpen(false);
      }
    });

    if (isBouquetPage) {
      let lastNarrow = window.innerWidth <= 900;

      window.addEventListener('resize', () => {
        const nowNarrow = window.innerWidth <= 900;
        if (nowNarrow !== lastNarrow) {
          lastNarrow = nowNarrow;
          syncLayoutMode(true);
        } else {
          syncBouquetCardTop();
        }
      });

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncBouquetCardTop);
      }

      syncLayoutMode(true);
    }

    audio.addEventListener('timeupdate', () => syncLyrics(false));
    audio.addEventListener('seeked', () => syncLyrics(true));
    audio.addEventListener('play', () => syncLyrics(false));
    audio.addEventListener('pause', () => syncLyrics(false));
    audio.addEventListener('loadedmetadata', () => syncLyrics(false));

    // Smooth visual frame updates while playing so lyrics switch right on the beat
    function tick() {
      if (!audio.paused) {
        syncLyrics(false);
      }
      requestAnimationFrame(tick);
    }

    syncLyrics(true);
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLyricsUI);
  } else {
    initLyricsUI();
  }
})();
