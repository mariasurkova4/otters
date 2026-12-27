import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#b9d8c5');
scene.fog = new THREE.Fog('#b9d8c5', 26, 68);
const camera = new THREE.PerspectiveCamera(43, innerWidth/innerHeight, .1, 150);
const homeCamera = new THREE.Vector3(18, 17, 22);
camera.position.copy(homeCamera);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(camera,renderer.domElement);
controls.target.set(0,1.4,0); controls.enableDamping=true; controls.dampingFactor=.055;
controls.minDistance=9; controls.maxDistance=42; controls.maxPolarAngle=Math.PI*.48;
controls.minPolarAngle=.18; controls.enablePan=true; controls.panSpeed=.65; controls.rotateSpeed=.62;

scene.add(new THREE.HemisphereLight('#f4fff0','#718d65',2.0));
const sun = new THREE.DirectionalLight('#fff0ce',3.0); sun.position.set(-12,22,10); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-28;sun.shadow.bias=-.00015;scene.add(sun);
const fill = new THREE.DirectionalLight('#b9ddff',.7); fill.position.set(12,9,-14);scene.add(fill);
const mat=(color,rough=.9)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const grassMats=['#78a96c','#86b477','#91bd7c','#6e9d65','#a2c784'].map(c=>mat(c));
const trunkMat=mat('#806047'), trunkLight=mat('#9a7350');
const leafMats=['#477e52','#57915b','#6aa567','#78b477','#3f704c'].map(c=>mat(c));
const stoneMats=['#89978a','#a4aa98','#737f76','#b4b49e'].map(c=>mat(c));
const flowerMats=['#fff1c8','#f4b9b0','#f4d36d','#d6c6ed'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.65}));
const world = new THREE.Group(); scene.add(world);

// Soft rolling meadow: layered circular mounds hide the hard edge of the play area.
const ground = new THREE.Mesh(new THREE.CircleGeometry(34,96),mat('#83ad72'));
ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;world.add(ground);
for(let i=0;i<34;i++){
 const a=i/34*Math.PI*2, r=25+(i%4)*1.4;
 const mound=new THREE.Mesh(new THREE.SphereGeometry(5+(i%3),20,12),grassMats[i%grassMats.length]);
 mound.scale.set(1,.12,.72);mound.position.set(Math.cos(a)*r,-.35,Math.sin(a)*r);mound.receiveShadow=true;world.add(mound);
}

// Irregular pond shape.
function pondShape(scale=1){const s=new THREE.Shape();s.moveTo(-8*scale,-1*scale);s.bezierCurveTo(-10*scale,3*scale,-7*scale,7*scale,-2*scale,7.4*scale);s.bezierCurveTo(2*scale,8*scale,4*scale,5.6*scale,7.3*scale,5.2*scale);s.bezierCurveTo(10*scale,4.7*scale,10.2*scale,1.5*scale,7.5*scale,-1.2*scale);s.bezierCurveTo(5*scale,-4.5*scale,1.5*scale,-6.8*scale,-2.5*scale,-6.2*scale);s.bezierCurveTo(-5.5*scale,-6*scale,-7*scale,-4.5*scale,-8*scale,-1*scale);return s;}
const shoreShape=pondShape(1.16);const shore=new THREE.Mesh(new THREE.ShapeGeometry(shoreShape,48),mat('#b9a77d'));shore.rotation.x=-Math.PI/2;shore.position.y=.015;shore.receiveShadow=true;world.add(shore);
const waterMat=new THREE.MeshPhysicalMaterial({color:'#69b8bd',roughness:.22,metalness:.04,clearcoat:1,clearcoatRoughness:.12,transparent:true,opacity:.91});
const water=new THREE.Mesh(new THREE.ShapeGeometry(pondShape(.99),64),waterMat);water.rotation.x=-Math.PI/2;water.position.y=.105;water.receiveShadow=true;world.add(water);
// Pale shallow-water rim.
const rim=new THREE.Mesh(new THREE.ShapeGeometry(pondShape(1.045),64),mat('#8dc9bd',.45));rim.rotation.x=-Math.PI/2;rim.position.y=.075;world.add(rim);

