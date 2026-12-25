"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF, Center } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, Component, type ReactNode } from "react";
import { AnimationMixer, Group, MathUtils } from "three";
const MODEL = "/models/computational_core.glb";
const POSTER = "/images/04-blender-assembled-render.png";
function Model({ progress }: { progress: number }) {
  const { scene, animations } = useGLTF(MODEL);
  const object = useMemo(() => scene.clone(true), [scene]);
  const mixer = useMemo(() => new AnimationMixer(object), [object]);
  const group = useRef<Group>(null);
  const duration = Math.max(0, ...animations.map(clip => clip.duration));
  useEffect(() => {
    for (const clip of animations) mixer.clipAction(clip).play();
    return () => { mixer.stopAllAction(); mixer.uncacheRoot(object); };
  }, [mixer, animations, object]);
  useFrame((state, dt) => {
    if (!group.current) return;
    // scrub assembled→exploded part of included loop; reverse follows scroll.
    if (duration) mixer.setTime(MathUtils.clamp(progress, 0, 1) * duration * (104/179));
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, state.pointer.x * .12, 5, dt);
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, -state.pointer.y * .08, 5, dt);
  });
  return <group ref={group}><Center><primitive object={object}/></Center></group>;
}
class FallbackBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed ? this.props.fallback : this.props.children;}
}
export function ComputationalCore({progress=0}:{progress?:number}) {
  const holder=useRef<HTMLDivElement>(null);
  const [enabled,setEnabled]=useState(false);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setEnabled(!media.matches && matchMedia("(min-width: 768px)").matches);
    update();media.addEventListener("change",update);
    const mq=matchMedia("(min-width: 768px)");mq.addEventListener("change",update);
    return()=>{media.removeEventListener("change",update);mq.removeEventListener("change",update);};
  },[]);
  useEffect(()=>{
    const el=holder.current;if(!el)return;
    let onscreen=false;
    const update=()=>setVisible(onscreen && !document.hidden);
    const observer=new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;update();});
    observer.observe(el);document.addEventListener("visibilitychange",update);
    return()=>{observer.disconnect();document.removeEventListener("visibilitychange",update);};
  },[]);
  const poster=<img src={POSTER} alt="Graphite computational core with a luminous optical center" style={{width:"100%",height:"100%",objectFit:"contain"}}/>;
  return <div ref={holder} style={{position:"relative",aspectRatio:"1/1",width:"100%"}}>
    {poster}
    {enabled && <div aria-hidden="true" style={{position:"absolute",inset:0}}>
      <FallbackBoundary fallback={poster}>
        <Canvas dpr={[1,1.5]} camera={{position:[5,4,6],fov:42}} frameloop={visible?"always":"never"} fallback={poster}>
          <ambientLight intensity={.35}/>
          <directionalLight position={[4,6,5]} intensity={2.5}/>
          <directionalLight position={[-5,2,-4]} color="#79ddf2" intensity={2}/>
          <Suspense fallback={null}>
            {/* Add approved, locally hosted HDRI later. Default studio lighting is intentionally simple. */}
            <Environment resolution={128} frames={1}>
              <mesh position={[0,4,0]}><planeGeometry args={[10,10]}/><meshBasicMaterial color="#dbe9ff" side={2}/></mesh>
              <mesh position={[-4,0,-2]} rotation={[0,1,0]}><planeGeometry args={[6,6]}/><meshBasicMaterial color="#5798c4" side={2}/></mesh>
            </Environment>
            <Model progress={progress}/>
          </Suspense>
        </Canvas>
      </FallbackBoundary>
    </div>}
  </div>;
}
