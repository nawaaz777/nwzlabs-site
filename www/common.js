'use strict';
const find=(s,e=document)=>e.querySelector(s), all=(s,e=document)=>Array.from(e.querySelectorAll(s));
const header=find('.mast'),menu=find('#toggle'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),portrait=window.matchMedia('(max-width:760px) and (orientation:portrait), (max-width:640px)');
const limit=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),smooth=(a,b,v)=>{const t=limit((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
function show(el,v,active=v>.5){el.style.opacity=v;el.style.pointerEvents=active?'auto':'none';el.inert=!active}
function expand(v){header.classList.toggle('open',v);menu.setAttribute('aria-expanded',String(v))}
menu.onclick=()=>expand(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){expand(false);menu.focus()}});
function barStyle(){header.classList.toggle('solid',scrollY>20)}
addEventListener('scroll',barStyle,{passive:true});barStyle();
const film=find('.movie');
if(film){
 const video=find('video',film);
 all('.watch').forEach(b=>b.onclick=()=>{film.showModal();video.play().catch(()=>{})});
 find('.close',film).onclick=()=>film.close();film.addEventListener('click',e=>{if(e.target===film)film.close()});
 film.onclose=()=>{video.pause();video.currentTime=0};
}
function scrollTour(anchors,render,measure){
 const story=find('#story'),scene=find('.scene'),intro=find('.intro'),steps=all('[data-go]'),dots=find('.dots'),hint=find('.scroll');
 let y0=0,span=1,scheduled=false,h=0,w=0,last=-1,N=steps.length-1;
 const jump=(n,behavior='smooth')=>scrollTo({top:y0+span*n/N,behavior:reduced.matches?'instant':behavior});
 function read(){
  scheduled=false;
  const raw=limit((window.scrollY-y0)/span)*N;
  if(raw>=N&&last===N||raw===0&&last===0)return;
  const p=reduced.matches?Math.round(raw):raw,active=Math.round(p);
  let titleFade=1-smooth(0,.37,p);
  intro.style.transform='translateY('+(-.22*h*smooth(0,.68,p))+'px) scale('+(1-.16*smooth(0,.68,p))+')';
  show(intro,titleFade);show(hint,1-smooth(0,.16,p));show(dots,smooth(.32,.72,p));
  if(Math.round(last)!==active){steps.forEach((e,i)=>{if(i===active)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')})}
  render(p,w,h,portrait.matches);last=p;
 }
 function onScroll(){if(!scheduled){requestAnimationFrame(read);scheduled=true}}
 function recalc(){
   h=scene.offsetHeight;w=scene.offsetWidth;y0=story.getBoundingClientRect().top+window.scrollY;span=Math.max(1,story.offsetHeight-1.24*h);
   measure(w,h,portrait.matches);last=-1;read()
 }
 function byHash(behavior){const pos=anchors[location.hash];if(typeof pos==='number')jump(pos,behavior)}
 all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  let hash=a.getAttribute('href');if(!(hash in anchors))return;
  e.preventDefault();if(location.hash!==hash)history.pushState(null,'',hash);byHash('smooth')
 }));
 steps.forEach((b,i)=>b.addEventListener('click',()=>jump(i)));
 window.addEventListener('hashchange',()=>byHash('smooth'));
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('resize',recalc);reduced.addEventListener('change',recalc);
 recalc();document.fonts.ready.then(()=>{recalc();if(window.scrollY<1)byHash('instant')});
 window.addEventListener('pageshow',e=>{recalc();if(!e.persisted&&scrollY<1)byHash('instant')});
 if(window.ResizeObserver){const resize=new ResizeObserver(recalc);[intro,...all('.part,.brainpart,.graphic')].forEach(el=>resize.observe(el))}
 return {jump,recalc}
}
