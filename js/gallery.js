/* ================================================================
   INTERACTIVE PHOTO SLIDESHOW — gallery.html only
   -----------------------------------------------------------
   EDIT DI SINI: ganti "src" dan "caption" tiap foto di array
   `photos` di bawah ini.
================================================================= */
const photos = [
  {
    src: "photos/Photo1.jpg",
    caption: "Still one of my favorite pictures of you. I could stare at this smile all day."
  },
  {
    src: "photos/Photo2.jpg",
    caption: "You have no idea how happy I get When you send me your PHOTOS."
  },
  {
    src: "photos/Photo3.jpg",
    caption: "Every time I miss you a little extra, I end up coming back to photos like this."
  },
  {
    src: "photos/Photo4.png",
    caption: "It is genuinely unfair how cute you look without even trying."
  },
  {
    src: "photos/Photo5.jpg",
    caption: "I can't wait for the day I get to see this smile in person instead of through a screen."
  }
];

const photoEl = document.getElementById('currentPhoto');
const captionEl = document.getElementById('currentCaption');
const counterEl = document.getElementById('counter');
const polaroidEl = document.getElementById('polaroid');
const dotsWrap = document.getElementById('dots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const photoStage = document.getElementById('photoStage');
const lightboxOverlay = document.getElementById('lightboxOverlay');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

let currentIndex = 0;
let isAnimating = false;

const tilts = ['-3deg', '2deg', '-1.5deg', '3deg', '-2deg'];

function renderSlide(newIndex) {
  if (isAnimating || newIndex === currentIndex) return;
  isAnimating = true;

  photoEl.classList.add('is-transitioning');
  captionEl.classList.add('is-transitioning');

  setTimeout(() => {
    currentIndex = newIndex;
    const data = photos[currentIndex];

    let revealed = false;
    function revealSlide() {
      if (revealed) return;
      revealed = true;
      requestAnimationFrame(() => {
        photoEl.classList.remove('is-transitioning');
        captionEl.classList.remove('is-transitioning');
        isAnimating = false;
      });
    }

    captionEl.textContent = data.caption;
    counterEl.textContent = `photo ${currentIndex + 1} of ${photos.length}`;
    polaroidEl.style.setProperty('--tilt', tilts[currentIndex % tilts.length]);

    dotsWrap.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });

    if (lightboxOverlay && lightboxOverlay.classList.contains('open')) {
      lightboxImg.src = data.src;
      lightboxImg.alt = "favorite photo " + (currentIndex + 1);
      if (lightboxCaption) lightboxCaption.textContent = data.caption;
    }

    photoEl.onload = revealSlide;
    photoEl.onerror = revealSlide;
    photoEl.alt = "favorite photo " + (currentIndex + 1);
    photoEl.src = data.src;

    if (photoEl.complete) {
      revealSlide();
    } else {
      setTimeout(revealSlide, 800);
    }
  }, 400);
}

function goNext() {
  renderSlide((currentIndex + 1) % photos.length);
}

function goPrev() {
  renderSlide((currentIndex - 1 + photos.length) % photos.length);
}

nextBtn.addEventListener('click', goNext);
prevBtn.addEventListener('click', goPrev);

dotsWrap.querySelectorAll('.dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    renderSlide(parseInt(dot.dataset.index, 10));
  });
});

document.addEventListener('keydown', (e) => {
  if (document.body.classList.contains('site-locked')) return;
  if (e.key === 'Escape' && lightboxOverlay && lightboxOverlay.classList.contains('open')) {
    closeLightbox();
    return;
  }
  if (e.key === 'ArrowRight') goNext();
  if (e.key === 'ArrowLeft') goPrev();
});

let touchStartX = 0;
let didSwipe = false;
photoStage.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
  didSwipe = false;
}, { passive: true });

photoStage.addEventListener('touchend', (e) => {
  const touchEndX = e.changedTouches[0].screenX;
  const delta = touchEndX - touchStartX;
  if (Math.abs(delta) > 40) {
    didSwipe = true;
    if (delta < 0) goNext();
    else goPrev();
  }
}, { passive: true });

function openLightbox() {
  if (!lightboxOverlay) return;
  const data = photos[currentIndex];
  lightboxImg.src = data.src;
  lightboxImg.alt = photoEl.alt;
  if (lightboxCaption) lightboxCaption.textContent = data.caption;
  lightboxOverlay.classList.add('open');
}

function closeLightbox() {
  if (!lightboxOverlay) return;
  lightboxOverlay.classList.remove('open');
}

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightboxOverlay) {
  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });
}

polaroidEl.addEventListener('click', (e) => {
  if (didSwipe) {
    didSwipe = false;
    return;
  }

  const rect = polaroidEl.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const heart = document.createElement('span');
  heart.className = 'mini-heart';
  heart.textContent = ['💖', '💕', '✨', '🩷'][Math.floor(Math.random() * 4)];
  heart.style.left = x + 'px';
  heart.style.top = y + 'px';
  polaroidEl.appendChild(heart);

  setTimeout(() => heart.remove(), 1000);
  openLightbox();
});

polaroidEl.style.setProperty('--tilt', tilts[0]);

// Ensure the first slide always matches photos[0] on initial load
if (photoEl && photos[0] && photoEl.getAttribute('src') !== photos[0].src) {
  photoEl.src = photos[0].src;
}

// Preload all gallery slides immediately so every photo appears instantly on first view
photos.forEach((item) => {
  const preload = new Image();
  preload.decoding = 'async';
  preload.src = item.src;
});
