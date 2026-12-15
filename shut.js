(() => {
  'use strict';
  const shut = document.querySelector('#miniShelf .miniHeader #shut');
  if (!shut) return;

  // Reuse the original button so the shelf retains its focus and click handling.
  shut.type = 'button';
  shut.setAttribute('aria-label', 'Close the fridge door');
  shut.innerHTML = `
    <span class="shutBubble" aria-hidden="true">
      <svg viewBox="0 0 108 55" fill="none" focusable="false">
        <path d="M46 3C16 3 4 10 3 26S19 51 47 51C62 51 75 48 82 43Q91 46 104 43Q94 40 92 33C101 14 85 2 46 3Z" fill="#fffbec" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>
      <span>Close?</span>
    </span>
    <span class="shutPeek" aria-hidden="true">
      <img src="assets/peek.gif" alt="" width="240" height="240" draggable="false">
    </span>`;
})();

// Play the supplied sticker once on each opening and hold its final pose.
(async()=>{
 const host=document.querySelector('#shut .shutPeek');
 const original=host?.querySelector('img');
 if(!original||!window.ImageDecoder)return;
 try {
  const bytes=Uint8Array.from(atob(window.fridgePeek),c=>c.charCodeAt(0));
  const decoder=new ImageDecoder({data:bytes,type:'image/gif'});
  await decoder.tracks.ready;
  const end=decoder.tracks.selectedTrack.frameCount-1;
  const frames=[];
  for(let i=0;i<=end;i++){
   const {image}=await decoder.decode({frameIndex:i});
   frames.push(await createImageBitmap(image));image.close();
  }
  decoder.close();
  const canvas=document.createElement('canvas');canvas.width=canvas.height=240;
  const ctx=canvas.getContext('2d');
  const render=i=>{ctx.clearRect(0,0,240,240);ctx.drawImage(frames[i],0,0)};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  function play(){
   cancelAnimationFrame(frame);
   if(!document.body.classList.contains('open')||reduced.matches){render(end);return}
   const t0=performance.now()+190;
   let last=-1;
   const update=t=>{
    const n=Math.min(end,Math.max(0,Math.floor((t-t0)/76)));
    if(n!==last){render(n);last=n}
    if(n<end)frame=requestAnimationFrame(update);
   };
   frame=requestAnimationFrame(update);
  }
  render(end);original.replaceWith(canvas);
  new MutationObserver(play).observe(document.body,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',play);play();
 }catch{ /* The original GIF plays in browsers without WebCodecs. */ }
})();
