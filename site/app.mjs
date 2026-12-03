import {LIMIT,createRun,begin,step} from './engine.mjs';
import {createRenderer} from './render.mjs';

const $=name=>document.getElementById(name), c=$('harbor');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const draw=createRenderer(c,reduced);
const keys=new Set(), pointers=new Map();
const dirs={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
let run=createRun(),paused=false,prev=0,soundOn=false,audio,lastCargo=null,lastDelivery=0,lastBump=0,notice='';
const wipe=()=>{keys.clear();pointers.clear();document.querySelectorAll('.pad button').forEach(b=>{b.dataset.active='false'})};
function togglePause(){
 if(run.status!=='running')return;
 paused=!paused;wipe();drawHud();
 if(paused)$('launch').focus();else $('pause').focus();
}
document.addEventListener('keydown',e=>{
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(k in dirs&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&run.status==='running'&&!paused){
  e.preventDefault();keys.add(k);
 }
 if((k==='Escape'||k==='p')&&!e.repeat&&run.status==='running'){e.preventDefault();togglePause();}
});
document.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',wipe);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){wipe();if(run.status==='running'){paused=true;drawHud()}}
});
for(const b of document.querySelectorAll('.pad button')){
 b.addEventListener('pointerdown',e=>{
  if(run.status!=='running'||paused)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,[Number(b.dataset.x),Number(b.dataset.y)]);b.dataset.active='true';
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{pointers.delete(e.pointerId);b.dataset.active='false'});
}
function tone(hz,seconds=.18,amount=.07,at=0){
 if(!soundOn||!audio||audio.state!=='running')return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+at;
 o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(amount,t+.018);
 g.gain.exponentialRampToValueAtTime(.001,t+seconds);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+seconds+.02);
}
$('sound').onclick=async()=>{
 soundOn=!soundOn;
 if(soundOn){try{audio??=new AudioContext();await audio.resume();tone(523)}catch{soundOn=false}}
 $('sound').textContent=soundOn?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(soundOn));
};
$('pause').onclick=togglePause;
$('launch').onclick=()=>{
 if(paused){togglePause();return;}
 run=begin();paused=false;lastCargo=null;lastDelivery=0;lastBump=0;wipe();drawHud();$('pause').focus();
};
function clock(value){const sec=Math.max(0,Math.ceil(value));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function brief(e,p,b){
 const state=paused?'paused':run.status;
 if($('overlay').dataset.state===state)return;
 $('overlay').dataset.state=state;
 $('phase').textContent=e;
 $('title').textContent=p[0];$('paragraph').textContent=p[1];
 $('launch').firstChild.textContent=b+' ';
}
function drawHud(){
 const remain=LIMIT-run.elapsed;
 $('clock').textContent=clock(remain);$('clock').classList.toggle('danger',remain<=30);
 $('cargo').textContent=run.cargo===null?'HOLD EMPTY':'CORE ABOARD';
 $('lamps').setAttribute('aria-label',run.delivered+' of 3 lanterns delivered');
 [...$('lamps').children].forEach((lamp,i)=>lamp.classList.toggle('on',i<run.delivered));
 if(notice!==run.message){$('message').textContent=run.message;notice=run.message;}
 $('pause').hidden=run.status!=='running';
 $('pause').textContent=paused?'Resume':'Pause';
 $('overlay').hidden=run.status==='running'&&!paused;
 if(paused)brief('RUN ON HOLD',['Safe at anchor.','The clock is paused. Resume when you’re ready.'],'Resume run');
 else if(run.status==='won')brief('ALL THREE CORES DELIVERED',['The harbor is lit.','Time: '+clock(run.elapsed)+' · Collisions: '+run.bumps+'. The beacon is shining across the water again.'],'Play again');
 else if(run.status==='lost')brief('STORM WATCH ENDED',['The light went out.','Delivered: '+run.delivered+'/3 · Collisions: '+run.bumps+'. Try the current lane for a faster crossing.'],'Try again');
}
function tick(now){
 const dt=prev?Math.min(.05,(now-prev)/1000):0;prev=now;
 if(!paused&&run.status==='running'){
  let x=0,y=0;
  for(const [dx,dy] of [...keys].map(k=>dirs[k]).concat([...pointers.values()])){x+=dx;y+=dy}
  step(run,{x:Math.sign(x),y:Math.sign(y)},dt);
  if(run.delivered>lastDelivery){tone(523,.24);tone(659,.25,.06,.09);tone(run.status==='won'?1046:784,.36,.06,.2)}
  else if(run.cargo!==null&&lastCargo!==run.cargo)tone(700,.24);
  else if(run.bumps>lastBump)tone(132,.25,.1);
  lastDelivery=run.delivered;lastCargo=run.cargo;lastBump=run.bumps;
  if(run.status!=='running'){wipe();drawHud();$('launch').focus();}
 }
 c.dataset.x=run.x.toFixed(2);c.dataset.y=run.y.toFixed(2);
 c.dataset.state=paused?'paused':run.status;
 draw(run,now/1000);drawHud();requestAnimationFrame(tick);
}
drawHud();requestAnimationFrame(tick);
