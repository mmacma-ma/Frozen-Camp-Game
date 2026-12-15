// Run with node server.test.cjs. Exercise the shipped simulation without loading WebGL.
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
  'window.tick=()=>{planServers(1/60);for(const h of help)helperStep(h,1/60)};'+
  'window.market={width:CAMP_WIDTH,counters:CT,grills:GR,spawn:spawnGroup,riot:startRiot,act:()=>{updateSiteContact();doAct()},collide,'+
  'cashierSites:CT.map(c=>PM[c.cashierId]),bench:SUSHI,site:PM.sushi,dock:SRC[2],'+
  'flights:()=>flies,step:()=>update(1/30),pauseArrivals:()=>{gInt=Infinity;evT=Infinity}};'+
  'window.strike=on=>{ev=on?{type:"strike",on:true}:{type:null}};}',sandbox);
const {__fc:f,tick,strike,market}=sandbox.window;
const advance=n=>{for(let j=0;j<n;j++)tick()};
function camp(n,un={}){
  f.load({v:1,un:{expand:1,grill2:1,...un},hire:{srv:n},money:0});
  return f.G;
}
let g=camp(1,{server:1,server3:1});
g.gout[0]=1;tick();
assert.equal(f.help().filter(h=>h.mv).length,1,'one server per available fish');
advance(300);
assert.equal(g.ctr[0],1,'deliver one fish without waiting for more');
assert.ok(f.help().every(h=>!h.mv),'idle with empty grills');
g=camp(1);
g.gout[1]=2;tick();g.gout[0]=4;advance(15);
assert.equal(f.help()[0].gi,1,'keep original pickup');
g.gout[1]=0;advance(900); // Four fish need two trips to the perimeter counter.
assert.equal(g.ctr[0],4,'recover after player empties the selected grill');
g=camp(1,{server:1,server3:1});
g.ctr[0]=30;g.gout[0]=10;advance(180);
assert.ok(f.help().every(h=>!h.mv&&!h.stack.length),'ignore full counter');
g.ctr[0]=29;advance(260);
assert.equal(g.ctr[0],30);assert.equal(g.gout[0],9,'reserve last available slot');
g=camp(1);g.gout[0]=3;advance(85);
assert.equal(f.help()[0].stack.length,3);
g.ctr[0]=30;advance(90);
assert.ok(!f.help()[0].mv,'pause with cargo when player fills counter');
g.ctr[0]=27;advance(200);assert.equal(g.ctr[0],30);
g=camp(1,{server:1});g.gout[0]=6;tick();f.payday();tick();
assert.ok(f.unpaid()&&!f.help()[1].mv,'stop unpaid hires');
strike(true);tick();assert.ok(f.help().every(h=>!h.mv),'stop on strike');
strike(false);advance(900);assert.equal(g.ctr[0],6,'permanent server takes released stock');
g=camp(1,{server:1,server2:1,server3:1,server4:1,expand2:1,expand3:1,grill3:1,grill4:1,counter2:1});
let stock=0,sold=0;
for(let frame=0;frame<7200;frame++){
  if(frame%27===0){g.gout[(frame/27)%4]++;stock++}
  if(frame%42===0)for(let k=0;k<2;k++)if(g.ctr[k]){sold++;g.ctr[k]--}
  tick();
  assert.ok(g.ctr.every(n=>n>=0&&n<=30)&&g.gout.every(n=>n>=0));
  const total=a=>a.reduce((v,n)=>v+n,0);
  assert.equal(stock,sold+total(g.gout)+total(g.ctr)+total(f.help().map(h=>h.stack.length)));
}
assert.ok(sold>180);
console.log('Server routing passed. Two-counter stress test served',sold,'portions in 120 simulated seconds.');

const allGrills={expand2:1,expand3:1,grill3:1,grill4:1};
for(const id of ['server','server2','server3','server4','hire']){
  for(let i=0;i<4;i++){
    g=camp(id==='hire'?1:0,{...allGrills,counter2:1,[id]:1});
    g.gout[i]=2;
    advance(1300);
    assert.equal(g.ctr[0]+g.ctr[1],2,id+' must collect from grill '+(i+1));
  }
}
g=camp(0,{server:1,expand2:1,grill3:1});
g.gout[2]=3;advance(1000);
assert.equal(g.ctr[0],3,'third grill before second counter unlocks');
g=camp(0,{...allGrills,server:1,counter2:1});
g.ctr[0]=30;g.gout[3]=2;advance(1200);
assert.equal(g.ctr[1],2,'permanent server can cover the other counter');
for(const permanent of [true,false]){
  g=camp(permanent?0:1,{...allGrills,server:+permanent});
  g.gout.fill(1);
  for(let j=0;j<4200;j++){
    g.gout[0]=32;g.ctr[0]=0;tick();
  }
  assert.deepEqual(Array.from(g.gout.slice(1)),[0,0,0],'busy first grill must not starve distant grills');
}
console.log('All four grills covered by every server type, including busy and overflow cases.');

