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
  'window.strike=on=>{ev=on?{type:"strike",on:true}:{type:null}};}',sandbox);
const {__fc:f,tick,strike}=sandbox.window;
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
g.gout[1]=0;advance(600);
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
strike(false);advance(610);assert.equal(g.ctr[0],6,'permanent server takes released stock');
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
