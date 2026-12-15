'use strict';
const $=selector=>document.querySelector(selector), $$=selector=>Array.from(document.querySelectorAll(selector));
const field=$('.magnetField'), rack=$('#miniShelf'), front=$('#front'), app=$('.appliance');
 const selected=[0,1,2,3,4,7];
 const names=['Birmingham','Singapore','Experience','Research','Papers','Beyond Research'];
 field.innerHTML=selected.map((i,j)=>`<button data-show="${items[i][1]}" class="magnet" style="--a:${items[i][2]}deg">${token(i)}<em>${names[j]}</em></button>`).join('');
rack.innerHTML=`<div class="miniHeader"><strong>Project shelf</strong><button id="shut">← Close door</button></div><div class="bottles">${projects.map(([tag,name,p],i)=>`<a href="${p.links[0][1]}" target="_blank" rel="noopener noreferrer" title="${name}">${product(i)}<strong>${tag}</strong><span>${p.venue}</span></a>`).join('')}</div>`;

window.openDoor=function(show){
 document.body.classList.toggle('open',show);
 front.inert=show;rack.inert=!show;
 $('.handle').setAttribute('aria-expanded',String(show));
 (show?$('#shut'):$('.handle')).focus({preventScroll:true});
};
$('#shut').onclick=()=>window.openDoor(false);

