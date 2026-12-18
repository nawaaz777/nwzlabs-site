'use strict';
const roles=[
 ['Owner','Approves the weekly report.','What needs my approval?','The weekly report is with Finance. You’ll review it when the totals are ready.'],
 ['Operations','Maintains the supplier list.','Where’s the supplier list?','It’s in progress. I’m checking the last two supplier contacts.'],
 ['Finance','Prepares the weekly report.','Is the weekly report ready?','It’s in progress. Sales are in, and I’m checking the payments before the owner reviews it.'],
 ['Sales','Coordinates price checks.','Has the price check started?','It’s next on the list. The sales agent will compare the new prices.'],
 ['Data centre','Keeps the team’s records.','Is there a backup?','The backup is complete. Operations has a copy of the confirmation.'],
 ['Reporting agent','Checks figures for Finance.','Which figures have you checked?','I’ve checked sales and receipts. Finance is checking payments.'],
 ['Sales agent','Compares supplier prices.','What’s next?','My next task is to compare the supplier prices for Sales.']
];
const tasks=[[6,3,1,0],[2,0,5,1],[1,0,3,2],[5,1,2,0]];
const grid=find('.network'),wire=find('.wires g'),boxes=all('.block'),light=find('.lighting'),cards=all('.brainpart'),graphics=all('.graphic'),mainTitle=find('.intro');
const wires=[],ns='http://www.w3.org/2000/svg';
for(let i=0;i<6;i++){
 const base=document.createElementNS(ns,'path'),dot=base.cloneNode();
 dot.classList.add('flow');wire.append(base,dot);wires.push([base,dot])
}
let selected=2;
function select(i){
 selected=i;find('#role').textContent=roles[i][0];find('#job').textContent=roles[i][1];
 boxes.forEach((e,j)=>e.setAttribute('aria-pressed',i===j));
 wires.forEach(([e,a],j)=>{const hot=i===j+1||i===(j<3?0:j-2);e.style.stroke=hot?'#60adff':'#38577c';a.style.opacity=hot?1:.23});
}
boxes.forEach((b,i)=>b.onclick=()=>select(i));select(2);
const conversation=find('#conversation');
find('.chatlink').onclick=()=>{
 const [who,,ask,reply]=roles[selected];find('#who').textContent=who;find('.userq').textContent=ask;find('.agentreply').textContent=reply;
 conversation.showModal()
};
find('#conversation .close').onclick=find('#donechat').onclick=()=>conversation.close();
conversation.addEventListener('click',e=>{if(e.target===conversation)conversation.close()});
all('[data-task]').forEach((b,i)=>b.onclick=()=>{
 all('[data-task]').forEach(o=>o.setAttribute('aria-pressed',o===b));find('#work').textContent=b.textContent;
 all('.owners dd').forEach((o,k)=>o.textContent=roles[tasks[i][k]][0])
});
const rate=find('#rate'),bars=find('.bars');
for(let i=0;i<32;i++){
 let b=document.createElementNS(ns,'rect');b.setAttribute('x',i*15.72);b.setAttribute('width',10.8);b.setAttribute('rx',4.5);bars.append(b)
}
function adjust(){
 let n=+rate.value;
 find('#volume').textContent=n+'%';find('#amount').textContent='US$'+Math.round(n*.4);
 rate.setAttribute('aria-valuetext',n+' percent of the current activity level');
 Array.from(bars.children).forEach((b,i)=>{
 const h=(16+2.7*i+12*Math.cos(i*.46)+7*Math.sin(i*2.25))*(n/200);
 b.setAttribute('y',120-h);b.setAttribute('height',h);b.setAttribute('fill',i>25?'#82cfff':i>13?'#459bff':'#2968de')
 })
}
rate.oninput=adjust;adjust();
let start,layout,titleEdges,cap;
function dimensions(w,h,m){
 const edge=header.offsetHeight,initial=mainTitle.offsetTop+mainTitle.offsetHeight,buffer=Math.max(22,.045*h);
 cap=graphics.map(e=>e.offsetHeight);
 let s0=Math.min((h-initial-buffer*1.7)*.92,w*(m?.803:.385));
 start={x:w/2,y:initial+buffer+s0/2,size:s0};
 const room=h-edge-74;
 titleEdges=cards.map(e=>e.offsetTop+e.offsetHeight);
 const sceneTop=m?titleEdges[0]+12:edge+.5*(room-Math.min(room,w*.44))+10;
 const sceneHeight=m?h-sceneTop-67:Math.min(room,w*.44),dw=m?Math.min(w*.302,225):Math.min(w*.168,240),central=m?w*.5:w*(w<=1040?.712:.714);
 const size=Math.max(28,Math.min(dw*.68,(sceneHeight-72)/3.85));
 layout=boxes.map((b,i)=>{
  const row=i===0?0:i<4?1:2,col=i===0?0:(i-1)%3-1,r=size*[1.16,.91,.69][row];
  const y=sceneTop+(sceneHeight-27)*[.135,.524,.904][row];
  return {x:central+col*dw,y,size:r}
 })
}
function render(p,w,h,m){
 const t=smooth(.02,.92,p),u=smooth(1.2,1.87,p);
 const act=p>.68&&p<1.46;
 grid.classList.toggle('active',act);grid.inert=!act;grid.style.opacity=1-smooth(1.42,1.9,p);
 const coords=layout.map((target,i)=>{
   const a=i? smooth(i<4?.15:.32,.96,p):t;
   const x=mix(start.x,target.x,a),y=mix(start.y,target.y,a);
   const bw=mix(i?start.size*.18:start.size,target.size,a);
   const b=boxes[i];b.style.width=bw+'px';b.style.transform='translate3d('+(x-bw*.5)+'px,'+(y-bw*.5)+'px,0)';
   b.style.opacity=(i===0?1:smooth(.04,.42,a))*(1-u*(i==2?.15:1));find('span',b).style.opacity=smooth(.5,.91,p)*(1-u);
   return [x,y]
 });
 grid.style.transformOrigin=coords[2][0]+'px '+coords[2][1]+'px';
 grid.style.transform='translateX('+(-w*(m?0:.28)*u)+'px) scale('+(1+u*2)+')';
 wire.style.opacity=smooth(.38,.83,p)*(1-u);
 wires.forEach(([base,dot],j)=>{
  const [a,b]=coords[j<3?0:j-2],[x,y]=coords[j+1];
  const d='M '+a+' '+b+' C '+a+' '+mix(b,y,.65)+' '+x+' '+mix(b,y,.43)+' '+x+' '+y;
  base.setAttribute('d',d);dot.setAttribute('d',d);
 });
 light.style.opacity=1-.53*t;
 cards.forEach((card,i)=>{
  const dv=p-i-1,fade=1-smooth(.19,.49,Math.abs(dv));
  card.style.transform='translateY(calc('+(m?'0px':'-50%')+' + '+(-limit(dv,-.5,.5)*h*.16+(m?0:18))+'px))';
  show(card,fade);
  if(i>0){
    const el=graphics[i-1],dist=limit(dv,-.5,.5),z=cap[i-1];
    let mid=m?(titleEdges[i]+h-49)/2:h*.5+11;
    let s=Math.min(1,(m?h-67-titleEdges[i]:h-header.offsetHeight-63)/z);
    el.style.top=mid+'px';el.style.transform='translate('+(m?'-50%':'0')+',-50%) translateY('+(-dist*h*.28)+'px) rotateY('+(-dist*26)+'deg) scale('+s*(1-Math.abs(dist)*.3)+')';
    const swap=smooth(2.4,2.6,p);
    const reveal=i===1?smooth(1.48,1.85,p)*(1-swap):swap;
    show(el,reveal,fade>.5)
  }
 });
}
scrollTour({'#home':0,'#inside':1,'#tasks':2,'#costs':3},render,dimensions);
