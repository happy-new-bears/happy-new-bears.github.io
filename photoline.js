// Keep the original links intact, including their deep links to Research.
(() => {
  const home = document.querySelector('#home');
  const layout = home.querySelector('.homeLayout');
  const gallery = home.querySelector('#previews');
  const bearPrints = ['3dv-dance','aaai-skating','eccv-localisation','bmvc-separation'];
  const printImages = [];
  const cards = [...gallery.querySelectorAll('.story')];
  const narrow = matchMedia('(max-width: 700px) and (min-height: 501px), (max-width: 599px)');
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
    const img = new Image(540,360);
    img.alt = '';
    img.draggable = false;
    printImages.push(img);
    illustration.classList.add('bearPrint');
    illustration.append(img);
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
  function enablePrintMotion() {
    const heading = home.querySelector('.featured h2');
    const group = inline('div','printHeading');
    const control = inline('button','printMotion');
    control.type = 'button';
    control.setAttribute('aria-controls',gallery.id);
    heading.before(group);
    group.append(heading,control);
    let paused = still.matches;
    function refreshPrints() {
      const action = paused ? 'Play project illustrations' : 'Pause project illustrations';
      control.setAttribute('aria-label',action);
      control.title = action;
      control.classList.toggle('paused',paused);
      printImages.forEach((img,i)=>{
        img.src='assets/research/loops/'+bearPrints[i]+(paused?'.webp':'.gif')+'?v=scarf';
      });
    }
    control.onclick = () => {paused=!paused;refreshPrints()};
    still.addEventListener('change',()=>{paused=still.matches;refreshPrints()});
    refreshPrints();
  }
  enablePrintMotion();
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
    const bounds = home.clientHeight;
    const width = gallery.clientWidth;
    // Start from full-size prints. Never change the height of an illustration.
    layout.classList.remove('shortLine');
    layout.style.removeProperty('--air');
    gallery.style.removeProperty('--print-limit');
    layout.style.removeProperty('--fridge-limit');
    function excess(){return Math.max(0, layout.offsetHeight - bounds + 3)}
    const initial = excess();
    if (!initial) {
      if(!narrow.matches)layout.style.setProperty('--air',Math.min(220,bounds-layout.offsetHeight)+'px');
      return;
    }
    const fridge = layout.querySelector('.appliance');
    if (narrow.matches) {
      const reducedWidth = Math.max(Math.min(width*.62,202),fridge.offsetWidth-initial*.84);
      layout.style.setProperty('--fridge-limit', reducedWidth+'px');
      // Prefer a single swipeable line over two rows of tiny photos.
      if (cards[0].offsetWidth-excess()/2 < 134) {
        layout.classList.add('shortLine');
        layout.style.removeProperty('--fridge-limit');
        const overflow=excess();
        if(overflow)layout.style.setProperty('--fridge-limit',Math.max(bounds<450?151:174,fridge.offsetWidth-overflow*.73)+'px');
      }
    }
    if (!excess()) return;
    // Find the largest whole print that fits, including the real caption height.
    let high=cards[0].offsetWidth, low=Math.min(high,narrow.matches||bounds<360?102:122);
    while (high-low>1) {
      const candidate=Math.floor((low+high)/2);
      gallery.style.setProperty('--print-limit',candidate+'px');
      if(excess()) high=candidate;
      else low=candidate;
    }
    gallery.style.setProperty('--print-limit',low+'px');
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
