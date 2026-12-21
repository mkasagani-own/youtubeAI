import fs from 'node:fs';
import assert from 'node:assert/strict';
import {actorDirection,frameSvg,duration} from '../src/world.mjs';
const story=JSON.parse(fs.readFileSync(new URL('../scenes/full-story-render.json',import.meta.url)));
assert.equal(story.shots.length,72);assert.equal(story.dialogue.length,69);assert.equal(Object.keys(story.cast).length,10);
let checked=0,t=0;
for(const sh of story.shots){
 for(const [id,a] of Object.entries(sh.actors)){
  if(a.action==='walk'){
    const local=(a.moveStart+a.moveEnd)/2, expected=Math.sign(a.to-a.from);
    assert.equal(actorDirection(a,local,sh.actors),expected,id);
    // reversing the actual movement reverses orientation without involving the camera.
    const reverse={...a,from:a.to,to:a.from};
    assert.equal(actorDirection(reverse,local,sh.actors),-expected,id);
    const svg=frameSvg(story,t+local);
    const attr='data-facing="'+(expected<0?'left':'right')+'"';
    const actorMark=story.cast[id].rig==='human'?'data-character="'+id+'"':'data-actor="'+id+'"';
    assert.ok(svg.includes(actorMark));
    assert.ok(svg.slice(svg.indexOf(actorMark)).includes(attr));
    checked++;
  }
 }
 t+=sh.duration;
}
assert.equal(checked,14);
assert.ok(Math.abs(duration(story)-418.828)<.001);
console.log('Full story: 72 shots, 69 dialogue takes, 10 characters, all 14 walk beats passed; reverse-direction test passed.');
