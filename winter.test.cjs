// Run with node winter.test.cjs. Exercise the shipped simulation without loading WebGL.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/index.html','utf8');
const source = html.split('<script>\n').pop().split('</script>')[0];
const noop = () => {};
const el = () => ({hidden:true,children:[],style:{},getContext:noop,addEventListener:noop,appendChild:noop,remove:noop});
const elements = new Map();
const document = {
  getElementById(id){ if(!elements.has(id)) elements.set(id,el()); return elements.get(id); },
  createElement:el,querySelectorAll:()=>[],addEventListener:noop
};
const sandbox = {document,window:el(),location:{protocol:'file:'},performance,
  addEventListener:noop,matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},
  setInterval:noop,setTimeout:noop,requestAnimationFrame:noop};
vm.runInNewContext(source.slice(0,source.lastIndexOf('}'))+
 'window.raid={start:startBear,unavailable:workerUnavailable,key:workerKey,guide,quiet:()=>{gInt=Infinity;evT=Infinity}};'+
 'window.rescue={south:CT[1].pad,job:jobs.at(-1),index:jobs.length-1,goal:objective,coast:coastStep};'+
 'window.PADS=PADS;window.avail=avail;window.act=()=>{updateSiteContact();doAct()};window.size=Ymax;window.inland=INLAND_PATH_X;window.collide=collide;window.grills=GR;window.docks=SRC;window.tick=()=>{update(.05);$("lvO").hidden=true};window.dawn=()=>{G.clock=119.99;coastStep(.05)};window.retry=resumeWinter;window.riot=startRiot;window.sale=n=>pay({k:0,want:n,x:queueX(0),y:CT[0].qy});window.snapshot=()=>JSON.parse(JSON.stringify(G));}', sandbox);
const {__fc:f,tick,dawn,retry,riot,sale,snapshot}=sandbox.window;
const basic={boat:1,spit2:1};
const auto={...basic,runner:1,server:1,board:1,heater:1,cashier:1,tea:1};
const load=(un=basic,extra={})=>f.load({v:1,un,money:50,moved:true,...extra});
load({},{});for(let n=0;n<2600;n++)tick();
assert.equal(f.G.winter,null);
load(basic,{clock:115});
assert.equal(f.G.clock,0);
assert.equal(f.G.winter.goal,45);
sale(30);dawn();assert.equal(f.G.winter.morale,2);
sale(f.G.winter.goal);f.G.done[0]=true;dawn();
assert.equal(f.G.winter.morale,3);assert.ok(f.G.winter.storm);
assert.equal(f.G.winter.goal,86);
const start=f.G.money;f.G.money=3000;riot();dawn();
assert.ok(f.G.winter.closed);
const saved=snapshot();f.load(saved);tick();
assert.ok(f.G.winter.closed);assert.equal(f.G.day,3);
retry(false);assert.equal(f.G.money,start);assert.equal(f.G.winter.morale,3);
assert.ok(!f.G.morning.morning);
assert.ok(!f.G.winter.closed);
riot();dawn();retry(true);assert.ok(f.G.relaxed);assert.ok(!f.G.winter);
for(let i=0;i<6;i++)dawn();assert.equal(f.G.day,9);
load(auto);
for(let i=0;i<12000&&!f.G.winter.closed;i++)tick();
assert.ok(f.G.winter.closed&&f.G.day<=4);
console.log('PASS tutorial, migration, recovery, storm, defeat, reload, retry, relaxed and idle closure on day',f.G.day);

// A fresh camp meets winter only after its first fish runner, and the player picks the mode.
{
  const el=id=>sandbox.document.getElementById(id);
  f.load({v:1,season:false,un:{spit2:1,boat:1},money:500,moved:true});
  for(let n=0;n<400;n++)tick();
  assert.equal(f.G.winter,null);assert.equal(f.G.clock,0,'no day clock before winter');
  f.load(JSON.parse(JSON.stringify(f.G)));assert.equal(f.G.season,false,'a boat alone never starts winter after a reload');
  const runner=sandbox.window.PADS.find(p=>p.id==='runner');
  f.G.money=runner.p;f.set(runner.x,runner.y);for(let n=0;n<40;n++)sandbox.window.act();
  assert.equal(f.G.un.runner,1);assert.equal(el('winO').hidden,false,'winter intro appears');
  el('winS').onclick();
  assert.ok(f.G.season&&f.G.winter&&!f.G.relaxed);assert.equal(f.G.winter.goal,45);
  f.load({v:1,season:false,un:{spit2:1,boat:1,runner:1},money:0,moved:true});
  el('winR').onclick();
  assert.ok(f.G.season&&f.G.relaxed&&!f.G.winter);
  console.log('PASS winter starts after the first runner with a Survival or Relaxed choice');
}

