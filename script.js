const msg=document.getElementById('msg'),$=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;
document.body.prepend(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color('#17201a');
const C=new THREE.PerspectiveCamera(35,1,.1,100),cake=new THREE.Group();S.add(cake);
function tex(base,dots,n,size){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
g.fillStyle=base;g.fillRect(0,0,512,512);for(let i=0;i<n;i++){g.fillStyle=dots[i%dots.length];g.beginPath();g.arc(Math.random()*512,Math.random()*512,Math.random()*size+.4,0,7);g.fill()}
const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const mat=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.7},o));
function add(geo,m,x=0,y=0,z=0,p=cake){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const cyl=(a,b,h,s=96)=>new THREE.CylinderGeometry(a,b,h,s);
const crumb=tex('#8a5a30',['#a8743f','#5f3b1e','#c2925a'],5000,5);crumb.repeat.set(5,.6);
const fill=tex('#bccb80',['#c6d48d','#afc070','#cfdb9c'],2500,3);fill.repeat.set(4,1);
const glazeTex=tex('#6f8a32',['#7f9a3c','#5d7628','#8ca648'],9000,2.5);
// table, plate, cake
add(cyl(9,9,.3),mat({color:'#4a2f1f',roughness:.55}),0,-.45,0,S);
add(cyl(2.9,2.5,.14),mat({color:'#f1ede2',roughness:.18}),0,-.22);
add(cyl(2.12,2.12,.28),mat({map:crumb,bumpMap:crumb,bumpScale:.05,roughness:.95}),0,-.01);
add(cyl(2.06,2.08,1.05),mat({map:fill,bumpMap:fill,bumpScale:.008,roughness:.6}),0,.65);
const glaze=mat({map:glazeTex,bumpMap:glazeTex,bumpScale:.012,roughness:.42});
add(cyl(2.04,2.07,.08),glaze,0,1.215);
const rim=add(new THREE.TorusGeometry(2.02,.045,12,128),glaze,0,1.215);rim.rotation.x=Math.PI/2;
// piped cream swirls, each with a leaf or raspberry
const cream=mat({color:'#fbf3dc',roughness:.55});
const sg=new THREE.SphereGeometry(1,64,40),pos=sg.attributes.position;
for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const h=Math.max(y,0),a=Math.atan2(z,x),k=(1+.14*Math.sin(a*8+h*7))*(1-.5*h);pos.setXYZ(i,x*k,y<0?y*.25:y*(1+.5*h),z*k)}
sg.computeVertexNormals();
const berry=mat({color:'#a51f3c',roughness:.35}),leaf=mat({color:'#3f6b25',roughness:.5});
for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=Math.cos(a)*1.65,z=Math.sin(a)*1.65;
add(sg,cream,x,1.29,z).scale.setScalar(.23);
if(i%2){for(let j=0;j<14;j++){const u=j*2.4,v=j/14;add(new THREE.SphereGeometry(.052,10,8),berry,x+Math.cos(u)*.1*(1-v*.7),1.55+v*.13,z+Math.sin(u)*.1*(1-v*.7))}}
else{const l=add(new THREE.SphereGeometry(.17,20,12),leaf,x,1.62,z);l.scale.set(1,.12,.48);l.rotation.set(.2,-a,.45)}}
// candles
function glow(stops){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(s=>r.addColorStop(s[0],s[1]));g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const fireT=glow([[0,'rgba(255,255,230,1)'],[.3,'rgba(255,205,80,.95)'],[.65,'rgba(255,100,20,.45)'],[1,'rgba(255,80,0,0)']]);
const haloT=glow([[0,'rgba(255,170,60,.35)'],[1,'rgba(255,120,0,0)']]),smokeT=glow([[0,'rgba(210,210,210,.5)'],[1,'rgba(200,200,200,0)']]);
function sprite(t,add_,p){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:add_?THREE.AdditiveBlending:THREE.NormalBlending}));p.add(s);return s}
const wax=mat({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fdf6e6';g.fillRect(0,0,128,128);g.strokeStyle='#e79aa6';g.lineWidth=18;for(let i=-128;i<256;i+=42){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke()}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})(),roughness:.4});
const candles=[],smoke=[];
[[0,0],[.85,.2],[-.8,.4],[.35,-.85],[-.45,-.7],[.3,.85]].forEach(([x,z])=>{
add(cyl(.07,.07,.9,24),wax,x,1.7,z);add(cyl(.011,.011,.12,8),mat({color:'#1c120c'}),x,2.2,z);
const f=sprite(fireT,true,cake),h=sprite(haloT,true,cake);f.position.set(x,2.38,z);h.position.copy(f.position);h.scale.set(1.2,1.2,1);
const l=new THREE.PointLight('#ffa443',.55,6,2);l.position.set(x,2.45,z);cake.add(l);
candles.push({f,h,l,lit:true,life:1,seed:Math.random()*9})});
S.add(new THREE.HemisphereLight('#dfe8ff','#3a2a1a',.45));
const key=new THREE.DirectionalLight('#fff0d8',.75);key.position.set(4,8,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0005;
Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5});S.add(key);
function puff(c){if(!c.lit)return;c.lit=false;
for(let i=0;i<14;i++){const s=sprite(smokeT,false,cake);s.position.copy(c.f.position);smoke.push({s,t:-i*.09})}
if(candles.every(k=>!k.lit))msg.textContent='Happy wishing! Your wish is on its way 🍵'}
function relight(){candles.forEach(c=>{c.lit=true;c.life=1});msg.textContent='Make a wish, then blow out the candles'}
let holding=false,an,data,wind=0,acc=0;
const b=$('blow');b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);holding=true};b.onpointerup=b.onpointercancel=()=>holding=false;
b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')holding=true};b.onkeyup=b.onblur=()=>holding=false;
$('again').onclick=relight;
$('mic').onclick=async()=>{try{const st=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:false,echoCancellation:false,autoGainControl:false}});
const ac=new(window.AudioContext||window.webkitAudioContext)();await ac.resume();an=ac.createAnalyser();an.fftSize=1024;ac.createMediaStreamSource(st).connect(an);data=new Uint8Array(an.frequencyBinCount);
$('mic').textContent='Microphone on, blow now'}catch(e){$('mic').textContent='Mic blocked here, use Hold to blow'}};
let rot=0,drag=null,moved=0;const ray=new THREE.Raycaster(),el=R.domElement;
el.onpointerdown=e=>{drag=e.clientX;moved=0};
el.onpointermove=e=>{if(drag!==null){const d=e.clientX-drag;rot+=d*.008;moved+=Math.abs(d);drag=e.clientX}};
el.onpointercancel=()=>drag=null;
el.onpointerup=e=>{drag=null;if(moved>8)return;const r=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},C);
candles.forEach(c=>{const p=c.f.getWorldPosition(new THREE.Vector3());if(ray.ray.distanceToPoint(p)<.3)puff(c)})};
function size(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();
const d=Math.max(10.5,9.5/C.aspect);C.position.set(0,d*.5,d*.87);C.lookAt(0,.9,0)}
addEventListener('resize',size);size();
const clock=new THREE.Clock();
R.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
let w=holding?1:0;
if(an){an.getByteFrequencyData(data);let s=0;for(let i=1;i<20;i++)s+=data[i];s/=19;if(s>150)w=Math.max(w,Math.min((s-140)/60,1))}
wind+=(w-wind)*.2;cake.rotation.y=rot;
if(wind>.4){acc+=dt;if(acc>.28){const l=candles.filter(c=>c.lit);if(l.length)puff(l[Math.random()*l.length|0]);acc=0}}else acc=0;
candles.forEach(c=>{c.life+=((c.lit?1:0)-c.life)*.25;const fl=1+Math.sin(t*13+c.seed)*.07+Math.sin(t*29+c.seed)*.05+(Math.random()-.5)*.3*wind;
c.f.scale.set(.24*fl*c.life*(1+wind*.5),.5*fl*c.life*(1-wind*.45),1);c.f.material.rotation=wind*.9+Math.sin(t*5+c.seed)*.05;
c.f.visible=c.h.visible=c.life>.05;c.h.material.opacity=c.life;c.l.intensity=.55*c.life*fl});
for(let i=smoke.length-1;i>=0;i--){const p=smoke[i];p.t+=dt;p.s.visible=p.t>0;if(p.t<=0)continue;
p.s.position.y+=dt*.6;p.s.position.x+=Math.sin(p.t*4+i)*dt*.12;const k=.08+p.t*.3;p.s.scale.set(k,k,1);p.s.material.opacity=Math.max(0,1-p.t/1.8);
if(p.t>1.8){cake.remove(p.s);p.s.material.dispose();smoke.splice(i,1)}}
R.render(S,C)});
