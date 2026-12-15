(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const root = document.documentElement;
  const theme = byId('theme');
  function setTheme(dark) {
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  setTheme(root.dataset.theme === 'dark');
  theme.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    setTheme(dark);
    try {
      localStorage.setItem('han-theme', dark ? 'dark' : 'light');
    } catch {
      // Local file previews can have storage disabled.
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === 'han-theme') setTheme(event.newValue === 'dark');
  });

  const menu = byId('menu');
  const nav = byId('nav');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  function dismissMenu(event) {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) {
      setMenu(false);
    }
  }
  document.addEventListener('click', dismissMenu);
  document.addEventListener('focusin', dismissMenu);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (!menu.offsetWidth) setMenu(false);
  });

  const copy = byId('copy');
  const result = byId('copy-result');
  const email = copy.previousElementSibling;
  let copyTimer;
  copy.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      copied = true;
    } catch {
      // Select the actual address so it can also be copied manually.
      const selection = window.getSelection();
      selection.selectAllChildren(email);
      try {
        copied = document.execCommand('copy');
      } catch {}
      if (copied) selection.removeAllRanges();
    }
    clearTimeout(copyTimer);
    copy.classList.toggle('copied', copied);
    result.textContent = copy.title = copied ? 'Email copied' : 'Email selected. Press Ctrl+C or ⌘C to copy.';
    copyTimer = setTimeout(() => {
      copy.classList.remove('copied');
      result.textContent = '';
      copy.title = copy.getAttribute('aria-label');
    }, 2200);
  });

  const track = document.querySelector('.carousel');
  if (!track) return;

  const header = document.querySelector('.site-head');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => byId(link.hash.slice(1)));
  let active;
  function updateLocation() {
    const marker = header.offsetHeight + Math.min(130, innerHeight * 0.18);
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= marker) index = i;
    });
    if (scrollY + innerHeight >= root.scrollHeight - 2) index = links.length - 1;
    if (active === links[index]) return;
    active = links[index];
    links.forEach(link => link.removeAttribute('aria-current'));
    active.setAttribute('aria-current', 'location');
  }
  window.addEventListener('scroll', updateLocation, { passive: true });
  window.addEventListener('resize', updateLocation);
  window.addEventListener('pageshow', updateLocation);
  updateLocation();

  const filters = document.querySelectorAll('[data-filter]');
  const groups = document.querySelectorAll('[data-group]');
  filters.forEach(button => button.addEventListener('click', () => {
    const topic = button.dataset.filter;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    groups.forEach(group => {
      group.hidden = topic !== '0' && group.dataset.group !== topic;
      if (!group.hidden) count += group.querySelectorAll('.pub').length;
    });
    byId('pub-count').textContent = count + (count === 1 ? ' paper' : ' papers') + ' published or accepted';
    updateLocation();
  }));

  const quick = track.querySelector('.quick');
  const cover = quick.closest('.cover');
  const video = cover.querySelector('video');
  const playLabel = quick.getAttribute('aria-label');
  const current = byId('current');
  function stopPreview() {
    if (!cover.classList.contains('playing')) return;
    cover.classList.remove('playing');
    quick.setAttribute('aria-label', playLabel);
    video.pause();
    video.load(); // Restore the poster as well as the playback position.
  }
  quick.addEventListener('click', async () => {
    if (cover.classList.contains('playing')) return stopPreview();
    video.defaultMuted = video.muted = true;
    cover.classList.add('playing');
    quick.setAttribute('aria-label', 'Close dance preview');
    try {
      await video.play();
    } catch (error) {
      if (error.name === 'AbortError') return;
      stopPreview();
      current.textContent = 'Preview unavailable. Open the project to see the full demo.';
    }
  });
  video.addEventListener('ended', stopPreview);
  window.addEventListener('pagehide', stopPreview);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPreview();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') stopPreview();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stopPreview();
  }).observe(cover);

  document.querySelectorAll('[data-detail]').forEach(button => {
    const dialog = byId(button.dataset.detail);
    button.addEventListener('click', () => {
      stopPreview();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });

  // Let native scroll snapping handle touch and trackpads. Derive stops
  // from actual card spacing so the controls follow CSS at every width.
  const cards = [...track.querySelectorAll('.project')];
  const research = byId('research');
  const dots = document.querySelector('.dots');
  const counter = research.querySelector('.project-range');
  const rotation = byId('rotation');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  track.tabIndex = 0;
  let step, visible, last, target, settleTimer;
  let paused = reducedMotion.matches, inView = false, hovering = false;
  let timer, hoverTimer;

  // Wait a full reading interval after the user finishes interacting.
  function scheduleRotation() {
    clearTimeout(timer);
    const blocked = paused || !inView || !last || document.hidden || hovering ||
      track.matches(':focus-within') || research.querySelector(':focus-visible:not(#rotation)') ||
      document.querySelector('dialog[open]') || cover.classList.contains('playing');
    current.setAttribute('aria-live', blocked ? 'polite' : 'off');
    if (!blocked) timer = setTimeout(() => go(position() + 1), 5000);
  }
  function setRotation(enabled) {
    paused = !enabled;
    rotation.classList.toggle('paused', paused);
    rotation.title = paused ? 'Start automatic scrolling' : 'Pause automatic scrolling';
    rotation.setAttribute('aria-label', rotation.title);
    scheduleRotation();
  }
  rotation.addEventListener('click', () => setRotation(paused));
  reducedMotion.addEventListener('change', e => { if (e.matches) setRotation(false); });
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .2;
    scheduleRotation();
  }, {threshold: .2}).observe(track);
  for (const el of [track, dots, research.querySelector('.slider-buttons')]) {
    el.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') { hovering = true; scheduleRotation(); }
    });
    el.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'touch') { hovering = false; scheduleRotation(); }
    });
  }
  research.addEventListener('pointerdown', () => clearTimeout(timer));
  for (const event of ['pointerup','pointercancel','focusin','focusout']) {
    research.addEventListener(event, () => requestAnimationFrame(scheduleRotation));
  }
  for (const event of ['play','pause','ended']) video.addEventListener(event, scheduleRotation);
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close', scheduleRotation));
  document.addEventListener('visibilitychange', scheduleRotation);
  window.addEventListener('pageshow', scheduleRotation);
  window.addEventListener('pagehide', () => clearTimeout(timer));
  function position() {
    return Math.max(0, Math.min(last, Math.round(track.scrollLeft / step)));
  }
  function rangeLabel(index) {
    const range = visible === 1 ? 'Project ' + (index + 1) :
      'Projects ' + (index + 1) + ' to ' + (index + visible);
    return range + ' of ' + cards.length;
  }
  function sync(index) {
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
    counter.textContent = visible === 1 ? (index + 1) + ' / ' + cards.length :
      (index + 1) + '–' + (index + visible) + ' of ' + cards.length;
    if (current.textContent !== rangeLabel(index)) current.textContent = rangeLabel(index);
  }
  function settle() {
    target = null;
    sync(position());
    scheduleRotation();
  }
  function scheduleSync() {
    clearTimeout(timer);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 130);
  }
  function go(index) {
    stopPreview();
    target = (index + last + 1) % (last + 1);
    sync(target);
    track.scrollTo({ left: target * step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    scheduleSync();
  }
  function measure() {
    const first = cards[0].getBoundingClientRect();
    step = cards[1].getBoundingClientRect().left - first.left;
    if (step <= 0) return;
    visible = Math.max(1, Math.min(cards.length, 1 + Math.round((track.clientWidth - first.width) / step)));
    last = cards.length - visible;
    if (dots.childElementCount !== last + 1) {
      dots.replaceChildren();
      for (let i = 0; i <= last; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Show ' + rangeLabel(i).toLowerCase());
        dot.addEventListener('pointerenter', event => {
          if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(() => {
            if (dot.matches(':hover') && i !== (target ?? position())) go(i);
          }, 180);
        });
        dot.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
        dot.addEventListener('click', () => { clearTimeout(hoverTimer); go(i); });
        dots.append(dot);
      }
      dots.hidden = !last;
      rotation.hidden = !last;
      byId('prev').disabled = byId('next').disabled = !last;
    }
    settle();
  }
  setRotation(!paused);
  measure();
  const layout = new ResizeObserver(measure);
  layout.observe(track);
  layout.observe(cards[0]);
  track.addEventListener('scroll', () => {
    stopPreview();
    if (target == null) sync(position());
    scheduleSync();
  }, { passive: true });
  byId('prev').addEventListener('click', () => go((target ?? position()) - 1));
  byId('next').addEventListener('click', () => go((target ?? position()) + 1));
  byId('research').addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const at = target ?? position();
    const keys = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last };
    if (!(event.key in keys)) return;
    event.preventDefault();
    if (track.contains(event.target)) track.focus({ preventScroll: true });
    go(keys[event.key]);
    if (dots.contains(event.target)) dots.children[target].focus({ preventScroll: true });
  });
})();
