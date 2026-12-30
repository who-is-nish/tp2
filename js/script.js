/* ================================================================
   UNLOCK COUNTDOWN GATE — mengunci seluruh website sampai 31 Des
   -----------------------------------------------------------
   EDIT DI SINI: ubah tanggal buka kunci di `UNLOCK_DATE`.
   Format: new Date(tahun, bulanIndex0, tanggal, jam, menit, detik)
   Catatan: bulan 11 = Desember (karena Januari = 0).
================================================================ */
const UNLOCK_DATE = new Date(2026, 11, 30, 0, 0, 0);
const MUSIC_STORAGE_KEY = 'bgMusicState';
const UNLOCK_ENTERED_KEY = 'surpriseEntered';
const DEDICATION_POPUP_KEY = 'showSongDedication';

function showSongDedicationPopup() {
  if (document.getElementById('songDedicationOverlay')) return;

  const overlay = document.createElement('div');
  overlay.id = 'songDedicationOverlay';
  overlay.className = 'dedication-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'dedicationHeading');
  overlay.innerHTML = `
    <div class="dedication-card">
      <h2 class="dedication-heading" id="dedicationHeading">Jini Chini says</h2>
      <p class="dedication-text">I relate this song to you 💖</p>
      <button type="button" class="nav-btn dedication-btn" id="dedicationOkBtn">Okay</button>
    </div>
  `;
  document.body.appendChild(overlay);

  const okBtn = document.getElementById('dedicationOkBtn');

  function closePopup() {
    overlay.classList.remove('open');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => overlay.remove(), 350);
  }

  function onKey(e) {
    if (e.key === 'Escape') closePopup();
  }

  okBtn.addEventListener('click', closePopup);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePopup();
  });
  document.addEventListener('keydown', onKey);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.classList.add('open');
      okBtn.focus();
    });
  });
}

function isFirstPage() {
  return /(?:^|\/)(?:index\.html)?$/i.test(window.location.pathname);
}

function isSiteUnlocked() {
  return Date.now() >= UNLOCK_DATE.getTime();
}

function hasEnteredSurprise() {
  try {
    return sessionStorage.getItem(UNLOCK_ENTERED_KEY) === '1';
  } catch {
    return false;
  }
}

let unlockCallbacks = [];
function onSiteUnlocked(cb) {
  if (isSiteUnlocked() && hasEnteredSurprise() && !document.body.classList.contains('site-locked')) {
    cb();
  } else {
    unlockCallbacks.push(cb);
  }
}

