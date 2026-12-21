import raw from "../scenes/mango.json";
import {duration} from "./world.mjs";
export const scene:{title:string;fps:number;width:number;height:number;shots:any[];dialogue:any[];music:string|null}=raw;
export const STORY={...scene,durationFrames:Math.round(duration(scene)*scene.fps)};
