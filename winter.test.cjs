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
 'window.PADS=PADS;window.avail=avail;window.act=doAct;window.size=Ymax;window.offer=nearbyOffer;window.buy=useSite;window.collide=collide;window.grills=GR;window.docks=SRC;window.tick=()=>{update(.05);$("lvO").hidden=true};window.dawn=()=>{G.clock=119.99;coastStep(.05)};window.retry=resumeWinter;window.riot=startRiot;window.sale=n=>pay({k:0,want:n});window.snapshot=()=>JSON.parse(JSON.stringify(G));}', sandbox);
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
const {PADS,avail,act,size,offer,buy,collide,grills,docks}=sandbox.window;
load({}, {money:500000});
const g=f.G;
for(const p of PADS){
 assert(avail().includes(p),p.id);
 assert(p.y<size(),p.id+' outside camp');
 f.set(p.x,p.y);collide();
 const money=g.money;
 for(let i=0;i<35;i++)act();
 assert.equal(g.money,money,'standing on '+p.id+' must be free');
 const quote=offer();
 assert.equal(quote?.pad.id,p.id,p.id+' must be reachable');
 buy(quote);
 assert(g.un[p.id],p.id+' not built');
 assert.equal(g.money,money-p.p);
 buy(quote);
 assert.equal(g.money,money-p.p,'one press can buy only one project');
}
assert.equal(size(),52);assert.equal(Object.keys(g.un).length,37);
for(let i=0;i<4;i++)for(const [id,point,levels] of [
 ['g'+i,grills[i].rp,g.gl],['d'+i,docks[i].up,g.dl]
]){
 const level=levels[i];
 f.set(...point);collide();
 for(let j=0;j<20;j++)act();
 assert.equal(levels[i],level,id+' must wait for a purchase');
 const quote=offer();
 assert.equal(quote?.pad.id,id);
 buy(quote);buy(quote);
 assert.equal(levels[i],level+1,id+' advances one level per purchase');
}
console.log('PASS all 37 buildings and 8 equipment pads are reachable and require a purchase');

const site=PADS[0];
load({}, {money:18,paid:{spit2:3},px:site.x,py:site.y});
const partial=offer();
assert.equal(partial.due,22);
f.G.money+=6;
buy(partial);
assert.equal(f.G.money,6,'spend only the quoted contribution');
assert.equal(f.G.paid.spit2,21);
const finish=offer();
f.set(2,2);buy(finish);
assert.equal(f.G.money,6,'walking away cancels a stale purchase');
f.load(snapshot());f.set(site.x,site.y);buy(offer());
assert.equal(f.G.money,2);assert.equal(f.G.un.spit2,1);
console.log('PASS existing contributions, stale presses and exact remaining price');
