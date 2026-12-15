(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const demo = $('skeleton'), echo = $('echo'), film = $('rendered');
  const toggle = $('toggle'), seek = $('scrub');
  const clips = window.dancePoses;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const settings = {
    hiphop: ['groove', '#58d9cf', 'Watch how the torso sways as the weight shifts from foot to foot.'],
    locking: ['lock', '#c5a6ff', 'Follow the elbows and knees as the dancer drops into a wide stance, then stops.'],
    miao: ['miao', '#ffb363', 'Follow the arc of the hands as the dancer opens both arms and leans back.']
  };
  const paths = [[0,3,6,9,12,15],[12,16,18,20,22],[12,17,19,21,23],[0,1,4,7,10],[0,2,5,8,11]];
  const joints = [0,12,16,17,18,19,20,21,1,2,4,5,7,8];
  let key = 'hiphop', angle = 0, manualPause = reduced.matches;
  let visible = false, raf = 0, lastFrame = -1;
  // The orthographic camera tracks the pelvis horizontally, as in the rendered clips.
  function draw(ctx, pose, scale, ox, oy, yaw, c1, c2, mini) {
    const xDir = Math.cos(yaw), zDir = Math.sin(yaw);
    const points = [];
    for (let j = 0; j < 72; j+=3) {
      const x = (pose[j]-pose[0])*scale, z = (pose[j+2]-pose[2])*scale;
      points.push([ox+x*xDir+z*zDir,oy-pose[j+1]*scale+0.018*(z*xDir-x*zDir)]);
    }
    const dot = (p,r,fill) => {
      ctx.beginPath();ctx.arc(...p,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    };
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=mini?5.1:10;
    paths.forEach((chain,i) => {
      ctx.strokeStyle=i===1||i===4?c2:c1;
      ctx.beginPath();ctx.moveTo(...points[chain[0]]);
      for (let j=1;j<chain.length;j++) ctx.lineTo(...points[chain[j]]);
      ctx.stroke();
    });
    for(const j of joints) {
      dot(points[j],mini?6.5:13,c1);
      dot(points[j],mini?2.5:6,mini?'#fff7dd':'#fff7eb');
    }
    const [x,y] = points[15];
    dot([x,y-scale*70],scale*104,c1);
    if(!mini) dot([x,y-scale*70],scale*75,'#20212d');
  }
  // A single soft, time-offset hip-hop trail accompanies the portrait.
  const pen=echo.getContext('2d');
  function trace(frame) {
    pen.clearRect(0,0,310,330);
    for(const [offset,dx,alpha] of [[16,-45,.18],[8,-23,.34],[0,1,.94]]) {
      pen.globalAlpha = alpha;
      draw(pen,clips.hiphop[(frame-offset+300)%300 ],.175,167+dx,292,-.17,'#ed873d','#efab50',true);
    }
    pen.globalAlpha=1;
  }
  let playingIntro=false, startTime=0, introFrame=0;
  trace(106);
  const animateIntro = now => {
    if (!playingIntro || reduced.matches) return;
    if (!startTime) startTime=now;
    const f=Math.min(144,Math.floor((now-startTime)*.03));
    if(f!==introFrame) {trace(106+f);introFrame=f;}
    if (f<144) requestAnimationFrame(animateIntro);
    else playingIntro=false;
  };
  const runIntro = () => {
    if (reduced.matches||playingIntro) return;
    playingIntro=true;startTime=0;introFrame=-1;requestAnimationFrame(animateIntro);
  };
  runIntro();
  echo.parentElement.addEventListener('pointerenter',runIntro);

  const ctx=demo.getContext('2d');
  function display(force=false) {
    const f=Math.min(299,Math.floor((film.currentTime||0)*30+.0001));
    if (!force && lastFrame===f) return;
    lastFrame=f;
    const pose=clips[key][f], ink=settings[key][1];
    const size=.375;
    const oy=618;
    ctx.clearRect(0,0,560,700);
    ctx.beginPath();ctx.ellipse(280,615,169,22,0,0,Math.PI*2);
    ctx.fillStyle=ink+'12';ctx.fill();ctx.strokeStyle=ink+'60';ctx.lineWidth=2;ctx.stroke();
    draw(ctx,pose,size,280,oy,angle,ink,'#fff0d5',false);
    seek.value=f;
    seek.setAttribute('aria-valuetext',(f/30).toFixed(1)+' seconds of 10');
  }
  function update() {
    const paused=film.paused;
    toggle.classList.toggle('paused',paused);
    toggle.setAttribute('aria-label', paused?'Play animation':'Pause animation');
    cancelAnimationFrame(raf);
    display(true);
    const tick=()=>{display();if(!film.paused) raf=requestAnimationFrame(tick)};
    if (!paused) tick();
  }
  function sync() {
    if (!manualPause && visible && !document.hidden) film.play().catch(update);
    else film.pause();
    update();
  }
  film.addEventListener('play',update);
  film.addEventListener('pause',update);
  film.addEventListener('loadeddata',()=>display(true));
  film.addEventListener('seeked',()=>display(true));
  function togglePlayback() {manualPause=!film.paused;sync()}
  toggle.addEventListener('click',togglePlayback);
  seek.addEventListener('input',()=>{
    manualPause=true;film.pause();film.currentTime=Number(seek.value)/30;display(true);
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }, {threshold:.12}).observe(demo);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',event=>{
    if (event.matches) {manualPause=true;playingIntro=false;trace(106);sync()}
  });
  const styles=document.querySelectorAll('[data-style]');
  styles.forEach(b=>b.addEventListener('click',()=>{
    if (b.dataset.style===key) return;
    key=b.dataset.style;
    styles.forEach(s=>s.setAttribute('aria-pressed',String(b===s)));
    film.src='assets/motion/'+settings[key][0]+'.mp4';
    film.setAttribute('aria-label','Rendered '+b.textContent+' example');
    film.muted=true;
    $('watch').textContent=settings[key][2];
    angle=0;
    sync();
  }));
  function resetView(){angle=0;display(true)}
  $('reset').addEventListener('click',resetView);
  demo.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home',' '].includes(e.key))return;
    e.preventDefault();
    if(e.key===' ') return togglePlayback();
    if(e.key==='Home') return resetView();
    angle+=(e.key==='ArrowLeft'?-1:1)*Math.PI/16;
    display(true);
  });
  let drag=null;
  demo.addEventListener('pointerdown',e=>{
    drag=[e.clientX,angle];demo.setPointerCapture(e.pointerId);
  });
  demo.addEventListener('pointermove',e=>{
    if(!drag) return;
    angle=drag[1]+(e.clientX-drag[0])*Math.PI*2/demo.clientWidth;
    display(true);
  });
  demo.addEventListener('lostpointercapture',()=>{drag=null});
  update();
})();
