/* A single animated guide follows the current research project. */
(() => {
  'use strict';
  const research = document.getElementById('research');
  const heading = research.querySelector('.rowHead');
  const papers = Array.from(research.querySelectorAll('#studies article'));
  const motionOff = matchMedia('(prefers-reduced-motion: reduce)');

  // Only the speech bubble picks up the colour of each illustrated print.
  const questions = [
    ['Can AI dance in different styles?', '#ffebdc'],
    ['Can AI judge a skating routine?', '#e3f1fc'],
    ['Can you find both sound sources?', '#fff3cd'],
    ['Can you hear each instrument separately?', '#f0e9fc']
  ];
  const assets = ['research/joy', 'research/pencil', 'research/attentive', '628'];
  const headphones = `<svg viewBox="0 0 140 140" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g stroke="#482e3b" stroke-width="3.15">
      <path d="M10 78C8 37 34 12 70 12S132 36 131 78L123 78C123 42 101 21 70 21S18 42 18 78Z" fill="#edbd63"/>
      <path d="M34 23Q70 -3 107 23L102 31Q70 12 39 31Z" fill="#ffda89"/>
      <rect x="5" y="68" width="20" height="33" rx="9" fill="#f6c769"/>
      <rect x="116" y="68" width="20" height="33" rx="9" fill="#f6c769"/>
    </g>
    <path d="M18 73V96M123 73V96" stroke="#b77632" stroke-width="3"/>
    <path d="M10 77V88M130 77V88M45 21Q66 10 88 18" stroke="#fff9eb" stroke-width="3"/>
  </svg>`;
  let current=0;
  function el(name,cls){
    const node=document.createElement(name);
    node.className=cls;return node;
  }
  // Keep a still frame available when the guide is paused.
  function bear(n,cls){
    const host=el('span','studyBear '+cls+' bear'+n);
    host.setAttribute('aria-hidden','true');
    const img=new Image(),canvas=document.createElement('canvas');
    img.alt='';img.draggable=false;canvas.width=canvas.height=250;
    img.onload=()=>{
      if(host.classList.contains('turnReady'))return;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0,250,250);
      host.classList.add('ready');
    };
    img.src='assets/'+assets[n]+'.gif';
    host.append(canvas,img);
    if(n===2)host.insertAdjacentHTML('beforeend',headphones);
    return host;
  }
  // Local sprite strip from the supplied joy.gif (0,1,2,5,6) and twirl.gif
  // (5–9). Reversing the mirrored half completes the turn without file:// fetch.
  const strip=new Image();
  let turnTimer=0;
  const turnFrames=[1,2,5,6,7,8,9,-9,-8,-7,-6,-5,3,4,1,2];
  const centers=[153,146,142,126,122,129,128,127,124,120];
  function drawTurn(frame){
    const id=Math.abs(frame), side=id<5?226:254;
    const ctx=avatars[0].querySelector('canvas').getContext('2d');
    ctx.clearRect(0,0,250,250);
    ctx.save();
    if(frame<0){ctx.translate(250,0);ctx.scale(-1,1)}
    ctx.drawImage(strip,(id%5)*250,id<5?0:250,250,250,
      125-centers[id]*side/250,id<5?16:0,side,side);
    ctx.restore();
  }
  function syncGuideMotion(){
    const live=!research.hidden&&!document.hidden&&!motionOff.matches;
    avatars.forEach((a,i)=>a.classList.toggle('playing',live&&i===current));
    if(!live||current!==0){
      clearTimeout(turnTimer);
      turnTimer=0;
      if(strip.naturalWidth)drawTurn(2);
      return;
    }
    if(!strip.naturalWidth||turnTimer)return;
    let k=0;
    function step(){
      const frame=turnFrames[k];
      drawTurn(frame);
      k=(k+1)%turnFrames.length;
      // Hold the landing for a beat before the next turn.
      const delay=k===0?340:(Math.abs(frame)<5?130:65);
      turnTimer=setTimeout(step,delay);
    }
    step();
  }
  function animate(node,frames,duration){
    if(motionOff.matches||!node.animate)return;
    node.getAnimations().forEach(a=>a.cancel());
    node.animate(frames,{duration,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
  const guide=el('div','paperGuide');
  const portraits=el('span','speakerStack');
  const message=el('span','guideQuestion');
  message.setAttribute('role','status');
  message.setAttribute('aria-live','polite');
  const avatars=questions.map((_,i)=>bear(i,'avatar'));
  portraits.append(...avatars);
  strip.onload=()=>{
    avatars[0].classList.add('turnReady','ready');
    drawTurn(2);
    syncGuideMotion();
  };
  strip.src='assets/research/guide-turn.webp';
  motionOff.addEventListener('change',syncGuideMotion);
  document.addEventListener('visibilitychange',syncGuideMotion);
  guide.append(portraits,message);
  heading.querySelector('h2').after(guide);
  function updateGuide(i,play){
    const [question,tint]=questions[i];
    const changed=current!==i||message.textContent!==question;
    current=i;
    if(changed){
      papers.forEach((p,j)=>p.classList.toggle('listening',j===i));
      avatars.forEach((a,j)=>{a.hidden=j!==i});
      message.style.setProperty('--bubble',tint);
      message.textContent=question;
    }
    syncGuideMotion();
    if(changed&&play&&!research.hidden&&!motionOff.matches){
      const a=avatars[i];
      if(i!==0)animate(a,[{transform:'translateY(3px) scale(.93) rotate(-5deg)'},{transform:'translateY(-2px) scale(1.03)',offset:.55},{transform:'none'}],310);
      animate(message,[{opacity:.4,transform:'translateX(-4px)'},{opacity:1,transform:'none'}],175);
    }
  }
  papers.forEach((paper,i)=>{
    paper.style.setProperty('--bubble',questions[i][1]);
    paper.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')updateGuide(i,true)});
    paper.addEventListener('pointerdown',event=>{if(event.pointerType!=='mouse')updateGuide(i,true)});
    paper.addEventListener('focusin',()=>updateGuide(i,true));
  });
  research.addEventListener('studypage',e=>{
    if(e.detail.single)updateGuide(e.detail.index,true);
  });
  function onRoute(){
    if(research.hidden){syncGuideMotion();return}
    const m=location.hash.match(/^#research\/([0-3])$/);
    const single=papers.filter(p=>!p.hidden);
    updateGuide(single.length===1?papers.indexOf(single[0]):m?Number(m[1]):0,true);
  }
  window.addEventListener('hashchange',onRoute);
  research.dispatchEvent(new Event('studyfit'));
  onRoute();
})();