// Rounded pebble clusters around the shore.
function addRock(x,z,s=1){const g=new THREE.Group();const n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.38,1),stoneMats[Math.floor(Math.random()*stoneMats.length)]);m.scale.set(1.15,.72,.92);m.position.set((Math.random()-.5)*.8,(.12+Math.random()*.22)*s,(Math.random()-.5)*.7);m.rotation.set(Math.random(),Math.random(),Math.random());m.castShadow=true;m.receiveShadow=true;g.add(m);}g.position.set(x,0,z);g.scale.setScalar(s);world.add(g);}
for(let i=0;i<44;i++){const a=i/44*Math.PI*2;const rx=8.7+Math.sin(a*3)*.65,rz=6.9+Math.cos(a*2)*.55;addRock(Math.cos(a)*rx,Math.sin(a)*rz,.55+Math.random()*.8);}

// Reeds and cattails.
function reed(x,z,scale=1){const g=new THREE.Group();for(let i=0;i<4;i++){const h=1.1+Math.random()*.8;const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,h,6),mat('#668d51'));stem.position.set((Math.random()-.5)*.35,h/2,0);stem.rotation.z=(Math.random()-.5)*.28;g.add(stem);const leaf=new THREE.Mesh(new THREE.ConeGeometry(.12,h*.58,6),mat(i%2?'#7eaa5e':'#91b968'));leaf.position.set(stem.position.x+.18,h*.56,0);leaf.rotation.z=-.55;g.add(leaf);if(i===0){const cat=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.35,4,8),mat('#795b43'));cat.position.set(stem.position.x,h+.12,0);g.add(cat);}}g.position.set(x,0,z);g.scale.setScalar(scale);world.add(g);}
[[-8,-2],[-7,1],[7,2],[8,0],[4,6],[-4,6],[1,-6]].forEach(p=>reed(p[0],p[1],.8+Math.random()*.5));

// Lily pads and tiny blossoms float over the pond.
function lily(x,z,s=1,flower=false){const g=new THREE.Group();const pad=new THREE.Mesh(new THREE.CircleGeometry(.62*s,32,0,Math.PI*1.78),mat('#4f9564',.55));pad.rotation.x=-Math.PI/2;pad.position.y=.17;g.add(pad);if(flower){const center=new THREE.Mesh(new THREE.SphereGeometry(.09*s,12,8),mat('#f3d16d'));center.position.y=.3;g.add(center);for(let i=0;i<6;i++){const petal=new THREE.Mesh(new THREE.SphereGeometry(.13*s,12,8),flowerMats[0]);petal.scale.set(1,.35,1.8);petal.position.set(Math.cos(i*Math.PI/3)*.16*s,.3,Math.sin(i*Math.PI/3)*.16*s);petal.rotation.y=-i*Math.PI/3;g.add(petal);}}g.position.set(x,0,z);world.add(g);}
[[-4,-2],[-1,3],[2,-3],[4,2],[0,5],[-5,2]].forEach((p,i)=>lily(p[0],p[1],.8+(i%3)*.16,i===1||i===4));

// Bridge: curved little wooden footbridge across the narrow southern inlet.
const bridge=new THREE.Group();
for(let i=0;i<13;i++){const t=i/12-.5;const plank=new THREE.Mesh(new THREE.BoxGeometry(.78,.16,3.2),i%2?trunkMat:trunkLight);plank.position.set(t*9,.52+Math.cos(t*Math.PI)*.52,-9.5);plank.rotation.z=-Math.sin(t*Math.PI)*.13;plank.castShadow=true;plank.receiveShadow=true;bridge.add(plank);}
for(const side of [-1,1]){const rail=new THREE.Mesh(new THREE.CylinderGeometry(.12,.15,9.3,8),trunkLight);rail.position.set(side*4.25,1.45,-9.5);rail.rotation.z=side*.09;rail.rotation.x=Math.PI/2;bridge.add(rail);for(let i=0;i<7;i++){const post=new THREE.Mesh(new THREE.CylinderGeometry(.11,.14,1.2,8),trunkMat);post.position.set(side*4.2,.95,-13.3+i*1.27);post.castShadow=true;bridge.add(post);}}
bridge.position.set(0,0,0);world.add(bridge);