function openMarket(un={}){
  f.load({v:1,un,moved:true});
  market.pauseArrivals();
}
function stepMarket(seconds){
  for(let i=0;i<Math.ceil(seconds*30);i++){
    const buyers=Array.from(f.cust(),c=>({c,x:c.x,leaving:c.st==='leave'}));
    market.step();
    for(const {c,x,leaving} of buyers){
      assert.ok(c.x>=market.width+.5,'buyer must stay fully outside the fence');
      if(leaving)assert.ok(c.x>=x-.001,'departing buyer must never turn back toward camp');
    }
  }
}
function standAt(point){
  f.set(...point);market.collide();
  assert.deepEqual([f.G.px,f.G.py],Array.from(point),'staff pad must be reachable from inside');
}

// Play a first sale, including carrying food from the grill and collecting the cash.
openMarket();
const north=market.counters[0],first=market.spawn(1,12,{want:2});
stepMarket(4);
assert.equal(first.st,'q');assert.ok(Math.abs(first.y-north.qy)<.06);
assert.ok(first.x>north.x1&&first.x-north.x1<1,'buyer is within reach of the serving window');
assert.ok(north.x0<market.width&&north.x1>market.width);
f.G.gout[0]=2;standAt(market.grills[0].out);market.act();market.act();
assert.equal(f.G.stack.length,2);
standAt(north.pad);market.act();market.act();
assert.equal(f.G.ctr[0],2);
stepMarket(9);
assert.equal(first.dead,true);assert.equal(first.got,2);
assert.equal(f.G.ctr[0],0);assert.equal(f.G.cash[0],10);
standAt(north.cash);stepMarket(1);assert.equal(f.G.money,10);

// Exercise both lanes of each window with the same routing used by special visitors.
const southOpen={spit2:1,expand:1,expand2:1,grill3:1,counter2:1,line2:1};
openMarket(southOpen);
const four=[{}, {rush:1}, {vip:1}, {critic:1}].map(type=>market.spawn(1,12,{want:1,...type}));
stepMarket(4);
assert.deepEqual(four.map(c=>[c.k,c.l]),[[0,0],[0,1],[1,0],[1,1]]);
for(const c of four){
  const counter=market.counters[c.k];
  assert.ok(counter.x0<market.width&&counter.x1>market.width);
  assert.ok(c.x>counter.x1&&c.x-counter.x1<1&&Math.abs(c.y-counter.qy)<1);
}
f.G.ctr=[2,2];stepMarket(.5);
for(const c of four){
  assert.equal(c.st,'leave');assert.equal(c.got,1);
  const exitY=c.path[0][1],center=market.counters[c.k].qy;
  assert.ok(c.l?exitY>c.y&&c.y>center:exitY<c.y&&c.y<center,'leave on own side of queue rope');
}
stepMarket(8);
assert.deepEqual(Array.from(f.G.cash),[10,35]);
assert.ok(four.every(c=>c.dead));assert.equal(f.cust().length,0);

// A counter needs its own completed cashier purchase, including in older saves.
const sites=market.cashierSites;
openMarket({heater:1,expand:1,expand2:1,grill3:1});
f.G.money=400;standAt([sites[1].x,sites[1].y]);
for(let i=0;i<30;i++)market.act();
assert.equal(f.G.money,400,'the south cashier unlocks only after its counter opens');

openMarket({...southOpen,cashier:1,heater:1});
standAt([sites[1].x,sites[1].y]);f.G.money=400;
for(let i=0;i<30;i++)market.act();
assert.equal(f.G.paid.cashier2,400);assert.ok(!f.G.un.cashier2);
f.load(JSON.parse(JSON.stringify(f.G)));f.G.money=1599;
for(let i=0;i<30;i++)market.act();
assert.equal(f.G.paid.cashier2,1999);assert.ok(!f.G.un.cashier2);
f.G.money=1;market.act();assert.equal(f.G.un.cashier2,1);
assert.equal(f.G.money,0);assert.equal(f.G.paid.cashier2,undefined);

