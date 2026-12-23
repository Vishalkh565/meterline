'use client';
import {useEffect,useRef} from 'react';
import * as THREE from 'three';

/** Scroll-driven Three.js scene: particle sphere -> burgundy ribbons -> meter dial ring.
 *  One unbroken camera flight, driven by the pinned hero's scroll progress (--p on <html> via prop ref). */
export default function Scene3D({progress}:{progress:React.RefObject<number>}){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=host.current; if(!el) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // WebGL may be unavailable (old GPU, blocked context, headless): the
  // calculator must never crash because decoration cannot render.
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}
  catch{el.classList.add('scene3d-fallback');return}
  if(!renderer.getContext()){el.classList.add('scene3d-fallback');return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<720?1:1.5));
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0xf7efe1,0.035);
  const camera=new THREE.PerspectiveCamera(55,1,0.1,100); camera.position.set(0,0,14);
  const N=innerWidth<720?1500:innerWidth<1200?3600:6500;
  const sphere=new Float32Array(N*3),ribbon=new Float32Array(N*3),dial=new Float32Array(N*3),pos=new Float32Array(N*3),col=new Float32Array(N*3);
  const silver=new THREE.Color(0x8a1428),violet=new THREE.Color(0x6b0f1f),cyan=new THREE.Color(0xc0394f),c=new THREE.Color();
  for(let i=0;i<N;i++){
   const t=i/N, a=Math.acos(2*Math.random()-1), b=Math.random()*Math.PI*2, r=3.4+Math.random()*.5;
   sphere.set([r*Math.sin(a)*Math.cos(b),r*Math.cos(a),r*Math.sin(a)*Math.sin(b)],i*3);
   const lane=i%5, x=(t-.5)*15;
   ribbon.set([x,Math.sin(x*.75+lane*1.25)*1.15+(lane-2)*.55,Math.cos(x*.55+lane)*1.6],i*3);
   const ang=t*Math.PI*2, rad=3.9+(i%3)*.38+(Math.random()-.5)*.25;
   dial.set([Math.cos(ang)*rad,Math.sin(ang)*rad,(Math.random()-.5)*.9],i*3);
   c.copy(t<.45?silver:t<.8?violet:cyan).offsetHSL(0,0,(Math.random()-.5)*.12);
   col.set([c.r,c.g,c.b],i*3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const points=new THREE.Points(geo,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.95,blending:THREE.NormalBlending,depthWrite:false}));
  scene.add(points);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),new THREE.MeshBasicMaterial({color:0x8a1428,wireframe:true,transparent:true,opacity:.5}));
  scene.add(core);
  const rings=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.TorusGeometry(2.5+i*.65,.012,8,180),new THREE.MeshBasicMaterial({color:i?0x6b0f1f:0xa3162d,transparent:true,opacity:.55-i*.12}));m.rotation.set(i*.7,i*1.1,0);scene.add(m);return m});
  const beams=[-4.8,-2.4,0,2.4,4.8].map((x,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.07,9,.07),new THREE.MeshBasicMaterial({color:i%2?0x8a1428:0xb98a4a,transparent:true,opacity:.5}));m.position.set(x,-4.5,-2.2);scene.add(m);return m});
  const slab=new THREE.Mesh(new THREE.BoxGeometry(11,.06,3.2),new THREE.MeshBasicMaterial({color:0x6b0f1f,transparent:true,opacity:.35}));slab.position.set(0,-3.4,-1.4);scene.add(slab);
  let mx=0,my=0,visible=true,raf=0;const clock=new THREE.Clock();
  const onMouse=(e:MouseEvent)=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};
  addEventListener('pointermove',onMouse,{passive:true});
  const io=new IntersectionObserver(([e])=>visible=e.isIntersecting);io.observe(el);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()};
  resize();addEventListener('resize',resize);
  const ease=(x:number)=>x*x*(3-2*x);
  const frame=()=>{
   raf=requestAnimationFrame(frame);
   if(!visible&&!reduced)return;
   const p=reduced?.18:THREE.MathUtils.clamp(progress.current??0,0,1);
   const t=clock.getElapsedTime();
   const m1=ease(THREE.MathUtils.clamp(p/.45,0,1)),m2=ease(THREE.MathUtils.clamp((p-.5)/.45,0,1));
   for(let i=0;i<N*3;i++){const a=sphere[i]+(ribbon[i]-sphere[i])*m1;pos[i]=a+(dial[i]-a)*m2}
   geo.attributes.position.needsUpdate=true;
   points.rotation.y=t*.05+p*Math.PI*1.6;points.rotation.x=Math.sin(p*Math.PI)*.45+my*.25;
   core.rotation.set(t*.18+p*2,t*.24+p*3,0);core.scale.setScalar(1-p*.55);
   rings.forEach((m,i)=>{m.rotation.x+=.0015+i*.0007;m.rotation.y+=.002;m.scale.setScalar(.75+p*.75)});
   beams.forEach((m,i)=>{m.position.y=-4.5+ease(THREE.MathUtils.clamp(p*1.4-i*.08,0,1))*4.5;m.rotation.y=p*1.2});
   slab.position.y=-3.4+p*2.2;slab.rotation.y=Math.sin(p*Math.PI)*.35;
   camera.position.set(Math.sin(p*Math.PI*2)*2.4+mx*1.4,Math.sin(p*Math.PI)*1.5-my,14-Math.sin(p*Math.PI)*5.5);
   camera.lookAt(0,0,0);
   renderer.render(scene,camera);
   if(reduced)cancelAnimationFrame(raf);
  };
  frame();
  return()=>{cancelAnimationFrame(raf);io.disconnect();removeEventListener('resize',resize);removeEventListener('pointermove',onMouse);renderer.dispose();geo.dispose();el.removeChild(renderer.domElement)};
 },[progress]);
 return <div ref={host} className="scene3d" aria-hidden="true"/>;
}
