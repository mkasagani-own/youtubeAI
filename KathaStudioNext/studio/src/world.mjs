/* Original scene renderer. All paths are drawn anew at every frame. */
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const path=(d,fill,stroke='none',sw=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ellipse=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line=(x,y,a,b,c,w)=>path(`M${x} ${y} L${a} ${b}`,'none',c,w);
const leaf=(x,y,angle,scale,color)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${path('M0 0 Q18 -13 37 0 Q19 13 0 0Z',color)}${path('M2 0 L32 0','none','#d5e796',.8)}</g>`;
function tree(x,y,s,t,n){
 const sway=Math.sin(t*.9+n)*1.3;
 let crown='';
 for(let i=0;i<24;i++){
   const a=rand(n*93+i)*6.28,r=35+rand(n*71+i)*97;
   const cx=Math.cos(a)*r*1.42,cy=-165+Math.sin(a)*r*.66;
   crown+=ellipse(cx,cy,35+rand(i+7)*33,28+rand(i+11)*22,['#325f37','#447b3d','#568a42','#709d49','#91b75a'][i%5]);
 }
 for(let i=0;i<60;i++){const a=rand(n*410+i)*6.28,r=rand(n*821+i)*135;crown+=leaf(Math.cos(a)*r*1.45,-165+Math.sin(a)*r*.68,rand(i+19)*360,.45+rand(i+31)*.55,['#8eae51','#6e9844','#abbe65'][i%3]);}
 let fruit='';
 for(let i=0;i<12;i++){const a=rand(n*6+i)*6.28,r=rand(n*30+i)*105;let fx=Math.cos(a)*r*1.46,fy=-156+Math.sin(a)*r*.7;fruit+=line(fx,fy-12,fx,fy,'#756142',2)+`<g transform="translate(${fx} ${fy}) rotate(25)">${ellipse(0,0,8,13,'url(#mango)')}${ellipse(-2,-2,2,5,'#ffe8a2','opacity=".6"')}</g>`;}
 return `<g transform="translate(${x} ${y}) scale(${s})">${ellipse(0,2,93,14,'#345635','opacity=".22"')}${path('M-23 6 Q-13 -44 -13 -87 Q-17 -121 -58 -150 L-46 -157 Q-8 -137 2 -111 Q7 -144 43 -168 L51 -159 Q17 -126 18 -94 Q13 -43 27 6Z','url(#bark)','#624c35',2)}${path('M-4 0 Q3 -57 -3 -98','none','#a37b4e',3)}<g transform="rotate(${sway} 0 -85)">${crown}${fruit}</g></g>`;
}
function background(t){
 let far='',grass='',near='';
 for(let i=0;i<11;i++)far+=tree(i*135-50,414,.54+rand(i+12)*.12,t,20+i);
 for(let i=0;i<110;i++){
 let x=rand(i+201)*1280,y=448+rand(i+331)*265;
 if(y>505 && x>200 && x<1120)continue;
 grass+=path(`M${x} ${y} q-4 -9 -9 -11 M${x} ${y} q4 -12 10 -17`,'none',i%2?'#77994b':'#94a754',1.5);
 }
 near+=tree(38,568,1.35,t,1)+tree(1207,594,1.45,t,2);
 return `<rect width="1280" height="720" fill="url(#sky)"/><circle cx="1030" cy="110" r="60" fill="#fff6ce" opacity=".86"/>
 <path d="M0 332Q130 208 255 320Q440 180 610 326Q790 194 960 315Q1120 208 1280 306V455H0Z" fill="#8ebaa0"/>
 <path d="M0 360Q180 279 350 353Q540 262 720 350Q1010 268 1280 347V470H0Z" fill="#93b98a"/>
 <rect y="403" width="1280" height="317" fill="url(#ground)"/>
 ${far}
 ${path('M-10 640 Q300 456 647 486 Q940 509 1290 454 L1290 720H-10Z','url(#path)')}
 ${path('M-10 646 Q310 459 647 493 Q920 516 1290 462','none','#d0b87a',4)}
 ${grass}${near}
 <g opacity=".28">${ellipse(510,615,270,18,'#9b844d')}${ellipse(1020,641,170,15,'#9b844d')}</g>`;
}
const skin='#c78d58', ink='#573a2c';
function face(old,t,viseme='X',side=false,profile=null){
 const skin=profile?.skin||'#c78d58';
 const blink=(t%3.8<.11 && t>.2);
 const h=blink?1:5.7;
 const mouth=viseme==='X'||viseme==='A'?path('M-10 9 Q0 15 12 8','none',ink,2):ellipse(1,10,viseme==='E'||viseme==='F'?4:9,viseme==='C'||viseme==='D'?6.5:3.5,'#713d30');
 return `<g>
 ${ellipse(-27,-10,7,10,skin, 'stroke="#8d5a3f" stroke-width="1.2"')}
 ${path(side?'M-28 -27 Q-27 -46 0 -46 Q27 -44 29 -17 L38 -6 L27 0 Q27 22 9 30 Q-22 27 -27 9Z':'M-30 -26 Q-28 -47 0 -47 Q29 -48 31 -21 Q37 4 22 22 Q0 36 -22 21 Q-34 8 -30 -26Z',profile?.skin||'url(#skin)','#82573d',1.7)}
 ${path(old?'M-32 -22 Q-41 -42 -16 -48 Q20 -58 32 -29 L22 -20 Q14 -35 0 -34 Q-17 -37 -25 -18Z':'M-33 -15 Q-43 -38 -21 -48 Q-10 -59 2 -51 Q14 -60 26 -45 Q38 -43 33 -23 L22 -29 L18 -38 L6 -31 L-6 -40 L-13 -24 L-25 -32Z',profile?.hair||(old?'#d9d7c8':'#2f2929'),old?'#9c9a8f':'#241f20',1.2)}
 ${side?'':path('M-23 -15 Q-15 -19 -7 -15','none',ink,2)}
 ${path('M7 -15 Q15 -19 23 -15','none',ink,2)}
 ${side?'':ellipse(-15,-8,6,h,'#fff4da')}${ellipse(15,-8,6,h,'#fff4da')}
 ${blink?'':(side?'':ellipse(-13,-8,2.7,3.6,ink))+ellipse(17,-8,2.7,3.6,ink)}
 ${side?path('M26 -11 L37 -6 L26 0','none','#a46a49',1.5):path('M2 -9 L-1 2 Q4 5 8 2','none','#a46a49',1.5)}
 ${old?path('M-17 5 Q-8 0 1 5 Q8 0 19 5 Q16 13 3 8 Q-4 14 -17 5Z','#e6ddc5'):''}
 <g transform="translate(${side?17:0} ${old?5:0})">${mouth}</g>
 ${profile?.hairStyle==='braids'?path('M-27 -18 Q-34 0 -42 30 L-49 24 Q-35 3 -32 -25Z',profile.hair||'#2f2929',ink,1)+(!side?path('M27 -18 Q34 0 42 30 L49 24 Q35 3 32 -25Z',profile.hair||'#2f2929',ink,1):''):profile?.hairStyle==='bun'?ellipse(-29,-32,13,13,profile.hair||'#2f2929'):''}
 ${old?path('M-22 9 l5 3 M21 9 l-4 3 M-5 23 q5 3 12 0','none','#a76e4f',1):''}
 </g>`;
}
export function facing(actor, targetX, currentX){
 if(actor.action==='walk' && actor.to!==actor.from) return Math.sign(actor.to-actor.from);
 if(Number.isFinite(targetX) && Math.abs(targetX-currentX)>1) return Math.sign(targetX-currentX);
 return 0;
}
function person(x,y,old,action,t,mouth,local,direction=0,profile=null){
 const skin=profile?.skin||'#c78d58';
 let walk=action==='walk', phase=t*2*Math.PI*1.65, q=walk?Math.sin(phase):0;
 const bob=walk?Math.abs(Math.sin(phase))*3:0;
 const sc=profile?.scale||(old?1.25:1.05);
 const shirt=profile?.shirt||(old?'#f4d9a2':'#c86b38'), shadow=profile?.shadow||(old?'#ccb47e':'#944023'), pants=profile?.pants||(old?'#e8dfbb':'#526a78'), shoe='#553c2c';
 const leg=(side,back)=>{
 const dy=walk?Math.max(0,side*Math.cos(phase))*10:0;
 const foot=side*(old?13:12)+(walk?side*q*25:0);
 const knee=foot*.7+side*7;
 return `${path(`M ${side*13} -77 Q${knee-10} -50 ${foot-7} ${-8-dy} L${foot+8} ${-8-dy} Q${knee+11} -48 ${side*13+11} -77Z`,back?(old?'#c4b997':'#435966'):pants,ink,1)}${path(`M${foot-8} ${-10-dy} Q${foot+7} ${-12-dy} ${foot+15} ${-4-dy} L${foot+15} ${-dy} L${foot-9} ${-dy}Z`,shoe)}`;
 };
 const arm=(side,front)=>{
 const move=walk?side*q*23:0;
 const pointing=action==='point'&&side===1;
 const hand=pointing?ease(clamp(local/.65))*(1-ease(clamp((local-3.2)/1.1)))*(.92+.08*Math.sin(t*2)):0; const ex=pointing?lerp(41,67,hand):side*41+move, ey=pointing?lerp(-75,-117,hand):-75+Math.abs(move)*.2;
 return `${path(`M${side*24} -130 Q${side*34} -119 ${ex} ${ey}`,'none',skin,11)}${ellipse(ex,ey,7,6,skin)}${path(`M${side*22} -136 Q${side*39} -134 ${side*38} -114 L${side*25} -109Z`,front?shirt:shadow,ink,1)}${pointing?line(ex,ey,ex+13,ey-4,skin,4):''}`;
 };
 return `<g transform="translate(${x} ${y}) scale(${sc})">${ellipse(0,0,41,6,'#594e32','opacity=".25"')}<g transform="translate(0 ${-bob})">
 ${leg(-1,true)}${arm(-1,false)}${leg(1,false)}
 ${path('M-29 -136 Q0 -148 29 -136 L35 -78 Q2 -67 -34 -78Z',shirt,ink,1.9)}
 ${path('M-26 -131 Q-18 -107 -20 -84 L-29 -83Z',shadow)}
 ${path('M-13 -138 L0 -124 L13 -138','none',shadow,3)}
 ${old?path('M-7 -123 L-7 -80 M-28 -84 L29 -84','none','#b8a378',1.5):path('M11 -118 h13 v12 h-13Z',shadow)}
 ${profile?.bottom==='skirt'?path('M-29 -84 L29 -84 L42 -24 Q0 -14 -42 -24Z',pants,ink,1.8):''}
 ${arm(1,true)}${path('M-10 -151 L-10 -138 Q0 -131 10 -138 L10 -151Z',skin)}
 <g transform="translate(0 -175) rotate(${action==='nod'?6*Math.sin(local*2.4)*ease(clamp(local/.6)):0})"><g data-facing="${direction<0?'left':direction>0?'right':'front'}" transform="scale(${direction<0?-1:1} 1)">${face(old,t+(old?1.4:0),mouth,direction!==0,profile)}</g></g>
 </g></g>`;
}
function basket(){return `<g transform="translate(723 574)">${ellipse(0,5,48,8,'#635135','opacity=".25"')}${path('M-38 -24 Q-32 -66 0 -66 Q32 -66 38 -24','none','#805338',6)}${ellipse(0,-23,42,15,'#ad7744')}${[[-20,-24],[2,-35],[20,-25],[-5,-20]].map(([x,y])=>ellipse(x,y,13,19,'url(#mango)', 'transform="rotate(24 '+x+' '+y+')"')).join('')}${path('M-44 -23 L-34 12 Q0 28 34 12 L44 -23 Q0 -5 -44 -23Z','#b3864c','#754b30',2)}${[-11,0,10].map(y=>path(`M-37 ${y} Q0 ${y+12} 37 ${y}`,'none','#805531',1.5)).join('')}${[-26,-12,0,12,26].map(x=>line(x,-13,x*.85,15,'#d3ae71',2)).join('')}</g>`;}
export function duration(scene){return scene.shots.reduce((a,s)=>a+s.duration,0)}
export function shotAt(scene,t){let start=0;for(const shot of scene.shots){if(t<start+shot.duration)return {shot,local:t-start};start+=shot.duration}return {shot:scene.shots.at(-1),local:scene.shots.at(-1).duration}}
export function cueAt(dialogue,t,character){const d=dialogue.find(d=>d.character===character&&t>=d.start&&t<d.start+(d.duration||0));if(!d)return 'X';return d.mouthCues?.find(c=>t-d.start>=c.start&&t-d.start<c.end)?.value||'X'}
export function frameSvg(scene,t){
 if(scene.fullStory) return fullFrameSvg(scene,t);
 const {shot,local}=shotAt(scene,t);const p=clamp(local/shot.duration);
 const position=c=>lerp(c.from,c.to,c.action==='walk'?Math.min(1,p/.92):ease(p));
 const boyX=position(shot.boy), grandX=position(shot.grandfather);
 const boyFacing=facing(shot.boy,shot.camera==='medium'?grandX:null,boyX), grandFacing=facing(shot.grandfather,shot.camera==='medium'?boyX:null,grandX);
 const z=shot.camera==='medium'?1.34+.10*ease(p):1;
 const camX=shot.camera==='medium'?725:640, camY=shot.camera==='medium'?430:360;
 const subtitles=scene.dialogue.filter(d=>d.text&&t>=d.start&&t<d.start+d.duration).map(d=>`<rect x="110" y="627" width="1060" height="62" rx="12" fill="#182719" opacity=".83"/><text x="640" y="669" font-family="Noto Sans Telugu, sans-serif" font-size="31" fill="#fff" text-anchor="middle">${esc(d.text)}</text>`).join("");
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${scene.width}" height="${scene.height}" viewBox="0 0 1280 720"><defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#b2d9da"/><stop offset="1" stop-color="#f9e7b0"/></linearGradient>
 <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#a3b46c"/><stop offset="1" stop-color="#729047"/></linearGradient>
 <linearGradient id="path" x2="0" y2="1"><stop stop-color="#e7d3a4"/><stop offset="1" stop-color="#c7a66b"/></linearGradient>
 <linearGradient id="bark"><stop stop-color="#8a643e"/><stop offset=".52" stop-color="#aa8557"/><stop offset="1" stop-color="#694d35"/></linearGradient>
 <linearGradient id="skin"><stop stop-color="#e4ad76"/><stop offset="1" stop-color="#b7794c"/></linearGradient>
 <linearGradient id="mango" x2="1" y2="1"><stop stop-color="#b7be4d"/><stop offset=".55" stop-color="#f6bc4a"/><stop offset="1" stop-color="#d78528"/></linearGradient>
 <radialGradient id="vig"><stop offset=".65" stop-color="#213e2c" stop-opacity="0"/><stop offset="1" stop-color="#314c30" stop-opacity=".2"/></radialGradient>
 </defs><rect width="1280" height="720" fill="#e5d5a1"/>
 <g transform="translate(640 360) scale(${z}) translate(${-camX} ${-camY})">${background(t)}${basket()}
 ${person(position(shot.grandfather),shot.grandfather.y,true,shot.grandfather.action,t,cueAt(scene.dialogue,t,'grandfather'),local,grandFacing)}
 ${person(position(shot.boy),shot.boy.y,false,shot.boy.action==='walk'&&p>=.92?'idle':shot.boy.action,t,cueAt(scene.dialogue,t,'boy'),local,boyFacing)}</g><rect width="1280" height="720" fill="url(#vig)"/>${subtitles}</svg>`;
 return svg;
}