for(const [northStaff,southStaff] of [[false,false],[true,false],[false,true],[true,true]]){
  const oldSave=northStaff&&!southStaff;
  const staffed=[northStaff,southStaff];
  openMarket({...southOpen,line2:0,heater:1,...(oldSave?{cashier:1}:{})});
  f.G.money=2700;f.G.cash=[15,20];
  let wallet=2700;
  for(const [k,site] of sites.entries()){
    if(!staffed[k]||f.G.un[site.id])continue;
    assert.equal(site.p,k===0?400:2000);standAt([site.x,site.y]);
    for(let i=0;i<30;i++)market.act();
    wallet-=site.p;assert.equal(f.G.money,wallet);
  }
  f.load(JSON.parse(JSON.stringify(f.G)));market.pauseArrivals();
  for(const [k,c] of market.counters.entries())assert.equal(!!f.G.un[c.cashierId],staffed[k]);
  standAt(north.pad);market.spawn(2,12,{want:1});stepMarket(4);
  f.G.ctr=[1,1];stepMarket(.2);
  const payments=market.flights().filter(p=>p.t==='$');
  const expectedCash=[15,20];
  for(const [k,c] of market.counters.entries()){
    const [x,y]=c.till;
    assert.ok(x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1,'register sits on its counter');
    assert.ok(c.cashier[0]<c.x0&&Math.hypot(c.cashier[0]-x,c.cashier[1]-y)<1.2);
    const dest=staffed[k]?c.till:c.cash;
    const fromThisWindow=payments.filter(p=>p.a[0]>market.width&&Math.abs(p.a[1]-c.qy)<.1);
    assert.ok(fromThisWindow.length&&fromThisWindow.every(p=>p.b[0]===dest[0]&&p.b[1]===dest[1]));
    if(staffed[k])wallet+=5;
    else expectedCash[k]+=5;
  }
  assert.equal(f.G.earned,10);assert.equal(f.G.money,wallet);
  assert.deepEqual(Array.from(f.G.cash),expectedCash);
  for(const c of market.counters){standAt(c.cash);for(let i=0;i<7;i++)market.act()}
  assert.equal(f.G.money,wallet+expectedCash[0]+expectedCash[1]);
  assert.deepEqual(Array.from(f.G.cash),[0,0]);
}
console.log('Both cashier upgrades, all four staffing combinations, local payments and old saves passed.');

// A full line must evacuate safely, including a back-of-line customer who times out.
openMarket({spit2:1});
for(let i=0;i<4;i++)market.spawn(3,12,{patAbs:90});
stepMarket(5);
const line=Array.from(f.cust());
assert.equal(line.length,12);
for(let i=1;i<line.length;i++)assert.ok(line[i].x-line[i-1].x>.85);
line.at(-1).pat=0;stepMarket(.1);
assert.equal(line.at(-1).st,'leave');assert.ok(line.at(-1).angry);
market.riot();stepMarket(9);
assert.ok(line.every(c=>c.angry&&c.dead));assert.equal(f.G.earned,0);
console.log('Buyer routes passed for both windows, all four lanes, purchases, timeouts and evacuations.');

// Make and sell the first tray using the same walk-on pads as a player.
const south=market.counters[1],bench=market.bench;
const southKitchen={...southOpen,line2:0,hole3:1};
openMarket(southKitchen);
f.G.money=2400;
standAt([market.site.x,market.site.y]);
for(let i=0;i<20;i++)market.act();
assert.equal(f.G.money,0);assert.equal(f.G.un.sushi,1);
market.spawn(4,12,{want:1,patAbs:90});
assert.ok(f.cust().every(c=>c.dish==='c'),'wait for the first tray before advertising sushi');
f.G.src[2]=2;
standAt([market.dock.x,market.dock.y]);market.act();market.act();
standAt(bench.in);market.act();market.act();
assert.equal(f.G.sushi.raw,2);assert.equal(f.G.stack.length,0);
standAt([12,25]);stepMarket(2.8);
assert.equal(f.G.sushi.ready,0);
f.load(JSON.parse(JSON.stringify(f.G)));market.pauseArrivals();
stepMarket(.3);assert.equal(f.G.sushi.ready,1,'prep time survives a reload');
standAt(bench.out);market.act();
f.load(JSON.parse(JSON.stringify(f.G)));market.pauseArrivals();
assert.deepEqual(Array.from(f.G.stack),['s'],'carry a tray across reload');
standAt(north.pad);market.act();assert.equal(f.G.stack.length,1);
standAt(south.pad);market.act();assert.equal(f.G.sushi.stock,1);assert.ok(f.G.sushi.open);
assert.deepEqual(Array.from(f.G.ctr),[0,0]);
stepMarket(3);assert.equal(f.G.sushi.ready,1);
market.spawn(16,12,{patAbs:90});
const orders=Array.from(f.cust());
assert.ok(orders.filter(c=>c.k===0).every(c=>c.dish==='c'));
assert.deepEqual(orders.filter(c=>c.k===1).map(c=>c.dish),['s','c','c','c','s','c','c','c']);
assert.ok(orders.filter(c=>c.dish==='s').every(c=>c.want===1));
console.log('PASS buying the sushi table, preparing salmon, carrying trays, first stocking and mixed menus');

