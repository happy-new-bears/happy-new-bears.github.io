(() => {
  'use strict';
  // Count the published homepage only. Development previews must never report a visit.
  if (location.origin !== 'https://happy-new-bears.github.io' ||
      !['/', '/index.html'].includes(location.pathname)) return;
  const el = id => document.getElementById(id);
  const section = el('visitors');
  if (!section || el('mapmyvisitors')) return;

  const key = 'FI0kNSQVzyVkILR8RKVsJn6aSmU38UW1EafeA3KrWsc';
  const report = el('visitor-report');
  const status = el('visitor-status');
  const view = el('map-viewport');
  const surface = el('map-surface');
  const widget = el('visitor-widget');
  const controls = el('map-tools');
  section.hidden = false;

  // The provider measures the enclosing width when it creates its map.
  // Refit the same instance on resize so the map and dots stay aligned.
  const width = Math.max(300, Math.round(view.clientWidth));
  widget.style.width = width + 'px';
  let zoom = 1, drag, timer;
  function fit(next = zoom) {
    const cx = (view.scrollLeft + view.clientWidth/2) / view.scrollWidth;
    const cy = (view.scrollTop + view.clientHeight/2) / view.scrollHeight;
    zoom = Math.min(3, Math.max(1, next));
    const h = Math.max(width / 2.04, widget.offsetHeight);
    const factor = view.clientWidth / width;
    view.style.height = Math.ceil(h * factor) + 'px';
    surface.style.width = (zoom * 100) + '%';
    surface.style.height = (zoom * 100) + '%';
    widget.style.transform = 'scale(' + (factor * zoom) + ')';
    view.scrollLeft = cx * view.scrollWidth - view.clientWidth/2;
    view.scrollTop = cy * view.scrollHeight - view.clientHeight/2;
    el('map-scale').value = Math.round(zoom * 100) + '%';
    el('map-in').disabled = zoom === 3;
    el('map-out').disabled = el('map-reset').disabled = zoom === 1;
    view.classList.toggle('zoomed', zoom > 1);
    view.tabIndex = zoom > 1 ? 0 : -1;
  }
  fit();
  const layout = new ResizeObserver(() => fit());
  layout.observe(view);
  layout.observe(widget);
  el('map-in').onclick = () => fit(zoom + .5);
  el('map-out').onclick = () => fit(zoom - .5);
  el('map-reset').onclick = () => fit(1);
  // Keep the embedded SVG from zooming independently of the map underneath.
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
  // Touch and trackpads use native scrolling. Mouse drag is available when zoomed.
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
    watch.disconnect();
    clearTimeout(timer);
    view.hidden = controls.hidden = true;
    section.classList.add('unavailable');
    status.textContent = 'The map is unavailable. You can still open the visitor report.';
  }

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
    if (widget.querySelector('.mapmyvisitors-failed')) return unavailable();
    const map = widget.querySelector('.mapmyvisitors-map');
    if (!map || !map.querySelector('svg') || map.querySelector('.mapmyvisitors-loading')) return;
    clearTimeout(timer);
    controls.hidden = false;
    const n = map.querySelectorAll('circle.jvectormap-marker').length;
    const summary = n ? n + (n === 1 ? ' recent location' : ' recent locations') + ' on the map.' :
      'Dots show approximate locations of recent visits.';
    if (status.textContent !== summary) status.textContent = summary;
  }
  const watch = new MutationObserver(inspect);
  watch.observe(widget, {childList:true, subtree:true, attributes:true, attributeFilter:['class','href']});
  const script = document.createElement('script');
  script.id = 'mapmyvisitors';
  script.async = true;
  script.src = 'https://mapmyvisitors.com/map.js?d=' + key + '&cl=ffffff&w=a&co=427b9f&cmo=e5662c&cmn=ff9b35&t=tt';
  script.onerror = imageFallback;
  timer = setTimeout(unavailable, 16000);
  widget.append(script);
})();
