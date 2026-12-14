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
 'window.tick=()=>{update(.05);$("lvO").hidden=true};window.dawn=()=>{G.clock=119.99;coastStep(.05)};window.retry=resumeWinter;window.riot=startRiot;window.sale=n=>pay({k:0,want:n});window.snapshot=()=>JSON.parse(JSON.stringify(G));}', sandbox);
const {__fc:f,tick,dawn,retry,riot,sale,snapshot}=sandbox.window;
const basic={boat:1,spit2:1};
const auto={...basic,runner:1,server:1,board:1,heater:1,cashier:1,tea:1};
const load=(un=basic,extra={})=>f.load({v:1,un,money:50,moved:true,...extra});
load({},{});for(let n=0;n<2600;n++)tick();
assert.equal(f.G.winter,null);
load(basic,{clock:115});
assert.equal(f.G.clock,0);
assert.equal(f.G.winter.goal,32);
sale(30);dawn();assert.equal(f.G.winter.morale,2);
sale(40);f.G.done[0]=true;dawn();
assert.equal(f.G.winter.morale,3);assert.ok(f.G.winter.storm);
assert.equal(f.G.winter.goal,54);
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