(function initUnlockGate() {
  // Even after the deadline passes, show the ready button on the very first visit
  // of a session so clicking it unlocks browser audio playback cleanly.
  if (isSiteUnlocked() && hasEnteredSurprise()) return;

  document.body.classList.add('site-locked');

  const formattedDate = UNLOCK_DATE.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  const formattedTime = UNLOCK_DATE.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  });

  const gate = document.createElement('section');
  gate.id = 'unlock-gate';
  gate.className = 'unlock-gate';
  gate.setAttribute('aria-live', 'polite');
  gate.innerHTML = `
    <div class="unlock-card">
      <div class="unlock-badge" aria-hidden="true">🎀</div>
      <p class="unlock-tag">Countdown to your day ✨</p>
      <h1 class="unlock-title">A surprise is waiting for <span>you</span> 💖</h1>
      <p class="unlock-subtitle">No peeking yet! Something special is tucked inside for you.</p>

      <div class="countdown-grid" role="timer" aria-label="Countdown to December 31">
        <div class="countdown-unit">
          <span class="countdown-value" id="cdDays">00</span>
          <span class="countdown-label">days</span>
        </div>
        <div class="countdown-unit">
          <span class="countdown-value" id="cdHours">00</span>
          <span class="countdown-label">hours</span>
        </div>
        <div class="countdown-unit">
          <span class="countdown-value" id="cdMinutes">00</span>
          <span class="countdown-label">mins</span>
        </div>
        <div class="countdown-unit">
          <span class="countdown-value" id="cdSeconds">00</span>
          <span class="countdown-label">secs</span>
        </div>
      </div>

      <p class="unlock-date-pill" id="unlockDatePill">Opens on ${formattedDate} at ${formattedTime} 💌</p>
      <button type="button" class="nav-btn unlock-enter-btn" id="unlockEnterBtn" hidden>Open your surprise 💖</button>
    </div>
  `;
  document.body.appendChild(gate);

  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMinutes');
  const secsEl = document.getElementById('cdSeconds');
  const badgeEl = gate.querySelector('.unlock-badge');
  const tagEl = gate.querySelector('.unlock-tag');
  const titleEl = gate.querySelector('.unlock-title');
  const subtitleEl = gate.querySelector('.unlock-subtitle');
  const datePillEl = document.getElementById('unlockDatePill');
  const enterBtn = document.getElementById('unlockEnterBtn');

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  let ticker = null;
  let timerFinished = false;

  enterBtn.addEventListener('click', () => {
    enterBtn.disabled = true;

    try {
      sessionStorage.setItem(UNLOCK_ENTERED_KEY, '1');
      sessionStorage.setItem(DEDICATION_POPUP_KEY, '1');
      sessionStorage.setItem(MUSIC_STORAGE_KEY, JSON.stringify({
        playing: true,
        time: 0
      }));
    } catch { }

    if (typeof bgMusic !== 'undefined') {
      if (bgMusic.readyState >= 1) {
        bgMusic.currentTime = 0;
      }
      bgMusic.play().then(() => {
        if (typeof removeAutoplayHint === 'function') removeAutoplayHint();
        if (typeof setMusicUI === 'function') setMusicUI(true);
        if (typeof saveMusicState === 'function') saveMusicState();
      }).catch(() => {
        if (typeof setMusicUI === 'function') setMusicUI(false);
        if (typeof attachGestureAutoplay === 'function') attachGestureAutoplay();
      });
    }

    gate.classList.add('unlocking');

    if (!isFirstPage()) {
      if (typeof window.GateFireworks !== 'undefined') {
        setTimeout(() => window.GateFireworks.stop(), 450);
      }
      document.body.classList.add('blur-out');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 450);
      return;
    }

    document.body.classList.remove('site-locked');

    unlockCallbacks.forEach((cb) => cb());
    unlockCallbacks = [];

    setTimeout(() => {
      if (typeof window.GateFireworks !== 'undefined') {
        window.GateFireworks.stop();
      }
      gate.remove();
    }, 650);

    try {
      if (sessionStorage.getItem(DEDICATION_POPUP_KEY) === '1') {
        sessionStorage.removeItem(DEDICATION_POPUP_KEY);
        setTimeout(showSongDedicationPopup, 480);
      }
    } catch { }
  });

  function showUnlockButton() {
    if (timerFinished) return;
    timerFinished = true;
    clearInterval(ticker);

    daysEl.textContent = '00';
    hoursEl.textContent = '00';
    minsEl.textContent = '00';
    secsEl.textContent = '00';

    if (badgeEl) badgeEl.textContent = '🎂';
    if (tagEl) tagEl.textContent = 'Happy birthday ✨';
    if (titleEl) titleEl.innerHTML = 'Your surprise is <span>ready</span> 💖';
    if (subtitleEl) subtitleEl.textContent = 'Tap below to open your gift and start our song.';
    if (datePillEl) datePillEl.hidden = true;

    enterBtn.hidden = false;

    if (typeof window.GateFireworks !== 'undefined') {
      window.GateFireworks.start(gate);
    } else {
      gate.dataset.fireworksPending = '1';
      if (!document.querySelector('script[src="js/fireworks.js"]')) {
        const fwScript = document.createElement('script');
        fwScript.src = 'js/fireworks.js';
        fwScript.defer = true;
        document.body.appendChild(fwScript);
      }
    }
  }

  function updateCountdown() {
    const diffMs = UNLOCK_DATE.getTime() - Date.now();
    if (diffMs <= 0) {
      showUnlockButton();
      return;
    }

    const totalSeconds = Math.ceil(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad2(days);
    hoursEl.textContent = pad2(hours);
    minsEl.textContent = pad2(minutes);
    secsEl.textContent = pad2(seconds);
  }

  updateCountdown();
  ticker = setInterval(updateCountdown, 250);
})();

/* ================================================================
   PAGE-TO-PAGE BLUR TRANSITION — jalan di SEMUA halaman
================================================================= */
(function () {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.remove('blur-in-start');
    });
  });
})();

document.body.addEventListener('click', function (e) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  const link = e.target.closest('a');
  if (!link || link.target === '_blank') return;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('http')) return;

  e.preventDefault();
  document.body.classList.add('blur-out');
  if (typeof saveMusicState === 'function') saveMusicState();
  setTimeout(() => { window.location.href = href; }, 550);
});

