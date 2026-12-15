(() => {
  const player = document.querySelector('.dance-page .dance-player');
  if (!player) return;
  const video = player.querySelector('video');
  const modes = player.querySelector('.dance-modes');
  const controls = player.querySelector('.dance-controls');
  const toggle = controls.querySelector('button');
  const seek = controls.querySelector('input');
  const time = controls.querySelector('.dance-time');
  const allGenres = video.getAttribute('aria-label');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showError() {
    controls.hidden = true;
    modes.hidden = true;
    player.dataset.view = 'all';
    player.querySelector('.dance-error').hidden = false;
  }
  video.addEventListener('error', showError);
  if (video.error) return showError();
  video.controls = false;
  video.muted = true;
  modes.hidden = controls.hidden = false;

  modes.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const view = button.dataset.mode;
      player.dataset.view = view;
      modes.querySelectorAll('button').forEach(item => {
        item.setAttribute('aria-pressed', String(item === button));
      });
      video.setAttribute('aria-label', view === 'all' ? allGenres : 'Generated 3D dance, ' + button.textContent);
    });
  });

  function updateButton() {
    toggle.setAttribute('aria-label', video.paused ? 'Play dance demo' : 'Pause dance demo');
    toggle.querySelector('path').setAttribute('d', video.paused
      ? 'M6 3.5v17L21 12z' : 'M5 4h5v16H5zM14 4h5v16h-5z');
  }
  function clock(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function updateTime() {
    const duration = Number.isFinite(video.duration) ? video.duration : 10;
    seek.max = duration;
    seek.value = video.currentTime;
    const current = clock(video.currentTime);
    const total = clock(Math.round(duration));
    time.textContent = current + ' / ' + total;
    seek.setAttribute('aria-valuetext', current + ' of ' + total);
  }
  function play() {
    video.play().catch(() => {
      if (video.error) showError();
      else updateButton();
    });
  }
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
  video.addEventListener('loadedmetadata', updateTime);
  video.addEventListener('timeupdate', updateTime);
  toggle.addEventListener('click', () => video.paused ? play() : video.pause());
  seek.addEventListener('input', () => {
    video.currentTime = Number(seek.value);
    updateTime();
  });
  updateTime();
  updateButton();
  if (!reduced.matches) play();
  reduced.addEventListener?.('change', event => {
    if (event.matches) video.pause();
  });
})();