// Stylized trees with rounded overlapping crowns.
function tree(x,z,scale=1,variant=0){const g=new THREE.Group();const h=3.1+Math.random()*1.5;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28*scale,.48*scale,h*scale,9),trunkMat);trunk.position.y=h*scale/2;trunk.castShadow=true;trunk.receiveShadow=true;g.add(trunk);for(let b=0;b<3;b++){const branch=new THREE.Mesh(new THREE.CylinderGeometry(.09*scale,.16*scale,1.4*scale,7),trunkLight);branch.position.set((b-1)*.38*scale,h*.62*scale,.04);branch.rotation.z=(b-1)*-.45;g.add(branch);}const crownY=h*scale+.55*scale;for(let i=0;i<7;i++){const phi=i/7*Math.PI*2;const blob=new THREE.Mesh(new THREE.IcosahedronGeometry((1.45+(i%3)*.16)*scale,2),leafMats[(i+variant)%leafMats.length]);blob.position.set(Math.cos(phi)*.75*scale,crownY+(i%2)*.65*scale,Math.sin(phi)*.7*scale);blob.scale.set(1.08,.94,1);blob.castShadow=true;blob.receiveShadow=true;g.add(blob);}const top=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35*scale,2),leafMats[(variant+2)%leafMats.length]);top.position.y=crownY+1.15*scale;top.castShadow=true;g.add(top);g.position.set(x,0,z);world.add(g);return g;}
const treePositions=[[-15,-13,1.3],[-21,-3,1.25],[-17,10,1.4],[-11,17,1.1],[-3,19,1.3],[8,18,1.35],[17,12,1.4],[21,0,1.5],[16,-14,1.35],[7,-18,1.2],[-9,-19,1.25],[-23,16,1.2],[24,17,1.25],[25,-12,1.3],[-25,-15,1.25]];
treePositions.forEach((p,i)=>tree(p[0],p[1],p[2],i));

// Ferns: curved stems with repeated soft leaflets.
function fern(x,z,s=1){const g=new THREE.Group();for(let k=0;k<5;k++){const a=(k/5)*Math.PI*2;const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,1.35*s,6),mat('#547e4c'));stem.position.set(Math.cos(a)*.12*s,.65*s,Math.sin(a)*.12*s);stem.rotation.z=Math.cos(a)*.52;stem.rotation.x=Math.sin(a)*.52;g.add(stem);for(let j=0;j<6;j++){const t=(j+1)/7;const leaf=new THREE.Mesh(new THREE.SphereGeometry(.18*s,10,7),leafMats[2]);leaf.scale.set(1,.38,2.1);leaf.position.set(Math.cos(a)*(.16+t*.34)*s,t*1.1*s,Math.sin(a)*(.16+t*.34)*s);leaf.rotation.y=-a;g.add(leaf);}}g.position.set(x,0,z);world.add(g);}
[[-11,-7],[-13,3],[-10,9],[10,8],[12,-5],[6,-13],[-5,-13],[15,5],[-17,7],[18,-6]].forEach((p,i)=>fern(p[0],p[1],.8+(i%3)*.13));

// Mushrooms and flowers.
function mushroom(x,z,s=1){const g=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.16*s,.48*s,10),mat('#f4e7c9'));stem.position.y=.24*s;g.add(stem);const cap=new THREE.Mesh(new THREE.SphereGeometry(.34*s,16,10),mat(Math.random()>.5?'#d87967':'#e6a85e'));cap.scale.y=.48;cap.position.y=.53*s;g.add(cap);for(let i=0;i<4;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.045*s,8,6),mat('#fff0d7'));dot.position.set(Math.cos(i*1.6)*.2*s,.62*s,Math.sin(i*1.6)*.2*s);g.add(dot);}g.position.set(x,0,z);world.add(g);}
function flower(x,z,s=1,idx=0){const g=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018*s,.026*s,.52*s,6),mat('#4e874e'));stem.position.y=.26*s;g.add(stem);const center=new THREE.Mesh(new THREE.SphereGeometry(.075*s,10,8),mat('#efc85e'));center.position.y=.55*s;g.add(center);for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.105*s,10,8),flowerMats[idx%flowerMats.length]);p.scale.set(.75,.55,1.5);p.position.set(Math.cos(i*Math.PI*2/5)*.13*s,.55*s,Math.sin(i*Math.PI*2/5)*.13*s);g.add(p);}g.position.set(x,0,z);world.add(g);}
for(let i=0;i<35;i++){const x=(Math.random()-.5)*34,z=(Math.random()-.5)*34;if(Math.abs(x)>9||Math.abs(z)>8){flower(x,z,.65+Math.random()*.65,i%4);if(i%3===0)mushroom(x+.45,z+.3,.6+Math.random()*.6);}}

