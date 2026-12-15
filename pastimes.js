'use strict';
window.makePastimes = function(root) {
 const get = s => root.querySelector(s);
 const piano = get('#pianoAct video');
 const listen = get('#pianoAct .pressPlay');
 const dance = window.showDance(get('#fineDance'));
 const keys = get('.keys');
 const stage = get('.hobbyStage');
 const speaker = get('.speaker');
 const words = get('#words');
 const book = get('#stickerBook');
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const pages = [
   ['visitors','Visitors',147,'visitors','Hello from Singapore! Where are you visiting from?'],
   ['piano','Piano',628,'pianoAct','Here’s a little piano piece I played. Want to listen?'],
   ['dance','Dance',1144,'danceAct',''],
   ['gallery','Gallery',1075,'gallery','Pick a sticker and I’ll tell you what I’m up to.'],
   ['friends','Friends',202,'friends','Meet a few friends of mine. Take a look at their work!']
 ];
 const styles = {
   popping: [1144, 'Catch those little hits in the arms? Try turning the skeleton.'],
   hiphop: [763, 'I love hip-hop. Can you see the groove in just a few moving dots?'],
   locking: [1083, 'I love the sudden stops in locking. Watch the elbows.']
 };
 const styleKeys = [...root.querySelectorAll('[data-dance]')];
 const prints = [
   [940,'Reading break','One more page. Then I’ll get up.'],
   [1023,'Table tennis','That one caught the edge!'],
   [147,'Out for a ride','I’ll take the long way home.'],
   [367,'Surf’s up','Who needs a surfboard?'],
   [1150,'At the keyboard','One more line of code before lunch.'],
   [905,'Watermelon','I saved you a slice.'],
   [724,'Movie time','I’ve got the screen. You bring the popcorn.'],
   [763,'Red shades','I brought my dancing shoes. And the shades.'],
   [1075,'Carrot hat','It’s a hat. It’s also a snack.'],
   [18,'Coffee break','I’m on my first cup. How about you?'],
   [1086,'Road trip','Hop in. I’ve got the tiny red car.'],
   [466,'Ready for takeoff','Still waiting for the propeller to lift me up.'],
   [1079,'In the kitchen','Can you pass me a bigger bowl?'],
   [628,'On the beat','I’m counting in. Five, six, seven, eight!'],
   [1082,'Scooter ride','Beep beep. Coming through!'],
   [942,'Purple mood','Turns out I have these in every colour.'],
   [1144,'Bear suit','A bear dressed up as a bear.'],
   [202,'Hello there','You found the last sticker. Hi!']
 ];
 let current = null, sheet = 0, sayTimer;
 const perPage = 9, sheetTotal = Math.ceil(prints.length / perPage);
 function image(id) {
   const img = new Image(240,240);
   img.alt=''; img.draggable=false;
   img.src='assets/'+id+'.gif';
   return img;
 }
 // Canvas keeps the original first frame on the keys, including offline.
 function still(id, animate=false){
   const img=image(id);
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=240;
   canvas.setAttribute('aria-hidden','true');
   const draw=()=>canvas.getContext('2d').drawImage(img,0,0,240,240);
   if(img.complete && img.naturalWidth) draw();
   else img.addEventListener('load',draw,{once:true});
   if(animate&&!reduce.matches){
     speaker.replaceChildren(img);
     clearTimeout(sayTimer);
     sayTimer=setTimeout(()=>speaker.replaceChildren(canvas),2150);
   }
   return canvas;
 }
 function say(id,text,animate) {
   clearTimeout(sayTimer);
   words.textContent=text;
   if(animate&&!reduce.matches)still(id,true);
   else speaker.replaceChildren(still(id));
 }
 function fillBook() {
   book.replaceChildren();
   get('#sheetCount').textContent=(sheet+1)+' / '+sheetTotal;
   get('#sheetLabel').textContent=sheet===0?'A day in stickers':'Out and about';
   for(const [id,name,line] of prints.slice(sheet*perPage,(sheet+1)*perPage)){
     const b=document.createElement('button');
     b.type='button';b.title=name;b.setAttribute('aria-label',name);
     b.setAttribute('aria-pressed','false');b.append(still(id));
     b.onclick=()=>{
       book.querySelectorAll('button').forEach(key=>key.setAttribute('aria-pressed',String(key===b)));
       say(id,line,true);
     };
     book.append(b);
   }
 }
 function turn(step) {
   sheet=(sheet+step+sheetTotal)%sheetTotal;
   fillBook();
   say(1075,pages.find(([id])=>id==='gallery')[4],false);
 }
 get('#pageBack').onclick=()=>turn(-1);
 get('#pageNext').onclick=()=>turn(1);
 function pause(){
   if(!piano.paused)piano.pause();
   dance.pause();
 }
 // A direct Piano link or the Piano key can start buffering. Only Play starts sound.
 function preparePiano(){
   if(piano.hasAttribute('src'))return;
   piano.poster=piano.dataset.poster;
   piano.preload='auto';
   piano.src=piano.dataset.src;
 }
 listen.onclick=()=>{
   if(current!=='piano'||root.hidden)return;
   if(piano.error)piano.load();
   piano.controls=true;
   piano.play().catch(()=>{piano.controls=false;listen.hidden=false});
 };
 piano.onplay=()=>{
   if(current!=='piano'||root.hidden) piano.pause();
   else listen.hidden=true;
 };
 piano.onended=()=>{
   piano.controls=false;
   piano.currentTime=0;
   listen.hidden=false;
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',pause);
 function show(id) {
   if(!id){
     if(current)pause();
     current=null;
     return;
   }
   const style=Object.hasOwn(styles,id)?id:id==='dance'?'popping':null;
   const [key,,pic,act,line]=pages.find(([key])=>key===(style?'dance':id))||pages[0];
   if(current!==key)pause();
   const fromKey=current!==null;
   current=key;
   for(const section of stage.children)section.hidden=section.id!==act;
   if(key==='piano')preparePiano();
   for(const btn of keys.children)btn.setAttribute('aria-pressed',String(btn.dataset.hobby===key));
   if(style){
     for(const btn of styleKeys)btn.setAttribute('aria-pressed',String(btn.dataset.dance===style));
     dance.select(style);
     say(...styles[style],fromKey);
   }else say(pic,line,fromKey);
   if(key==='gallery')fillBook();
 }
 function choose(id){
   const hash='#dance/'+id;
   if(location.hash===hash)show(id);
   else location.hash=hash;
 }
 styleKeys.forEach(btn=>btn.onclick=()=>choose(btn.dataset.dance));
 pages.forEach(([key,label,pic,act],i)=>{
   const btn=document.createElement('button');
   btn.type='button';btn.dataset.hobby=key;
   btn.setAttribute('aria-controls','words '+act);
   btn.append(still(pic),label);
   btn.onclick=()=>choose(key==='dance'?'popping':key);
   btn.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
     e.preventDefault();
     const index=e.key==='ArrowLeft'?(i+pages.length-1)%pages.length:
       e.key==='ArrowRight'?(i+1)%pages.length:[3,3,4,0,2][i];
     keys.children[index].focus({preventScroll:true});
     keys.children[index].click();
   };
   keys.append(btn);
 });
 return show;
};
