(() => {
  'use strict';
  const titles = [
    ['Strings & train','Lion & chipmunk','Aircraft & car'],
    ['Cello','Guitar','Accordion']
  ];
  const player = (body, title) => `
    <div class="demoPanel">
      ${body}
      <button class="demoControl" type="button" data-title="${title}" aria-label="Pause ${title}"><span></span></button>
    </div>`;
  window.researchMedia = (i, href) => {
    if(i===1) return player(`
      <a class="skateSample" href="${href}" target="_blank" rel="noopener" aria-label="Spot, Spell, Score. Watch the full judging demo">
        <video src="assets/skate.mp4" poster="assets/skate.webp" playsinline muted loop preload="metadata"></video>
        <span class="scoreLine"><b>Jump combination</b><span>3Lz+3T</span></span>
        <span class="runTrack"></span>
      </a>`,'skating preview');
    const scav=i===2, id=scav?'scav':'hfra', ext=scav?'png':'jpg';
    const rows=titles[i-2].map((title,n)=>{
      const src='assets/'+id+'-demo/'+'abc'[n];
      const name=scav?['First source','Second source']:[title+' query',title+' spectrogram'];
      return `<figure class="example">
         <div><img src="${src}1.${ext}" alt="${name[0]}"><img src="${src}2.${ext}" alt="${name[1]}"></div>
         <figcaption>${scav?title:title+' · separated'}<span>${n+1} / 3</span></figcaption>
      </figure>`;
    });
    return player(`<a class="strip ${id}" aria-label="Open ${scav?'SCAV':'HFRA'} project" href="${href}" target="_blank" rel="noopener"><div class="reel">${rows.join('')}${rows[0].replace('<figure','<figure aria-hidden="true"')}</div></a>`,scav?'SCAV examples':'separation examples');
  };
  window.enablePreviews=()=>{
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    document.querySelectorAll('.demoPanel').forEach((panel,i)=>{
      const control=panel.querySelector('button'), link=panel.querySelector('a');
      const video=panel.querySelector('video');
      let inView=false, paused=reduce.matches, holding=false, timer, index=0;
      if(video){
        const code=panel.querySelector('.scoreLine b'), score=code.nextElementSibling;
        // Programme 46 starts at 20.32 s in this crop. The opening jump
        // combination occupies 21.51–25.92 s of the original demo.
        function scoreAtTime(){
          const t=video.currentTime;
          code.textContent=t<1.19?'Approach':t<5.60?'Jump combination':'3Lz+3T';
          score.textContent=t<1.19?'':t<5.60?'3Lz+3T':'8.39 pts · model';
          link.style.setProperty('--progress',Math.min(1,t/8.08));
        }
        video.muted=true;
        video.addEventListener('timeupdate',scoreAtTime);
      }
      function sync(){
        clearInterval(timer);
        const running=inView&&!paused&&!holding&&!document.hidden;
        control.setAttribute('aria-label',(paused?'Play ':'Pause ')+control.dataset.title);
        control.classList.toggle('stopped',paused);
        if(video){
          if(running)video.play().catch(()=>{if(inView&&!video.error&&video.paused&&!holding){paused=true;sync()}});
          else video.pause();
        }else if(running){
          const reel=link.firstElementChild;
          timer=setInterval(()=>{
            index++;
            reel.style.transform='translateX(-'+100*index+'%)';
            if(index===3){
              setTimeout(()=>{
                reel.style.transition='none';
                reel.style.transform='translateX(0)';
                index=0;
                void reel.offsetWidth;
                reel.style.removeProperty('transition');
              },600);
            }
          },i===1?3500:4300);
        }
      }
      control.onclick=()=>{paused=!paused;sync()};
      link.onpointerenter=e=>{if(e.pointerType==='mouse'){holding=true;sync()}};
      link.onpointerleave=()=>{holding=false;sync()};
      link.onfocus=()=>{holding=true;sync()};
      link.onblur=()=>{holding=false;sync()};
      document.addEventListener('visibilitychange',sync);
      reduce.addEventListener('change',e=>{if(e.matches){paused=true;sync()}});
      new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(panel);
      sync();
    });
  };
})();