for(const southCashier of [false,true]){
  openMarket({...southKitchen,boat:1,sushi:1,cashier:1,cashier2:+southCashier});
  const state=f.G;
  state.sushi.open=true;state.ctr=[20,20];
  standAt([12,25]);
  market.spawn(10,12,{want:1,patAbs:90});
  const guests=Array.from(f.cust()),atSouth=guests.filter(c=>c.k===1);
  const waiting=atSouth.filter(c=>c.dish==='s');
  stepMarket(12);
  assert.equal(waiting.length,2);
  assert.ok(waiting.every(c=>c.st==='pickup'&&c.x>south.x1&&c.y>south.y1));
  assert.ok(atSouth.filter(c=>c.dish==='c').every(c=>c.got===1),'grill sales pass waiting sushi orders');
  assert.equal(state.winter.sold,8);
  assert.equal(state.ctr[1],17);
  state.stack=['s'];standAt(south.pad);market.act();stepMarket(1.5);
  assert.equal(waiting[0].got,1);assert.equal(waiting[1].got,0,'oldest matching order gets the tray');
  assert.equal(state.sushi.stock,0);assert.equal(state.ctr[1],17);
  assert.equal(state.winter.sold,9);assert.equal(state.earned,50);
  assert.equal(state.money,southCashier?50:25);
  assert.equal(state.cash[1],southCashier?0:25);
  waiting[1].pat=.01;stepMarket(.2);
  assert.ok(waiting[1].angry);assert.equal(state.sushi.stock,0);assert.equal(state.earned,50);
  assert.equal(state.winter.sold,9);
}
// A grilled-fish shortage must also leave the south sushi window moving.
openMarket({...southKitchen,sushi:1});
f.G.sushi.open=true;f.G.sushi.next=1;f.G.sushi.stock=1;
market.spawn(8,12,{want:1,patAbs:90});stepMarket(12);
const grilledWaiters=Array.from(f.cust()).filter(c=>c.k===1&&c.dish==='c');
assert.ok(grilledWaiters.every(c=>c.st==='pickup'&&c.y<south.y0));
assert.equal(f.G.cash[1],10);assert.equal(f.G.sushi.stock,0);
f.G.ctr[1]=1;stepMarket(2);assert.equal(grilledWaiters[0].got,1);
market.riot();stepMarket(12);assert.ok(grilledWaiters.every(c=>c.dead));
console.log('PASS outside pickup in both shortage directions, first-come service, timeouts and separate cashiers');

// A single free sushi shelf slot cannot be claimed twice, even with several servers.
g=camp(1,{...southKitchen,sushi:1,server:1,server2:1,server3:1});
g.sushi.stock=11;g.sushi.ready=4;g.gout[2]=4;
advance(1800);
assert.equal(g.sushi.stock,12);assert.equal(g.sushi.ready,3);
assert.equal(g.ctr[0]+g.ctr[1],4);
assert.ok(f.help().every(h=>!h.stack.length));
g.sushi.stock-=3;advance(1400);assert.equal(g.sushi.stock,12);assert.equal(g.sushi.ready,0);
openMarket({...southKitchen,sushi:1,runner3:1,server2:1});
standAt([12,25]);stepMarket(100);
assert.ok(f.G.sushi.open&&f.G.sushi.stock>0,'the south crew can supply, prepare and stock nigiri unaided');
assert.ok(f.G.ctr[0]+f.G.ctr[1]>0,'the same crew keeps grilled fish moving');
console.log('PASS sushi shelf capacity, server reservations and automatic two-food production');
