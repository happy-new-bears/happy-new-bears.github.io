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
   ['gallery','Gallery',1075,'gallery'],
   ['friends','Friends',202,'friends','Meet a few friends of mine. Take a look at their work!']
 ];
 const styles = {
   popping: [1144, 'Catch those little hits in the arms? Try turning the skeleton.'],
   hiphop: [763, 'I love hip-hop. Can you see the groove in just a few moving dots?'],
   locking: [1083, 'I love the sudden stops in locking. Watch the elbows.']
 };
 const styleKeys = [...root.querySelectorAll('[data-dance]')];
 const album=galleryAlbums;
 const tabs=[...root.querySelectorAll('[data-bear]')];
 let current=null, sheet=0, bear='onetwo', selected=-1, sayTimer;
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
 // Load one preview sheet at a time. Only the speaking sticker needs its original GIF.
 function galleryLine(index,animate){
   const {cover,intro,stickers}=album[sheet][bear];
   const [id,,line]=stickers[index]||[cover,null,intro];
   const cell=book.children[index<0?stickers.findIndex(item=>item[0]===cover):index];
   const poster=cell.firstChild;
   const preview=document.createElement('canvas');
   preview.width=preview.height=240;
   const paint=()=>preview.getContext('2d').drawImage(poster,0,0);
   if(cell.dataset.ready)paint();
   else cell.addEventListener('painted',paint,{once:true});
   clearTimeout(sayTimer);
   words.textContent=line;
   speaker.replaceChildren(preview);
   if(animate&&!reduce.matches){
     const gif=image(id);
     gif.onload=()=>{
       if(!speaker.contains(preview)||reduce.matches)return;
       speaker.replaceChildren(gif);
       sayTimer=setTimeout(()=>speaker.replaceChildren(preview),2150);
     };
   }
 }
 function fillBook(animate=false) {
   const {title}=album[sheet];
   const {stickers}=album[sheet][bear];
   for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.bear===bear));
   book.setAttribute('aria-label',tabs.find(tab=>tab.dataset.bear===bear).textContent+' · '+title);
   book.replaceChildren();
   get('#sheetCount').textContent=(sheet+1)+' / '+album.length;
   get('#sheetLabel').textContent=title;
   const sheetImage=new Image();
   const cells=stickers.map(([,name],i)=>{
     const b=document.createElement('button'),canvas=document.createElement('canvas');
     canvas.width=canvas.height=240;
     canvas.setAttribute('aria-hidden','true');
     b.type='button';b.title=name;b.setAttribute('aria-label',name);
     b.setAttribute('aria-pressed',String(selected===i));b.append(canvas);
     b.onclick=()=>{
       selected=i;
       for(const cell of cells)cell.setAttribute('aria-pressed',String(cell===b));
       galleryLine(i,true);
     };
     book.append(b);
     return b;
   });
   function paint(i,img,x,y,w,h){
     cells[i].firstChild.getContext('2d').drawImage(img,x,y,w,h,0,0,240,240);
     cells[i].dataset.ready='true';
     cells[i].dispatchEvent(new Event('painted'));
   }
   sheetImage.onload=()=>cells.forEach((b,i)=>paint(i,sheetImage,(i%3)*240,Math.floor(i/3)*240,240,240));
   sheetImage.onerror=()=>stickers.forEach(([id],i)=>{
     const img=image(id);
     img.onload=()=>paint(i,img,0,0,img.naturalWidth,img.naturalHeight);
   });
   sheetImage.src='assets/gallery/'+bear+'-'+(sheet+1)+'.webp?v=study1';
   galleryLine(selected,animate);
 }
 function saveGallery(){
   history.replaceState(history.state,'','#dance/gallery/'+(sheet+1)+'/'+bear);
 }
 function turn(step) {
   sheet=(sheet+step+album.length)%album.length;
   selected=-1;
   saveGallery();
   fillBook();
 }
 for(const tab of tabs)tab.onclick=()=>{
   if(tab.dataset.bear===bear)return;
   bear=tab.dataset.bear;
   saveGallery();
   fillBook(true);
 };
 get('#pageBack').onclick=()=>turn(-1);
 get('#pageNext').onclick=()=>turn(1);
 get('#gallery').addEventListener('keydown',event=>{
   if(event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight'].includes(event.key))return;
   event.preventDefault();
   const direction=event.key==='ArrowLeft'?-1:1;
   if(tabs.includes(event.target)){
     const next=tabs[direction<0?0:1];
     next.focus({preventScroll:true});
     next.click();
     return;
   }
   const index=Array.from(book.children).indexOf(event.target);
   turn(direction);
   book.children[index]?.focus({preventScroll:true});
 });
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
 function show(id,galleryPage,character) {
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
   }else if(key==='gallery'){
     const index=Number(galleryPage)-1;
     sheet=Number.isInteger(index)&&album[index]?index:0;
     bear=character==='nono'?'nono':'onetwo';
     selected=-1;
     fillBook(fromKey);
   }else say(pic,line,fromKey);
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
