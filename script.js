import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const stage=document.querySelector("#three-stage");
const styles=[{id:"linen",name:"TAILORED LINEN / WARM IVORY",quote:"Curtains",color:"#c9bca9",rough:.96,metal:0},{id:"velvet",name:"ROYAL VELVET / ESPRESSO CHARCOAL",quote:"Curtains",color:"#302a27",rough:.72,metal:0},{id:"zebra",name:"DAY & NIGHT / ZEBRA BLINDS",quote:"Zebra Blinds",color:"#d8d5ce",rough:.88,metal:0},{id:"wood",name:"EXECUTIVE WOOD / WARM WALNUT",quote:"Wooden Blinds",color:"#916a45",rough:.68,metal:0}];
let active=0,renderer,scene,camera,controls,clock,curtainGroup,slatGroup,curtainMeshes=[],slats=[],fabricMat,woodMat,animationId=0;
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function texture(kind="linen"){
 const c=document.createElement("canvas");c.width=c.height=512;const x=c.getContext("2d");x.fillStyle=kind==="wood"?"#98724d":"#bdb2a2";x.fillRect(0,0,512,512);
 for(let i=0;i<18000;i++){const v=Math.random();x.fillStyle=kind==="wood"?(v>.5?"rgba(54,34,17,.12)":"rgba(240,205,160,.10)"):(v>.5?"rgba(255,255,255,.16)":"rgba(48,40,32,.10)");const px=Math.random()*512,py=Math.random()*512;x.fillRect(px,py,kind==="wood"?Math.random()*40+3:1,kind==="wood"?1:Math.random()*5+1)}
 if(kind!=="wood"){x.strokeStyle="rgba(255,255,255,.13)";for(let i=0;i<512;i+=4){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function makeCloth(width,height,offset){
 const nx=64,ny=76,positions=[],uv=[],indices=[];
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const u=x/nx,v=y/ny,pleat=Math.cos(u*Math.PI*12+offset)*.105+Math.cos(u*Math.PI*24+offset)*.025;positions.push((u-.5)*width+pleat,(.5-v)*height,0);uv.push(u,v)}
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x,b=a+1,c=a+nx+1,d=c+1;indices.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.userData.base=new Float32Array(g.attributes.position.array);g.userData.nx=nx;g.userData.ny=ny;g.userData.phase=offset;return g;
}
function meshCloth(x){const g=makeCloth(1.18,3.45,x);const m=new THREE.Mesh(g,fabricMat);m.position.set(x,1.35,.18);m.castShadow=true;m.receiveShadow=true;return m}
function cylinderBetween(a,b,r,mat){const d=new THREE.Vector3().subVectors(b,a);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),24),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
function init(){
 try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;stage.innerHTML="";stage.appendChild(renderer.domElement);
  scene=new THREE.Scene();scene.background=new THREE.Color("#dedbd5");scene.fog=new THREE.Fog("#dedbd5",10,23);
  camera=new THREE.PerspectiveCamera(37,1,.1,60);camera.position.set(0,1.6,8.2);
  controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.minDistance=5;controls.maxDistance=12;controls.maxPolarAngle=Math.PI*.88;controls.target.set(0,.65,0);
  scene.add(new THREE.AmbientLight(0xfff4e5,1.8));
  const key=new THREE.DirectionalLight(0xffe2bc,3.1);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=6;key.shadow.camera.bottom=-5;scene.add(key);
  const rim=new THREE.DirectionalLight(0xd9e7ff,2);rim.position.set(4,3,-4);scene.add(rim);
  const brass=new THREE.MeshStandardMaterial({color:"#b89a69",metalness:.82,roughness:.27});
  const frameMat=new THREE.MeshStandardMaterial({color:"#eee9df",roughness:.48});
  const darkMat=new THREE.MeshStandardMaterial({color:"#4a443c",roughness:.7});
  fabricMat=new THREE.MeshStandardMaterial({color:"#c9bca9",map:texture("linen"),bumpMap:texture("linen"),bumpScale:.035,roughnessMap:texture("linen"),roughness:.96,side:THREE.DoubleSide});
  woodMat=new THREE.MeshStandardMaterial({color:"#916a45",map:texture("wood"),bumpMap:texture("wood"),bumpScale:.025,roughness:.7});
  const windowGroup=new THREE.Group();scene.add(windowGroup);
  // Architectural wall and window frame
  const wall=new THREE.Mesh(new THREE.BoxGeometry(4.45,4.45,.22),new THREE.MeshStandardMaterial({color:"#c9c6bf",roughness:1}));wall.position.set(0,.65,-.28);wall.receiveShadow=true;windowGroup.add(wall);
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(3.65,3.55),new THREE.MeshPhysicalMaterial({color:"#aebfbd",roughness:.18,metalness:.05,transparent:true,opacity:.55, transmission:.12}));glass.position.set(0,.65,-.145);windowGroup.add(glass);
  const frameParts=[[0,2.52,.03,.12,4.1],[0,-1.22,.03,.12,4.1],[-1.92,.65,.03,.12,3.55],[1.92,.65,.03,.12,3.55],[0,.65,.04,.07,3.55]];
  frameParts.forEach(([x,y,z,w,h])=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,.14),frameMat);o.position.set(x,y,z);windowGroup.add(o)});
  const rod=cylinderBetween(new THREE.Vector3(-2.45,2.9,.5),new THREE.Vector3(2.45,2.9,.5),.055,brass);windowGroup.add(rod);
  for(const x of [-2.55,2.55]){const fin=new THREE.Mesh(new THREE.SphereGeometry(.12,24,16),brass);fin.position.set(x,2.9,.5);windowGroup.add(fin);const collar=new THREE.Mesh(new THREE.TorusGeometry(.1,.025,10,24),brass);collar.rotation.y=Math.PI/2;collar.position.set(x*.96,2.9,.5);windowGroup.add(collar)}
  for(const x of [-1.75,1.75]){const support=new THREE.Mesh(new THREE.BoxGeometry(.08,.42,.12),brass);support.position.set(x,2.68,.35);windowGroup.add(support)}
  // Fabric and rings, generated from parametric geometry
  curtainGroup=new THREE.Group();scene.add(curtainGroup);
  for(const x of [-.65,.65]){const cloth=meshCloth(x);curtainGroup.add(cloth);curtainMeshes.push(cloth);for(let i=0;i<9;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.055,.012,8,18),brass);ring.position.set(x-.53+i*.132,2.89,.5);ring.rotation.x=Math.PI/2;curtainGroup.add(ring)}}
  // Procedural slats for zebra and wooden blind modes
  slatGroup=new THREE.Group();scene.add(slatGroup);
  for(let i=0;i<17;i++){const geo=new THREE.BoxGeometry(3.35,.13,.07);const mat=i%2?new THREE.MeshStandardMaterial({color:"#f4f1ea",roughness:.8}):new THREE.MeshStandardMaterial({color:"#77736d",roughness:.9});const s=new THREE.Mesh(geo,mat);s.position.set(0,2.28-i*.205,.25);s.castShadow=true;slatGroup.add(s);slats.push(s)}
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:"#d7d3cc",roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.58;floor.receiveShadow=true;scene.add(floor);
  const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};new ResizeObserver(resize).observe(stage);resize();clock=new THREE.Clock();animate();
 }catch(err){stage.innerHTML='<div class="viewer-loading">3D preview is unavailable in this browser. Please use the style selector and request a measurement below.</div>';console.error("3D studio:",err)}
}
function setStyle(id){const i=styles.findIndex(s=>s.id===id);if(i<0)return;active=i;const s=styles[i];const zebra=id==="zebra",wood=id==="wood";curtainGroup.visible=!zebra&&!wood;slatGroup.visible=zebra||wood;fabricMat.color.set(s.color);fabricMat.roughness=s.rough;fabricMat.map=id==="velvet"?texture("linen"):texture("linen");fabricMat.bumpMap=texture("linen");fabricMat.needsUpdate=true;slats.forEach((slat,n)=>{slat.material.color.set(wood?"#916a45":(n%2?"#f5f2eb":"#77736d"));slat.material=wood?woodMat:new THREE.MeshStandardMaterial({color:n%2?"#f5f2eb":"#77736d",roughness:.85});slat.rotation.x=wood?-.28:0;slat.scale.y=wood?1.25:1});document.querySelectorAll("[data-style]").forEach(b=>{const on=b.dataset.style===id;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))});document.querySelector("#style-caption").textContent=s.name;document.querySelector("#style-quote").dataset.treatment=s.quote;document.querySelector("#treatment").value=s.quote}
function animate(){animationId=requestAnimationFrame(animate);if(!renderer)return;const t=clock.getElapsedTime();if(!reduced){curtainMeshes.forEach((m,index)=>{const p=m.geometry.attributes.position,base=m.geometry.userData.base,nx=m.geometry.userData.nx,ny=m.geometry.userData.ny;for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const k=(y*(nx+1)+x)*3,v=y/ny,u=x/nx,edge=Math.sin(u*Math.PI);p.array[k]=base[k]+Math.sin(t*1.15+v*2.7+index)*.055*edge*v;p.array[k+2]=Math.sin(t*1.4+u*9+v*2+index)*.09*edge*v+Math.sin(u*75)*.015}p.needsUpdate=true;m.geometry.computeVertexNormals()});if(slatGroup.visible&&styles[active].id==="zebra")slats.forEach((s,i)=>{s.position.y=2.28-i*.205+Math.sin(t*.8+i*.25)*.008})}controls?.update();renderer.render(scene,camera)}
document.querySelectorAll("[data-style]").forEach(b=>b.addEventListener("click",()=>setStyle(b.dataset.style)));
init();setStyle("linen");
const quoteLinks=[...document.querySelectorAll("[data-treatment]")];quoteLinks.forEach(a=>a.addEventListener("click",()=>{const val=a.dataset.treatment;if(val)document.querySelector("#treatment").value=val}));
const menu=document.querySelector(".menu"),nav=document.querySelector(".nav-left");menu?.addEventListener("click",()=>nav.classList.toggle("open"));nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
const spaces=[{label:"01 / HOMES",copy:"Soft layers and warm textures for a welcoming home.",treatment:"Curtains",bg:"linear-gradient(130deg,#c7c1b7,#eee8df)"},{label:"02 / CORPORATE OFFICES",copy:"Clean lines, controlled daylight and a composed working environment.",treatment:"Wooden Blinds",bg:"linear-gradient(130deg,#9ba6aa,#dfe4e2)"},{label:"03 / BOUTIQUE HOTELS",copy:"A layered, restful finish for guest rooms and hospitality spaces.",treatment:"Curtains",bg:"linear-gradient(130deg,#a79a8d,#e7ddd0)"}];let spaceIndex=0;document.querySelector("#next-space")?.addEventListener("click",()=>{spaceIndex=(spaceIndex+1)%spaces.length;const s=spaces[spaceIndex];document.querySelector("#space-label").textContent=s.label;document.querySelector("#space-copy").textContent=s.copy;document.querySelector("#space-link").dataset.treatment=s.treatment;document.querySelector("#space-image").style.background=s.bg;document.querySelectorAll(".space-pagination span").forEach((p,i)=>p.classList.toggle("active",i===spaceIndex))});
document.querySelectorAll("[data-clear]").forEach(b=>b.addEventListener("click",()=>{const el=document.getElementById(b.dataset.clear);el.value="";el.focus()}));
const form=document.querySelector("#quoteForm");form?.addEventListener("submit",e=>{e.preventDefault();let ok=true;form.querySelectorAll("[required]").forEach(el=>{const error=el.closest(".line-input")?.nextElementSibling;const bad=!el.value.trim();el.classList.toggle("invalid",bad);if(error?.classList.contains("error"))error.textContent=bad?"Please complete this field.":"";if(bad)ok=false});if(!ok){form.querySelector(".invalid")?.focus();return}const d=new FormData(form);const msg=["Hello Paschal Curtains, I would like to book a measurement.",`Name: ${d.get("name")}`,`Phone / WhatsApp: ${d.get("phone")}`,`Space type: ${d.get("space")}`,`Treatment style: ${d.get("treatment")}`,`Window measurements / notes: ${d.get("notes")?.trim()||"Not provided"}`].join("\n");document.querySelector("#success").classList.add("show");setTimeout(()=>window.open("https://wa.me/2349165160865?text="+encodeURIComponent(msg),"_blank","noopener,noreferrer"),550)});
document.querySelector("#year").textContent=new Date().getFullYear();