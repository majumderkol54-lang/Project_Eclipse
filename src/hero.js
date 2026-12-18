export function createHero(T,scene){const group=new T.Group();scene.add(group);const mat=(c,m=.15,r=.5)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});const skin=mat(0xb77f60),suit=mat(0x13a9d1,.6,.28),dark=mat(0x111b28,.5,.3),metal=mat(0x8399a8,.7,.25);
function part(geo,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;group.add(o);return o}
part(new T.CapsuleGeometry(.55,1.25,6,12),dark,0,2.05,0);part(new T.SphereGeometry(.48,24,18),skin,0,3.25,0,.9,1.12,.88);part(new T.BoxGeometry(1.18,.42,.72),suit,0,2.65,0);part(new T.SphereGeometry(.12,12,8),metal,0,2.65,-.39,1,1,.35);
for(const s of [-1,1]){part(new T.CapsuleGeometry(.19,.82,5,10),dark,s*.77,2.2,0);part(new T.SphereGeometry(.2,12,8),metal,s*.77,1.63,0,1.2,.7,1.1);part(new T.CapsuleGeometry(.23,.82,5,10),dark,s*.29,.98,0,.9,1,1);part(new T.BoxGeometry(.42,.2,.78),metal,s*.29,.17,-.12)}
const ring=new T.Mesh(new T.TorusGeometry(.78,.035,8,48),new T.MeshBasicMaterial({color:0x4fe6ff}));ring.rotation.x=Math.PI/2;ring.position.y=.08;group.add(ring);
return {group,setSuit(c){suit.color.set(c)}}}