const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const pages=[
 ['home','Home','Home',null],['research','Research','Research',3],
 ['publications','Publications','Papers',4],['experience','Experience','Experience',2],
 ['dance','Beyond Research','Beyond Research',7]
];
const house=`<svg class="house" viewBox="0 0 40 40" aria-hidden="true"><path d="M7 17v19h26V17L20 6Z" fill="#fff5d6" stroke="#85412c" stroke-width="1.5"/><path fill="#c16145" stroke="#85412c" stroke-width="1.4" d="M3 18 18.5 4Q20 2 22 4L37 18 34 22 20 9 6 22Z"/><path fill="#4f897a" stroke="#234c46" stroke-width="1.4" d="M16 36V23q4-4 8 0v13Z"/><circle cx="20" cy="15.5" r="2.8" fill="#dd9246"/></svg>`;
const ext=(text,href)=>`<a target="_blank" rel="noopener noreferrer" href="${href}">${text}&nbsp;↗</a>`;
$('#dock').innerHTML=pages.map(([id,title,short,icon])=>`<a href="#${id}" aria-label="${title}">${icon===null?house:token(icon)}<span class="long">${title}</span><span class="short">${short}</span></a>`).join('');
$('#quickPages').innerHTML=pages.map(([id,title])=>`<a href="#${id}">${title}</a>`).join('');
$('#quickPages').insertAdjacentHTML('beforeend','<a href="#dance/gallery">Gallery</a><a href="#dance/visitors">Visitor map</a>');
$('#quickProfiles').innerHTML=$$('.profiles a:not(.write)').map(a=>a.outerHTML).join('');
const tones=['#a84323','#135782','#735796','#126a54'];
$('#previews').innerHTML=projects.map(([tag,name,p],i)=>`<a href="#research/${i}" class="story" style="--tone:${tones[i]}"><span class="postcardImg art${i}"></span><span class="storyLabel"><b>${p.venue}</b><span>↗</span></span><strong>${name}</strong></a>`).join('');
$('#studies').innerHTML=projects.map(([tag,name,p,summary],i)=>{
 const media=i?window.researchMedia(i,p.links[0][1]):'<video playsinline muted controls loop preload="metadata" src="assets/motion/dance.mp4" poster="assets/motion/dance.webp" aria-label="Three generated dances"></video>';
 return `<article id="project${i}" style="--tone:${tones[i]}"><div class="artwork">${media}</div><div class="studyText"><b class="venue">${p.venue}</b><h3><a target="_blank" rel="noopener" href="${p.links[0][1]}">${name}</a></h3><p>${summary}</p><div class="links">${p.links.map(([l,h])=>ext(l,h)).join('')}</div></div></article>`;
}).join('');
window.enablePreviews();
window.renderRecords();
const showHobby=window.makePastimes($('#dance'));
const clockFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const tick=()=>$('#localTime').textContent=clockFormat.format(new Date());
tick();setInterval(tick,15000);
const quick=$('#quickPanel'),start=$('#start');
function setStart(show,refocus=false){
 quick.hidden=!show;
 start.setAttribute('aria-expanded',String(show));
 if(show)quick.querySelector('a').focus({preventScroll:true});
 else if(refocus)start.focus({preventScroll:true});
}
start.onclick=()=>setStart(quick.hidden);
document.addEventListener('pointerdown',e=>{if(!quick.hidden&&!quick.contains(e.target)&&!start.contains(e.target))setStart(false)});
document.addEventListener('focusin',e=>{if(!quick.hidden&&!quick.contains(e.target)&&!start.contains(e.target))setStart(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!quick.hidden){setStart(false,true);return}
 if(e.key==='Escape'&&front.inert&&!document.fullscreenElement)window.openDoor(false);
 if(e.target.closest('#dock')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const keys=$$('#dock a');keys[(keys.indexOf(e.target.closest('a'))+(e.key==='ArrowLeft'?-1:1)+keys.length)%keys.length].focus();
 }
});
const film=$('#studies video');
let userPaused=reduced.matches,playingPage=false;
function playFilm(){if(playingPage&&!userPaused&&!document.hidden&&!film.closest('article').hidden)film.play().catch(()=>{});else film.pause()}
film.addEventListener('pause',()=>{if(playingPage&&!document.hidden&&!film.closest('article').hidden)userPaused=true});
film.addEventListener('play',()=>{userPaused=false});
document.addEventListener('visibilitychange',playFilm);
reduced.addEventListener('change',e=>{if(e.matches){userPaused=true;playFilm()}});
window.refreshStudy=playFilm;
const adjustEntries={
 research:window.fitEntries($('#research'),'#studies article'),
 experience:window.fitEntries($('#experience'),'.xp article')
};
const panels=$$('[data-screen]');
let active='';
function navigate(){
 const raw=location.hash.slice(1);
 const route=raw==='beyond'?'dance':raw;
 const [request,detail]=(['visitors','gallery','friends'].includes(route)?'dance/'+route:route).split('/');
 const [id,title]=pages.find(([name])=>name===request)||pages[0];
 const panel=panels.find(node=>node.dataset.screen===id);
 const old=active;active=id;
 setStart(false);
 if(id!=='home'&&front.inert)window.openDoor(false);
 playingPage=id==='research';playFilm();
 for(const node of panels) node.hidden=node!==panel;
 if(old!==id)panel.scrollTop=0;
 showHobby(id==='dance'?detail||'piano':null);

 for(const a of $$('#dock a, #quickPages a')){
  if(a.hash==='#'+id||(id==='dance'&&a.hash==='#dance/'+detail))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 $('.location').textContent=title;
 document.title='Han Hu · '+title;
 if(old&&!reduced.matches&&old!==id)panel.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
 if(old&&old!==id&&!document.activeElement.closest('#dock'))panel.focus({preventScroll:true});
 const focusId=id==='research'&&/^[0-3]$/.test(detail)?'project'+detail:id==='experience'&&['brum','smu','teaching','service'].includes(detail)?detail:null;
 adjustEntries[id]?.(focusId);
 if(focusId){
  const item=document.getElementById(focusId);
  requestAnimationFrame(()=>{
   if(active!==id)return;
   item.scrollIntoView({block:'nearest',behavior:'instant'});
   if(!reduced.matches)item.animate([{backgroundColor:'#fff3cf'}, {backgroundColor:'transparent'}],{duration:1450});
  });
 }else if(old===id)panel.scrollTop=0;
}
const routes={brum:'experience/brum',smu:'experience/smu',papers:'publications'};
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-show]');
 const a=e.target.closest('a[href^="#"]');
 if(!btn&&!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const path=btn?(routes[btn.dataset.show]||btn.dataset.show):a.hash.slice(1);
 if(!pages.some(([k])=>k===path.split('/')[0]))return;
 e.preventDefault();
 if(location.hash.slice(1)===path)navigate();else location.hash=path;
});
window.addEventListener('hashchange',navigate);navigate();
