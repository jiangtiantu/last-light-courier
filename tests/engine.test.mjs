import test from 'node:test';
import assert from 'node:assert/strict';
import {begin,blocked,step,LIMIT,currentAt} from '../site/engine.mjs';
import {DOCK,CORES,SOLID} from '../site/world.mjs';

test('a new run starts with three retrievable cores and a clear launch',()=>{
 const s=begin();assert.equal(s.status,'running');assert.equal(s.cargo,null);
 assert.equal(s.cores.length,3);assert.equal(blocked(s.x,s.y),false);
 for(const c of CORES)assert.equal(blocked(c.x,c.y),false);
 assert.equal(blocked(DOCK.x,DOCK.y),false);
});
test('all deliveries are counted only once and restore the harbor',()=>{
 const s=begin();
 for(const [i,c] of CORES.entries()){
  Object.assign(s,{x:c.x,y:c.y,vx:0,vy:0});
  step(s,{x:0,y:0},.01);assert.equal(s.cargo,i);assert.equal(s.delivered,i);
  Object.assign(s,{x:DOCK.x,y:DOCK.y,vx:0,vy:0});
  step(s,{x:0,y:0},.01);assert.equal(s.cores[i].state,'delivered');assert.equal(s.delivered,i+1);assert.equal(s.cargo,null);
  step(s,{x:0,y:0},.01);assert.equal(s.delivered,i+1);
 }
 assert.equal(s.status,'won');assert.equal(begin().delivered,0);
});
test('a collision drops cargo in navigable water and does not immediately collect it',()=>{
 const s=begin(),[x,y]=SOLID.find(a=>a[4]==='crate');
 Object.assign(s,{x:x-14,y:y+11,vx:85,vy:0,cargo:0});s.cores[0].state='aboard';
 step(s,{x:1,y:0},.035);
 assert.equal(s.bumps,1);assert.equal(s.cargo,null);assert.equal(s.cores[0].state,'water');
 assert.equal(blocked(s.cores[0].x,s.cores[0].y),false);
 assert.ok(s.pickupLock>0);
});
test('east and west currents push while normal water does not',()=>{
 for(const [x,y,dir] of [[630,298,1],[910,486,-1],[440,552,0]]){
  const s=begin();Object.assign(s,{x,y,vx:0,vy:0});
  for(let i=0;i<8;i++)step(s,{x:0,y:0},.02);
  assert.equal(Math.sign(currentAt(x,y)[0]),dir);
  assert.equal(Math.sign(s.x-x),dir);
 }
});
test('timeout prevents delivery and freezes the run until reset',()=>{
 const s=begin();Object.assign(s,{x:DOCK.x,y:DOCK.y,cargo:0,elapsed:LIMIT-.005});s.cores[0].state='aboard';
 step(s,{x:0,y:0},.02);assert.equal(s.status,'lost');assert.equal(s.delivered,0);
 const before={x:s.x,elapsed:s.elapsed};step(s,{x:1,y:1},.05);
 assert.deepEqual({x:s.x,elapsed:s.elapsed},before);assert.equal(begin().elapsed,0);
});
