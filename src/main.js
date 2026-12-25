import * as THREE from 'three';
import { World, Vec3, Body, Box, Sphere, Plane } from 'cannon-es';
import './style.css';

const app=document.querySelector('#app');
app.innerHTML=`
<div id="menu" class="screen"><div class="brand">BLOCK<span>ION</span><small>PHYSICS PLAYGROUND</small></div><p class="tag">BUILD • EXPERIMENT • PLAY</p><button id="play" class="primary">PLAY</button><div class="menu-note">MOBILE • DESKTOP • VR READY EXPERIMENT</div></div>
<div id="hud" class="hidden"><div class="top"><b>BLOCKION</b><span id="mode">SANDBOX</span><button id="home">MENU</button></div><div id="tip">Drag to look · joystick to move · BUILD to spawn blocks</div><div class="controls"><div class="move"><button data-m="forward">▲</button><div><button data-m="left">◀</button><button data-m="back">▼</button><button data-m="right">▶</button></div></div><div class="actions"><button id="build">＋ BUILD</button><button id="spawn">● DUMMY</button><button id="blast">✦ PULSE</button><button id="jump">JUMP</button></div></div><div id="crosshair">＋</div></div>`;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9ac7d5); scene.fog=new THREE.Fog(0x9ac7d5,25,75);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,150);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; app.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x627080,2)); const sun=new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(-8,16,7); sun.castShadow=true; scene.add(sun);
const world=new World({gravity:new Vec3(0,-9.82,0)}); world.broadphase; world.allowSleep=true;
const mat=new THREE.MeshStandardMaterial({color:0x5d6d7d,roughness:.9});
function box(x,y,z,sx,sy,sz,color=0x8c9baa,mass=0){const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:.82}));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);const body=new Body({mass,position:new Vec3(x,y,z),shape:new Box(new Vec3(sx/2,sy/2,sz/2)),linearDamping:.12,angularDamping:.2});world.addBody(body);objects.push({mesh,body});return body}
const objects=[];
const floor=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshStandardMaterial({color:0x667d72,roughness:1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);const floorBody=new Body({mass:0,shape:new Plane()});floorBody.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(floorBody);
for(let x=-10;x<=10;x+=2)for(let z=-10;z<=10;z+=2){const g=new THREE.GridHelper(40,20,0x526b63,0x71877b);g.position.set(0,.012,0);scene.add(g);break}
for(let i=0;i<18;i++)box((Math.random()-.5)*18,1+Math.random()*3,(Math.random()-.5)*18,1,1,1,[0x7bc4d4,0xf2b65c,0x9a8be8,0xe87979][i%4],1);
let player={x:0,y:1.7,z:8,yaw:0,pitch:0,vy:0,ground:false};camera.position.set(player.x,player.y,player.z);
const keys={};let dragging=false,lastX=0,lastY=0;
function look(dx,dy){player.yaw-=dx*.004;player.pitch=Math.max(-1.25,Math.min(1.25,player.pitch-dy*.004))}
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener('pointermove',e=>{if(dragging){look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY}});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('touchstart',e=>{if(e.touches.length===1){lastX=e.touches[0].clientX;lastY=e.touches[0].clientY}},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{if(e.touches.length===1){const t=e.touches[0];look(t.clientX-lastX,t.clientY-lastY);lastX=t.clientX;lastY=t.clientY}},{passive:true});
addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-m]').forEach(b=>{const k=b.dataset.m;const down=()=>keys[k]=true,up=()=>keys[k]=false;b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up)});
function spawnDummy(){const group=new THREE.Group();const bodyM=new THREE.MeshStandardMaterial({color:0xffc36b});const torso=new THREE.Mesh(new THREE.BoxGeometry(.65,.9,.35),bodyM);torso.position.y=1.15;group.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),new THREE.MeshStandardMaterial({color:0xffd8ad}));head.position.y=1.82;group.add(head);group.position.set(player.x-Math.sin(player.yaw)*4,0,player.z-Math.cos(player.yaw)*4);scene.add(group);box(group.position.x,1.15,group.position.z,.65,.9,.35,0xffc36b,1)}
function forward(){return new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw))}
document.querySelector('#build').onclick=()=>{const d=forward();box(player.x+d.x*3,player.y,player.z+d.z*3,.9,.9,.9,0x55c7d9,2)};
document.querySelector('#spawn').onclick=spawnDummy;
document.querySelector('#blast').onclick=()=>{const d=forward();for(const o of objects){const v=new Vec3(o.body.position.x-player.x,o.body.position.y-player.y,o.body.position.z-player.z);if(v.length()<8){v.normalize();o.body.applyImpulse(new Vec3(v.x*5,v.y*5+2,v.z*5),o.body.position)}}};
document.querySelector('#jump').onclick=()=>{if(player.ground){player.vy=6;player.ground=false}};
document.querySelector('#home').onclick=()=>{document.querySelector('#hud').classList.add('hidden');document.querySelector('#menu').classList.remove('hidden')};
document.querySelector('#play').onclick=()=>{document.querySelector('#menu').classList.add('hidden');document.querySelector('#hud').classList.remove('hidden')};
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033);world.step(1/60,dt,3);
const f=forward(),r=new THREE.Vector3(f.z,0,-f.x);let move=new THREE.Vector3();if(keys.KeyW||keys.ArrowUp||keys.forward)move.add(f);if(keys.KeyS||keys.ArrowDown||keys.back)move.sub(f);if(keys.KeyA||keys.ArrowLeft||keys.left)move.sub(r);if(keys.KeyD||keys.ArrowRight||keys.right)move.add(r);if(move.lengthSq())move.normalize().multiplyScalar(5*dt);player.x+=move.x;player.z+=move.z;
player.vy-=18*dt;player.y+=player.vy*dt;if(player.y<1.7){player.y=1.7;player.vy=0;player.ground=true}
camera.position.set(player.x,player.y,player.z);camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0);
for(const o of objects){o.mesh.position.copy(o.body.position);o.mesh.quaternion.copy(o.body.quaternion)}renderer.render(scene,camera)}
const clock=new THREE.Clock();animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
