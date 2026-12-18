const title = document.querySelector('#typed');
if (title && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const phrase = title.textContent;
  title.textContent = '';
  let index = 0;
  const timer = window.setInterval(() => {
    title.textContent = phrase.slice(0, ++index);
    if (index >= phrase.length) window.clearInterval(timer);
  }, 85);
}

for (const video of document.querySelectorAll('.roller video')) {
  const button = video.parentElement.querySelector('button');
  let automatic = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
  let visible = false;
  button.hidden = false;
  function update() {
    button.textContent = video.paused ? '▶' : 'Ⅱ';
    button.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
  }
  function sync() {
    if (!visible || document.hidden || !automatic) video.pause();
    else video.play().catch(update);
  }
  video.addEventListener('play', update);
  video.addEventListener('pause', update);
  button.addEventListener('click', () => {
    automatic = video.paused;
    visible = true;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(video);
  }
}

window.Tawk_API = window.Tawk_API || {};
window.Tawk_LoadStart = new Date();
(() => {
  const api = window.Tawk_API;
  let pending = false, failed = false, timer;
  const fallback = () => {
    pending = false;
    clearTimeout(timer);
    let box = document.getElementById('chatFallback');
    if (!box) {
      box = document.createElement('dialog');
      box.id = 'chatFallback';
      box.setAttribute('aria-label','Contact the workshop');
      box.innerHTML = '<strong>Chat couldn’t load</strong><p>You can still reach the workshop by phone or WhatsApp.</p><a href="tel:+35621466111">Call 2146 6111</a> · <a href="https://wa.me/35679655577" target="_blank" rel="noopener noreferrer">WhatsApp Daniel</a><form method="dialog"><button class="button">Close</button></form>';
      document.body.append(box);
    }
    if (!box.open) box.showModal();
  };
  function openChat() {
    clearTimeout(timer);
    if (typeof api.maximize === 'function') {
      pending = false;
      try { api.maximize(); } catch { fallback(); }
    } else if (failed) fallback();
    else { pending = true; timer = setTimeout(fallback, 9000); }
  }
  api.onLoad = () => { if (pending) openChat(); };
  document.querySelectorAll('[data-chat]').forEach(link => link.addEventListener('click', e => {
    e.preventDefault();
    openChat();
  }));
  function loadWidget() {
    const widget = document.createElement('script');
    widget.async = true;
    widget.src = 'https://embed.tawk.to/6b1aecaea176bc43c45ceed9/1k9gip335';
    widget.charset = 'UTF-8';
    widget.setAttribute('crossorigin','*');
    widget.onerror = () => { failed = true; if (pending) fallback(); };
    document.head.append(widget);
  }
  if (document.readyState === 'complete') setTimeout(loadWidget, 3000);
  else window.addEventListener('load', () => setTimeout(loadWidget, 3000), { once: true });
})();

// A single accessible full-screen gallery for the photos on each page.
(() => {
  const photos = [...document.querySelectorAll('main img')].filter(photo => !photo.closest('.hero, .services .cards'));
  if (!photos.length) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'photoViewer';
  viewer.setAttribute('aria-label', 'Photo gallery');
  viewer.innerHTML = `
    <img class="viewerImage" alt="">
    <button class="viewerClose" type="button" aria-label="Close photo gallery" title="Close (Esc)">×</button>
    <button class="viewerPrev" type="button" aria-label="Previous photo" title="Previous (←)">‹</button>
    <button class="viewerNext" type="button" aria-label="Next photo" title="Next (→)">›</button>
    <div class="viewerCaption" aria-live="polite"><span class="viewerText"></span><span class="viewerCount"></span></div>`;
  document.body.append(viewer);
  const full = viewer.querySelector('.viewerImage');
  const previous = viewer.querySelector('.viewerPrev');
  const next = viewer.querySelector('.viewerNext');
  const close = viewer.querySelector('.viewerClose');
  let index = 0, trigger, savedOverflow, touchStart;
  const imageURL = photo => {
    const link = photo.closest('a[href]');
    return new URL(link && /\.(?:png|jpe?g|webp|avif)(?:\?|$)/i.test(link.getAttribute('href'))
      ? link.getAttribute('href') : photo.getAttribute('src'), document.baseURI).href;
  };
  function show(i) {
    index = (i + photos.length) % photos.length;
    const photo = photos[index];
    full.src = imageURL(photo);
    full.alt = photo.alt || 'Workshop photo';
    viewer.querySelector('.viewerText').textContent = photo.alt || '';
    viewer.querySelector('.viewerCount').textContent = `${index + 1} of ${photos.length}`;
    previous.hidden = next.hidden = photos.length < 2;
  }
  function open(i, from) {
    trigger = from;
    savedOverflow = document.documentElement.style.overflow;
    show(i);
    viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
    close.focus();
  }
  photos.forEach((photo, i) => {
    const link = photo.closest('a[href]');
    if (link && /\.(?:png|jpe?g|webp|avif)(?:\?|$)/i.test(link.getAttribute('href'))) {
      link.setAttribute('aria-label', `View photo: ${photo.alt || 'workshop image'}`);
      link.addEventListener('click', event => { event.preventDefault(); open(i, link); });
    } else {
      photo.tabIndex = 0;
      photo.setAttribute('role', 'button');
      photo.setAttribute('aria-label', `View photo: ${photo.alt || 'workshop image'}`);
      photo.addEventListener('click', () => open(i, photo));
      photo.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(i, photo); }
      });
    }
  });
  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
  });
  viewer.addEventListener('touchstart', event => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', event => {
    if (touchStart === undefined) return;
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 55) show(index + (distance < 0 ? 1 : -1));
    touchStart = undefined;
  }, { passive: true });
  viewer.addEventListener('close', () => {
    document.documentElement.style.overflow = savedOverflow;
    full.removeAttribute('src');
    trigger?.focus();
  });
})();