// Existing crews retain one of each role until the paid slots fill.
load(auto,{hire:{run:3,srv:3,grd:2}});
assert.deepEqual({...snapshot().hire},{run:1,srv:1,grd:0});
assert.equal(f.G.money,50+81+109+108+146+120+168);
const credit=f.G.money;
f.load(snapshot());assert.equal(f.G.money,credit);
f.hire('srv');f.hire('grd');assert.equal(f.G.money,credit);
f.fire('run');f.hire('grd');assert.equal(f.G.money,credit-120);
assert.deepEqual({...snapshot().hire},{run:0,srv:1,grd:1});
f.G.un.bunks=1;f.hire('run');f.hire('run');
assert.equal(f.G.money,credit-180);assert.equal(f.wages(),24);
assert.equal(f.help().filter(h=>h.a<0).length,3);
f.G.money=0;f.payday();f.payday();sale(f.G.winter.goal);dawn();
assert.equal(f.G.winter.morale,2,'only one missed payroll penalty');
const south={...auto,expand:1,expand2:1};
load(south,{day:2});assert.equal(f.G.winter.quota,2);
const ridge={...south,expand3:1,expand4:1,expand5:1,radio:1,lighthouse:1,market:1,lab:1,clinic:1,rescue:1,grill2:1,grill3:1,grill4:1,counter2:1};
load(ridge,{day:12});
assert.equal(f.G.winter.quota,3);assert.equal(f.G.winter.goal,713);
assert.equal(f.G.winter.priority,9);
sale(713);f.G.done=[true,true,true];dawn();
assert.equal(f.G.winter.morale,2,'storm duty cannot be skipped');
load(ridge,{day:12});sale(713);f.G.done=[true,true];f.G.done[9]=true;dawn();
assert.equal(f.G.winter.morale,3,'storm duty counts toward quota');
console.log('PASS crew limits, refunds, missed pay, quotas and storm duty');
const {PADS,avail,act,size,collide,grills,docks,inland}=sandbox.window;
const place=(x,y)=>{f.set(x,y);collide()};
const stand=(steps=35)=>{for(let i=0;i<steps;i++)act()};

load({}, {money:500000});
const g=f.G;
for(const p of PADS){
 assert(avail().includes(p),p.id);
 assert(p.y<size(),p.id+' outside camp');
 place(p.x,p.y);
 const before=g.money;
 act();
 assert.ok(g.money<before,'entering '+p.id+' must start the purchase');
 stand();
 assert.equal(g.un[p.id],1,p.id+' must finish on foot');
 assert.equal(g.money,before-p.p,'charge the exact price for '+p.id);
 // The first runner brings winter. Choose a mode so building can continue.
 if(!sandbox.document.getElementById('winO').hidden)sandbox.document.getElementById('winS').onclick();
}
assert.equal(size(),52);assert.equal(Object.keys(g.un).length,39);
for(let i=0;i<4;i++)for(const [id,point,levels] of [
 ['g'+i,grills[i].rp,g.gl],['d'+i,docks[i].up,g.dl]
]){
 const level=levels[i];
 place(...point);stand();
 assert.equal(levels[i],level+1,id+' upgrades on foot');
 const money=g.money;
 stand();assert.equal(g.money,money,id+' needs another visit for the next level');
 assert.equal(g.paid[id],undefined);
}
console.log('PASS walk-on purchases at all 39 projects and eight equipment pads');

const site=PADS[0];
load({}, {money:18,paid:{spit2:3},px:site.x,py:site.y});
act();assert.equal(f.G.money,16);assert.equal(f.G.paid.spit2,5);
place(4,5);stand();assert.equal(f.G.money,16,'step off to stop spending');
f.load(snapshot());assert.equal(f.G.paid.spit2,5);
place(site.x,site.y);stand();
assert.equal(f.G.paid.spit2,21);assert.equal(f.G.money,0);
f.G.money+=6;stand();assert.equal(f.G.un.spit2,1);assert.equal(f.G.money,2);
f.load(snapshot());stand();assert.equal(f.G.money,2,'standing through a reload must not buy the next level');
place(...grills[0].out);act();place(site.x,site.y);act();
assert.equal(f.G.paid.g0,2,'return to a completed build pad to fund its equipment');
console.log('PASS partial payments, leaving, resuming and one level per visit');

