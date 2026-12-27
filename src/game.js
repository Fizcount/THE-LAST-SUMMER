import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x82918b);scene.fog=new THREE.FogExp2(0x53645d,.026);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.08,180);camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;$('game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc4d7ce,0x20291f,1.35));const sun=new THREE.DirectionalLight(0xffd7a3,1.25);sun.position.set(-18,30,12);scene.add(sun);
const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat(0x344438));ground.rotation.x=-Math.PI/2;ground.position.y=-.06;scene.add(ground);
const lake=new THREE.Mesh(new THREE.PlaneGeometry(54,38),new THREE.MeshStandardMaterial({color:0x334d50,roughness:.25,metalness:.18,transparent:true,opacity:.92}));lake.rotation.x=-Math.PI/2;lake.position.set(0,-.015,-37);scene.add(lake);
function box(w,h,d,m,x,y,z){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o}
function tree(x,z,s=1){let g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,2.1,5),mat(0x493b2d));trunk.position.y=1;g.add(trunk);for(let i=0;i<3;i++){let crown=new THREE.Mesh(new THREE.ConeGeometry(1.05-i*.18,2.25,6),mat(i===0?0x243b30:0x304a38));crown.position.y=2.15+i*.78;g.add(crown)}scene.add(g)}
for(let i=0;i<115;i++){let a=Math.random()*Math.PI*2,r=22+Math.random()*48,x=Math.cos(a)*r,z=Math.sin(a)*r-8;if(z< -59)continue;tree(x,z,.75+Math.random()*.65)}
// Campsite structures and authored-looking environmental props
const wood=mat(0x554333),canvas=mat(0x9b9279),dark=mat(0x191d19),metal=mat(0x59605b);
function tent(x,z,color=0x8c7760){let m=mat(color);let roof=new THREE.Mesh(new THREE.ConeGeometry(2.15,2.35,4),m);roof.rotation.y=Math.PI/4;roof.position.set(x,1.2,z);scene.add(roof);box(1.25,.05,.08,dark,x,.2,z-1.1)}
tent(-7,-5,0x777b67);tent(8,-7,0x88705d);
box(7,.35,5,wood,-.2,-.05,-1); // rough campsite platform
// Cabin on forest edge
box(8,4.2,7,wood,0,2,-25);let roof=new THREE.Mesh(new THREE.ConeGeometry(6.2,3.3,4),mat(0x30362f));roof.rotation.y=Math.PI/4;roof.position.set(0,5.5,-25);scene.add(roof);box(1.25,2.2,dark,metal,0,1.1,-21.45);
for(let x=-2.5;x<=2.5;x+=1.65)box(.9,1.1, .12,mat(0x344a4a),x,2.4,-21.43);
function log(x,z,rot=0){let o=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,3,7),wood);o.rotation.z=Math.PI/2;o.rotation.y=rot;o.position.set(x,.28,z);scene.add(o)}log(-3,3,.2);log(3,3,-.2);
const fire=new THREE.PointLight(0xff8a3d,3,12);fire.position.set(0,1.1,4);scene.add(fire);let flame=new THREE.Mesh(new THREE.ConeGeometry(.28,.85,6),new THREE.MeshBasicMaterial({color:0xff9a45}));flame.position.set(0,.65,4);scene.add(flame);
for(let i=0;i<9;i++){let a=i*Math.PI*2/9;let stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.23,0),mat(0x55574e));stone.position.set(Math.cos(a)*1.15,.13,4+Math.sin(a)*1.15);scene.add(stone)}
// Path lights, sign and small details
box(3,.12,.25,wood,-.5,.08,-12);box(.12,1.5,.12,wood,-8,.75,-10);box(1.6,.8,.1,wood,-8,1.6,-10); 
const loader=new GLTFLoader();const assetURL='https://raw.githubusercontent.com/programasweights/avatar/main/public/assets/character.glb';
let modelTemplate=null,assetReady=false;loader.load(assetURL,g=>{modelTemplate=g.scene;modelTemplate.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});assetReady=true;placePeople()},undefined,e=>console.warn('Character asset unavailable; no primitive humanoid fallback is used.',e));
const people=[];function clonePerson(name,pos,scale=1,shade=null){if(!modelTemplate)return;let o=modelTemplate.clone(true);o.position.set(...pos);o.scale.setScalar(scale);o.rotation.y=Math.PI; if(shade)o.traverse(n=>{if(n.isMesh){n.material=n.material.clone();n.material.color.setHex(shade);n.material.roughness=1}});scene.add(o);people.push({name,obj:o,base:o.position.clone()});return o}
function placePeople(){clonePerson('MAYA',[-4,0,-1],.92);clonePerson('ETHAN',[4,0,-2],.95);clonePerson('NOAH',[2,0,-13],.94);clonePerson('THE HOLLOW GUEST',[0,0,-32],1.18,0x171b19)}
let started=false,dialogOpen=false,clues=0,flashOn=false,monsterAwake=false,ended=false;let yaw=0,pitch=0,move={x:0,z:0},running=false,stamina=100;const player=new THREE.Vector3(0,1.65,11);camera.position.copy(player);
const clueObjects=[];function clue(name,x,y,z,color){let o=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.65}));o.position.set(x,y,z);scene.add(o);clueObjects.push({name,obj:o,got:false});}
clue('Old photograph',-6,.8,-4,0xe4c99a);clue('June’s cassette',7,.7,-12,0x8bb5a4);clue('Wet journal',1,.65,-24,0xc9c4a7);
const flashlight=new THREE.SpotLight(0xdce8dc,0,34,Math.PI/7,.45,1.4);camera.add(flashlight);flashlight.position.set(.12,-.1,0);flashlight.target.position.set(0,0,-1);camera.add(flashlight.target);
function sound(freq=120,dur=.2,type='sine',vol=.035){try{let ac=audioCtx||(audioCtx=new AudioContext()),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}catch(e){}}let audioCtx=null;
function say(t,ms=3500){$('message').textContent=t;$('message').style.opacity=1;clearTimeout(say.timer);say.timer=setTimeout(()=>$('message').style.opacity=0,ms)}
function showDialog(speaker,text){dialogOpen=true;$('speaker').textContent=speaker;$('dialogText').textContent=text;$('dialog').style.display='flex'}
$('continue').onclick=()=>{$('dialog').style.display='none';dialogOpen=false};
function interact(){if(!started||dialogOpen||ended)return;let nearest=null,dist=3.1;for(const p of people){let d=camera.position.distanceTo(p.obj.position);if(d<dist){nearest=p;dist=d}}for(const c of clueObjects){if(!c.got){let d=camera.position.distanceTo(c.obj.position);if(d<dist){nearest=c;dist=d}}}
if(nearest?.got===false){nearest.got=true;clues++;scene.remove(nearest.obj);$('count').textContent=clues;sound(460,.12,'triangle');say('Found: '+nearest.name,2500);if(clues===1){$('objective').textContent='Find the other two things left behind.';showDialog('MEMORY','A photograph from the summer you promised never to forget. Someone has been scratched out.');}if(clues===2){monsterAwake=true;$('objective').textContent='Get to the old storage cabin. Something is following you.';say('A branch snaps somewhere behind you.',4000);sound(70,.7,'sawtooth',.06)}if(clues>=3){$('objective').textContent='Return to the campsite. Talk to Ethan.';}}else if(nearest?.obj && nearest.name){if(nearest.name==='MAYA'){showDialog('MAYA','“You actually came. I thought you’d change your mind again.” She looks past you, toward the tree line. “Have you seen June? Ethan said she might come.”')}
else if(nearest.name==='ETHAN'){showDialog('ETHAN','“Let’s keep this simple. One night, just like old times.” He forces a smile. “I found something near the old cabin. It has June’s name on it.”')}
else if(nearest.name==='NOAH'){showDialog('NOAH','“The lake sounds different tonight.” He keeps staring into the dark water. “There was someone across the shore. I don’t think it was a person.”')}
else if(nearest.name==='THE HOLLOW GUEST'){sound(42,.8,'sawtooth',.08);say('A voice from the trees whispers your name.');}
}
}
function endChapter(){ended=true;$('ending').style.display='flex';$('endingText').textContent='The journal ends with a sentence written in fresh ink: “If you hear my voice from the trees, do not answer.” Something moves behind the cabin.';localStorage.setItem('tls_ch1','complete')}
$('restart').onclick=()=>location.reload();
$('begin').onclick=()=>{started=true;$('start').style.display='none';$('hud').style.display='block';$('controls').style.display='block';say('Ethan: “You’re late. Come sit with us.”');sound(180,.3);};
$('look').onclick=interact;
$('flash').onclick=()=>{flashOn=!flashOn;flashlight.intensity=flashOn?4.5:0;sound(240,.07,'square',.015)};
const stick=$('stick'),nub=$('nub');let stickId=null,stickCenter={x:0,y:0};stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);let r=stick.getBoundingClientRect();stickCenter={x:r.left+r.width/2,y:r.top+r.height/2};moveStick(e)});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});function moveStick(e){let dx=e.clientX-stickCenter.x,dy=e.clientY-stickCenter.y,l=Math.hypot(dx,dy),m=42;if(l>m){dx=dx/l*m;dy=dy/l*m}nub.style.left='calc(50% + '+dx+'px)';nub.style.top='calc(50% + '+dy+'px)';move.x=dx/m;move.z=dy/m}function releaseStick(e){if(e.pointerId===stickId){stickId=null;move={x:0,z:0};nub.style.left='50%';nub.style.top='50%'}}stick.addEventListener('pointerup',releaseStick);stick.addEventListener('pointercancel',releaseStick);
let lookId=null,last={x:0,y:0};renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if(!started)return;renderer.domElement.requestPointerLock?.()}else{lookId=e.pointerId;last={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)}});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0025;pitch-=e.movementY*.0025}else if(e.pointerId===lookId){let dx=e.clientX-last.x,dy=e.clientY-last.y;last={x:e.clientX,y:e.clientY};yaw-=dx*.006;pitch-=dy*.005}});renderer.domElement.addEventListener('pointerup',e=>{if(e.pointerId===lookId)lookId=null});
addEventListener('keydown',e=>{if(e.code==='KeyE')interact();if(e.code==='KeyF'){$('flash').click()}if(e.code==='ShiftLeft'||e.code==='ShiftRight')running=true;if(e.code==='KeyW')move.z=-1;if(e.code==='KeyS')move.z=1;if(e.code==='KeyA')move.x=-1;if(e.code==='KeyD')move.x=1});addEventListener('keyup',e=>{if(e.code.startsWith('Shift'))running=false;if(['KeyW','KeyS'].includes(e.code))move.z=0;if(['KeyA','KeyD'].includes(e.code))move.x=0});
$('run').addEventListener('pointerdown',()=>running=true);$('run').addEventListener('pointerup',()=>running=false);$('run').addEventListener('pointercancel',()=>running=false);
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
const clock=new THREE.Clock();let elapsed=0;
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);elapsed+=dt;fire.intensity=2.5+Math.sin(elapsed*9)*.45;flame.scale.y=.8+Math.sin(elapsed*12)*.13;camera.rotation.set(pitch,yaw,0);if(started&&!dialogOpen&&!ended){let speed=running&&stamina>1?5.2:2.65;if(running)stamina=Math.max(0,stamina-26*dt);else stamina=Math.min(100,stamina+15*dt);let forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let dir=forward.multiplyScalar(-move.z).add(right.multiplyScalar(move.x));if(dir.lengthSq()>1)dir.normalize();player.addScaledVector(dir,speed*dt);player.x=clamp(player.x,-32,32);player.z=clamp(player.z,-48,18);camera.position.copy(player);
for(const c of clueObjects)if(!c.got){c.obj.rotation.y+=dt*1.4;c.obj.position.y=.72+Math.sin(elapsed*2+c.obj.position.x)*.12}
if(monsterAwake&&people.length>3){let ghost=people.find(p=>p.name==='THE HOLLOW GUEST');let target=new THREE.Vector3(player.x,0,player.z);let delta=target.sub(ghost.obj.position);let d=delta.length();if(d>5){delta.normalize();ghost.obj.position.addScaledVector(delta,dt*(d>18?1.5:2.1));ghost.obj.lookAt(player.x,1,player.z)}else if(d<2.5){say('It knows you remember.',1800);sound(48,.6,'sawtooth',.09);ghost.obj.position.set(0,0,-35);player.set(0,1.65,11);camera.position.copy(player)}
}
if(clues>=3&&camera.position.distanceTo(new THREE.Vector3(4,0,-2))<3.2){$('hint').style.display='block';$('hint').textContent='TAP USE / PRESS E — TALK TO ETHAN'}else if(clues<3){let close=clueObjects.some(c=>!c.got&&camera.position.distanceTo(c.obj.position)<2.7);$('hint').style.display=close?'block':'none';$('hint').textContent='TAP USE / PRESS E — EXAMINE'}
if(clues>=3&&camera.position.distanceTo(new THREE.Vector3(4,0,-2))<2.5){if(!dialogOpen){showDialog('ETHAN','“You found it. That’s not possible…” His face goes pale. “This photograph was taken tonight. But we haven’t been to that campsite.”');setTimeout(()=>{if(dialogOpen){$('dialog').style.display='none';dialogOpen=false;endChapter()}},6500)}}
}
renderer.render(scene,camera)}
animate();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35))});
setTimeout(()=>$('loading').style.display='none',900);
