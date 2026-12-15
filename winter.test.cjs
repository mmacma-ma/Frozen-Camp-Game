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
 'window.PADS=PADS;window.avail=avail;window.act=()=>{updateSiteContact();doAct()};window.size=Ymax;window.inland=INLAND_PATH_X;window.collide=collide;window.grills=GR;window.docks=SRC;window.tick=()=>{update(.05);$("lvO").hidden=true};window.dawn=()=>{G.clock=119.99;coastStep(.05)};window.retry=resumeWinter;window.riot=startRiot;window.sale=n=>pay({k:0,want:n,x:queueX(0),y:CT[0].qy});window.snapshot=()=>JSON.parse(JSON.stringify(G));}', sandbox);
const {__fc:f,tick,dawn,retry,riot,sale,snapshot}=sandbox.window;
const basic={boat:1,spit2:1};
const auto={...basic,runner:1,server:1,board:1,heater:1,cashier:1,tea:1};
const load=(un=basic,extra={})=>f.load({v:1,un,money:50,moved:true,...extra});
load({},{});for(let n=0;n<2600;n++)tick();
assert.equal(f.G.winter,null);
load(basic,{clock:115});
assert.equal(f.G.clock,0);
assert.equal(f.G.winter.goal,40);
sale(30);dawn();assert.equal(f.G.winter.morale,2);
sale(47);f.G.done[0]=true;dawn();
assert.equal(f.G.winter.morale,3);assert.ok(f.G.winter.storm);
assert.equal(f.G.winter.goal,68);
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
f.G.money=0;f.payday();f.payday();sale(40);dawn();
assert.equal(f.G.winter.morale,2,'only one missed payroll penalty');
const south={...auto,expand:1,expand2:1};
load(south,{day:2});assert.equal(f.G.winter.quota,2);
const ridge={...south,expand3:1,expand4:1,expand5:1,radio:1,lighthouse:1,market:1,lab:1,clinic:1,rescue:1,grill2:1,grill3:1,grill4:1,counter2:1};
load(ridge,{day:12});
assert.equal(f.G.winter.quota,3);assert.equal(f.G.winter.goal,525);
assert.equal(f.G.winter.priority,9);
sale(525);f.G.done=[true,true,true];dawn();
assert.equal(f.G.winter.morale,2,'storm duty cannot be skipped');
load(ridge,{day:12});sale(525);f.G.done=[true,true];f.G.done[9]=true;dawn();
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
}
assert.equal(size(),52);assert.equal(Object.keys(g.un).length,38);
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
console.log('PASS walk-on purchases at all 38 projects and eight equipment pads');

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