// A small treehouse in the distance, as a landmark for the next area.
const house=new THREE.Group();const platform=new THREE.Mesh(new THREE.BoxGeometry(4.4,.42,3.4),trunkMat);platform.position.y=4.2;house.add(platform);const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.6,2.1,2.4),mat('#bd936b'));cabin.position.set(0,5.45,0);cabin.castShadow=true;house.add(cabin);const roof=new THREE.Mesh(new THREE.ConeGeometry(2.15,1.45,4),mat('#a75f4e'));roof.position.set(0,7.2,0);roof.rotation.y=Math.PI/4;roof.castShadow=true;house.add(roof);const door=new THREE.Mesh(new THREE.BoxGeometry(.62,1.25,.09),mat('#694c3b'));door.position.set(0,4.96,1.25);house.add(door);const windowMat=new THREE.MeshStandardMaterial({color:'#c6e8df',emissive:'#6d9d8d',emissiveIntensity:.3});const win=new THREE.Mesh(new THREE.BoxGeometry(.62,.62,.08),windowMat);win.position.set(.82,5.75,1.24);house.add(win);for(let i=0;i<5;i++){const step=new THREE.Mesh(new THREE.BoxGeometry(.95,.18,.7),trunkLight);step.position.set(-2.2+i*.45,.45+i*.72,1.5);house.add(step);}house.position.set(-16,0,8);house.scale.setScalar(.85);world.add(house);tree(-19.5,8,1.5,2);

// Low grass tufts near the camera add foreground depth.
function grassTuft(x,z){const g=new THREE.Group();for(let i=0;i<5;i++){const blade=new THREE.Mesh(new THREE.ConeGeometry(.09,.65+Math.random()*.3,5),grassMats[i%grassMats.length]);blade.position.set((Math.random()-.5)*.35,.28, (Math.random()-.5)*.25);blade.rotation.z=(Math.random()-.5)*.55;g.add(blade);}g.position.set(x,0,z);world.add(g);}
for(let i=0;i<115;i++){const x=(Math.random()-.5)*42,z=(Math.random()-.5)*38;if(Math.abs(x)>8||Math.abs(z)>7)grassTuft(x,z);}

// A few soft clouds in the pastel sky.
for(let i=0;i<7;i++){const cloud=new THREE.Group();for(let j=0;j<5;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(1.1+Math.random()*.55,12,9),new THREE.MeshBasicMaterial({color:'#f5fff0',transparent:true,opacity:.48}));puff.position.set(j*.9,Math.random()*.45,0);cloud.add(puff);}cloud.position.set(-27+i*9,17+(i%3)*2,-27-(i%2)*8);cloud.scale.setScalar(.8+Math.random()*.5);scene.add(cloud);}

// Decorative floating pollen.
const pollenGeo=new THREE.BufferGeometry();const pollen=[];for(let i=0;i<85;i++)pollen.push((Math.random()-.5)*38,Math.random()*7+.5,(Math.random()-.5)*35);pollenGeo.setAttribute('position',new THREE.Float32BufferAttribute(pollen,3));const pollenMat=new THREE.PointsMaterial({color:'#fff2b5',size:.075,transparent:true,opacity:.75});const pollenPoints=new THREE.Points(pollenGeo,pollenMat);scene.add(pollenPoints);

const reset=()=>{camera.position.copy(homeCamera);controls.target.set(0,1.4,0);controls.update();};document.getElementById('reset').addEventListener('click',reset);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();water.position.y=.105+Math.sin(t*.8)*.018;pollenPoints.position.y=Math.sin(t*.35)*.12;controls.update();renderer.render(scene,camera);}animate();
setTimeout(()=>document.getElementById('loading').classList.add('hide'),900);
