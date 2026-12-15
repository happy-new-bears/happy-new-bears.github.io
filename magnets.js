(() => {
  'use strict';
  const board = document.querySelector('#front .board');
  const field = board?.querySelector('.magnetField');
  if (!field) return;
  const handle = board.querySelector('.handle');
  const bear = handle.querySelector('.openYier');
  const positions = new Map();
  let drag = null, blockClick = false, layer = 2;

  // Measure the artwork and its label, not the larger invisible grid cell.
  // Units are percentages of door width, the same as the original layout.
  function measure(button) {
    const frame = board.getBoundingClientRect();
    const scale = 100 / frame.width;
    const [x,y] = positions.get(button) || [0,0];
    const parts = [...button.children].map(el => el.getBoundingClientRect());
    const left = Math.min(...parts.map(r => r.left));
    const right = Math.max(...parts.map(r => r.right));
    const top = Math.min(...parts.map(r => r.top));
    const bottom = Math.max(...parts.map(r => r.bottom));
    const grip = handle.getBoundingClientRect(), head = bear.getBoundingClientRect();
    return {
      x, y, scale,
      minX: x + (frame.left - left)*scale + 1.5,
      maxX: x + (grip.left - right)*scale - 1,
      minY: y + (frame.top - top)*scale + 1.5,
      maxY: y + (frame.bottom - bottom)*scale - 1.5,
      bearX: x + (head.left - right)*scale - .5,
      bearY: y + (head.top - bottom)*scale
    };
  }
  function place(button, bounds, x, y) {
    y = Math.max(bounds.minY, Math.min(bounds.maxY, y));
    // Ease the usable right edge inward above the bear, without snapping to slots.
    const limit = Math.min(bounds.maxX, bounds.bearX + Math.max(0, bounds.bearY - y));
    x = Math.max(bounds.minX, Math.min(limit, x));
    button.style.setProperty('--magnet-shift', x + 'cqw ' + y + 'cqw');
    positions.set(button, [x,y]);
  }
  function raise(button) {
    button.style.setProperty('--magnet-layer', ++layer);
  }

  field.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    blockClick = false;
    const button = event.target.closest('.magnet');
    if (!button || board.closest('[inert]')) return;
    button.setPointerCapture(event.pointerId);
    drag = {
      button, id: event.pointerId, bounds: measure(button),
      startX: event.clientX, startY: event.clientY,
      threshold: event.pointerType === 'touch' ? 7 : 5,
      moved: false
    };
  });
  function move(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
    const {button, bounds} = drag;
    if (!drag.moved) {
      if (Math.hypot(dx,dy) < drag.threshold) return;
      drag.moved = blockClick = true;
      button.classList.add('is-grabbed');
      raise(button);
    }
    place(button, bounds, bounds.x + dx*bounds.scale, bounds.y + dy*bounds.scale);
  }
  function release(event) {
    if (!drag || (event && drag.id !== event.pointerId)) return;
    const {button,id} = drag;
    drag = null;
    button.classList.remove('is-grabbed');
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }
  field.addEventListener('pointermove', move);
  field.addEventListener('pointerup', event => { move(event); release(event); });
  field.addEventListener('pointercancel', release);
  field.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', () => release());
  // Intercept just the synthetic click after a drag. Normal clicks, taps and
  // keyboard activation continue to the existing document navigation handler.
  field.addEventListener('click', event => {
    if (!blockClick || event.detail === 0) return;
    blockClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  function restore() {
    release();
    for (const button of positions.keys()) {
      button.style.removeProperty('--magnet-shift');
      button.style.removeProperty('--magnet-layer');
    }
    positions.clear();
    layer = 2;
  }
  const arrows = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] };
  field.addEventListener('keydown', event => {
    if (event.key === 'Escape') return restore();
    const button = event.target.closest('.magnet');
    const direction = arrows[event.key];
    if (!button || !direction || drag || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    const bounds = measure(button), step = event.shiftKey ? 5 : 1.5;
    if (!event.repeat) raise(button);
    place(button, bounds, bounds.x + direction[0]*step, bounds.y + direction[1]*step);
  });
  new MutationObserver(records => {
    const open = document.body.classList.contains('open');
    if (records.some(r => (r.oldValue || '').split(/\s+/).includes('open') !== open)) restore();
  }).observe(document.body, { attributes:true, attributeFilter:['class'], attributeOldValue:true });
  new ResizeObserver(() => {
    if (!positions.size || !board.clientWidth) return;
    release();
    for (const [button,[x,y]] of positions) place(button, measure(button), x, y);
  }).observe(board);
})();