load({board:1},{px:5.4,py:10.55});
tick();assert.equal(document.getElementById('up').hidden,false,'walk onto the board to open upgrades');
document.getElementById('up').hidden=true;
tick();assert.ok(document.getElementById('up').hidden,'closing the board lasts until re-entry');
place(inland,9);tick();place(5.4,10.55);tick();assert.equal(document.getElementById('up').hidden,false);
place(inland,9);tick();assert.ok(document.getElementById('up').hidden);
load({expand:1,expand2:1,expand3:1,expand4:1,expand5:1,runner:1,grill3:1,server:1,heater:1,radio:1},{money:20000});
for(const x of [inland-.6,inland,inland+.6])for(let y=.5;y<size()-.4;y+=.15){
 place(x,y);act();assert.equal(f.G.px,x);assert.equal(f.G.py,y);
}
assert.equal(f.G.money,20000);assert.deepEqual({...f.G.paid},{});
console.log('PASS automatic board entry and clear travel lane across all six areas');

const {raid,rescue}=sandbox.window;
const advance=seconds=>{for(let i=0;i<Math.round(seconds*20);i++)tick()};
function until(predicate,seconds=45){
 for(let i=0;i<seconds*20&&!predicate();i++)tick();
 assert.ok(predicate(),'expected simulation state within '+seconds+' seconds');
}
const isolatedCrew={...basic,expand:1,expand2:1,server2:1,counter2:1};
load(isolatedCrew,{px:1,py:1});
raid.quiet();raid.start();
const gateWarning=f.bear(),worker=f.help()[0];
assert.equal(gateWarning.st,'warn');
assert.equal(gateWarning.targetKey,raid.key(worker));
assert.match(raid.guide()[1],/Protect/);
advance(3);assert.equal(f.bear().st,'warn');
until(()=>f.bear().st==='pin');
assert.ok(raid.unavailable(worker));assert.match(raid.guide()[1],/Rescue/);
f.G.gout[0]=2;advance(.5);assert.ok(!worker.mv&&!worker.claim);
const captive=snapshot();
f.load(captive);raid.quiet();
assert.equal(f.bear().st,'pin');assert.ok(raid.unavailable(f.help()[0]));
until(()=>f.bear().st==='drag',5);
f.set(f.bear().x,f.bear().y);tick();
assert.equal(f.G.bearRaid,null);assert.equal(f.ev().type,null);
assert.equal(f.G.winter.workerLost,false);assert.deepEqual({...f.G.recovery},{});
f.set(1,1);until(()=>f.G.ctr[0]+f.G.ctr[1]===2);
console.log('PASS bear warning, capture, reload, rescue during the escape and immediate return to work');

// Play the other outcome from the same capture and check the staffing and morale costs.
f.load(captive);raid.quiet();until(()=>f.G.winter.workerLost);
const injured=raid.key(f.help()[0]);
assert.equal(f.G.recovery[injured],90);
f.load(snapshot());raid.quiet();assert.equal(f.G.bearRaid,null);
f.G.gout[0]=3;advance(20);
assert.ok(f.G.recovery[injured]>69&&f.G.recovery[injured]<71);
assert.equal(f.G.gout[0],3);assert.ok(!f.help()[0].mv);
sale(f.G.winter.goal);dawn();assert.equal(f.G.winter.morale,2);
assert.equal(f.G.winter.workerLost,false);
f.load(snapshot());raid.quiet();advance(70.1);
assert.equal(f.G.recovery[injured],undefined);
until(()=>f.G.ctr[0]+f.G.ctr[1]>=3);
assert.ok(!raid.unavailable(f.help()[0]));
console.log('PASS escaped bear, saved injury, missed labour, 90-second return and a single morale penalty');

load({...isolatedCrew,sushi:1},{px:1,py:1,sushi:{stock:12,ready:2}});
raid.quiet();
f.G.sushi.stock=10;
until(()=>f.help()[0].stack.length===2);
f.G.sushi.stock=12;raid.start();
until(()=>f.bear().st==='pin');
const traysAtRisk=snapshot();
f.load(traysAtRisk);raid.quiet();
assert.deepEqual(Array.from(f.help()[0].stack),['s','s'],'captured cargo survives a reload');
f.set(f.bear().x,f.bear().y);tick();
f.G.sushi.stock=10;until(()=>f.G.sushi.stock===12);
f.load(traysAtRisk);raid.quiet();
until(()=>f.G.winter.workerLost);
assert.equal(f.help()[0].stack.length,0,'an escaping bear takes the captured load');

