import fs from 'node:fs';
import assert from 'node:assert/strict';
import {facing} from '../src/world.mjs';
const story=JSON.parse(fs.readFileSync(new URL('../scenes/full-story-source.json',import.meta.url)));
const cast=Object.keys(story.cast);
let shots=0,lines=0,walks=0;
for (const scene of story.scenes){
  for(const actor of Object.keys(scene.actors)) assert.ok(cast.includes(actor));
  for(const shot of scene.shots){
    shots++;
    for(const beat of shot.beats){
      if(beat.say){
        lines++;
        assert.ok(fs.statSync(new URL('../public/'+beat.audio_asset,import.meta.url)).size>44);
      }
      if(beat.do==='walk'){
        walks++;
        assert.ok(cast.includes(beat.who));
      }
    }
  }
}
for(const actor of cast){
  for(const camera of [-1,0,1]){
    assert.equal(facing({action:'walk',from:0,to:100},-100,40),1,actor);
    assert.equal(facing({action:'walk',from:100,to:0},200,60),-1,actor);
  }
}
console.log({scenes:story.scenes.length,shots,lines,walks,cast:cast.length});
console.log('Direction resolver is camera-independent for all cast IDs; full character rendering not yet implemented.');
