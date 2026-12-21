# KathaStudio Next — ChatGPT production project (v0.1)
A reusable experimental code-rendered 2D production base for Katha Vismayam Telugu. This is a prototype, not a finished movie or a fully automated professional cartoon studio.

## Source
This project adapts the checked-out Story Animator Remotion template, retaining the original MIT notice and original repository snapshot in upstream/story-animator. The film's visual paths and motion engine are original. OpenToonz and Rhubarb are sparse reference checkouts only; they are not compiled or included as runnable applications.
See UPSTREAM.md for exact commits. Remotion has its own separate license.
No AI image/video/voice API is called by this project.

## Run inside ChatGPT's cloud workspace
1. Restore/extract this archive to a new workspace; work in studio/.
2. Run `npm ci --no-audit --no-fund` (only required when restoring into a fresh environment).
3. Run `npm run typecheck` and `node scripts/test.mjs`.
4. Preferred: `npx remotion browser ensure`, then `npm run render`.
5. Browser-free fallback (FFmpeg must include librsvg): `node scripts/render-local.mjs`.
The preview lives in studio/out. A fresh workspace must restore the zip and re-install dependencies; a chat alone does not run an ongoing background render or preserve node_modules.

## Replace the story
Edit studio/scenes/mango.json. Timeline is stored as shot durations in seconds plus camera choice, character start/end locations, and action. Current renderer has one mango orchard location, two characters, walk/idle/point/nod actions and wide/medium camera. Add new locations/characters in src/world.mjs rather than copying the whole project. No text-to-story generator is included.
Add actual recordings to studio/public/audio/. Create a dialogue JSON file using scenes/dialogue.example.json.
Each line has a speaker, start time in seconds, asset path relative to public, and optional subtitle.
Run `python scripts/prepare_audio.py scenes/dialogue.example.json --rhubarb /path/to/rhubarb`. The script normalizes the recordings and stores duration and phonetic mouth cues in the scene. If Rhubarb is absent it conservatively keeps mouths closed. The Telugu recognizer is not verified, so use manual cue review. The example's referenced audio files are intentionally not included.
Use scene.music with a user-owned audio asset for background music. The fallback mixes tracks at their timeline offsets. Render small previews before producing long videos.

## Quality and limitations
- Current motion and drawings are a flat vector prototype, not full frame-by-frame hand-drawn cinema.
- Walking is stylized and still needs gait/foot-plant refinement. Pointing and blinking are procedural.
- No real speech was supplied for this test; the 12-second preview is intentionally silent.
- OpenToonz and Rhubarb binary integration was not exercised. Rhubarb requires a separately installed executable.
- Scenes are rendered deterministically; no proprietary art assets are included.
- Output uses H.264 MP4, 1280x720 at 24 fps in demo. Larger output/settings can be edited, but render time grows.

## ChatGPT cloud test result
Story Animator dependencies installed and TypeScript checked successfully. The original Remotion CLI bundled correctly, but its render server could not enumerate network interfaces in this environment; the browser-free renderer produced the verified demo MP4. Scene timing and cue lookup tests passed. Real Telugu recordings and Rhubarb recognition remain to be tested.

## Full-story migration checkpoint
`studio/scenes/full-story-source.json` preserves the full story's shot, acting and dialogue source data, and `studio/public/audio/anandapuram/` retains its existing WAV recordings. This is source data only: it is not yet in the demo renderer's two-actor scene schema. Run `node scripts/validate-story-source.mjs` from studio to validate the migrated data and camera-independent direction rule. Do not mistake this checkpoint for the final film.

## Full film render (KathaStudioNext only)
From `studio/`, on Windows run `render_full_windows.bat` after installing Node.js, Python and FFmpeg built with librsvg. Linux equivalent:
1. `python scripts/compile-full-story.py`
2. `node scripts/test.mjs && node scripts/test-full.mjs`
3. `python scripts/mix-full-audio.py`
4. `node scripts/render-full.mjs`
5. `ffmpeg -y -i out/full/video.mp4 -i out/full/dialogue.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart out/Anandapuram_KathaStudioNext_Full.mp4`
Rendered shot clips are cached; delete `out/full/` before rendering changes to characters or timeline. Existing original 12-second demo continues to work via the original renderer and Remotion composition. Full-movie scene uses the same world renderer with an extended cast and original vector scenes. The full version uses no external API. Phoneme sync and added character art are prototype grade.
