import {W,H,R,DOCK,START,CORES,SOLID,TIDES} from './world.mjs';

export const LIMIT=180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sq=(x,y)=>x*x+y*y;

export function blocked(x,y){
 if(x<R+4||y<R+4||x>W-R-4||y>H-R-4)return true;
 return SOLID.some(([rx,ry,w,h])=>sq(x-clamp(x,rx,rx+w),y-clamp(y,ry,ry+h))<R*R);
}

export function currentAt(x,y){
 const zone=TIDES.find(t=>x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h);
 return zone ? [zone.vx,zone.vy] : [0,0];
}

export function createRun(){
 return {status:'title',x:START.x,y:START.y,vx:0,vy:0,heading:-.28,elapsed:0,
  delivered:0,cargo:null,bumps:0,cooldown:0,pickupLock:0,cores:CORES.map(c=>({...c,state:'water'})),message:'The harbor is waiting.',pulse:0};
}

export function begin(){
 return {...createRun(),status:'running',message:'Recover a lantern core. Bring it to the light.'};
}

export function step(s,input,delta){
 if(s.status!=='running')return s;
 const dt=clamp(delta,0,.05);
 s.elapsed=Math.min(LIMIT,s.elapsed+dt);
 s.cooldown=Math.max(0,s.cooldown-dt);s.pickupLock=Math.max(0,s.pickupLock-dt);s.pulse=Math.max(0,s.pulse-dt);
 if(s.elapsed>=LIMIT){s.status='lost';s.message='The last light went out.';return s;}
 const norm=Math.max(1,Math.hypot(input.x,input.y));
 const [cx,cy]=currentAt(s.x,s.y);
 const blend=1-Math.exp(-dt*(norm>0?6.9:6));
 s.vx+=(input.x/norm*120+cx-s.vx)*blend;
 s.vy+=(input.y/norm*120+cy-s.vy)*blend;
 if(Math.hypot(input.x,input.y)>.08){
  const goal=Math.atan2(input.y,input.x); const a=Math.atan2(Math.sin(goal-s.heading),Math.cos(goal-s.heading));
  s.heading+=a*(1-Math.exp(-dt*10));
 }
 let impact=false;
 for(const axis of ['x','y']){
  const speed='v'+axis,n=s[axis]+s[speed]*dt;
  if(blocked(axis==='x'?n:s.x,axis==='y'?n:s.y)){
   if(Math.abs(s[speed])>17)impact=true;
   s[speed]*=-.28;
  }else s[axis]=n;
 }
 if(impact&&s.cooldown<=0){
  s.bumps++; s.cooldown=.65;
  if(s.cargo!==null){
   const c=s.cores[s.cargo]; c.x=s.x;c.y=s.y;c.state='water';s.cargo=null;s.pickupLock=1.25;
   s.message='Core dropped. Turn back to recover it.';
  }else s.message='Careful around the rocks and docks.';
 }
 if(s.cargo===null&&s.pickupLock===0){
  const i=s.cores.findIndex(c=>c.state==='water'&&sq(c.x-s.x,c.y-s.y)<31*31);
  if(i>=0){s.cargo=i;s.cores[i].state='aboard';s.message='Core aboard. Head for the lighthouse ring.';}
 }
 if(s.cargo!==null&&sq(DOCK.x-s.x,DOCK.y-s.y)<DOCK.r*DOCK.r){
  s.cores[s.cargo].state='delivered';s.cargo=null;s.delivered++;s.pulse=1.2;
  if(s.delivered===CORES.length){s.status='won';s.message='The harbor is lit again.';}
  else s.message='Lantern restored. Find the next core.';
 }
 return s;
}

export function target(s){
 if(s.cargo!==null)return DOCK;
 const water=s.cores.filter(c=>c.state==='water');
 return water.sort((a,b)=>sq(a.x-s.x,a.y-s.y)-sq(b.x-s.x,b.y-s.y))[0]??DOCK;
}