load({...basic,server:1,guard:1},{day:3,px:1,py:11});
raid.quiet();f.G.clock=35;advance(.5);assert.equal(f.bear(),null);
advance(.6);assert.equal(f.bear().st,'warn');assert.ok(f.G.winter.bearSeen);
assert.equal(f.bear().targetKey,'srv:0');
until(()=>f.bear()?.slow>0);
assert.ok(f.bear().hp<f.bear().maxHP);
until(()=>f.G.winter.workerLost);
assert.ok(f.bear().hp>=1,'guards buy time but an unattended hunt still threatens the crew');
until(()=>!f.bear());
advance(2);assert.equal(f.bear(),null,'the forced storm hunt is spent');
load({...basic,guard:1},{day:3,px:1,py:11});raid.quiet();f.G.clock=40;advance(2);
assert.equal(f.bear(),null,'do not force a worker hunt with only a guard');
raid.start();assert.equal(f.bear().targetKey,null);
console.log('PASS scheduled storm hunt, guard intervention and stock raids for camps without vulnerable workers');

const route=rescue.job.route;
function selectEvac(){
 document.getElementById('routes').onclick({target:{closest:()=>({dataset:{job:String(rescue.index)}})}});
}
function atJobPoint(point,seconds=1){
 place(...point);for(let i=0;i<Math.round(seconds*20);i++)rescue.coast(.05);
}
function openEvac(sushi){
 load({...ridge,sushi:+sushi},{money:0,relaxed:true});selectEvac();
 assert.equal(f.G.job,rescue.index);assert.match(rescue.goal()[1],/Pack at South Serve/);
}
openEvac(true);atJobPoint(route[0]);
assert.equal(f.G.step,0);assert.equal(f.G.timer,0);
f.G.stack=['f'];atJobPoint(rescue.south);assert.equal(f.G.stack[0],'f');assert.equal(f.G.evacPack.c,0);
f.G.stack=['s'];act();assert.equal(f.G.sushi.stock,0,'South Serve reserves hand-carried rations for the mission');
assert.equal(f.G.stack[0],'s');
f.G.stack=['s','s','s','s'];atJobPoint(rescue.south);
assert.equal(f.G.evacPack.s,3);assert.equal(f.G.stack.length,1,'leave excess rations in hand');
f.G.ctr=[8,2];atJobPoint(rescue.south);assert.equal(f.G.evacPack.c,2);
f.load(snapshot());assert.equal(f.G.evacPack.c,2);assert.equal(f.G.evacPack.s,3);
f.G.stack=['c','c','c','c'];atJobPoint(rescue.south);
assert.deepEqual({...snapshot().evacPack},{c:6,s:3,needC:6,needS:3});
assert.equal(f.G.ctr[0],8);assert.equal(f.G.timer,0);
atJobPoint(route[0],.4);assert.equal(f.G.step,1);assert.ok(f.G.timer>26);
atJobPoint([12,24],28);assert.equal(f.G.step,0);assert.equal(f.G.timer,0);
assert.equal(f.G.evacPack.s,3,'packed rations remain for a timed retry');
for(const pt of route)atJobPoint(pt,.5);
assert.ok(f.G.rescued&&f.G.done[rescue.index]);assert.equal(f.G.money,rescue.job.pay);
assert.equal(f.G.evacPack,null);

openEvac(false);
assert.equal(f.G.evacPack.needC,12);assert.equal(f.G.evacPack.needS,0);
f.G.ctr[1]=6;atJobPoint(rescue.south,1.2);
assert.equal(f.G.evacPack.c,6);selectEvac();assert.equal(f.G.evacPack,null);
assert.equal(f.G.ctr[1],0,'cancel forfeits already packed food');
selectEvac();f.G.un.sushi=1;f.load(snapshot());
assert.equal(f.G.evacPack.needC,12,'the accepted menu survives construction and reload');
f.G.ctr[1]=12;atJobPoint(rescue.south,2);
assert.equal(f.G.ctr[1],0);assert.equal(f.G.evacPack.c,12);
for(const pt of route)atJobPoint(pt,.5);
assert.ok(f.G.rescued);
load(ridge,{relaxed:true,job:rescue.index,step:1,timer:25});
assert.equal(f.G.evacPack,null,'an evacuation already in flight in an older save keeps its progress');
for(const pt of route.slice(1))atJobPoint(pt,.5);
assert.ok(f.G.rescued);
console.log('PASS both evacuation menus, packing and reload, timed retries, cancellations and older in-flight saves');
