'use strict';
const phone=find('.hardware'),face=find('#mobile'),f=Fireroom,g=face.getContext('2d'),sky=find('.view'),vista=find('.vista'),intro=find('.intro'),chapters=all('.part');
const scale=face.width/452,casing=document.createElement('canvas');
casing.width=face.width;casing.height=face.height;
const base=casing.getContext('2d');base.scale(scale,scale);f.body(base);
let lastFace='',week=0,ask=1,started=-2000,ani=0,pos=0;
function paint(view,time){
 const frame=[view,week,Math.round(time*1000)].join('/');
 if(frame===lastFace)return;
 lastFace=frame;
 const d=f.weeks[view>=4?week:0];
 const label='Example Fireroom chat. Week ending '+d.date+'. Sales '+f.money(d.sales)+', cash in '+f.money(d.cash)+', cash out '+f.money(d.out)+'.';
 if(phone.getAttribute('aria-label')!==label)phone.setAttribute('aria-label',label);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,face.width,face.height);
 g.drawImage(casing,0,0);g.scale(scale,scale);f.chat(g,view,week===1&&view>=4?1:0,time)
}
const updateNote=()=>{
  const d=f.weeks[week],v=f.money;
  find('.readout').textContent=[v(d.sales)+' in sales for the week ending '+d.date+'.',v(d.cash)+' came in and '+v(d.out)+' went out.',v(d.cash-d.out)+' more came in than went out.'][ask];
  all('[data-week]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.week===week));
  all('[data-ask]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ask===ask))
};
function respond(){
 const t=reduced.matches?1:limit((performance.now()-started)/650);
 if(pos>=3.55){paint(4+ask,t);if(t<1)ani=requestAnimationFrame(respond)}
}
all('button[data-ask],button[data-week]').forEach(b=>b.onclick=()=>{
 if(b.hasAttribute('data-week'))week=+b.dataset.week;else ask=+b.dataset.ask;
 updateNote();started=performance.now();cancelAnimationFrame(ani);respond()
});
updateNote();
let metrics=[],top0,opening,sideH;
function measure(w,h,m){
 top0=intro.offsetTop+intro.offsetHeight+limit(h*.061,26,80);
 opening=Math.min(w*(m?.92:.52),h*(m?.565:.596),(h-top0)*(m?.88:1.18));
 sideH=header.offsetHeight;
 metrics=chapters.map((part,i)=>{
   const gap=i===3?12:22,top=part.offsetTop+part.offsetHeight+gap;
   if(m){let size=Math.min(w*.86,(h-top-56)/[1.43,1.44,1.37,1.57][i]);return {x:w/2,y:top,s:size}}
   let s=Math.min(w*.385,h*[.59,.565,.605,.398][i]);
   let x=w*[.731,.261,.729,.266][i];
   if(w>1580)x=w/2+Math.sign(x-w/2)*Math.max(360,w*.195);
   let y=[.134,.119,.128,.085][i]*h;
   if(i===3)y=(h+sideH-55-s*914/452)/2;
   return {x,y:Math.max(sideH+14,y),s}
 });
}
function staged(p,arr){
 const i=limit(Math.floor(p),0,arr.length-2),a=smooth(i,i+1,p);return mix(arr[i],arr[i+1],a)
}
function stage(p,w,h,m){
 pos=p;
 const a=smooth(0,.95,p),k=smooth(.055,.88,p);
 sky.style.opacity=1-k;vista.style.transform='translateY('+(a*h*.16)+'px) scale('+(1+.235*a)+')';
 let x=staged(p,[w*.5,...metrics.map(v=>v.x)]),y=staged(p,[top0,...metrics.map(v=>v.y)]),sz=staged(p,[opening,...metrics.map(v=>v.s)]);
 let transition=Math.sin(p*Math.PI)**2;
 if(!m){sz*=1-.17*transition;y+=transition*h*.044}
 let rotY=m?0:Math.sin(p*Math.PI)*-19,rotZ=m?0:staged(p,[0,-3.4,2.9,-2,0]);
 phone.style.transform='translate3d('+(x-226)+'px,'+y+'px,0) scale('+sz/452+') rotateY('+rotY+'deg) rotateZ('+rotZ+'deg)';
 if(p<.47)paint(0,1);else if(p<1.445)paint(1,limit((p-.47)/.5));else if(p<2.435)paint(2,limit((p-1.42)/.62));else if(p<3.52)paint(3,limit((p-2.42)/.48));else paint(4+ask,limit((p-3.51)/.42));
 chapters.forEach((part,i)=>{
  const dist=p-i-1,am=1-smooth(.17,.418,Math.abs(dist)),yshift=-limit(dist,-.5,.5)*h*(m?.155:.28);
  part.style.transform='translateY(calc('+(m?'0px':'-50%')+' + '+(yshift+(m?0:sideH/2-16))+'px))';
  show(part,am)
 });
}
const tour=scrollTour({'#home':0,'#tour':1,'#cash':2,'#report':3,'#sample':4},stage,measure);
document.fonts.ready.then(()=>{base.clearRect(0,0,452,914);f.body(base);lastFace='';tour.recalc()});
/* Place the same example in the photographed device on the set-up page. */
const book=find('#book'),card=book.getContext('2d');
function desk(){
 card.setTransform(2,0,0,2,-46,-32);card.save();
 card.beginPath();card.roundRect(23,16,406,882,58);card.clip();card.fillStyle='#f7f9fc';card.fillRect(23,16,406,882);f.body(card);f.chat(card,0,0,1);card.restore();
 const k=book.parentNode.clientWidth/1122;
 book.style.width=406*k+'px';book.style.height=882*k+'px';
 book.style.transform='matrix3d(.971924,.180099, 0, '+(-.000045447/k)+',-.354584, .92076, 0, '+(-.00003365/k)+',0,0,1,0,'+k*524+','+k*199+',0,1)'
}
document.fonts.ready.then(desk);addEventListener('resize',desk);
const artwork=find('.deskimg');
function trackDesk(){const r=find('.desk').getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)artwork.style.transform='scale('+(reduced.matches?1:1+.12*limit((r.top+r.height*.5)/innerHeight))+')'}
addEventListener('scroll',trackDesk,{passive:true});trackDesk();
