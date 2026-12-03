import {W,H,DOCK,SOLID,TIDES} from './world.mjs';
import {target} from './engine.mjs';
const sea=['#0b2632','#10323d','#1e4853','#467783'];
const gold='#ffd083', TAU=Math.PI*2;
const lighthouse={x:1064,y:87};
let seed=3781;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const ring=(g,x,y,r,c,w=1,alpha=1)=>{g.save();g.globalAlpha=alpha;g.beginPath();g.arc(x,y,r,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke();g.restore()};
const disk=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()};
const line=(g,c,w,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=c;g.stroke()};
function poly(g,c,pts){
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();
}
function light(g,x,y,r,center,rim='rgba(252,184,89,0)'){
 const fill=g.createRadialGradient(x,y,1,x,y,r);
 fill.addColorStop(0,center);fill.addColorStop(1,rim);disk(g,x,y,r,fill);
}
function lamp(g,x,y,lit=true){
 box(g,'#161c23',x-5,y-6,10,13);box(g,'#594838',x-6,y-5,12,3);
 box(g,lit?'#ffe1a2':'#606361',x-3,y-3,6,7);box(g,'#1e2022',x-4,y+4,8,2);
 if(lit)light(g,x,y,30,'rgba(255,184,75,.34)');
}
function wood(g,x,y,w,h){
 box(g,'#0a222b',x-6,y+5,w+13,h+12);
 box(g,'#443b31',x,y,w,h);
 for(let p=1;p<h;p+=8){
  box(g,['#5b4d3b','#564534','#65513b','#795d42'][Math.floor(rng()*4)],x+1,y+p,w-2,6);
  for(let i=0;i<w/25;i++){const j=x+rng()*Math.max(1,w-13);box(g,'#9c784955',j,y+p+2,6+rng()*7,1)}
 }
 box(g,'#977451',x,y,w,3);box(g,'#2a2927',x,y+h-4,w,4);
 for(let k=9;k<w-4;k+=24){
  box(g,'#181e21',x+k,y+h-3,7,15);box(g,'#8b6e51',x+k,y+h-7,7,6);
  box(g,'#3e3126',x+k,y+h-7,2,13);
 }
}
function rocks(g,x,y,w,h){
 for(let i=0;i<17;i++){
  const u=x+rng()*w,v=y+rng()*h,rx=6+rng()*17,ry=5+rng()*11;
  poly(g,'#10282d',[[u-rx,v],[u-rx*.5,v-ry],[u+rx*.65,v-ry],[u+rx,v],[u+rx*.4,v+ry],[u-rx*.6,v+ry]]);
  poly(g,i%2?'#3a5155':'#263e45',[[u-rx,v],[u-rx*.5,v-ry],[u+rx*.65,v-ry],[u+rx*.5,v+1],[u-rx*.4,v+4]]);
  line(g,'#52707180',1,[[u-rx*.5,v-ry],[u+rx*.5,v-ry]]);
 }
}
function house(g,x,y,w,h){
 wood(g,x,y,w,h);
 const a=x+11,b=y+11,iw=w-22,ih=h-27;
 box(g,'#171d22',a+4,b+8,iw+6,ih+10);box(g,'#544a3d',a,b,iw,ih);
 poly(g,'#4a5557',[[a-4,b+ih*.5],[a+4,b],[a+iw-4,b],[a+iw+4,b+ih*.5]]);
 poly(g,'#28383d',[[a-4,b+ih*.5],[a+iw+4,b+ih*.5],[a+iw-4,b+ih],[a+4,b+ih]]);
 for(let k=0;k<iw;k+=13)line(g,'#91a4a040',2,[[a+k,b+2],[a+k-2,b+ih*.5],[a+k,b+ih]]);
 box(g,'#8e7761',a+4,b+ih*.5-1,iw-8,3);
 for(let k=22;k<iw;k+=37){box(g,'#1b2427',a+k,b+ih,13,7);box(g,'#c78b5a',a+k+2,b+ih+2,8,3)}
 lamp(g,x+w-12,y+h-5);lamp(g,x+11,y+h-5);
}
function crate(g,x,y,w,h){
 box(g,'#0b2228',x+3,y+4,w+4,h+3);box(g,'#674c34',x,y,w,h);
 box(g,'#927250',x,y,w,4);box(g,'#9e7852',x,y,4,h);
 box(g,'#352e26',x+4,y+h-4,w-4,4);
 line(g,'#ad8456',3,[[x+4,y+5],[x+w-5,y+h-5]]);
 box(g,'#d69c66',x+3,y+3,3,3);box(g,'#d69c66',x+w-7,y+h-6,3,3);
}
function makeBackdrop(){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,930,610);
 bg.addColorStop(0,sea[0]);bg.addColorStop(.58,sea[1]);bg.addColorStop(1,'#153842');box(g,bg,0,0,W,H);
 for(let i=0;i<3500;i++){
  const x=Math.floor(rng()*W),y=Math.floor(rng()*H),w=rng()*21+2;
  box(g,i%3?'#5293a316':'#09263055',x,y,w,rng()<.8?1:2);
 }
 for(let i=0;i<22;i++){
  const x=rng()*W,y=rng()*H;
  light(g,x,y,70+rng()*150,i%2?'rgba(50,114,126,.11)':'rgba(3,16,22,.18)','rgba(0,20,27,0)');
 }
 for(let x=0;x<W;x+=35)rocks(g,x,-16,38,24);
 for(const [x,y,w,h,type] of SOLID){
  if(type==='warehouse')house(g,x,y,w,h);
  else if(type==='quay'||type==='launch'||type==='pier'||type==='light')wood(g,x,y,w,h);
  else if(type==='crate')crate(g,x,y,w,h);
  else rocks(g,x,y,w,h);
 }
 for(const [x,y] of [[149,88],[146,251],[99,502],[100,610],[992,345],[1135,395],[344,281],[737,529],[1019,92],[1122,90]])lamp(g,x,y);
 for(const [x,y] of [[200,284],[773,294],[825,415],[937,463]]){
  box(g,'#15272b',x-6,y,12,4);box(g,'#a04f4e',x-3,y-8,6,9);light(g,x,y-5,17,'rgba(224,89,91,.32)');
 }
 g.font='700 12px monospace';g.textAlign='left';g.fillStyle='#afd8db80';
 for(const [name,x,y] of [['OLD QUAY',190,101],['WRECKERS’ CHANNEL',610,239],['SOUTH REACH',843,622],['LAUNCH',123,578]])g.fillText(name,x,y);
 return c;
}
function drawTower(g,t,s){
 const x=lighthouse.x,y=lighthouse.y;
 if(s.delivered>0||s.status!=='lost'){
  const angle=t*(s.status==='won'?.59:.28)+2.2;
  const reach=s.status==='won'?880:230+s.delivered*114;
  const mx=x+Math.cos(angle)*reach,my=y+Math.sin(angle)*reach;
  const beam=g.createLinearGradient(x,y,mx,my);
  beam.addColorStop(0,s.status==='won'?'#ffe4a190':'#ffcc754e');beam.addColorStop(1,'#ffce7600');
  poly(g,beam,[[x,y-36],[x+Math.cos(angle-.17)*reach,y-36+Math.sin(angle-.17)*reach],[x+Math.cos(angle+.17)*reach,y-36+Math.sin(angle+.17)*reach]]);
 }
 g.save();g.translate(x,y);
 poly(g,'#111f27',[[-29,13],[-21,25],[35,24],[46,13],[31,1],[-18,-3]]);
 poly(g,'#5a594d',[[-22,15],[-14,-23],[11,-23],[20,15]]);
 poly(g,'#9d8b72',[[-22,15],[-14,-23],[-1,-23],[3,15]]);
 box(g,'#373b38',-13,-28,26,12);
 box(g,s.status==='lost'?'#4d5860':'#ffda94',-12,-33,24,14);
 box(g,'#302a26',-7,-34,2,16);box(g,'#302a26',5,-34,2,16);
 poly(g,'#736455',[[-17,-34],[0,-44],[17,-34]]);
 box(g,'#ac9476',-20,-33,40,3);box(g,'#1b2428',-4,6,8,11);
 for(let i=0;i<3;i++){box(g,i<s.delivered?'#ffc773':'#53615b',-4,-12+i*7,5,4)}
 if(s.status!=='lost') light(g,0,-27,40+s.delivered*16,'rgba(255,199,91,.52)');
 g.restore();
}
function hull(g,s){
 g.save();g.translate(s.x,s.y);g.rotate(s.heading);
 const boat=[[-17,-7],[3,-8],[18,-3],[22,0],[18,3],[3,8],[-17,7]];
 poly(g,'#081b24',[[-18,-8],[3,-10],[23,-2],[24,2],[17,7],[-18,10]]);
 poly(g,'#ba8758',boat);poly(g,'#563d30',[[-14,-5],[5,-5],[17,0],[5,5],[-14,5]]);
 box(g,'#e5b982',-5,-5,12,10);box(g,'#294e5b',1,-4,5,8);box(g,'#ffe5af',18,-1,4,2);
 if(s.cargo!==null){disk(g,-10,0,4,gold);light(g,-10,0,24,'#ffc87777')}
 g.restore();
}
export function createRenderer(canvas,reduced=false){
 const g=canvas.getContext('2d');const base=makeBackdrop();
 const waves=Array.from({length:680},()=>({x:rng()*W,y:rng()*H,k:rng()*TAU,w:rng()*15+4}));
 const rain=Array.from({length:155},()=>({x:rng()*W,y:rng()*H,l:rng()*17+8}));
 let wake=[],stamp=0,lastRun=null;
 return function draw(s,t){
  if(lastRun!==s){lastRun=s;wake=[];stamp=t}
  g.drawImage(base,0,0);
  const tc=reduced?0:t;
  for(const v of waves){
   const a=Math.sin(v.k+tc*1.5)*.10+.11;
   line(g,'rgba(137,189,198,'+a+')',1,[[v.x,v.y],[v.x+v.w*.65,v.y],[v.x+v.w,v.y-2]]);
  }
  for(const z of TIDES){
   g.save();g.beginPath();g.rect(z.x,z.y,z.w,z.h);g.clip();
   for(let j=0;j<6;j++)for(let i=0;i<7;i++){
    const sn=z.vx<0?-1:1;
    const xx=z.x+((i*58+j*19+tc*z.vx+10000)%z.w), yy=z.y+9+j*(z.h-18)/5;
    line(g,'#89c8cc30',1.2,[[xx-sn*18,yy+2],[xx,yy],[xx+sn*11,yy]]);
    if(j%2===0)line(g,'#9ad8d332',1,[[xx+sn*5,yy-3],[xx+sn*11,yy],[xx+sn*5,yy+3]]);
   }
   g.restore();
  }
  const awake=s.status!=='lost';
  const wave=t*(reduced?0:2.5);
  for(const c of s.cores){
   if(c.state!=='water')continue;
   const y=c.y+Math.sin(wave+c.x)*2;
   light(g,c.x,y,42,'#ffc56d5c');ring(g,c.x,y,15+(Math.sin(wave)+1)*5,gold,1.3,.64);
   box(g,'#0c2934',c.x-8,y+4,16,7);lamp(g,c.x,y);
  }
  light(g,DOCK.x,DOCK.y,50,awake?'#ffd48148':'#acc8c424');
  ring(g,DOCK.x,DOCK.y,DOCK.r,awake?gold:'#91a6ac',s.cargo!==null?2.8:1.1,.7+Math.sin(wave)*.15);
  g.font='700 12px monospace';g.textAlign='center';g.fillStyle=awake?'#f5cf92':'#aabbbd';g.fillText('LIGHTHOUSE',DOCK.x,DOCK.y+60);
  drawTower(g,tc,s);
  if(!reduced&&s.status==='running'&&t-stamp>.045&&Math.hypot(s.vx,s.vy)>20){
   wake.push({x:s.x-Math.cos(s.heading)*15,y:s.y-Math.sin(s.heading)*15,t,a:s.heading});
   stamp=t;if(wake.length>78)wake.shift();
  }
  wake=wake.filter(v=>t-v.t<1.1);
  for(const v of wake){
   const age=(t-v.t)/1.1, dx=Math.sin(v.a)*(5+age*16),dy=-Math.cos(v.a)*(5+age*16);
   line(g,'rgba(180,228,224,'+(.36*(1-age))+')',1.6,[[v.x+dx,v.y+dy],[v.x,v.y],[v.x-dx,v.y-dy]]);
  }
  light(g,s.x,s.y,54,'#aee9d625');hull(g,s);
  if(s.status==='running'){
   const dest=target(s);
   const a=Math.atan2(dest.y-s.y,dest.x-s.x);
   if(Math.hypot(dest.x-s.x,dest.y-s.y)>50){
    g.save();g.translate(s.x+Math.cos(a)*32,s.y+Math.sin(a)*32);g.rotate(a);
    poly(g,s.cargo!==null?gold:'#d4f3eb',[[6,0],[-4,-4],[-2,0],[-4,4]]);g.restore();
   }
  }
  if(!reduced&&s.status!=='won'){
   for(let i=0;i<rain.length;i++){const q=rain[i],x=(q.x-t*(43+i%10)+W*1000)%W,y=(q.y+t*(133+i%33))%H;
    line(g,i%7===0?'#a9d1d65a':'#9ecbd421',1,[[x,y],[x-q.l*.3,y+q.l]]);
   }
  }
  if(s.pulse>0)ring(g,DOCK.x,DOCK.y,38+(1.2-s.pulse)*100,gold,3,s.pulse/1.7);
 };
}
