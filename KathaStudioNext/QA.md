# QA
- Upstreams cloned: Story Animator (full shallow), OpenToonz and Rhubarb (sparse shallow).
- npm install completed; TypeScript typecheck passed.
- 7 deterministic animation and cue lookup assertions passed.
- Audio preparation with a generated silent QA fixture passed. Fixture removed; no voice or fake speech delivered.
- Remotion CLI bundle succeeded but render failed at OS interface discovery in cloud.
- Browser-free FFmpeg/librsvg renderer succeeded; MP4 decoded without errors.
- 12 seconds, 1280x720, 24 fps, 288 H.264 frames. No audio track.
- Visual QA via sampled frames; prototype road/trees and basic character silhouettes, walking position changes, gesture, nod, two camera shots. Natural human gait and dialogue fidelity still require refinement.

## Revision 1 — front-facing walking
- The face is now front-facing while walking, matching the standing face. Gait, character clothing, background, camera and timing remain unchanged.
- Front-face regression passed. Five walking SVG samples changed; seven non-walking samples matched the original SVG exactly.

## Direction correction
Walking direction is chosen from movement (start to destination), independently of camera direction; conversation faces the partner. Right/left and conversation tests passed. Preview rendered 288 frames, 1280x720, 24 fps, 12 s, silent as before. Profile transitions remain discrete; this preview contains two characters only. Full-story CineCode render is a separate existing project with different visuals.

## Full-story source migration checkpoint
- Imported story data only, 10 scenes, 72 shots, 69 dialogue lines and 69 existing WAV assets, from the existing film archive into the Story Animator-based project.
- No CineCode renderer or implementation files imported.
- Existing two-person demo tests pass; common direction resolver tested for every cast ID.
- Full-story character rendering, new locations, full dialogue mouth-cue review and full MP4 render are NOT complete. The imported audio was marked reference-synthesized and unreviewed in the original take metadata; natural voice quality is not verified.

## Full movie build
- Extended the existing Story Animator-based KathaStudioNext SVG/Remotion frame generator, retaining original two-character demo appearance. No CineCode rendering implementation was imported.
- Full story adapted from retained story data, including 10 scenes, 72 shots, 10 characters, 69 existing recordings.
- All 14 walk events tested against actual movement direction; reverse tests passed. Existing demo regression tests also passed.
- Additional character and location art is original vector artwork developed in the demo style, not identical to old CineCode art. Named location positions were approximated.
- Lip movement follows per-speaker audio energy; no phoneme-accurate Telugu lip alignment. Existing source recordings are not verified as natural human speech.
- Animation is sampled at 12fps (on twos), delivered as 24fps H.264. Walking uses procedural gait. Audio mix is dialogue only; no music model or AI generation used.
- Completed output: 418.828 seconds, 1280x720, 24fps, H.264 + AAC. Full ffmpeg decode completed with no errors. Sampled images include the left-walking and right-walking scenes. Some group actors overlap in crowded compositions; original two-person demo did not contain those blocking cases.
