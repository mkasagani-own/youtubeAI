import json, wave, pathlib, array, math
from array import array
ROOT=pathlib.Path(__file__).resolve().parents[1]
s=json.loads((ROOT/'scenes/full-story-render.json').read_text())
rate=48000
n=math.ceil(sum(x['duration'] for x in s['shots'])*rate)
# Existing WAV takes only. No paid API, no substituted speech.
mix=array('h',[0])*n
for d in s['dialogue']:
    with wave.open(str(ROOT/'public'/d['audio']),'rb') as f:
        assert f.getnchannels()==1 and f.getframerate()==rate and f.getsampwidth()==2
        v=array('h',f.readframes(f.getnframes()))
    off=round(d['start']*rate)
    for i,x in enumerate(v):
        if off+i>=n:break
        mix[off+i]=max(-32768,min(32767,mix[off+i]+int(x*.88)))
out=ROOT/'out/full';out.mkdir(parents=True,exist_ok=True)
with wave.open(str(out/'dialogue.wav'),'wb') as f:
    f.setparams((1,2,rate,n,'NONE','not compressed'))
    f.writeframes(mix.tobytes())
print('Mixed',len(s['dialogue']),'existing takes')
