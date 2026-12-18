/* Fireroom demonstration. Coordinates in device points, including 8pt of side clearance. */
(function(root){
const weeks=[
 {date:"11 December",sales:412300,cash:368900,out:301450},
 {date:"4 December",sales:388600,cash:360300,out:298450}
];
const money=n=>'R'+n.toLocaleString('en-US');
const blue='#1248c4',ink='#121821',muted='#68717b',snow='#fdfefe';
function clamp(x){return Math.min(1,Math.max(0,x))}
function ease(x){x=clamp(x);return 1-Math.pow(1-x,3)}
function linear(g,x,y,x2,y2,cols){let l=g.createLinearGradient(x,y,x2,y2);cols.forEach((co,i)=>{if(typeof co=='string')l.addColorStop(i/(cols.length-1),co);else l.addColorStop(...co)});return l}
function box(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function txt(g,v,x,y,s,b=400,c=ink,a='left',space=-.03){
 g.save();g.textAlign=a;g.textBaseline="alphabetic";g.font=b+' '+s+'px Inter, -apple-system, BlinkMacSystemFont, Arial, sans-serif';g.letterSpacing=s*space+'px';g.fillStyle=c;g.fillText(String(v),x,y);g.restore()
}
function path(g,d,c,w=1.8,fill=false){g.beginPath();for(const a of d){if(a.length==2)g.lineTo(...a);else if(a.length==4)g.quadraticCurveTo(...a);else if(a.length==6)g.bezierCurveTo(...a);else g.closePath()}g.strokeStyle=g.fillStyle=c;g.lineCap='round';g.lineJoin='round';g.lineWidth=w;fill?g.fill():g.stroke()}
function circle(g,x,y,r,c,outline=0){g.beginPath();g.arc(x,y,r,0,6.284);if(outline){g.lineWidth=outline;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
function sun(g,x,y,w,c){
 g.save();g.translate(x,y);g.scale(w/49,w/49);g.translate(-24.5,-24);g.fillStyle=c;g.beginPath();
 for(const [a,b] of [[0, 44], [8, 4], [18, 4], [33, 29], [38, 4], [49, 4], [41, 44], [31, 44], [16, 19], [11, 44]])g.lineTo(a,b);
 g.closePath();g.fill();g.restore()
}
function icon(g,x,y,sz,name,c,w=1.8){
 g.save();g.translate(x,y);g.scale(sz/24,sz/24);g.beginPath();g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;
 const stroke=pts=>path(g,pts,c,w), circ=(x,y,r)=>circle(g,x,y,r,c,w), round=(x,y,r,b,z)=>{g.beginPath();g.roundRect(x,y,r,b,z);g.stroke()};
 switch(name){
 case 'phone':stroke([[6.7,2.3],[9.6,7.7],[9.7,8.9,7.8,10.6],[9.3,13.8,13.6,16.2],[15.8,13.9,16.9,14.4],[21.6,17.2],[22.6,18.9,20,21.2],[18,23,12,20,7.2,15.5],[1.5,9.6,.8,5.3,2.7,3.3],[4.4,1.3,6.7,2.3]]);break;
 case 'video':round(.75,5,15,14,3.5);stroke([[16,10],[22.9,5.6],[22.9,18.4],[16,14]]);break;
 case 'camera':round(1,6,22,15,3.4);stroke([[6,6],[8,3],[16,3],[18,6]]);circ(12,13.2,4.6);break;
 case 'mic':round(8,1.6,8,14,4);stroke([[4.6,11],[4.6,21,19.4,21,19.4,11]]);stroke([[12,18.5],[12,23]]);break;
 case 'page':stroke([[4,3],[14,3],[20,9],[20,21],[4,21],[]]);stroke([[14,3],[14,9],[20,9]]);stroke([[8,13],[16,13]]);stroke([[8,17],[14,17]]);break;
 case 'smile':circ(12,12,10);stroke([[7,14],[12,20,17,14]]);circle(g,9,10,1.2,c);circle(g,15,10,1.2,c);break;
 case 'star':{const pts=[];for(let i=0;i<11;i++){let a=i*.62832,r=i%2?5:10.9;pts.push([12+Math.sin(a)*r,12-Math.cos(a)*r])}stroke(pts);break}
 case 'chat':stroke([[2,21],[4,16],[0,7,7,2,12,2],[25,2,25,21,12,21],[9,21,7,20],[]]);stroke([[7.5,10],[16,10]]);stroke([[7.5,14],[13,14]]);break;
 case 'sun':circ(12,12,5);for(let i=0;i<8;i++){let a=i*Math.PI/4;stroke([[12+8*Math.cos(a),12+8*Math.sin(a)],[12+11*Math.cos(a),12+11*Math.sin(a)]])}break;
 case 'heart':stroke([[12,21],[0,11,1,9,2,6],[4,1,9,3,12,6],[15,2,21,2,22,7],[23,11,19,15,12,21]]);break;
 case 'note':stroke([[7,17],[7,4],[20,1],[20,15]]);circ(4.2,18.5,3);circ(17.2,16.5,3);stroke([[7,8],[20,5]]);break;
 case 'send':stroke([[1,9],[23,2],[16,23],[11,14],[1,9]]);stroke([[11,14],[23,2]]);break;
 case 'clock':circ(12,12,10);stroke([[12,6],[12,12],[16.5,14.7]]);break;
 case 'plus':stroke([[12,3],[12,21]]);stroke([[3,12],[21,12]]);break;
 case 'cloud':stroke([[6,20],[-2,20,1,10,5,11],[4,2,17,0,18,10],[25,10,24,20,19,20],[]]);break;
 case 'bars':round(3,12,4,9,1);round(10,8,4,13,1);round(17,3,4,18,1);break;
 }g.restore()
}
function doodle(g){
 let seed=555;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 let items=['chat','sun','smile','star','heart','video','note','plus','cloud','camera','bars','send','clock','mic','phone'];
 g.save();g.fillStyle='#f3f1e9';g.fillRect(20,115,412,734);
 for(let j=0;j<22;j++)for(let i=0;i<13;i++){
  let x=i*36+(j%2)*18+1+6*rnd(),y=129+j*34+7*rnd(),s=15+14*rnd();
  g.save();g.translate(x,y);g.rotate((rnd()-.5)*1.28);
  icon(g,-s/2,-s/2,s,items[Math.floor(rnd()*items.length)],'#e3dfd4',1.27);g.restore();
  if(rnd()>.35)circle(g,x-12,y-17,1.6+rnd()*1.5,'#e1dece',1);else path(g,[[x-6,y-17],[x-2,y-23,x+2,y-16,x+6,y-19]],'#e2dcd0',1.1);
 }
 g.restore()
}
function rim(g){
 const l=(x,y,u,v,a)=>linear(g,x,y,u,v,a);
 [[3,171,9,39],[3,247,9,73],[3,337,9,73],[440,273,9,102]].forEach(([x,y,w,h])=>{
  box(g,x,y,w,h,4,l(x,y,x+w,y,['#343b42','#bdc5ca','#555c62','#171b1d']));
  box(g,x+.6,y+2,w-2,h-4,3,l(x,y,x,y+h,['#fcffff','#adb0b3','#7a7e81','#b2b7b8','#828589','#3d4144']))
 });
 box(g,7,0,438,914,73,l(8,0,445,0,['#474b4e','#c1c6cc','#3a4042','#7f8688','#484c50']));
 box(g,8,1,436,912,72,l(7,0,445,0,[[0,'#11171b'],[.005,'#777d83'],[.009,'#eff2f4'],[.012,'#acb4bc'],[.017,'#666c70'],[.04,'#232930'],[.11,'#d3d6d7'],[.16,'#676c70'],[.2,'#3a4047'],[.29,'#aab1b5'],[.54,'#f1f2f3'],[.74,'#b4b8b9'],[.82,'#63686e'],[.87,'#c0c4c7'],[.95,'#272e34'],[.979,'#50575f'],[.988,'#f0f4f8'],[.994,'#bcc4d0'],[1,'#15191c']]));
 box(g,11,3.6,430,906.8,69,l(20,7,20,90,['#fcfcff','#7a8187','#383e43','#212328','#737c84','#3d464e']));
 box(g,12.8,5.5,426.4,903,67.5,l(14,60,436,60,['#131416','#555c5f','#191a1a','#0d0e10','#585d5f','#111416']));
 box(g,14.1,7.2,423.8,899.6,66.7,'#060608');
 for(let x of [7.3,438])for(let y of [101,802])box(g,x,y,6.7,5,0,'#4d5258bd');
 box(g,110,.2,5,5.4,0,'#474a50');box(g,332,908,5,5.4,0,'#45494d');
 box(g,177,6,98,3.3,1.7,'#222428');box(g,180,6.3,92,2,1,'#101112');
}
function status(g){
 txt(g,'16:30',76,51.7,16.8,700,'#101214','left',-.035);
 box(g,165,27,122,35,21,'#020305');
 let c=g.createRadialGradient(268,43,1,268,44,8);
 [[0,'#0b1423'],[.4,'#141127'],[.75,'#0f1117'],[1,'#15191c']].forEach(s=>c.addColorStop(...s));circle(g,268,44.3,7.3,c);circle(g,268,44.3,5.3,'#01040a');circle(g,269,45.4,2.8,'#152239');circle(g,267.7,42.5,1.4,'#30305a');
 let i='#101113';for(let n=0;n<4;n++)box(g,310+n*5.1,51-5-n*2.9,3.9,5+n*2.9,1.1,i);
 for(let n=0;n<3;n++){g.beginPath();g.strokeStyle=i;g.lineWidth=2.85;g.arc(344,52,2+n*4.2,3.95,5.48);g.stroke()}
 g.beginPath();g.roundRect(359,38.8,25,12.7,4.2);g.strokeStyle='#888';g.lineWidth=1;g.stroke();
 box(g,360.5,40.3,21.8,9.7,2.7,'#0b0c0e');box(g,385.3,42.5,1.75,5.2,.86,'#73777b');
}
function head(g){
 box(g,20,10,412,121,0,'#f9faf9');status(g);
 path(g,[[54,88],[44,98],[54,108]],'#121417',2.8);
 circle(g,91,98,21.3,linear(g,72,78,109,119,['#1585fc','#0051bc']));sun(g,91,97,29,'white');
 txt(g,'Fireroom',123,96,19,700);txt(g,'Business account',123,114,13.9,400,'#687079','left',-.01);
 icon(g,331,86,24,'video',ink,1.75);icon(g,382,86,24,'phone',ink,1.75);
 box(g,20,130,412,.8,0,'#00000018')
}
function composer(g){
 box(g,20,817,412,104,0,'#f7f8f6');icon(g,33,832,25,'plus',ink,2.2);box(g,69,827,256,37,18,'#dcdedb');box(g,70,828,254,35,18,'white');
 icon(g,292,835,21,'smile',ink);icon(g,340,832,25,'camera',ink);icon(g,385,832,25,'mic',ink);
 box(g,154,884,144,5,4,'#05070b')
}
function bubble(g,x,y,w,h,out=false){
 g.save();const c=out?'#d3fbc3':'white';g.shadowColor='#422a0d22';g.shadowBlur=2;g.shadowOffsetY=1.25;box(g,x,y,w,h,15,c);g.restore();
 g.save();g.translate(out?x+w:x,y+h);g.scale(out?-1:1,1);
 path(g,[[-7,-.8],[-1,-4,0,-12],[0,-23],[15,0],[5,-.4,3,-1.7],[-2,0,-7,-.8]],c,1,true);g.restore()
}
function stamp(g,x,y,out){txt(g,'16:30',x-(out?22:1),y,12.4,400,'#67746c','right',-.01);if(out)for(let i=0;i<2;i++){let u=x-18+i*5;path(g,[[u,y-4],[u+3.7,y-.7],[u+10.8,y-9]],'#309fe9',1.55)}}
function day(g,y){
 g.save();g.shadowColor='#6645131d';g.shadowBlur=3;g.shadowOffsetY=1;box(g,189,y,74,26,9,'#fffffff2');g.restore();txt(g,'Today',226,y+18,13.7,700,'#475057','center',-.02)
}
function question(g,y,q,n=1){
 if(n<=0)return;g.save();g.globalAlpha*=clamp(n*3);g.translate(414,y+60);g.scale(.91+.09*ease(n),.91+.09*ease(n));g.translate(-414,-y-60);
 g.font='400 18.4px Inter, Arial, sans-serif';g.letterSpacing='-0.36px';
 const w=Math.min(351,Math.max(...q.map(line=>g.measureText(line).width))+34),h=24*q.length+32,x=414-w;
 bubble(g,x,y,w,h,true);q.forEach((v,i)=>txt(g,v,x+15,y+25+24*i,18.4,400,ink,'left',-.02));stamp(g,402,y+h-9,true);g.restore();return h
}
function answer(g,y,lines,t=1){
 if(t<=0)return;g.save();g.globalAlpha*=clamp(t*3);g.translate(0,23*(1-ease(t)));
 if(t<.37){bubble(g,38,y,80,46);for(let i=0;i<3;i++)circle(g,61+i*16,y+22-3*Math.sin(20*t-1.5*i),4,'#858f8e');g.restore();return}
 const a=ease((t-.37)/.63);g.globalAlpha*=a;const h=32+24*lines.length;let w=0;
 for(const ln of lines){let len=0;for(const word of ln){g.font=(word[1]?'700':'400')+' 18.4px Inter, Arial, sans-serif';g.letterSpacing='-0.36px';len+=g.measureText(word[0]).width}w=Math.max(len,w)}
 bubble(g,38,y,Math.min(362,w+34),h);
 lines.forEach((ln,i)=>{let x=53;for(let [v,b] of ln){txt(g,v,x,y+25+i*24,18.4,b?700:400,ink,'left',-.02);g.font=(b?'700':'400')+' 18.4px Inter, Arial, sans-serif';g.letterSpacing='-0.36px';x+=g.measureText(v).width}});
 stamp(g,38+Math.min(362,w+34)-10,y+h-9,false);g.restore()
}
function report(g,x,y,d,a=1,total=false){
 if(a<=0)return;g.save();g.translate(x,y+34*(1-ease(a)));g.globalAlpha*=clamp(3*a);
 let h=total?356:293;
 bubble(g,0,0,355,h);circle(g,35,37,18,'#e8f2ff');icon(g,24,26,22,'bars',blue,1.8);txt(g,'Weekly report',64,34,20,700);txt(g,'Week ending '+d.date,64,54,13.8,400,muted,'left',-.01);
 box(g,19,74,317,1,0,'#e8ebef');
 ['Sales','Cash in','Cash out'].forEach((name,i)=>{
  let v=d[['sales','cash','out'][i]],z=ease((a-.09*i)*1.28),c=['#0a65e3','#1d9673','#8996ac'][i],r=108+i*59;
  txt(g,name,20,r,17.6,400,'#404957');txt(g,money(v),334,r,19,700,ink,'right');
  box(g,20,r+13,314,6,3,'#edf1f5');if(z>0)box(g,20,r+13,314*v/d.sales*z,6,3,c)
 });
 if(total){box(g,20,265,315,1,0,'#e2e6ee');txt(g,'Net cash flow',20,302,17,700);txt(g,'+'+money(d.cash-d.out),334,303,22,700,'#00604c','right')}
 txt(g,'Sample figures',20,h-14,12.5,400,muted,'left',.001);stamp(g,342,h-14,false);g.restore()
}
function chat(g,view=0,week=0,t=1){
 let d=weeks[week],s=money(d.sales),c=money(d.cash),o=money(d.out);
 g.save();g.beginPath();g.rect(20,131,412,686);g.clip();day(g,145);
 if(view===0){
  question(g,186,['How much cash came in this week?']);answer(g,255,[[[c,true],[' came in this week.']]],t);
  report(g,38,325,d,ease((t-.55)/.45),false);
 }else if(view===1){
  question(g,193,['What were our sales this week?'],clamp(t*3.2));
  answer(g,263,[[['Sales for the week ending']],[ [d.date+' were '],[s,true],['.'] ]],clamp((t-.14)*1.64));
  report(g,38,357,d,clamp((t-.65)/.35),false)
 }else if(view===2){
  question(g,184,['What were our sales this week?']);answer(g,252,[[['Sales came to '],[s,true],['.']]]);
  question(g,331,['And how much cash came in?'],clamp(t*3));
  answer(g,399,[[[c,true],[' came in, which is']],[ [money(d.sales-d.cash),true],[' less than sales.'] ]],clamp((t-.22)*1.65));
  if(t>.68){g.save();g.globalAlpha*=ease((t-.68)*3.125);question(g,503,['What did we pay out?']);answer(g,571,[[['Cash out was '],[o,true],['.']]],clamp((t-.72)/.28));g.restore()}
 }else if(view===3){
  question(g,192,['Can I see the full week?']);report(g,38,264,d,t,true)
 }else{
  let q=[['What were our sales this week?'],['How much cash came in and','how much went out?'],['What was our net cash flow?']][view-4];
  let lines=[[[['Sales for the week ending']],[ [d.date+' were '],[s,true],['.'] ]],[[[c,true],[' came in and']],[ [o,true],[' went out.'] ]],[[['You received '],[money(d.cash-d.out),true],[' more']],[['than you paid out this week.']]]][view-4];
  question(g,184,q,clamp(t*4));answer(g,q.length>1?277:253,lines,clamp((t-.13)*1.7));report(g,38,q.length>1?371:347,d,clamp((t-.5)*2),true)
 }g.restore()
}
function body(g){rim(g);g.save();g.beginPath();g.roundRect(23,16,406,882,58);g.clip();doodle(g);head(g);composer(g);g.restore()}
function draw(g,v=0,w=0,t=1){body(g);chat(g,v,w,t)}
root.Fireroom={draw,body,chat,report,sun,txt,box,icon,linear,money,weeks,clamp,ease,question,answer,day};
})(typeof window!=='undefined'?window:globalThis);
