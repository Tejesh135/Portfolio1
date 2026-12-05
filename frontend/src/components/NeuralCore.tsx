"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Point3 = [number, number, number];
const points: Point3[] = [
  [0,0,0],[-1.3,.72,.22],[1.35,.55,-.3],[-1.2,-.9,.3],[1.08,-.9,.15],
  [0,1.35,-.35],[.1,-1.38,-.25],[-1.7,.04,-.6],[1.75,.05,-.55],
  [-.65,.2,1.05],[.7,.15,1.1],[-.3,.85,-1.05],[.5,-.85,-1.1],
  [-1.1,1.3,-.5],[1.15,-1.35,-.3],
];
const links: [number,number][] = [
  [0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,9],[0,10],
  [1,7],[1,9],[1,11],[1,13],[2,8],[2,10],[2,11],
  [3,7],[3,9],[3,12],[4,8],[4,10],[4,14],[5,11],
  [5,13],[6,12],[6,14],[7,9],[8,10],[9,10],[11,12],
];

function NeuralNetwork({ moving }: { moving: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { invalidate } = useThree();
  const positions=useMemo(()=>{
    const result:number[]=[];
    links.forEach(([a,b])=>{result.push(...points[a],...points[b]);});
    return new Float32Array(result);
  },[]);
  const edgeGeometry=useMemo(()=>{
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    return geometry;
  },[positions]);
  useEffect(()=>()=>edgeGeometry.dispose(),[edgeGeometry]);
  useFrame((state,delta)=>{
    if(!group.current)return;
    if(moving){
      group.current.rotation.y+=Math.min(delta,.05)*.13;
      group.current.rotation.x=Math.sin(state.clock.elapsedTime*.2)*.09;
      invalidate();
    }
  });
  return (
    <group ref={group}>
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color="#a66b51" transparent opacity={.55}/>
      </lineSegments>
      {points.map((point,index)=>(
        <mesh position={point} key={index}>
          <icosahedronGeometry args={[index===0?.16:.07,1]}/>
          <meshStandardMaterial color={index===0?"#6b232a":"#ba835a"} metalness={.35} roughness={.4}/>
        </mesh>
      ))}
      <ambientLight intensity={2}/>
      <pointLight position={[1,3,4]} intensity={8} color="#f1d4ab" distance={11}/>
    </group>
  );
}

export function NeuralCore() {
  const host=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  const [motion,setMotion]=useState(false);
  const [webgl,setWebgl]=useState(false);
  useEffect(()=>{
    const canvas=document.createElement('canvas');
    try{setWebgl(Boolean(canvas.getContext('webgl2')||canvas.getContext('webgl')));}
    catch{setWebgl(false);}
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer=new IntersectionObserver(([entry])=>{
      setVisible(entry.isIntersecting);
      setMotion(entry.isIntersecting&&!reduced.matches);
    },{root:null,rootMargin:'80px'});
    if(host.current)observer.observe(host.current);
    const onChange=()=>setMotion(!reduced.matches&&Boolean(host.current?.getBoundingClientRect().width)&&visible);
    reduced.addEventListener('change',onChange);
    return()=>{observer.disconnect();reduced.removeEventListener('change',onChange);};
  },[visible]);
  return (
    <div ref={host} className="pt-neural-canvas" aria-hidden="true">
      {visible&&webgl&&
        <Canvas dpr={[1,1.5]} gl={{antialias:false,alpha:true,powerPreference:'low-power'}} camera={{position:[0,0,5],fov:46}} frameloop={motion?'always':'demand'} fallback={null}>
          <NeuralNetwork moving={motion}/>
        </Canvas>}
    </div>
  );
}