// Full-film extension of the original KathaStudioNext renderer. No CineCode runtime.
const names={grandpa:'Grandfather',arjun:'Arjun',maya:'Maya',kiran:'Kiran',lakshmi:'Lakshmi',dev:'Dev',chinni:'Chinni',bujji:'Bujji',deer:'Deer',doe:'Mother deer'};
const coords=(a,t)=>{
 const span=Math.max(.01,(a.moveEnd??1)-(a.moveStart??0));
 const u=a.action==='walk'?clamp((t-(a.moveStart??0))/span):0;
 return {x:lerp(a.from,a.to,u),y:lerp(a.y,a.endY??a.y,u),moving:a.action==='walk'&&t>=(a.moveStart??0)&&u<1};
};
export function actorDirection(a,local,actors){
 const p=coords(a,local);
 // The movement track alone controls orientation during walking, independent of lens.
 if(p.moving || (a.action==='walk'&&local>=(a.moveEnd??0))){
   const dx=a.to-a.from;
   if(Math.abs(dx)>.001)return Math.sign(dx);
   return 0;
 }
 const look=a.events?.filter(e=>e.kind==='look'&&e.at<=local).at(-1);
 if(look && actors[look.target]){
   const q=coords(actors[look.target],local);
   if(Math.abs(q.x-p.x)>1)return Math.sign(q.x-p.x);
 }
 return a.face==='left'?-1:a.face==='right'?1:0;
}
function activeGesture(a,local){
 const e=a.events?.filter(e=>e.kind==='gesture'&&e.at<=local&&local-e.at<2.5).at(-1);
 if(!e)return 'idle';
 return ['nod','shrug'].includes(e.name)?'nod':'point';
}
function animal(x,y,id,prof,action,t,mouth,dir){
 const dog=id==='bujji', deer=id==='deer'||id==='doe', panda=id==='chinni';
 const coat=prof.coat||'#a36e45',cream=prof.cream||prof.face||prof.belly||'#f4d9b0',dark=prof.dark||prof.sock||'#6a4835';
 const h=deer?1.6:dog?1.15:.85, scale=id==='deer'?.8:1, walk=action==='walk', phase=walk?Math.sin(t*9):0;
 const tail=deer?path('M-42 -43 Q-65 -54 -58 -66 Q-44 -61 -37 -45Z',cream,ink,2):path('M-42 -36 Q-81 -69 -84 -35 Q-76 -16 -42 -25Z',coat,ink,2);
 const leg=(x0,dy)=>path(`M${x0} -32 Q${x0+dy} -14 ${x0+dy*1.4} 0`,'none',dark,deer?5:9);
 const headX=deer?44:34, headY=deer?-87:-49;
 const blink=t%4.1<.12;
 const eyes=ellipse(headX+7,headY-4,3.3,blink?.7:4,'#fff9de')+ellipse(headX+8,headY-4,1.8,blink?.5:2.8,ink);
 const muzzle=ellipse(headX+13,headY+7,12,7,cream)+ellipse(headX+22,headY+3,4,3,ink)+ellipse(headX+12,headY+10,4,mouth==='X'?1:3,'#673e35');
 const ears=deer?path(`M${headX-7} ${headY-9} q-23 -23 -19 -29 q21 5 28 23Z`,coat,ink,2)+path(`M${headX+7} ${headY-11} q18 -26 26 -19 q-3 18 -20 25Z`,coat,ink,2):ellipse(headX-9,headY-14,8,11,dark)+ellipse(headX+9,headY-14,8,10,dark);
 return `<g transform="translate(${x} ${y}) scale(${scale})"><g data-actor="${id}" data-facing="${dir<0?'left':dir>0?'right':'front'}" transform="scale(${dir<0?-1:1} 1)">${ellipse(0,0,50,6,'#584c30','opacity=".23"')}${tail}${leg(-30,phase*11)}${leg(22,-phase*10)}${ellipse(-4,-35,48,23*h,coat)}${ellipse(0,-22,29,8,cream,'opacity=".8"')}${leg(-20,-phase*11)}${leg(29,phase*11)}${deer?path('M20 -48 Q20 -71 36 -83 L52 -75 L43 -40Z',coat,ink,1):''}${ears}${ellipse(headX,headY,19,18,coat)}${panda?ellipse(headX+7,headY+1,14,12,cream):''}${eyes}${muzzle}</g></g>`;
}
const house=(x,y,s,wall='#e5c591')=>`<g transform="translate(${x} ${y}) scale(${s})">${ellipse(0,8,128,17,'#365839','opacity=".2"')}${path('M-105 -118 L103 -118 L103 0 L-105 0Z',wall,'#8b6547',2)}${path('M-132 -117 L-5 -202 L132 -117Z','#9b4f38','#734331',2)}${path('M-125 -120 L-5 -192 L125 -120','none','#cc7854',6)}${path('M-28 0 L-28 -83 L22 -83 L22 0Z','#694d3c','#a27b51',4)}${path('M-83 -74 h39 v34 h-39Z M46 -74 h39 v34 h-39Z','#455c5c','#a2764d',5)}${path('M-64 -74 v34 M-83 -57 h39 M65 -74 v34 M46 -57 h39','none','#bda17a',2)}</g>`;
function setBackground(name,time,t){
 if(name==='opening')return background(t);
 const night=time==='night'||time==='evening';
 if(name==='interior'||name==='kitchen'){
  return `<rect width="1280" height="720" fill="#ddbe92"/><path d="M0 0H1280V76H0Z" fill="#885f40"/><path d="M0 460H1280V720H0Z" fill="#bc9161"/><path d="M0 455H1280" stroke="#96724e" stroke-width="9"/><rect x="110" y="108" width="190" height="191" rx="7" fill="#779e8a" stroke="#896343" stroke-width="13"/><path d="M205 110V300 M110 203H300" stroke="#b08a60" stroke-width="8"/><rect x="930" y="158" width="200" height="24" fill="#9a714c"/><rect x="970" y="100" width="46" height="58" rx="17" fill="#9b6742"/><rect x="1040" y="115" width="61" height="43" rx="15" fill="#b67b4b"/><path d="M55 660L650 500L1210 645" fill="none" stroke="#a78359" stroke-width="3"/>${name==='kitchen'?'<rect x="975" y="370" width="260" height="105" fill="#a77c51"/><ellipse cx="1090" cy="370" rx="75" ry="28" fill="#825d43"/>':''}`;
 }
 let b=`<rect width="1280" height="720" fill="${night?'#4a6474':'url(#sky)'}"/><circle cx="1030" cy="110" r="60" fill="${night?'#e3e1c2':'#fff6ce'}" opacity=".86"/><path d="M0 332Q130 208 255 320Q440 180 610 326Q790 194 960 315Q1120 208 1280 306V455H0Z" fill="${night?'#597b6b':'#8ebaa0'}"/><rect y="403" width="1280" height="317" fill="url(#ground)"/><path d="M-10 640 Q300 456 647 486 Q940 509 1290 454 L1290 720H-10Z" fill="url(#path)"/>`;
 if(name==='canal') b+=`<path d="M0 410Q450 355 805 440Q1040 480 1280 407V500Q1040 592 805 510Q420 450 0 520Z" fill="#7faeae"/><path d="M0 475Q430 411 810 481Q1100 540 1280 461" fill="none" stroke="#cce0ca" stroke-width="5" opacity=".6"/>`;
 else b+=house(180,430,.92)+house(510,415,.74,'#e4bd8a')+house(1065,447,1.05,'#d6bf93');
 if(name==='market'||name==='festival'){
  for(let j=0;j<3;j++){let x=800+j*135;b+=`<g transform="translate(${x} 430)"><path d="M-58 -70H58L78 -39H-77Z" fill="${['#b95348','#d19a4e','#487e69'][j]}" stroke="#8c6346" stroke-width="2"/><path d="M-55 -39V25 M55 -39V25" stroke="#8c6346" stroke-width="6"/><rect x="-66" y="-4" width="132" height="29" fill="#b38350"/></g>`;}
 }
 if(name==='festival')b+=`<path d="M0 150Q620 270 1280 145" fill="none" stroke="#89613b" stroke-width="2"/>`+Array.from({length:16},(_,i)=>{let x=i*84,y=151+Math.sin(i/15*Math.PI)*59;return path(`M${x} ${y} l25 2 l-12 32Z`,['#c86248','#d6ab43','#588e70'][i%3]);}).join('');
 return b+tree(20,510,.78,t,2)+tree(1255,538,.9,t,4)+(night?'<rect width="1280" height="720" fill="#273a60" opacity=".27"/>':'');
}
const wrapCaption=(s,max=57)=>{
 let lines=[],line='';
 for(const word of s.split(/\s+/)){if(line&&[...line+' '+word].length>max){lines.push(line);line=word;}else line+=(line?' ':'')+word;}
 if(line)lines.push(line);
 return lines;
};
let fullDefs;
function fullFrameSvg(scene,t){
 const {shot,local}=shotAt(scene,t), all=shot.actors;
 if(!fullDefs){
   // Use the original demo color palette/gradients, not a different art engine.
   const toy={width:1280,height:720,shots:[{id:'x',duration:1,camera:'wide',boy:{from:200,to:200,y:575,action:'idle'},grandfather:{from:450,to:450,y:575,action:'idle'}}],dialogue:[]};
   fullDefs=frameSvg(toy,0).match(/<defs>([\s\S]*?)<\/defs>/)[1];
 }
 const cam=shot.camera, focus=cam.on?.filter(k=>all[k])||[];
 let z=cam.size==='close'?1.67:cam.size==='medium'?1.25:1, cx=640,cy=360;
 if(focus.length&&z>1){
   cx=focus.reduce((a,k)=>a+coords(all[k],local).x,0)/focus.length; cy=430;
   const spread=Math.max(...focus.map(k=>coords(all[k],local).x))-Math.min(...focus.map(k=>coords(all[k],local).x)); z=Math.min(z,Math.max(1,1050/(spread+240))); cx=clamp(cx,640/z,1280-640/z);
 }
 if(cam.move==='push-in')z+=.07*ease(clamp(local/shot.duration));
 const active=scene.dialogue.find(d=>t>=d.start&&t<d.start+d.duration);
 const mouth=k=>active?.character===k&&active.energy[Math.floor((t-active.start)*24)]>.18?'D':'X';
 const actors=Object.entries(all).sort((a,b)=>coords(a[1],local).y-coords(b[1],local).y).map(([k,a])=>{
   const pos=coords(a,local), d=actorDirection(a,local,all), profile=scene.cast[k], params=profile.params||{}, act=pos.moving?'walk':activeGesture(a,local);
   if(profile.rig!=='human')return animal(pos.x,pos.y,k,params,act,t,mouth(k),d);
   const old=k==='grandpa';
   // Exact two demo character designs reused. Additional cast follows the same drawing vocabulary.
   const p=k==='arjun'||old?null:{...params,scale:params.age==='child'?.96:1.23};
   return `<g data-character="${k}">${person(pos.x,pos.y,old,act,t,mouth(k),local,d,p)}</g>`;
 }).join('');
 const lines=active?wrapCaption(active.text):[];
 const caption=lines.length?`<rect x="91" y="${696-lines.length*33-16}" width="1098" height="${lines.length*33+19}" rx="12" fill="#182719" opacity=".86"/>`+lines.map((l,i)=>`<text x="640" y="${690-(lines.length-1-i)*33}" font-family="Noto Sans Telugu,sans-serif" font-size="27" fill="#fff" text-anchor="middle">${esc(l)}</text>`).join(''):'';
 const props=(shot.set==='opening'||shot.set==='festival'||shot.set==='kitchen')?basket():'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${scene.width}" height="${scene.height}" viewBox="0 0 1280 720"><defs>${fullDefs}</defs><rect width="1280" height="720" fill="#e5d5a1"/><g transform="translate(640 360) scale(${z}) translate(${-cx} ${-cy})">${setBackground(shot.set,shot.time,t)}${props}${actors}</g><rect width="1280" height="720" fill="url(#vig)"/>${caption}</svg>`;
}
