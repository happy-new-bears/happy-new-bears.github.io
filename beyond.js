window.showDance = function showDance(container) {
  'use strict';
  const clips = window.dancePoses;
  const styles = {
    hiphop: ['Hip-hop', 'groove', '#75e4d0', 'Watch the torso sway as the dancer shifts weight from foot to foot.'],
    locking: ['Locking', 'lock', '#cdb4ff', 'Follow the elbows and knees as the dancer drops into a wide stance and stops.'],
    popping: ['Popping', 'popping', '#ffbf72', 'Watch the wrists and elbows.']
  };
  const panel = document.createElement('section');
  panel.className = 'dancebox';
  panel.setAttribute('aria-label', 'Beyond Research');
  panel.innerHTML = `
    <div class="dancebox-layout">
      <figure>
        <div class="dancebox-views">
          <button type="button" class="pressPlay" aria-label="Play dance"></button>
          <video muted playsinline loop preload="auto"></video>
          <canvas width="560" height="840" tabindex="0" aria-label="3D skeleton. Drag horizontally or use the left and right arrow keys to rotate. Home resets the view. Space toggles playback."></canvas>
        </div>
        <figcaption><span>FineDance render</span><span>↔ Drag to rotate</span></figcaption>
        <div class="dancebox-playback">
          <button type="button" class="dancebox-play" aria-label="Play">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3L17 10 5 17Z"/><path d="M4 3h4v14H4zM12 3h4v14H12z"/></svg>
          </button>
          <input type="range" aria-label="Dance position" min="0" value="0" step="1">
          <button type="button" class="dancebox-reset">Reset view</button>
        </div>
      </figure>
      <p class="dancebox-note" role="status"></p>

    </div>`;
  container.replaceChildren(panel);
  const find = selector => panel.querySelector(selector);
  const overlay = find('.pressPlay');
  const video = find('video'), canvas = find('canvas'), ctx = canvas.getContext('2d');
  const seek = find('input'), toggle = find('.dancebox-play');

  const controller = new AbortController();
  const on = (node, type, fn) => node.addEventListener(type, fn, {signal: controller.signal});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chains = [[0,3,6,9,12,15],[12,16,18,20,22],[12,17,19,21,23],[0,1,4,7,10],[0,2,5,8,11]];
  const fps = 30;
  let key, angle = 0, frame = -1, raf, drag, paused = true;

  function draw(index) {
    frame = index;
    const pose = clips[key][index], ink = styles[key][2];
    const c = Math.cos(angle), s = Math.sin(angle);
    const points = [];
    // Follow the hips in the horizontal plane, retaining the original vertical motion.
    for (let i = 0; i < pose.length; i += 3) {
      const x = pose[i] - pose[0], z = pose[i+2] - pose[2];
      points.push([280 + .418 * (x*c + z*s), 711 - .418 * pose[i+1] + .009 * (z*c - x*s)]);
    }
    function dot(x, y, radius, fill) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2*Math.PI);
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.clearRect(0, 0, 560, 840);
    ctx.beginPath();
    ctx.ellipse(280, 710, 188, 23, 0, 0, 2*Math.PI);
    ctx.fillStyle = ink + '20';
    ctx.fill();
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    chains.forEach((chain, i) => {
      ctx.strokeStyle = i === 1 || i === 4 ? '#fff1d5' : ink;
      ctx.beginPath();
      chain.forEach(j => ctx.lineTo(...points[j]));
      ctx.stroke();
    });
    for (const j of [0,1,2,4,5,7,8,12,16,17,18,19,20,21]) {
      dot(...points[j], 14, ink);
      dot(...points[j], 6, '#fffaeb');
    }
    const [x,y] = points[15];
    dot(x, y-28, 44, ink);
    dot(x, y-28, 32, '#122e35');
    seek.value = index;
    seek.setAttribute('aria-valuetext', (index/fps).toFixed(1) + ' seconds of ' + clips[key].length/fps);
  }
  function sync() {
    const index = Math.min(+seek.max, Math.floor(video.currentTime*fps + .0001));
    if (index !== frame) draw(index);
  }
  function tick() {
    sync();
    if (!video.paused) raf = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(raf);
    toggle.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
    overlay.hidden = !video.paused || video.currentTime > .04;

    tick();
  }
  let inView=false;
  function play() {
    if (paused || document.hidden || (!inView && !panel.getClientRects().length)) video.pause();
    else video.play().catch(() => { if (!controller.signal.aborted) update(); });
    update();
  }
  function select(style) {
    if (style === key) return;
    key = style;
    const [label, file, , note] = styles[key];
    paused = true;
    video.pause();
    find('.dancebox-note').textContent = note;
    video.setAttribute('aria-label', label + ' animation generated on FineDance');
    video.muted = true;
    video.src = 'assets/motion/' + file + '.mp4';
    seek.max = clips[key].length - 1;
    angle = 0;
    draw(0);
    play();
  }
  const togglePlay = () => { paused = !video.paused; play(); };
  const rotate = value => { angle = value; draw(frame); };
  on(overlay, 'click', togglePlay);
  on(video, 'click', togglePlay);
  on(toggle, 'click', togglePlay);
  on(find('.dancebox-reset'), 'click', () => rotate(0));
  on(seek, 'input', () => {
    const index = Number(seek.value);
    paused = true;
    video.pause();
    video.currentTime = index/fps;
    draw(index);
  });
  ['play','pause','loadeddata','seeked'].forEach(type => on(video, type, update));
  on(document, 'visibilitychange', () => { if(document.hidden) paused = true; play(); });
  on(reduced, 'change', e => { if (e.matches) { paused = true; play(); } });
  on(canvas, 'keydown', e => {
    if (!['Home','ArrowLeft','ArrowRight',' '].includes(e.key)) return;
    e.preventDefault();
    if (e.key === ' ') return togglePlay();
    if (e.key === 'Home') return rotate(0);
    rotate(angle + (e.key === 'ArrowLeft' ? -1 : 1) * Math.PI/16);
  });
  on(canvas, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = {id:e.pointerId, x:e.clientX, angle};
    canvas.setPointerCapture(e.pointerId);
  });
  on(canvas, 'pointermove', e => {
    if (drag && e.pointerId === drag.id) rotate(drag.angle + (e.clientX - drag.x)*2*Math.PI/canvas.clientWidth);
  });
  on(canvas, 'lostpointercapture', () => { drag = null; });
  const visible=new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(!inView)paused=true;play()});
  visible.observe(panel);
  select('popping');
  return {
    select,
    pause(){paused=true;play()}
  };
};
