"""Adapt existing story DATA to KathaStudioNext, without importing other renderer code."""
import json, re, wave, pathlib, array, math
from collections import defaultdict
ROOT=pathlib.Path(__file__).resolve().parents[1]
src=json.loads((ROOT/'scenes/full-story-source.json').read_text())
out={"title":src["title"],"fps":24,"width":1280,"height":720,"fullStory":True,"cast":src["cast"],"shots":[],"dialogue":[],"music":None}
marks={"window_right":(1540,1135),"night_stop":(1130,1135),"door_front":(1160,1120),"courtyard_stop":(1520,1120)}
def position(p):
    if p in marks: return marks[p]
    m=re.fullmatch(r'x:([\d.]+),y:([\d.]+)',p)
    if not m: raise ValueError(p)
    return tuple(map(float,m.groups()))
def screen(p):
    return [round(130+(p[0]-930)*.64,2),round(543+(p[1]-1095)*.23,2)]
def audio_info(p):
    with wave.open(str(p),'rb') as f:
        assert f.getsampwidth()==2 and f.getnchannels()==1
        r=f.getframerate(); a=array.array('h',f.readframes(f.getnframes()))
    step=r//24; values=[]
    for i in range(0,len(a),step):
        s=a[i:i+step]; rms=math.sqrt(sum(v*v for v in s)/max(1,len(s)))
        values.append(round(rms))
    # energy envelope only, not phoneme alignment
    peak=max(1,sorted(values)[int(.93*(len(values)-1))])
    return len(a)/r,[min(1,round(v/peak,3)) for v in values]
t=0
for sc in src["scenes"]:
    state={k:{"pos":position(v['at']),"face":v.get('face','right'),"pose":v.get('pose','stand'),"expr":v.get('expr','neutral')} for k,v in sc["actors"].items()}
    for sh in sc["shots"]:
        dur=sh["dur"]; actors={}
        for k,v in state.items():
            actors[k]={"from":screen(v["pos"])[0],"to":screen(v["pos"])[0],"y":screen(v["pos"])[1],"endY":screen(v["pos"])[1],"face":v["face"],"pose":v["pose"],"expr":v["expr"],"action":"idle","events":[]}
        for b in sh["beats"]:
            k=b.get("who")
            if b.get("do")=="walk":
                p=position(b["to"]); a=actors[k]; dest=screen(p)
                # Timing derived from track length and speed; preserve original beat start.
                distance=math.hypot(dest[0]-a['from'],dest[1]-a['y'])
                start=float(b.get('at',0)); end=min(dur,start+max(.25,distance/(115*float(b.get('speed',1)))))
                a.update(action="walk",to=dest[0],endY=dest[1],moveStart=start,moveEnd=end)
                state[k]["face"]="right" if dest[0]>a["from"] else "left" if dest[0]<a["from"] else "front"
                state[k]["pos"]=p
            elif b.get("do")=="look":
                actors[k]["events"].append({"at":b.get("at",0),"kind":"look","target":b["to"]})
                if b["to"] in state:
                    state[k]["face"]="right" if state[b["to"]]["pos"][0]>state[k]["pos"][0] else "left"
            elif b.get("do")=="gesture":
                actors[k]["events"].append({"at":b.get("at",0),"kind":"gesture","name":b.get("name","nod")})
            elif b.get("do")=="emote":
                actors[k]["events"].append({"at":b.get("at",0),"kind":"expression","name":b.get("expr","neutral")})
            if "say" in b:
                audio=b["audio_asset"]; length,env=audio_info(ROOT/"public"/audio)
                out["dialogue"].append({"character":b["say"],"start":round(t+b.get("at",0),3),"duration":length,"audio":audio,"text":b["text"],"energy":env})
        out["shots"].append({"id":sh["id"],"duration":dur,"camera":sh["camera"],"actors":actors,"set":sc["set"],"time":sc["time"]})
        t+=dur
assert len(out["shots"])==72 and len(out["dialogue"])==69
(ROOT/'scenes/full-story-render.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(f'Compiled {len(out["shots"])} shots, {len(out["dialogue"])} dialogue cues, {t:.3f}s.')
