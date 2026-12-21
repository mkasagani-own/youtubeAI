@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js first.& exit /b 1)
where ffmpeg >nul 2>&1 || (echo Install FFmpeg with librsvg support first.& exit /b 1)
where python >nul 2>&1 || (echo Install Python first.& exit /b 1)
python scripts/compile-full-story.py || exit /b 1
node scripts/test.mjs || exit /b 1
node scripts/test-full.mjs || exit /b 1
python scripts/mix-full-audio.py || exit /b 1
node scripts/render-full.mjs || exit /b 1
ffmpeg -y -i out/full/video.mp4 -i out/full/dialogue.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart out/Anandapuram_KathaStudioNext_Full.mp4
