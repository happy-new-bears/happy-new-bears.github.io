// A short display can leaf through the same complete entries, with working
// deep links. Leave native scrolling available for very large text settings.
window.fitEntries=function(root,selector){
 const layout=root.firstElementChild;
 const studies=root.id==='research';
 const items=[...root.querySelectorAll(selector)];
 const sections=studies?[]:[...root.querySelectorAll('.xp>div')];
 const controls=document.createElement('div');
 controls.className='leafTools';controls.hidden=true;
 controls.innerHTML='<button type="button">Previous</button><span role="status"></span><button type="button">Next</button>';
 layout.append(controls);
 const [prev,label,next]=controls.children;
 let pages=[],page=0;
 function display(entries){
   items.forEach(item=>{
     item.hidden=!entries.includes(item);
     item.classList.toggle('finalEntry',item===entries.at(-1));
   });
   sections.forEach(group=>group.hidden=!entries.some(item=>item.parentNode===group));
 }
 function turn(n){
   if(!pages[n])return;
   page=n;display(pages[n]);
   prev.disabled=n===0;next.disabled=n===pages.length-1;
   label.textContent='Page '+(n+1)+' of '+pages.length;
   root.scrollTop=0;
   if(studies){
     window.refreshStudy?.();
     root.dispatchEvent(new CustomEvent('studypage',{detail:{index:items.indexOf(pages[n][0]),single:pages[n].length===1}}));
   }
 }
 function layoutPages(focus){
   if(root.hidden||!root.clientHeight)return;
   const first=focus||pages[page]?.[0];
   controls.hidden=true;
   root.classList.remove('paged');
   display(items);
   pages=[items];page=0;
   if(root.scrollHeight>root.clientHeight+1){
     root.classList.add('paged');
     controls.hidden=false;
     pages=[];
     for(const item of items){
       let last=pages.at(-1);
       if(!last||studies||last[0].parentNode!==item.parentNode){pages.push([item]);continue}
       display([...last,item]);
       if(root.scrollHeight>root.clientHeight+1)pages.push([item]);
       else last.push(item);
     }
   }
   turn(Math.max(0,pages.findIndex(p=>p.includes(first))));
 }
 prev.onclick=()=>turn(page-1);next.onclick=()=>turn(page+1);
 let touch;
 root.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
 root.addEventListener('touchend',e=>{
   if(!touch||controls.hidden||!e.changedTouches.length)return;
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
   touch=null;
   if(Math.abs(dx)>48&&Math.abs(dx)>1.5*Math.abs(dy))turn(page+Math.sign(-dx));
 },{passive:true});
 root.addEventListener('keydown',e=>{
   if(controls.hidden||e.target.closest('video')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();turn(page+(e.key==='ArrowRight'?1:-1));
   }
 });
 if(studies)root.addEventListener('studyfit',()=>layoutPages());
 const observer=new ResizeObserver(()=>layoutPages());
 observer.observe(root);
 document.fonts.ready.then(()=>layoutPages());
 return id=>layoutPages(items.find(i=>i.id===id)||items[0]);
};