/* ================================================================
   HER LITTLE NOTE — tombol catatan kecil yang bisa diedit
   -----------------------------------------------------------
   Jalan di SEMUA halaman. Disimpan pakai localStorage (BUKAN
   sessionStorage), jadi tetap ada walau browser ditutup total.
================================================================= */
const NOTE_STORAGE_KEY = 'gfNoteContent';
// EDIT THESE WITH YOUR CONTACT DETAILS:
// WHATSAPP_NUMBER: digits with country code, e.g. '919876543210' (leave '' to pick contact in WhatsApp)
// CONTACT_EMAIL: your email address, e.g. 'you@example.com' (leave '' to pick recipient in mail app)
const WHATSAPP_NUMBER = '+91 9426233075';
const CONTACT_EMAIL = 'nish6557@gmail.com';

let noteBtn = document.getElementById('noteBtn');
if (!noteBtn) {
  noteBtn = document.createElement('button');
  noteBtn.type = 'button';
  noteBtn.id = 'noteBtn';
  noteBtn.className = 'note-btn';
  noteBtn.setAttribute('aria-label', 'Write a little note');
  noteBtn.setAttribute('aria-haspopup', 'dialog');
  noteBtn.setAttribute('aria-expanded', 'false');
  noteBtn.setAttribute('aria-controls', 'noteOverlay');
  noteBtn.title = 'Write a little note';
  noteBtn.innerHTML = '<span class="note-icon" aria-hidden="true">📝</span>';
  document.body.appendChild(noteBtn);
}

let noteOverlay = document.getElementById('noteOverlay');
if (!noteOverlay) {
  noteOverlay = document.createElement('div');
  noteOverlay.id = 'noteOverlay';
  noteOverlay.className = 'note-overlay';
  noteOverlay.setAttribute('aria-hidden', 'true');
  noteOverlay.innerHTML = `
    <div class="note-paper" id="notePaper" role="dialog" aria-modal="true" aria-labelledby="noteTitle" aria-describedby="noteHint">
      <button type="button" class="note-close" id="noteClose" aria-label="Close note">✕</button>
      <h3 class="note-title" id="noteTitle">Just for you to fill in 💌</h3>
      <p class="note-hint" id="noteHint">Write anything you want to tell me, or add things to our wish list for the future~</p>
      <label for="noteTextarea" class="sr-only">Your note or wish list</label>
      <textarea id="noteTextarea" class="note-textarea" placeholder="Dear... I wanted to say..."></textarea>
      <div class="note-footer">
        <div class="note-actions">
          <button type="button" class="note-action-btn whatsapp" id="noteSendWhatsApp">Send on WhatsApp 💬</button>
          <button type="button" class="note-action-btn email" id="noteSendEmail">Send via Email 💌</button>
          <button type="button" class="note-action-btn copy" id="noteCopyBtn">Copy 📋</button>
        </div>
        <span class="note-saved" id="noteSaved" role="status" aria-live="polite">Saved ✓</span>
      </div>
    </div>
  `;
  document.body.appendChild(noteOverlay);
}

const notePaper = document.getElementById('notePaper');
const noteTextarea = document.getElementById('noteTextarea');
const noteClose = document.getElementById('noteClose');
const noteSavedTag = document.getElementById('noteSaved');
const noteSendWhatsApp = document.getElementById('noteSendWhatsApp');
const noteSendEmail = document.getElementById('noteSendEmail');
const noteCopyBtn = document.getElementById('noteCopyBtn');

noteTextarea.value = localStorage.getItem(NOTE_STORAGE_KEY) || '';

let noteStatusTimeout = null;
function showNoteStatus(message) {
  clearTimeout(noteStatusTimeout);
  noteSavedTag.textContent = message;
  noteSavedTag.classList.add('show');
  noteStatusTimeout = setTimeout(() => {
    noteSavedTag.classList.remove('show');
  }, 1800);
}

function persistNoteNow() {
  localStorage.setItem(NOTE_STORAGE_KEY, noteTextarea.value);
}

let lastNoteTrigger = null;

function openNote() {
  lastNoteTrigger = document.activeElement;
  noteOverlay.classList.add('open');
  noteOverlay.setAttribute('aria-hidden', 'false');
  noteBtn.setAttribute('aria-expanded', 'true');
  setTimeout(() => noteTextarea.focus(), 200);
}

