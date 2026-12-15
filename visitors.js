(() => {
  'use strict';
  const section = document.getElementById('visitors');
  if (!section || document.getElementById('visitor-widget')) return;
  // Only the original public homepage counts visits. Local and staging copies
  // have a separate, entirely static rendering path.
  const published = location.origin === 'https://happy-new-bears.github.io' &&
    ['/', '/index.html'].includes(location.pathname);
  section.innerHTML = `
    <div class="visitor-layout">
      <div class="visitor-copy">
        <h2 id="visitor-heading">Who’s visiting me?</h2>
        <p id="visitor-status" role="status">Loading recent visits…</p>
        <a id="visitor-report" href="https://mapmyvisitors.com/web/1ca2s" target="_blank" rel="noopener noreferrer">
          <span class="visitLabel">MapMyVisitors report</span><span class="smallLabel">Report</span>
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><path d="M7 7h10v10M7 17 17 7"/></svg>
        </a>
        <div id="map-tools" role="group" aria-label="Map zoom" hidden>
          <button type="button" id="map-out" aria-label="Zoom out" disabled>−</button>
          <output id="map-scale" aria-label="Zoom level">100%</output>
          <button type="button" id="map-in" aria-label="Zoom in">+</button>
          <button type="button" id="map-reset" aria-label="Reset map view" title="Reset map view" disabled>
            <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3.5 10a9 9 0 1 1 2 8"/></svg>
          </button>
        </div>
      </div>
      <div id="map-viewport" role="group" aria-label="Approximate locations of recent visits">
        <div id="map-surface"><div id="visitor-widget"></div></div>
      </div>
    </div>`;
  const el = id => document.getElementById(id);
  const report = el('visitor-report');
  const status = el('visitor-status');
  const view = el('map-viewport');
  const surface = el('map-surface');
  const widget = el('visitor-widget');
  const controls = el('map-tools');
  // The live widget measures its container at startup, even on another route.
  if (published) {
    section.classList.add('visitor-live');
  }
  const width = published ? Math.max(360, view.clientWidth || 660) : 358;
  widget.style.width = width + 'px';
  let zoom = 1, drag = null, timer;
  let centerX = .5, centerY = .5;
  function rememberCenter() {
    if (!view.clientWidth || !view.clientHeight) return;
    centerX = (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth;
    centerY = (view.scrollTop + view.clientHeight / 2) / view.scrollHeight;
  }
  function fit(next = zoom) {
    if (!view.clientWidth || view.hidden) return;
    zoom = Math.min(3, Math.max(1, next));
    const height = published ? Math.max(width / 2.04, widget.offsetHeight) : 187;
    const factor = view.clientWidth / width;
    view.style.height = Math.ceil(height * factor) + 'px';
    surface.style.width = surface.style.height = (zoom * 100) + '%';
    widget.style.transform = 'scale(' + (factor * zoom) + ')';
    view.classList.toggle('zoomed', zoom > 1);
    view.scrollLeft = centerX * view.scrollWidth - view.clientWidth / 2;
    view.scrollTop = centerY * view.scrollHeight - view.clientHeight / 2;
    rememberCenter();
    el('map-scale').value = Math.round(zoom * 100) + '%';
    el('map-in').disabled = zoom === 3;
    el('map-out').disabled = el('map-reset').disabled = zoom === 1;
    view.tabIndex = zoom > 1 ? 0 : -1;
  }
  const layout = new ResizeObserver(() => fit());
  layout.observe(view);
  layout.observe(widget);
  new MutationObserver(() => {
    if (!section.hidden) requestAnimationFrame(() => fit());
  }).observe(section, {attributes:true, attributeFilter:['hidden']});
  view.addEventListener('scroll', rememberCenter, {passive:true});
  el('map-in').onclick = () => fit(zoom + .5);
  el('map-out').onclick = () => fit(zoom - .5);
  el('map-reset').onclick = () => fit(1);
  for (const type of ['wheel', 'mousewheel', 'touchstart', 'touchmove']) {
    view.addEventListener(type, e => e.stopPropagation(), {capture:true, passive:true});
  }
  view.addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'Home') {
      e.preventDefault();
      fit(1);
      el('map-in').focus({preventScroll:true});
    }
  });
  view.addEventListener('pointerdown', e => {
    if (zoom === 1 || e.pointerType !== 'mouse' || e.button !== 0) return;
    e.preventDefault();
    drag = [e.clientX + view.scrollLeft, e.clientY + view.scrollTop];
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', e => {
    if (!drag) return;
    view.scrollLeft = drag[0] - e.clientX;
    view.scrollTop = drag[1] - e.clientY;
  });
  view.addEventListener('lostpointercapture', () => { drag = null; });

  function unavailable() {
    layout.disconnect();
    clearTimeout(timer);
    view.hidden = controls.hidden = true;
    section.classList.add('unavailable');
    status.textContent = 'The map is unavailable. You can still open the visitor report.';
  }

  if (!published) {
    const snapshot = new Image();
    snapshot.alt = 'MapMyVisitors snapshot showing two pageviews and one recent location in Southeast Asia.';
    snapshot.onload = () => {
      status.textContent = 'Map snapshot · 15 December 2026';
      controls.hidden = false;
      fit();
    };
    snapshot.onerror = unavailable;
    widget.classList.add('map-snapshot');
    widget.append(snapshot);
    snapshot.src = 'assets/map-preview.png';
    return;
  }

  if (el('mapmyvisitors')) return unavailable();
  fit();
  const key = 'FI0kNSQVzyVkILR8RKVsJn6aSmU38UW1EafeA3KrWsc';
  // Use the image counter only if the widget script itself could not be loaded.
  // Never send another tracking request after the widget has started.
  function imageFallback() {
    clearTimeout(timer);
    watch.disconnect();
    const link = report.cloneNode(false);
    link.removeAttribute('id');
    link.removeAttribute('class');
    const map = new Image();
    map.alt = 'Recent visitor locations on a world map';
    map.onload = () => {
      controls.hidden = false;
      status.textContent = 'Dots show approximate locations of recent visits.';
      fit();
    };
    map.onerror = unavailable;
    timer = setTimeout(unavailable, 16000);
    link.append(map);
    widget.replaceChildren(link);
    map.src = 'https://mapmyvisitors.com/map.png?d=' + key + '&cl=ffffff';
  }
  function inspect() {
    const link = el('mapmyvisitors-widget');
    if (!link) return;
    if (link.getAttribute('href') !== report.href) link.href = report.href;
    if (link.target !== '_blank') {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    if (widget.querySelector('.mapmyvisitors-failed')) {
      watch.disconnect();
      return unavailable();
    }
    const map = widget.querySelector('.mapmyvisitors-map');
    if (!map || !map.querySelector('svg') || map.querySelector('.mapmyvisitors-loading')) return;
    clearTimeout(timer);
    controls.hidden = false;
    const n = map.querySelectorAll('circle.jvectormap-marker').length;
    const summary = n ? n + (n === 1 ? ' recent location' : ' recent locations') + ' on the map.' :
      'Dots show approximate locations of recent visits.';
    if (status.textContent !== summary) status.textContent = summary;
    fit();
  }
  const watch = new MutationObserver(inspect);
  watch.observe(widget, {childList:true, subtree:true, attributes:true, attributeFilter:['class','href']});
  const script = document.createElement('script');
  script.id = 'mapmyvisitors';
  script.async = true;
  script.src = 'https://mapmyvisitors.com/map.js?d=' + key + '&cl=ffffff&w=a&co=427b9f&cmo=e5662c&cmn=ff9b35&t=tt';
  script.onerror = imageFallback;
  timer = setTimeout(() => { watch.disconnect(); unavailable(); }, 16000);
  widget.append(script);
})();
