import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, Sequence} from "remotion";
import {scene} from "./story";
import {frameSvg} from "./world.mjs";
export const Film:React.FC=()=>{
 const f=useCurrentFrame();
 return <AbsoluteFill style={{background:"#e5d5a1"}}>
 <div style={{width:"100%",height:"100%"}} dangerouslySetInnerHTML={{__html:frameSvg(scene,f/scene.fps)}}/>
 {scene.dialogue.map((d:any,i:number)=><Sequence key={i} from={Math.round(d.start*scene.fps)} durationInFrames={Math.max(1,Math.round(d.duration*scene.fps))}><Audio src={staticFile(d.audio)}/></Sequence>)}
 {scene.music&&<Audio src={staticFile(scene.music)} volume={.15}/>}
 </AbsoluteFill>;
};
