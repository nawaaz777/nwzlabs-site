/* NWZ Labs micro-interactions (v10, 20 Dec 2026).
   Magnetic Button on the main buttons, Button to Progress on the buttons that lead to sign-up, payment or the waitlist.
   Adds no text and moves nothing in the layout: the pull uses the separate `translate` property and the fill sits
   behind the label. Everything stays still when the device asks for reduced motion. */
(function(){
'use strict';
var RM=window.matchMedia('(prefers-reduced-motion: reduce)');
var FINE=window.matchMedia('(hover: hover) and (pointer: fine)');
var css='.btn.mx-p{position:relative;isolation:isolate;overflow:hidden}'+
 '.btn .mx-fill{position:absolute;inset:0;z-index:-1;pointer-events:none;background:currentColor;opacity:.2;transform:scaleX(0);transform-origin:left center;border-radius:inherit}'+
 '@media (prefers-reduced-motion: reduce){.btn .mx-fill{display:none}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---- Magnetic Button: the button leans a few pixels toward the pointer, then springs back ---- */
var MAX=7;
function magnet(b){
 var tx=0,ty=0,x=0,y=0,vx=0,vy=0,raf=0,inside=false;
 function tick(){
  var k=.16,d=.72;vx=(vx+(tx-x)*k)*d;vy=(vy+(ty-y)*k)*d;x+=vx;y+=vy;
  if(!inside&&Math.abs(x)<.05&&Math.abs(y)<.05&&Math.abs(vx)<.05&&Math.abs(vy)<.05){x=y=0;b.style.translate='';raf=0;return}
  b.style.translate=x.toFixed(2)+'px '+y.toFixed(2)+'px';raf=requestAnimationFrame(tick)
 }
 function go(){if(!raf)raf=requestAnimationFrame(tick)}
 b.addEventListener('pointermove',function(e){
  if(RM.matches||!FINE.matches||e.pointerType!=='mouse')return;
  var r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  inside=true;tx=Math.max(-1,Math.min(1,(e.clientX-cx)/(r.width/2)))*MAX;ty=Math.max(-1,Math.min(1,(e.clientY-cy)/(r.height/2)))*MAX*.6;go()
 });
 b.addEventListener('pointerleave',function(){inside=false;tx=ty=0;go()});
 b.addEventListener('blur',function(){inside=false;tx=ty=0;go()});
 RM.addEventListener&&RM.addEventListener('change',function(){if(RM.matches){inside=false;tx=ty=x=y=vx=vy=0;b.style.translate=''}});
}

/* ---- Button to Progress: a fill runs under the label while the next page opens ---- */
function fillOf(b){var f=b.querySelector(':scope > .mx-fill');if(!f){f=document.createElement('span');f.className='mx-fill';f.setAttribute('aria-hidden','true');b.prepend(f);b.classList.add('mx-p')}return f}
function startProgress(b){
 if(b.getAttribute('aria-busy')==='true')return false;
 b.setAttribute('aria-busy','true');
 if(!RM.matches){
  var f=fillOf(b);
  if(f.animate){f.getAnimations().forEach(function(a){a.cancel()});
   f.animate([{transform:'scaleX(0)'},{transform:'scaleX(.55)',offset:.35},{transform:'scaleX(.9)'}],{duration:2600,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'})}
 }
 clearTimeout(b._mxT);b._mxT=setTimeout(function(){resetProgress(b)},8000);
 return true
}
function finishProgress(b){var f=b.querySelector(':scope > .mx-fill');if(f&&f.animate&&!RM.matches){f.getAnimations().forEach(function(a){a.cancel()});f.animate([{transform:'scaleX(.9)'},{transform:'scaleX(1)'}],{duration:180,fill:'forwards'})}}
function resetProgress(b){
 clearTimeout(b._mxT);b.removeAttribute('aria-busy');
 var f=b.querySelector(':scope > .mx-fill');if(f&&f.getAnimations)f.getAnimations().forEach(function(a){a.cancel()});
}
var busy=[];
function progressLink(a,when){
 a.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!when())return;
  if(startProgress(a)){busy.push(a);if(a.target!=='_blank')setTimeout(function(){finishProgress(a)},420)}
 });
}
function progressForm(form){
 var b=form.querySelector('button[type=submit], .btn[type=submit]');if(!b)return;
 form.addEventListener('submit',function(e){
  if(e.defaultPrevented)return;
  if(b.getAttribute('aria-busy')==='true'){e.preventDefault();return}
  startProgress(b);busy.push(b);
 });
}
window.addEventListener('pageshow',function(){busy.splice(0).forEach(resetProgress)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')setTimeout(function(){busy.splice(0).forEach(resetProgress)},600)});

function init(){
 var all=[].slice.call(document.querySelectorAll('main .btn:not(.small), .navright .btn'));
 all.forEach(function(b){if(!b.closest('.movie, #conversation'))magnet(b)});
 /* buttons that lead to payment or register interest; read at click time, because checkout.js can switch
    the Brain order buttons to a Paystack payment page once one exists */
 [].slice.call(document.querySelectorAll('a.btn')).forEach(function(a){
  progressLink(a,function(){
   var pay=/^https:\/\/(?:www\.)?paystack\.com\/pay\//.test(a.href||'');
   var waitlist=/^https:\/\/wa\.me\/.*waitlist/i.test(a.href||'');
   return pay||waitlist
  })
 });
 [].slice.call(document.querySelectorAll('form.signup')).forEach(progressForm);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
