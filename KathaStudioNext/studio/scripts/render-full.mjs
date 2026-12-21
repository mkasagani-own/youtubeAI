// Split-shot CPU renderer. Uses the same frameSvg engine as the original demo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {duration,frameSvg} from '../src/world.mjs';
const root=new URL('../',import.meta.url).pathname;
const s=JSON.parse(fs.readFileSync(path.join(root,'scenes/full-story-render.json')));
const out=path.join(root,'out/full'); fs.mkdirSync(out,{recursive:true});
const renderFps=12,outputFps=24;  // 2D animation on twos; encoded at 24fps.
const workers=Number(process.env.KATHA_WORKERS||4);
const shots=[]; let time=0;
for(let i=0;i<s.shots.length;i++){
 const sh=s.shots[i],start=time;time+=sh.duration;
 // quantize cumulative boundaries rather than drifting over 72 cuts
 shots.push({i,start,count:Math.round(time*renderFps)-Math.round(start*renderFps)});
}
const run=(cmd,args)=>new Promise((resolve,reject)=>{const proc=spawn(cmd,args,{stdio:['ignore','ignore','inherit']});proc.on('exit',c=>c?reject(new Error(cmd+' '+c)):resolve());proc.on('error',reject);});
let next=0,completed=0;
async function worker(){
 for(;;){
 const task=shots[next++];if(!task)return;
 const {i,start,count}=task; const target=path.join(out,String(i).padStart(3,'0')+'.mp4');
 if(fs.existsSync(target)){completed++;continue;}
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'katha-shot-'));
 try{
  for(let f=0;f<count;f++) fs.writeFileSync(path.join(dir,String(f).padStart(4,'0')+'.svg'),frameSvg(s,start+f/renderFps+1e-6));
  await run('ffmpeg',['-v','error','-y','-threads','1','-framerate',String(renderFps),'-i',path.join(dir,'%04d.svg'),'-vf','fps='+outputFps,'-c:v','libx264','-threads','2','-preset','ultrafast','-crf','22','-pix_fmt','yuv420p','-an',target+'.tmp.mp4']);
  fs.renameSync(target+'.tmp.mp4',target);
  console.log('Completed shot',++completed,'/',shots.length,s.shots[i].id);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
}
await Promise.all(Array.from({length:workers},worker));
fs.writeFileSync(path.join(out,'concat.txt'),shots.map(({i})=>"file '"+String(i).padStart(3,'0')+".mp4'").join('\n'));
await run('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',path.join(out,'concat.txt'),'-c','copy',path.join(out,'video.mp4')]);
console.log('All shots encoded:',duration(s));
