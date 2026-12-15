// Keep the original links intact, including their deep links to Research.
(() => {
  const home = document.querySelector('#home');
  const layout = home.querySelector('.homeLayout');
  const gallery = home.querySelector('#previews');

  const cards = [...gallery.querySelectorAll('.story')];
  const narrow = matchMedia('(max-width: 700px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const names = ['3D dance', 'Figure skating', 'Sound localisation', 'Audio separation'];
  const tilts = [-3.8, 2.6, -2.2, 3.65];
  const pegs = [-7, 5, -4, 7];
  const inline = (name, cls) => {
    const part = document.createElement(name);
    part.className = cls;
    return part;
  };
  home.classList.add('lineView');
  const flip = inline('button','turnPrints');
  flip.type='button';
  flip.setAttribute('aria-controls',gallery.id);
  function pageIndicator(){
    const second = gallery.scrollLeft > gallery.clientWidth/2;
    flip.classList.toggle('back',second);
    flip.textContent = second ? '2/2' : '1/2';
    flip.setAttribute('aria-label',second?'Show dance and skating':'Show sound localisation and audio separation');
  }
  flip.onclick=()=>gallery.scrollTo({left:flip.classList.contains('back')?0:gallery.clientWidth,behavior:still.matches?'instant':'smooth'});
  home.querySelector('.featured h2').after(flip);
  gallery.addEventListener('scroll',pageIndicator,{passive:true});
  pageIndicator();
  function makeLine(set) {
    const row = inline('div', 'printRow');
    const line = inline('span', 'photoCord');
    line.setAttribute('aria-hidden','true');
    const two = set.length === 2;
    // Shallow curves between the points on the twine carrying each print.
    const path = two ? 'M0 0 Q120 58 250 85 Q500 116 750 85 Q882 55 1000 0'
      : 'M0 0 Q64 31 133 49 Q248 78 378 95 Q508 105 622 94 Q768 79 867 49 Q940 27 1000 0';
    line.innerHTML = `<svg preserveAspectRatio="none" viewBox="0 0 1000 100" fill="none">
      <path d="${path}" class="twineEdge"/><path d="${path}" class="twineBody"/>
      <path d="${path}" class="twineLight"/><path d="${path}" class="twineGrain"/>
    </svg><i></i><i></i>`;
    row.append(line);
    for(const [i,card] of set.entries()){
      card.style.setProperty('--dip-at', two ? '.85' : [.49,.95,.94,.49][i]);
      row.append(card);
    }
    return row;
  }
  for (const [i,card] of cards.entries()) {
    const print = inline('span','instantPrint');
    const title = card.querySelector('strong');
    const short = inline('span','shortCaption');
    const full = inline('span','fullCaption');
    const peg = inline('span','photoPeg');
    peg.setAttribute('aria-hidden','true');
    const label = card.querySelector('.storyLabel');
    const illustration = card.querySelector('.postcardImg');
    full.textContent = title.textContent;
    short.textContent = names[i];
    card.setAttribute('aria-label', full.textContent + ' · ' + label.querySelector('b').textContent);
    title.replaceChildren(full,short);
    print.append(illustration,title,label);
    card.append(print,peg);
    card.style.setProperty('--tilt', tilts[i]+'deg');
    card.style.setProperty('--pin-angle', pegs[i]+'deg');
    card.style.setProperty('--swing', (i%2 ? -.95 : .95)+'deg');
  }
  let layoutMode = '', update = 0;
  function fit(){
    if (home.hidden || !home.clientHeight) return;
    const portrait = home.clientHeight > Math.max(725,home.clientWidth*.95);
    const mode = narrow.matches || portrait ? 'pairs' : 'row';
    if (mode !== layoutMode) {
      layoutMode = mode;
      layout.classList.toggle('paired',mode==='pairs');
      gallery.replaceChildren(...(mode==='pairs' ? [makeLine(cards.slice(0,2)),makeLine(cards.slice(2))] : [makeLine(cards)]));
    }
    const rows = gallery.children.length;
    const bounds = home.clientHeight;
    const width = gallery.clientWidth;
    // Preserve the illustrations' native 3:2 ratio whenever the page permits.
    // Measure the actual prose height and printed captions on each device.
    layout.classList.remove('shortLine');
    layout.style.removeProperty('--air');
    gallery.style.removeProperty('--art-limit');
    gallery.style.removeProperty('--print-limit');
    layout.style.removeProperty('--fridge-limit');
    function excess(){return Math.max(0, layout.offsetHeight - bounds + 1)}
    const initial = excess();
    if (!initial) {
      if(!narrow.matches)layout.style.setProperty('--air',Math.min(220,bounds-layout.offsetHeight)+'px');
      return;
    }
    const fridge = layout.querySelector('.appliance');
    const image = gallery.querySelector('.postcardImg');
    if (narrow.matches) {
      const reducedWidth = Math.max(Math.min(width*.62,202),fridge.offsetWidth-initial*.84);
      layout.style.setProperty('--fridge-limit', reducedWidth+'px');
    }
    let limit = image.offsetHeight - excess()/rows;
    if(narrow.matches && limit < 56){
      // On short phones the same four prints slide in pairs on one longer cord.
      layout.classList.add('shortLine');
      layout.style.removeProperty('--fridge-limit');
      gallery.style.removeProperty('--art-limit');
      const overflow=excess();
      if(overflow)layout.style.setProperty('--fridge-limit',Math.max(bounds<450?151:174,fridge.offsetWidth-overflow*.73)+'px');
    }
    // Keep the subjects in frame on shorter screens. Scale the whole print
    // before cropping it, while keeping each clip centred on its point.
    const bands = layout.classList.contains('shortLine') ? 1 : rows;
    if (excess()) {
      const cardWidth=cards[0].offsetWidth;
      const floor=narrow.matches ? Math.max(118,cardWidth*.78) : cardWidth*.77;
      const target=Math.min(cardWidth,Math.max(floor,cardWidth-excess()/bands));
      gallery.style.setProperty('--print-limit',target+'px');
    }
    limit=image.offsetHeight-excess()/bands;
    if(excess())gallery.style.setProperty('--art-limit',Math.floor(Math.max(narrow.matches?41:70,limit-1))+'px');
  }
  function resize(){
    cancelAnimationFrame(update);
    update=requestAnimationFrame(fit);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(home);
  observer.observe(layout.querySelector('.introWords'));
  document.fonts.ready.then(resize);
  document.fonts.addEventListener('loadingdone',resize);
  narrow.addEventListener('change',resize);
  window.addEventListener('hashchange',resize);
  fit();
  // A single, damped swing about the point of attachment on release.
  cards.forEach((card,i)=>{
    const print = card.querySelector('.instantPrint');
    let pendulum;
    card.addEventListener('pointerenter',()=>pendulum?.cancel());
    card.addEventListener('pointerleave',e=>{
      if(still.matches||e.pointerType!=='mouse'||home.hidden||card.matches(':focus-visible'))return;
      const a=tilts[i];
      pendulum=print.animate([0,1.29,.88,1.045,1].map((v,k)=>({
        transform:'rotate('+a*v+'deg) scale('+(k?1:1.035)+')',offset:[0,.32,.59,.83,1][k],
        easing:'ease-in-out'
      })),{duration:760});
    });
  });
})();
