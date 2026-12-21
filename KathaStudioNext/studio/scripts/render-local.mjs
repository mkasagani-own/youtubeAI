// Optional browser-free renderer; requires FFmpeg compiled with librsvg.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {duration,frameSvg} from "../src/world.mjs";
const root=fileURLToPath(new URL("../",import.meta.url));
const scene=JSON.parse(fs.readFileSync(path.resolve(root,process.argv[2]||"scenes/mango.json")));
const output=path.resolve(root,process.argv[3]||"out/Anandapuram_Motion_Preview.mp4");
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"katha-frames-"));
fs.mkdirSync(path.dirname(output),{recursive:true});
const total=Math.round(duration(scene)*scene.fps);
try{
 for(let f=0;f<total;f++)fs.writeFileSync(path.join(temp,String(f).padStart(5,"0")+".svg"),frameSvg(scene,f/scene.fps));
 const args=["-hide_banner","-loglevel","warning","-y","-threads","4","-framerate",String(scene.fps),"-i",path.join(temp,"%05d.svg")];
 const tracks=scene.dialogue||[];
 for(const d of tracks) args.push("-i",path.join(root,"public",d.audio));
 if(scene.music) args.push("-i",path.join(root,"public",scene.music));
 const filters=[];
 tracks.forEach((d,i)=>filters.push(`[${i+1}:a]adelay=${Math.round(d.start*1000)}:all=1[a${i}]`));
 if(scene.music)filters.push(`[${tracks.length+1}:a]volume=0.15[music]`);
 const mix=tracks.map((_,i)=>`[a${i}]`).join("")+(scene.music?"[music]":"");
 if(mix) {
  filters.push(`${mix}amix=inputs=${tracks.length+(scene.music?1:0)}:duration=longest:normalize=0,apad[aout]`);
  args.push("-filter_complex",filters.join(";"),"-map","0:v","-map","[aout]","-c:a","aac","-b:a","160k");
 } else args.push("-an");
 args.push("-t",String(duration(scene)),"-c:v","libx264","-preset","fast","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",output);
 const r=spawnSync("ffmpeg",args,{stdio:"inherit"});if(r.status!==0)throw Error("FFmpeg render failed: "+r.status);
 console.log("Rendered "+total+" frames to "+output);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