function closeNote() {
  noteOverlay.classList.remove('open');
  noteOverlay.setAttribute('aria-hidden', 'true');
  noteBtn.setAttribute('aria-expanded', 'false');
  if (lastNoteTrigger && typeof lastNoteTrigger.focus === 'function') {
    lastNoteTrigger.focus();
  }
}

noteBtn.addEventListener('click', openNote);
noteClose.addEventListener('click', closeNote);

noteOverlay.addEventListener('click', (e) => {
  if (e.target === noteOverlay) closeNote();
});

document.addEventListener('keydown', (e) => {
  if (!noteOverlay.classList.contains('open')) return;

  if (e.key === 'Escape') {
    closeNote();
    return;
  }

  if (e.key === 'Tab' && notePaper) {
    const focusable = Array.from(
      notePaper.querySelectorAll('button:not([disabled]), textarea:not([disabled])')
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

let noteSaveTimeout = null;
noteTextarea.addEventListener('input', () => {
  clearTimeout(noteSaveTimeout);
  noteSavedTag.classList.remove('show');
  noteSaveTimeout = setTimeout(() => {
    persistNoteNow();
    showNoteStatus('Saved ✓');
  }, 500);
});

function getValidatedNoteText() {
  const text = noteTextarea.value.trim();
  if (!text) {
    showNoteStatus('Write a little note first 💌');
    noteTextarea.focus();
    return null;
  }
  persistNoteNow();
  return text;
}

if (noteSendWhatsApp) {
  noteSendWhatsApp.addEventListener('click', () => {
    const text = getValidatedNoteText();
    if (!text) return;
    const cleanPhone = WHATSAPP_NUMBER.replace(/\D/g, '');
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showNoteStatus('Opening WhatsApp 💬');
  });
}

if (noteSendEmail) {
  noteSendEmail.addEventListener('click', () => {
    const text = getValidatedNoteText();
    if (!text) return;
    const recipient = CONTACT_EMAIL.trim();
    const subject = encodeURIComponent('A little note from your birthday website 💌');
    const body = encodeURIComponent(text);
    const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${subject}&body=${body}`;
    window.location.href = mailtoUrl;
    showNoteStatus('Opening Email app 💌');
  });
}

if (noteCopyBtn) {
  noteCopyBtn.addEventListener('click', () => {
    const text = getValidatedNoteText();
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showNoteStatus('Copied ✓');
      }).catch(() => {
        noteTextarea.select();
        document.execCommand('copy');
        showNoteStatus('Copied ✓');
      });
    } else {
      noteTextarea.select();
      document.execCommand('copy');
      showNoteStatus('Copied ✓');
    }
  });
}

/* ================================================================
   PERSISTENT BACKGROUND MUSIC — jalan di SEMUA halaman
   -----------------------------------------------------------
   EDIT DI SINI kalau mau ganti file lagu: cukup timpa file
   assets/music.mp3 dengan lagu asli kamu (nama file sama persis).
================================================================= */

let bgMusic = document.getElementById('bgMusic');
if (!bgMusic) {
  bgMusic = document.createElement('audio');
  bgMusic.id = 'bgMusic';
  bgMusic.loop = true;
  bgMusic.preload = 'auto';
  const source = document.createElement('source');
  source.src = 'assets/music.mp3';
  source.type = 'audio/mpeg';
  bgMusic.appendChild(source);
  document.body.appendChild(bgMusic);
}

let musicBtn = document.getElementById('musicBtn');
if (!musicBtn) {
  musicBtn = document.createElement('button');
  musicBtn.id = 'musicBtn';
  musicBtn.className = 'music-btn';
  musicBtn.setAttribute('aria-label', 'play music');
  musicBtn.title = 'play our song';
  musicBtn.innerHTML = '<span class="music-icon">🎵</span>';
  document.body.appendChild(musicBtn);
}

const musicIcon = musicBtn.querySelector('.music-icon');
let noteInterval = null;

function spawnMusicNote() {
  const notes = ['🎵', '🎶', '💫'];
  const note = document.createElement('span');
  note.className = 'music-note';
  note.textContent = notes[Math.floor(Math.random() * notes.length)];
  note.style.setProperty('--drift', (Math.random() * 40 - 20) + 'px');
  musicBtn.appendChild(note);
  setTimeout(() => note.remove(), 1400);
}

function setMusicUI(isPlaying) {
  musicBtn.classList.toggle('playing', isPlaying);
  musicIcon.textContent = isPlaying ? '🎶' : '🎵';
  clearInterval(noteInterval);
  if (isPlaying) noteInterval = setInterval(spawnMusicNote, 500);
}

function saveMusicState() {
  sessionStorage.setItem(MUSIC_STORAGE_KEY, JSON.stringify({
    playing: !bgMusic.paused,
    time: bgMusic.currentTime || 0
  }));
}

const savedMusicState = JSON.parse(sessionStorage.getItem(MUSIC_STORAGE_KEY) || 'null');
let autoplayHintEl = null;

function showAutoplayHint() {
  if (autoplayHintEl) return;
  autoplayHintEl = document.createElement('div');
  autoplayHintEl.className = 'music-autoplay-hint';
  autoplayHintEl.textContent = 'Tap anywhere for music 🎵';
  document.body.appendChild(autoplayHintEl);
}

function removeAutoplayHint() {
  if (!autoplayHintEl) return;
  autoplayHintEl.remove();
  autoplayHintEl = null;
}

function attachGestureAutoplay() {
  showAutoplayHint();
  function onFirstGesture(e) {
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
    removeAutoplayHint();
    if (e.target && e.target.closest && e.target.closest('#musicBtn')) return;
    if (!bgMusic.paused) return;
    bgMusic.play().then(() => {
      setMusicUI(true);
      saveMusicState();
    }).catch(() => {
      setMusicUI(false);
    });
  }
  document.addEventListener('pointerdown', onFirstGesture, true);
  document.addEventListener('keydown', onFirstGesture, true);
}

function startMusicAt(targetTime) {
  if (!bgMusic.paused) {
    removeAutoplayHint();
    setMusicUI(true);
    return;
  }
  if (targetTime > 0 && bgMusic.readyState < 1) {
    bgMusic.addEventListener('loadedmetadata', () => startMusicAt(targetTime), { once: true });
    return;
  }
  if (targetTime > 0) {
    bgMusic.currentTime = targetTime;
  }
  bgMusic.play().then(() => {
    removeAutoplayHint();
    setMusicUI(true);
    saveMusicState();
  }).catch(() => {
    setMusicUI(false);
    attachGestureAutoplay();
  });
}

onSiteUnlocked(() => {
  try {
    if (sessionStorage.getItem(DEDICATION_POPUP_KEY) === '1') {
      sessionStorage.removeItem(DEDICATION_POPUP_KEY);
      setTimeout(showSongDedicationPopup, 450);
    }
  } catch { }
  const latestState = JSON.parse(sessionStorage.getItem(MUSIC_STORAGE_KEY) || 'null');
  if (latestState) {
    if (latestState.playing) {
      startMusicAt(latestState.time || 0);
    }
    return;
  }
  if (isFirstPage()) {
    startMusicAt(0);
  }
});

musicBtn.addEventListener('click', () => {
  removeAutoplayHint();
  if (bgMusic.paused) {
    bgMusic.play().then(() => {
      setMusicUI(true);
      saveMusicState();
    }).catch(() => {
      setMusicUI(false);
    });
  } else {
    bgMusic.pause();
    setMusicUI(false);
    saveMusicState();
  }
});

bgMusic.addEventListener('timeupdate', () => {
  if (!bgMusic.paused) saveMusicState();
});

window.addEventListener('beforeunload', () => {
  if (!document.body.classList.contains('site-locked')) {
    saveMusicState();
  }
});

/* ================================================================
   FLOATING HEARTS & STARS BACKGROUND
   Jalan otomatis di SEMUA halaman selama ada
   <div id="floating-bg"></div> di HTML-nya.
================================================================= */
const floatingBg = document.getElementById('floating-bg');
const floatEmojis = ['💖', '✨', '🩷', '💫', '💙', '💜'];

if (floatingBg) {
  function spawnFloaty() {
    if (document.hidden) return;
    const el = document.createElement('div');
    el.className = 'floaty';
    el.textContent = floatEmojis[Math.floor(Math.random() * floatEmojis.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.fontSize = (16 + Math.random() * 18) + 'px';
    const duration = 8 + Math.random() * 8;
    el.style.animationDuration = duration + 's';
    floatingBg.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000);
  }
  setInterval(spawnFloaty, 700);
}

/* ================================================================
   TYPEWRITER EFFECT — hanya jalan di letter.html
   -----------------------------------------------------------
   EDIT DI SINI: ganti isi teks di bawah (letterMessage) untuk
   menulis surat ulang tahunmu sendiri. Pakai \n\n untuk ganti
   paragraf baru.
================================================================= */
const letterMessage =
  `Happy birthday, my favorite person! 💖

I sat here for a while trying to figure out how to put everything I feel about you into one letter. Honestly, I still don't think any screen or paragraph is big enough for it, but since it's your special day, I want to try anyway.

First of all, I just want to celebrate you today. The world genuinely got brighter the day you were born, and I feel so lucky that out of everyone out there, I get to know you, talk to you every day, and love you. You deserve to feel celebrated not just today on December 31st, but every single day of the year.

I know we haven't gotten to meet in person yet, and sometimes the distance can be frustrating when all I want is to be right there celebrating with you. Even through a phone screen, though, you have somehow become my safest place, my favorite notification, and the best part of my ordinary days. You make late-night calls feel way too short, and you give even the dullest weeks something to look forward to.

I also want you to remember something on the days when life feels heavy or exhausting. I see how hard you try, how much you carry quietly, and how deeply you care about the people around you. You are so much stronger than you give yourself credit for. Even on the days when you feel tired or doubt yourself, I will always be in your corner cheering the loudest for you. You never have to go through anything alone anymore, because I am right here, always on your team.

I am so proud of who you are, how far you have come, and everything you are working toward. I hope this new year of your life brings you real peace, big wins, endless laughs, and every single thing you have been quietly wishing for.

Keep smiling that pretty smile, keep being your kind, goofy, wonderful self, and get ready, because we still have so many memories waiting for us once we finally meet.

Happy birthday again, sweetheart. Today is all about you, so celebrate big! 🎂✨💖`;

const letterEl = document.getElementById('letter-text');
const letterBox = letterEl ? letterEl.closest('.letter-box') : null;
const letterChars = Array.from(letterMessage);
let typeIndex = 0;

function formatLetterHtml(text) {
  return text.replace(/\n/g, '<br>');
}

function typeWriter() {
  if (!letterEl) return;

  const isNearBottom = !letterBox || (letterBox.scrollHeight - letterBox.clientHeight - letterBox.scrollTop < 48);

  if (typeIndex < letterChars.length) {
    typeIndex++;
    const chunk = formatLetterHtml(letterChars.slice(0, typeIndex).join(''));
    letterEl.innerHTML = chunk + '<span class="cursor">&nbsp;</span>';
    if (letterBox && isNearBottom) {
      letterBox.scrollTop = letterBox.scrollHeight;
    }
    setTimeout(typeWriter, 18);
  } else {
    letterEl.innerHTML = formatLetterHtml(letterMessage);
    if (letterBox && isNearBottom) {
      letterBox.scrollTop = letterBox.scrollHeight;
    }
  }
}

/* ================================================================
   CONFETTI EXPLOSION — hanya jalan di letter.html
================================================================= */
const canvas = document.getElementById('confetti-canvas');

if (canvas) {
  const ctx = canvas.getContext('2d');
  let confettiPieces = [];
  const confettiColors = ['#ffd6e8', '#ff9fc7', '#d6ecff', '#a8d8ff', '#e6d9ff', '#c7a9ff', '#ffffff'];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function createConfetti() {
    confettiPieces = [];
    const count = 140;
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.5,
        size: 6 + Math.random() * 6,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        speedY: 2 + Math.random() * 3,
        speedX: (Math.random() - 0.5) * 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        shape: Math.random() > 0.5 ? 'circle' : 'rect'
      });
    }
  }

  let confettiActive = false;
  let confettiFrames = 0;
  const maxConfettiFrames = 260;

  function animateConfetti() {
    if (!confettiActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confettiPieces.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      }
      ctx.restore();
    });

    confettiFrames++;
    if (confettiFrames < maxConfettiFrames) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiActive = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function fireConfetti() {
    createConfetti();
    confettiActive = true;
    confettiFrames = 0;
    animateConfetti();
  }

  let letterStarted = false;
  function startLetterCelebration() {
    if (letterStarted) return;
    letterStarted = true;
    typeWriter();
    fireConfetti();
  }

  window.addEventListener('load', () => {
    onSiteUnlocked(startLetterCelebration);
  });
}

/* ================================================================
   SPOTIFY-STYLE SYNCED LYRICS — auto-loaded on ALL pages
================================================================= */
(function loadSyncedLyrics() {
  if (document.querySelector('script[src="js/lyrics.js"]')) return;
  const s = document.createElement('script');
  s.src = 'js/lyrics.js';
  s.defer = true;
  document.body.appendChild(s);
})();
