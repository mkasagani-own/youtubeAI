"""Normalize user-supplied recordings and optionally create Rhubarb mouth cues.
Never generates voices or calls an external API."""
import argparse, json, subprocess, pathlib, shutil, sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
def command(*args): return subprocess.check_output([str(a) for a in args],text=True)
def main():
    p=argparse.ArgumentParser()
    p.add_argument("dialogue",type=pathlib.Path)
    p.add_argument("--scene",type=pathlib.Path,default=ROOT/"scenes/mango.json")
    p.add_argument("--rhubarb",default=shutil.which("rhubarb"))
    a=p.parse_args()
    scene=json.loads(a.scene.read_text(encoding="utf8"));dialogue=json.loads(a.dialogue.read_text(encoding="utf8"))
    total=sum(s["duration"] for s in scene["shots"]); tracks=[]
    if not a.rhubarb: print("No Rhubarb installed: audio will play, mouths stay closed. No fabricated lip sync.")
    for i,d in enumerate(dialogue):
        if d["character"] not in ("boy","grandfather"): raise ValueError("Unknown character")
        if not isinstance(d["start"],(int,float)) or d["start"]<0: raise ValueError("Invalid dialogue start")
        src=(ROOT/"public"/d["audio"]).resolve()
        if not src.is_relative_to((ROOT/"public").resolve()) or not src.is_file(): raise ValueError(f"Missing or unsafe input: {src}")
        dest=ROOT/"public/audio/prepared"/f"line_{i:03}.wav";dest.parent.mkdir(exist_ok=True,parents=True)
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(src),"-ac","1","-ar","22050","-c:a","pcm_s16le",str(dest)],check=True)
        length=float(command("ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",dest))
        if d["start"]+length>total: raise ValueError("Dialogue exceeds scene duration. Extend your shots.")
        entry={**d,"audio":dest.relative_to(ROOT/"public").as_posix(),"duration":length,"mouthCues":[]}
        if a.rhubarb:
            raw=command(a.rhubarb,"-r","phonetic","-f","json",dest)
            entry["mouthCues"]=json.loads(raw)["mouthCues"]
        tracks.append(entry)
    scene["dialogue"]=tracks
    a.scene.write_text(json.dumps(scene,ensure_ascii=False,indent=2),encoding="utf8")
    print(f"Prepared {len(tracks)} recordings; review every mouth timing before final export.")
if __name__=="__main__":main()
