(() => {
  'use strict';
  const appliance = document.querySelector('.appliance');
  const handle = appliance?.querySelector('.door .handle');
  const invite = handle?.querySelector('.openYier');
  if (!handle || !invite) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const mouse = matchMedia('(any-hover: hover)');
  let teaser = 0, closeTimer = 0;
  let focus = false, hoverBox = null, preview = false;
  const isOpen = () => document.body.classList.contains('open');
  function update() {
    appliance.classList.toggle('door-peek', !isOpen() && (preview || focus || !!hoverBox));
  }
  function cancelTeaser() {
    clearTimeout(teaser);
    clearTimeout(closeTimer);
    preview = false;
    update();
  }
  function stopHover() {
    hoverBox = null;
    window.removeEventListener('pointermove', track);
    update();
  }
  function track(event) {
    if (!hoverBox || event.pointerType !== 'mouse') return;
    const {left, top, right, bottom} = hoverBox;
    if (event.clientX < left || event.clientX > right ||
        event.clientY < top || event.clientY > bottom) stopHover();
  }
  // Use the resting hit area, so the hinge cannot trigger a leave/enter loop.
  handle.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || !mouse.matches || isOpen() || hoverBox) return;
    const a = handle.getBoundingClientRect(), b = invite.getBoundingClientRect();
    const margin = 4 + appliance.clientWidth * .021;
    hoverBox = {
      left:Math.min(a.left, b.left) - margin, top:a.top - margin,
      right:Math.max(a.right, b.right) + margin, bottom:b.bottom + margin
    };
    cancelTeaser();
    window.addEventListener('pointermove', track, {passive:true});
  });
  handle.addEventListener('focus', () => {
    focus = handle.matches(':focus-visible') && !isOpen();
    cancelTeaser();
  });
  handle.addEventListener('blur', () => {focus = false; update()});
  handle.onclick = () => {
    if (isOpen()) return;
    focus = false;
    stopHover();
    cancelTeaser();
    window.openDoor(true);
  };

  // A visit gets a single invitation. Any earlier interaction cancels it.
  if (motion.matches && !isOpen()) {
    teaser = setTimeout(() => {
      if (document.hidden || isOpen() || !motion.matches) return;
      preview = true;
      update();
      closeTimer = setTimeout(cancelTeaser, 940);
    }, 900);
    for (const type of ['pointerdown','keydown','click']) {
      document.addEventListener(type, cancelTeaser, {capture:true, once:true});
    }
  }
  motion.addEventListener('change', cancelTeaser);
  window.addEventListener('scroll', stopHover, {passive:true});
  window.addEventListener('blur', stopHover);
  document.addEventListener('pointerleave', stopHover);
  new MutationObserver(() => {
    if (isOpen()) {
      focus = false;
      stopHover();
      cancelTeaser();
    }
  }).observe(document.body, {attributes:true, attributeFilter:['class']});
})();

// Retain the supplied blink, but avoid running it twice every second while reading.
(async()=>{
 const original=document.querySelector('.openYier img');
 if(!original||!window.ImageDecoder||!window.fridgeInvite)return;
 try{
  const data=Uint8Array.from(atob(window.fridgeInvite),c=>c.charCodeAt(0));
  const decoder=new ImageDecoder({data,type:'image/gif'});
  await decoder.tracks.ready;
  const frames=[];
  for(let i=0;i<decoder.tracks.selectedTrack.frameCount;i++){
    const {image}=await decoder.decode({frameIndex:i});
    frames.push(await createImageBitmap(image));image.close();
  }
  decoder.close();
  const canvas=document.createElement('canvas');canvas.width=canvas.height=240;
  const ctx=canvas.getContext('2d');
  const draw=i=>{ctx.clearRect(0,0,240,240);ctx.drawImage(frames[i],0,0)};
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let next=0;
  function blink(){
   clearTimeout(next);
   let i=0;
   function tick(){
    if(reduce.matches||i>=frames.length||document.hidden){draw(0);return}
    draw(i++);next=setTimeout(tick,100);
   }
   tick();
  }
  draw(0);original.replaceWith(canvas);
  const fridge=document.querySelector('.appliance');
  new MutationObserver(()=>{if(fridge.classList.contains('door-peek'))blink()})
    .observe(fridge,{attributes:true,attributeFilter:['class']});
 }catch{ /* Keep the unmodified sticker as a fallback. */ }
})();
