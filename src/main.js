import './style.css';
import * as THREE from 'three';
import { buildKolkata } from './world.js';
import { createHero } from './hero.js';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color('#91b5cf');scene.fog=new THREE.Fog('#91b5cf',1800,7800);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,18000);
scene.add(new THREE.HemisphereLight(0xc9e6ff,0x354032,2.1));
const sun=new THREE.DirectionalLight(0xffe2bb,3.1);sun.position.set(-600,900,400);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-900;sun.shadow.camera.right=900;sun.shadow.camera.top=900;sun.shadow.camera.bottom=-900;scene.add(sun);
const world=await buildKolkata(THREE,scene);const hero=createHero(THREE,scene);hero.group.position.set(-4800,0,2400);
let yaw=0,pitch=.28,zoom=26,drag=false,lastX=0,lastY=0,keys={};
canvas.addEventListener('wheel',e=>{zoom=THREE.MathUtils.clamp(zoom+e.deltaY*.025,12,75)},{passive:true});\ncanvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointerup',()=>drag=false);
canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lastX)*.004;pitch=Math.max(-.15,Math.min(.8,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY});
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let last=performance.now();function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.04);last=now;
const f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),r=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),m=new THREE.Vector3();
if(keys.w)m.add(f);if(keys.s)m.sub(f);if(keys.d)m.add(r);if(keys.a)m.sub(r);
if(m.lengthSq()){m.normalize().multiplyScalar((keys.shift?28:15)*dt);hero.group.position.add(m);hero.group.rotation.y=Math.atan2(-m.x,-m.z)}
hero.group.position.x=THREE.MathUtils.clamp(hero.group.position.x,-world.halfWidth,world.halfWidth);hero.group.position.z=THREE.MathUtils.clamp(hero.group.position.z,-world.halfDepth,world.halfDepth);
const target=hero.group.position.clone().add(new THREE.Vector3(0,5,0));camera.position.lerp(target.clone().add(new THREE.Vector3(Math.sin(yaw)*zoom,7+pitch*zoom*.3,Math.cos(yaw)*zoom)),.09);camera.lookAt(target);
world.update(dt,now);renderer.render(scene,camera);document.querySelector('#coords').textContent=world.nearestDistrict(hero.group.position)}
requestAnimationFrame(loop);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#upload').addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith('image/'))return;document.querySelector('#photo-status').textContent='Photo selected locally. It is not uploaded or processed; a secure AI likeness backend is still required.'});
document.querySelectorAll('[data-suit]').forEach(b=>b.addEventListener('click',()=>hero.setSuit(b.dataset.suit)));
