// PROJECT ECLIPSE — Kolkata world renderer.
// Geographic footprints are projected from OpenStreetMap coordinates (© OpenStreetMap contributors).
const B={s:22.515,w:88.315,n:22.635,e:88.485};
const cx=(B.w+B.e)/2,cy=(B.s+B.n)/2,sx=111320*Math.cos(cy*Math.PI/180),sz=110540;
const project=(lon,lat)=>({x:(lon-cx)*sx,z:-(lat-cy)*sz});
const districts=[
 ['Park Street',22.553,88.352],['Esplanade',22.567,88.351],
 ['Sealdah',22.567,88.369],['Phoolbagan',22.575,88.391],
 ['Salt Lake',22.586,88.414],['Sector V',22.569,88.432],
 ['New Town',22.589,88.466]
];
const landmarks=[
 ['HOWRAH BRIDGE',22.585,88.346,'bridge'],
 ['VICTORIA MEMORIAL',22.545,88.342,'monument'],
 ['EDEN GARDENS',22.565,88.343,'stadium'],
 ['B.B.D. BAG',22.573,88.348,'district']
];
export async function buildKolkata(T,scene){
 const root=new T.Group();scene.add(root);
 const mat=(color,roughness=.9,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const ground=new T.Mesh(new T.PlaneGeometry(21000,15000),mat(0x596b5d));ground.rotation.x=-Math.PI/2;ground.position.y=-1;root.add(ground);
 // Hooghly river corridor, with layered banks and subtle reflective surface.
 const river=new T.Mesh(new T.PlaneGeometry(1150,15000),new T.MeshPhysicalMaterial({color:0x28677d,roughness:.19,metalness:.28,clearcoat:.8,clearcoatRoughness:.12}));
 river.rotation.x=-Math.PI/2;river.position.set(-5000,-.45,0);root.add(river);
 for(let side of [-1,1]){const bank=new T.Mesh(new T.PlaneGeometry(190,15000),mat(0x8a8a70));bank.rotation.x=-Math.PI/2;bank.position.set(-5000+side*670,-.28,0);root.add(bank)}
 // A distant skyline gives the horizon depth even before map data arrives.
 const skyline=new T.Group();root.add(skyline);
 for(let i=0;i<95;i++){const x=-9000+i*190,z=-6200-(i%5)*160,h=55+(i*37%170),w=75+(i*19%90);
  const b=new T.Mesh(new T.BoxGeometry(w,h,w),mat(i%3?0x687984:0x9a9b91));b.position.set(x,h/2,z);skyline.add(b)}
 const status=document.querySelector('#world-status');status.textContent='Fetching real Kolkata streets and building footprints…';
 const q='[out:json][timeout:35];(way["highway"]('+B.s+','+B.w+','+B.n+','+B.e+');way["building"]('+B.s+','+B.w+','+B.n+','+B.e+');way["leisure"="park"]('+B.s+','+B.w+','+B.n+','+B.e+');way["landuse"="grass"]('+B.s+','+B.w+','+B.n+','+B.e+');way["natural"="water"]('+B.s+','+B.w+','+B.n+','+B.e+');way["waterway"]('+B.s+','+B.w+','+B.n+','+B.e+'););out body;>;out skel qt;';
 let loaded=false,lastError='';
 for(const endpoint of ['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']){
  try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),38000);
   const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'data='+encodeURIComponent(q),signal:controller.signal});clearTimeout(timer);
   if(!res.ok)throw Error('Map service returned '+res.status);
   const data=await res.json();drawOSM(T,root,data.elements);loaded=true;break;
  }catch(e){lastError=e.message}
 }
 skyline.visible=!loaded;
 if(!loaded){buildFallbackDistricts(T,root);status.textContent='Map data unavailable ('+lastError+'). Showing district-scale fallback; check network.'}
 else status.textContent='Real OpenStreetMap geometry loaded · roads, buildings and green spaces · © OpenStreetMap contributors';
 // Landmark-scale silhouettes anchored to their real geographic positions.
 addHowrahBridge(T,root,project(88.346,22.585));
 addVictoria(T,root,project(88.342,22.545));
 addStadium(T,root,project(88.343,22.565));
 for(const [name,lat,lon] of districts){const p=project(lon,lat),label=makeLabel(T,name);label.position.set(p.x,105,p.z);root.add(label)}
 for(const [name,lat,lon] of landmarks){const p=project(lon,lat),label=makeLabel(T,name);label.position.set(p.x,145,p.z);label.scale.multiplyScalar(1.25);root.add(label)}
 // Atmospheric sun disc and distant haze.
 const sunDisc=new T.Mesh(new T.SphereGeometry(95,24,16),new T.MeshBasicMaterial({color:0xffd9a0}));sunDisc.position.set(-2100,1250,-5200);root.add(sunDisc);
 function nearestDistrict(pos){let best=districts[0],min=Infinity;for(const d of districts){const p=project(d[2],d[1]),v=(p.x-pos.x)**2+(p.z-pos.z)**2;if(v<min){min=v;best=d}}return best[0]}
 return {halfWidth:9300,halfDepth:7000,nearestDistrict,update:(dt,t)=>{const phase=(Math.sin(t*.000035)+1)/2;scene.background.setRGB(.12+phase*.22,.2+phase*.25,.27+phase*.3);scene.fog.color.copy(scene.background)}};
}
function drawOSM(T,root,elements){
 const nodes=new Map(elements.filter(e=>e.type==='node').map(n=>[n.id,n]));
 const roadMat={major:new T.MeshStandardMaterial({color:0x343b42,roughness:.96}),minor:new T.MeshStandardMaterial({color:0x555b5d,roughness:.98}),line:new T.MeshBasicMaterial({color:0xb9aa83}),walk:new T.MeshStandardMaterial({color:0x9a9688})};
 let buildingCount=0,roadCount=0;
 for(const e of elements){if(e.type!=='way'||!e.nodes)continue;const pts=e.nodes.map(id=>nodes.get(id)).filter(Boolean);if(pts.length<2)continue;const p=pts.map(n=>project(n.lon,n.lat));
  if(e.tags?.highway){const kind=e.tags.highway,major=['motorway','trunk','primary','secondary'].includes(kind),width=({motorway:23,trunk:19,primary:16,secondary:12,tertiary:8,residential:5,service:3.2})[kind]||3.2;
   const material=major?roadMat.major:roadMat.minor;
   for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<1||len>2200)continue;
    const road=new T.Mesh(new T.PlaneGeometry(width,len),material);road.rotation.x=-Math.PI/2;road.rotation.z=-Math.atan2(dx,dz);road.position.set((a.x+b.x)/2,.16,(a.z+b.z)/2);root.add(road);
    if(major&&len>35){const stripe=new T.Mesh(new T.PlaneGeometry(.42,len*.82),roadMat.line);stripe.rotation.x=-Math.PI/2;stripe.rotation.z=road.rotation.z;stripe.position.set((a.x+b.x)/2,.19,(a.z+b.z)/2);root.add(stripe)}
    roadCount++;
   }
  }
  if(e.tags?.building&&buildingCount<10000){const poly=p;if(poly.length<4)continue;const xs=poly.map(v=>v.x),zs=poly.map(v=>v.z),w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs);if(w<3||d<3||w>300||d>300)continue;
   const shape=new T.Shape();shape.moveTo(poly[0].x,poly[0].z);for(let i=1;i<poly.length;i++)shape.lineTo(poly[i].x,poly[i].z);shape.closePath();
   const lv=Number.parseFloat(e.tags['building:levels']||'');const h=Math.max(5,Math.min(155,lv?lv*3.25:(e.tags.building==='commercial'?27:12)));
   const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);
   const color=e.tags.building==='commercial'?0x788d99:e.tags.building==='industrial'?0x77766d:0xb0a18c;
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.83,metalness:.08}));mesh.position.y=h+.2;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);buildingCount++;
  }
  if(e.tags?.leisure==='park'||e.tags?.landuse==='grass'){addPolygon(T,root,p,0x426b4c,.12)}
  if(e.tags?.natural==='water'||e.tags?.waterway){addPolygon(T,root,p,0x397c91,.08)}
 }
}
function addPolygon(T,root,p,color,y){if(p.length<4)return;const s=new T.Shape();s.moveTo(p[0].x,p[0].z);for(let i=1;i<p.length;i++)s.lineTo(p[i].x,p[i].z);s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.8,side:T.DoubleSide}));m.position.y=y;root.add(m)}
function buildFallbackDistricts(T,root){const road=new T.MeshStandardMaterial({color:0x41494c}),building=new T.MeshStandardMaterial({color:0x9a9588});for(let x=-4200;x<4200;x+=220){const r=new T.Mesh(new T.PlaneGeometry(13,9000),road);r.rotation.x=-Math.PI/2;r.position.set(x,.12,0);root.add(r)}for(let z=-4200;z<4200;z+=220){const r=new T.Mesh(new T.PlaneGeometry(9000,13),road);r.rotation.x=-Math.PI/2;r.position.set(0,.13,z);root.add(r)}for(let x=-4100;x<4100;x+=110)for(let z=-4100;z<4100;z+=110){if(Math.sin(x*.013+z*.017)>.3)continue;const h=10+Math.abs(Math.sin(x*.02+z*.01))*48,b=new T.Mesh(new T.BoxGeometry(65,h,68),building);b.position.set(x,h/2,z);root.add(b)}}
function addHowrahBridge(T,root,p){const g=new T.Group();g.position.set(p.x,0,p.z);root.add(g);const steel=new T.MeshStandardMaterial({color:0x69777b,metalness:.72,roughness:.32}),deck=new T.Mesh(new T.BoxGeometry(950,13,34),steel);deck.position.y=42;g.add(deck);for(const x of [-330,330]){for(const y of [75,135,195]){const bar=new T.Mesh(new T.BoxGeometry(12,Math.sqrt(950**2+0**2)/3,12),steel);bar.position.set(x,y,0);bar.rotation.z=Math.PI/2;g.add(bar)}const tower=new T.Mesh(new T.BoxGeometry(22,210,24),steel);tower.position.set(x,105,0);g.add(tower)}for(let i=-450;i<=450;i+=45){const post=new T.Mesh(new T.BoxGeometry(5,70,5),steel);post.position.set(i,80,0);g.add(post)}}
function addVictoria(T,root,p){const g=new T.Group();g.position.set(p.x,0,p.z);root.add(g);const stone=new T.MeshStandardMaterial({color:0xd4d0b9,roughness:.75});const base=new T.Mesh(new T.BoxGeometry(230,30,155),stone);base.position.y=15;g.add(base);const hall=new T.Mesh(new T.BoxGeometry(190,105,125),stone);hall.position.y=82;g.add(hall);const dome=new T.Mesh(new T.SphereGeometry(65,24,16,0,Math.PI*2,0,Math.PI/2),stone);dome.position.y=135;g.add(dome);const fin=new T.Mesh(new T.CylinderGeometry(5,5,65,10),stone);fin.position.y=195;g.add(fin)}
function addStadium(T,root,p){const g=new T.Group();g.position.set(p.x,0,p.z);root.add(g);const ring=new T.Mesh(new T.CylinderGeometry(150,165,38,40,1,true),new T.MeshStandardMaterial({color:0x8d958e,side:T.DoubleSide}));ring.position.y=30;g.add(ring);const field=new T.Mesh(new T.CircleGeometry(118,40),new T.MeshStandardMaterial({color:0x47784a}));field.rotation.x=-Math.PI/2;field.position.y=10;g.add(field)}
function makeLabel(T,text){const c=document.createElement('canvas');c.width=640;c.height=128;const x=c.getContext('2d');x.fillStyle='rgba(5,15,24,.82)';x.beginPath();x.roundRect(4,4,632,120,18);x.fill();x.strokeStyle='rgba(90,218,245,.8)';x.lineWidth=3;x.stroke();x.fillStyle='#d6f8ff';x.font='bold 38px Arial';x.textAlign='center';x.fillText(text.toUpperCase(),320,80);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(190,38,1);return s}
