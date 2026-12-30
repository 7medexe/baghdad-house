const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),app=$('#app'),walk=$('#walk'),cv=$('#gl'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const say={in:['Come in','ادخل'],opening:['Opening…','جاي يفتح…'],hi:['A courtyard house in Baghdad','بيت بحوش في بغداد'],snd:['Sound','الصوت'],all:['All rooms','كل الغرف'],night:['Night','ليل'],day:['Day','نهار'],close:['Close','إغلاق'],
 tip:['Hold Walk to move. Drag to look around.','اضغط باستمرار على «امشي»، واسحب الشاشة حتى تلتفت.'],pick:['Pick a room and we walk there','اختار غرفة ونمشي إلها'],walk:['Walk','امشي'],to:['Walking to','رايحين إلى'],stop:['tap to stop','المس حتى توكف'],f2go:['Up to the roof','للسطح'],credit:['Architecture: Ard Al-Emara','التصميم المعماري: أرض العمارة'],
 out:['Outside','من برّه'],f0:['Ground','الأرضي'],f1:['First','الأول'],f2:['Roof','السطح'],up:['Upstairs','فوق'],down:['Downstairs','جوّه'],apt:['Apartment','الشقة'],houseb:['Main house','البيت'],
 bad:['This room did not open. Check your connection and try again.','الغرفة ما انفتحت. تأكد من الإنترنت وجرّب مرة ثانية.'],nogl:['This browser cannot show the house. Try Safari or Chrome.','هذا المتصفح ما يكدر يعرض البيت. جرّب سفاري أو كروم.'],pic:['This picture did not load. Tap again.','الصورة ما انفتحت. المس مرة ثانية.']};
const q0=new URLSearchParams(location.search);let ar=q0.has('ar')||!q0.has('en')&&(navigator.language||'').startsWith('ar');const L=k=>say[k][ar?1:0],nm=o=>ar?o.a||o.n:o.n;
const I={snd:'<path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',mute:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',go:'<path d="M12 19V5M6 11l6-6 6 6"/>',up:'<path d="M4 19h4.500v-4.500H13V10h4.500V5.500H21"/>',home:'<path d="M4 11 12 4.500 20 11v8.500H4Z"/><path d="M10 19.500V14h4v5.500"/>',moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>'};
const icon=k=>`<svg class="k" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
/* ---- state shared with the renderer ---- */
const S={at:null,to:null,mix:0,night:0,sofa:[1,1,1],wall:[1,1,1],dust:!still};
const C={b:0,p:-6,tx:.5,ty:.8,T:0},pos={x:0,y:0,z:1.45};let fov=0,vb=0,vp=0,here=null,floor=0,inside=false,over=false;

const W=()=>walk.clientWidth||1,H=()=>walk.clientHeight||1,base=()=>{const a=W()/H();return a<.8?80:a<1.2?70:58};
const near=(a,b)=>((a-b+540)%360+360)%360-180;
Scene.busy=()=>spd>.04||held!==0||!!goal||P.size>0||Math.abs(vb)>.01;
/* ---- drawing ---- */
let last=0,slow=0,scale=1,idle=0,run=false;const wake=()=>{idle=performance.now()};
function frame(t){if(!run)return;requestAnimationFrame(frame);if(Scene.lost||over)return;const busy=spd>.01||held||goal||spinTo!==null;if(!busy&&!P.size&&t-idle>4000&&t-last<30)return;const dt=clamp(t-last,1,60);last=t;
 // a slow phone gets a slightly smaller picture, decided once you stand still, never in the middle of a step
 if(spd>.5&&dt>30)slow++;if(!busy&&slow>60&&scale>.65){scale*=.85;slow=0}C.T=(t/1000)%1000;const d=Math.min(2,devicePixelRatio||1)*scale,w=Math.round(W()*d),h=Math.round(H()*d);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 if(!P.size&&(vb||vp)){C.b+=vb*dt;C.p+=vp*dt;const k=Math.exp(-dt/210);vb*=k;vp*=k;if(Math.hypot(vb,vp)<.0015)vb=vp=0;wake()}
 advance(dt,t);const v=clamp(fov||base(),34,88);C.ty=Math.tan(v*RAD/2);C.tx=C.ty*w/h;C.p=clamp(C.p,-60+v*.46,56-v*.46);
 if(mark.a>0&&!goal)mark.a=Math.max(0,mark.a-dt/300);Scene.draw({...C,...pos},mark.a>0?[mark]:[]);arrows();face();Sound.place(pos.x,pos.y,C.b,S.night,!!N[here]?.out&&floor==0,floor==0)}
const proj=(x,y,z)=>{const B=C.b*RAD,p=C.p*RAD,s=Math.sin(B),o=Math.cos(B),sp=Math.sin(p),cp=Math.cos(p),dx=x-pos.x,dy=y-pos.y,dz=z-pos.z,f=dx*s*cp+dy*o*cp+dz*sp,r=dx*o-dy*s,u=-dx*s*sp-dy*o*sp+dz*cp;return[(r/f/C.tx+1)*W()/2,(1-u/f/C.ty)*H()/2,f]};
/* ---- the paths ---- */
const G=EDGES.map(e=>{const l=[0];for(let i=1;i<e.p.length;i++)l.push(l[i-1]+Math.hypot(...[0,1,2].map(k=>e.p[i][k]-e.p[i-1][k])));const len=l[l.length-1],m=e.q[e.q.length-1];return{...e,k:[e.a,...e.k,e.b],q:e.q.map(v=>v*len/m),l,len}}),OUTOF={};for(const e of G){(OUTOF[e.a]??=[]).push({e,d:1});(OUTOF[e.b]??=[]).push({e,d:-1})}
function spot(e,s){s=clamp(s,0,e.len);let a=0,b=e.l.length-1;while(b-a>1){const m=a+b>>1;e.l[m]<=s?a=m:b=m}const k=(s-e.l[a])/(e.l[b]-e.l[a]||1);return[0,1,2].map(i=>e.p[a][i]+(e.p[b][i]-e.p[a][i])*k)}
// which way the path runs a step ahead, and how steeply
function ahead(e,s,d,r=.95){let a=spot(e,s),t=clamp(s+d*r,0,e.len),b=spot(e,t);if(Math.abs(t-s)<.45){a=spot(e,clamp(t-d*.6,0,e.len))}return{b:Math.atan2(b[0]-a[0],b[1]-a[1])/RAD,up:Math.atan2(b[2]-a[2],Math.hypot(b[0]-a[0],b[1]-a[1]))/RAD}}
const on={e:null,s:0},EPS=.015,node=()=>on.s<EPS?on.e.a:on.s>on.e.len-EPS?on.e.b:null;
// shortest way on foot from where you stand to every room
function ways(){const c={},f={},q=[];const n=node();const put=(k,v,g)=>{if(v<(c[k]??1e9)){c[k]=v;f[k]=g;q.push(k)}};if(n)put(n,0,null);else{put(on.e.a,on.s,{e:on.e,d:-1,from:null});put(on.e.b,on.e.len-on.s,{e:on.e,d:1,from:null})}
 while(q.length){q.sort((a,b)=>c[a]-c[b]);const k=q.shift();for(const{e,d}of OUTOF[k])put(d>0?e.b:e.a,c[k]+e.len,{e,d,from:k})}return{c,f}}
function wayTo(k,w=ways()){const r=[];for(let g=w.f[k];g;g=g.from?w.f[g.from]:null)r.unshift({e:g.e,d:g.d,to:g.d>0?g.e.len:0});return r}
/* ---- the buttons for the rooms next to you ---- */
let D=[],doorKey='';
function doors(force){const n=node(),near2=n?OUTOF[n].map(({e,d})=>({k:d>0?e.b:e.a,e,d})):[{k:on.e.b,e:on.e,d:1},{k:on.e.a,e:on.e,d:-1}],key=near2.map(q=>q.k)+'|'+here+'|'+(n||Math.round(on.s*2));if(key==doorKey&&!force)return;doorKey=key;
 D=near2.map(({k,e,d})=>{const m=N[k],st=m.f!=floor||m.f!=N[n||here].f,b=document.createElement('button'),up=m.f>floor;b.innerHTML=icon(st?'up':'go');if(st&&!up)b.firstChild.style.transform='scaleY(-1)';b.append(st?L(up?m.f==2?'f2go':'up':'down'):nm(m));b.onclick=()=>walkTo(k);const p=spot(e,(n?(d>0?0:e.len):on.s)+d*1.4);return{k,e:b,x:p[0],y:p[1],arrow:st?null:b.firstChild}});$('#go').replaceChildren(...D.map(d=>d.e))}
// each button's arrow points at its doorway as you turn
function arrows(){for(const d of D)if(d.arrow){const r=Math.round(near(Math.atan2(d.x-pos.x,d.y-pos.y)/RAD,C.b));if(r!==d.r){d.r=r;d.arrow.style.transform=`rotate(${r}deg)`}}}
/* ---- the small map: where you are and which way you face ---- */
const PATHS=[0,1,2].map(f=>G.map(e=>{let d='',was=false;for(const p of e.p){const i=Math.abs(p[2]-1.45-[0,4,7.4][f])<.9;if(i)d+=(was?'L':'M')+p[0]+' '+(20.4-p[1]).toFixed(2);was=i}return d}).join(''));let mapY=-.4;
function plan(){$('#mw').setAttribute('d',PLAN[floor]);$('#mp').setAttribute('d',PATHS[floor]);$('#mr').innerHTML=Object.entries(N).filter(([,q])=>q.f==floor&&q.r).map(([k,q])=>`<rect${k==here?' class="on"':''} x="${q.r[0]}" y="${20.4-q.r[3]}" width="${q.r[2]-q.r[0]}" height="${q.r[3]-q.r[1]}"/>`).join('')}
function face(){const y=20.4-pos.y,a=Math.min(38,Math.atan(C.tx)/RAD),e=s=>{const r=(C.b+s)*RAD;return`${(pos.x+Math.sin(r)*4).toFixed(2)} ${(y-Math.cos(r)*4).toFixed(2)}`};$('#mc').setAttribute('d',`M${pos.x.toFixed(2)} ${y.toFixed(2)}L${e(-a)}A4 4 0 0 1 ${e(a)}Z`);$('#me').setAttribute('cx',pos.x.toFixed(2));$('#me').setAttribute('cy',y.toFixed(2));
 // out in the street the map slides down with you
 const m=clamp(y-18.6,-.4,9.6);if(Math.abs(m-mapY)>.02){mapY+=(m-mapY)*.12;$('#map svg').setAttribute('viewBox',`-.5 ${mapY.toFixed(2)} 24.9 21.2`)}}
/* ---- walking ---- */
const soft=q=>{q=clamp(q,0,1);return q*q*q*(q*(q*6-15)+10)},wait=ms=>new Promise(r=>setTimeout(r,ms));
const play=(ms,fn)=>new Promise(ok=>{let t0,done=false;const end=()=>{if(!done){done=true;fn(1);ok()}};const f=t=>{if(done)return;t0??=t;const q=(t-t0)/ms;if(q>=1)return end();fn(Math.max(0,q));requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(end,ms+4000)});
// held: 1 forward, -1 back. goal: the way to a room you picked. dir: which way along the path
let held=0,goal=null,dir=0,spd=0,stop=false,gone=0,looked=-1e9,spinTo=null,waiting=0,mix=0,stillAt=0,fed=0;const mark={x:0,y:0,z:0,a:0};
const seen=()=>held<0?C.b+180:C.b;
// the path out of here that best matches where you are looking
function choose(limit,not){const n=node();let best=null;const o=n?OUTOF[n].filter(q=>q.e!==not):[{e:on.e,d:1},{e:on.e,d:-1}];for(const q of o){const a=Math.abs(near(ahead(q.e,n?(q.d>0?0:q.e.len):on.s,q.d).b,seen()));if(a<=limit&&(!best||a<best.a))best={...q,a}}if(!best)return false;if(n){on.e=best.e;on.s=best.d>0?0:best.e.len}dir=best.d;return true}
function advance(dt,t){if(!on.e)return;const want=held||goal,free=t-looked>700;
 if(goal){const g=goal.way[0];if(on.e!==g.e){const n=node();on.e=g.e;on.s=g.e.a==n?0:g.e.len}dir=g.d}
 else if(held){if(!dir&&!choose(stop?62:181))dir=0;else if(dir&&!node()&&Math.abs(near(ahead(on.e,on.s,dir).b,seen()))>118&&!free)dir=-dir;if(dir)stop=false}
 let top=0,h=null;if(want&&dir){h=ahead(on.e,on.s,dir);const off=near(h.b+(held<0&&!goal?180:0),C.b);top=goal?goal.v:held<0?1.1:1.55;
  if(free&&!P.size){const turn=clamp(off*2.6,-125,125)*dt/1000;C.b+=Math.abs(turn)>Math.abs(off)?off:turn;C.p+=(-5+h.up*.42*(held<0&&!goal?-1:1)-C.p)*(1-Math.exp(-dt/480));top*=clamp(1.25-Math.abs(off)/75,.06,1)}
  if(goal){let left=Math.abs(goal.way[0].to-on.s);for(const g of goal.way.slice(1))left+=Math.abs(g.to-(g.d>0?0:g.e.len));top=Math.min(top,Math.sqrt(2*1.7*left)+.06)}}
 spd+=(top-spd)*(1-Math.exp(-dt/(top>spd?260:150)));if(!want&&spd<.03)spd=0;
 if(spd>0&&dir){let m=spd*dt/1000;const e=on.e,i=seg(e,on.s);
  // never walk into a picture that is not here yet
  const nx=dir>0?i+1:i;if(!Scene.ready(e.k[nx])){const edge=e.q[dir>0?i:i+1]+dir*(e.q[i+1]-e.q[i])*.2,room=(edge-on.s)*dir;if(room<m){m=Math.max(0,room);spd=Math.min(spd,.05);waiting+=dt}}else waiting=0;
  on.s+=dir*m;gone+=m;if(gone>.74){gone=0;Sound.step()}
  const g=goal?.way[0];if(g&&(on.s-g.to)*dir>=-.012){on.s=g.to;goal.way.shift();if(!goal.way.length)arrive()}
  else if(on.s<=0||on.s>=on.e.len){on.s=clamp(on.s,0,on.e.len);if(!goal){const was=on.e;dir=0;if(!held||!choose(68,was)){stop=true;spd*=.3;dir=0}}}
  wake()}else waiting=0;
 if(!want&&spd==0&&dir)dir=0;
 // after a picked walk, turn to the best view of the room
 if(spinTo!==null){if(held||goal||P.size)spinTo=null;else{const off=near(spinTo,C.b),k=1-Math.exp(-dt/420);C.b+=off*k;C.p+=(-6-C.p)*k;wake();if(Math.abs(off)<.4)spinTo=null}}
 const p=spot(on.e,on.s);pos.x=p[0];pos.y=p[1];pos.z=p[2];show2(dt);where();
 if(waiting>700){if(!tipKey)tip('opening')}else if(tipKey=='opening')tip();
 if(spd>.03||t-fed>400){if(t-fed>160){fed=t;feed()}}
 const moving=!!(want||spd>.05);if(moving!==app.classList.contains('moving')){app.classList.toggle('moving',!!moving);if(!moving){stillAt=t;doors()}}
 if(!moving&&stillAt&&t-stillAt>120){stillAt=0;const k=S.at?.k;if(k&&!N[k].step)Scene.sharp(k,true)}}
const seg=(e,s)=>{let i=0;while(i<e.q.length-2&&e.q[i+1]<=s)i++;return i};
// stand between the two nearest pictures and blend by how far along you are; standing still, only one is shown
function show2(dt){const e=on.e,i=seg(e,on.s),f=(on.s-e.q[i])/(e.q[i+1]-e.q[i]),A=e.k[i],B=e.k[i+1],a=Scene.ready(A)&&Scene.nodes[A],b=Scene.ready(B)&&Scene.nodes[B];if(!a&&!b)return;const key=A+B;
 if(show2.k!=key){show2.k=key;mix=soft((f-.18)/.64);if(S.at)mix=S.at.k==A&&!S.to?0:S.at.k==B&&!S.to?1:mix}
 const go=soft((f-.18)/.64),T=!b?0:!a?1:spd>.04?go:mix>.5?1:0;mix+=(T-mix)*(1-Math.exp(-dt/(spd>.04?60:170)));if(Math.abs(T-mix)<.004)mix=T;if(mix!=T)wake();if(!b)mix=0;if(!a)mix=1;
 if(mix<=0){S.at=a;S.to=null;S.mix=0}else if(mix>=1){S.at=b;S.to=null;S.mix=0}else{S.at=a;S.to=b;S.mix=mix}}
function where(){const e=on.e,k=on.s<e.len/2?e.a:e.b,q=e.k[seg(e,on.s)+(mix>.5?1:0)],f=N[q].f;if(k==here&&f==floor)return;here=k;floor=f;$('#name').textContent=nm(N[k]);plan();$('#sun').hidden=!N[k].night}
// fetch pictures in the order you could reach them, a few at a time
let loading=0;const bad={};
function feed(){const c=new Map(),put=(k,v)=>{if(v<(c.get(k)??1e9))c.set(k,v)},R=9;const run=(e,s,d,v)=>{for(let i=0;i<e.k.length;i++){const l=(e.q[i]-s)*d;if(l>=-.001)put(e.k[i],v+l)}};
 if(goal){let v=0,s=on.s;for(const g of goal.way){run(g.e,s,g.d,v*.3);v+=Math.abs(g.to-s);const n=goal.way[goal.way.indexOf(g)+1];s=n?(n.d>0?0:n.e.len):0;if(v>16)break}}
 const w=ways();run(on.e,on.s,1,dir<0?3:0);run(on.e,on.s,-1,dir>0?3:0);for(const k in w.c)if(w.c[k]<R)for(const{e,d}of OUTOF[k])if(e!==on.e||node())run(e,d>0?0:e.len,d,w.c[k]);
 const L=[...c].filter(q=>q[1]<16).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);Scene.prune(L);const now=performance.now();for(const k of L.slice(0,30)){if(loading>=5)break;if(Scene.ready(k)||feed.on.has(k)||bad[k]>now)continue;feed.on.add(k);loading++;Scene.get(k).catch(()=>{bad[k]=performance.now()+2500}).finally(()=>{loading--;feed.on.delete(k);if(run2())feed()})}}
feed.on=new Set();const run2=()=>run&&!over;
function begin(way,v){if(!way.length)return;goal={way,v};spinTo=null;stop=false;vb=vp=0;looked=-1e9;fed=0;wake()}
function walkTo(k){const w=ways();if(!w.c[k]){return}begin(wayTo(k,w),clamp(w.c[k]/11,1.5,3.1));goal.k=k;tip();const t=$('#tip');tipKey='to';t.textContent=`${L('to')} ${nm(N[k])} · ${L('stop')}`;t.classList.remove('off')}
function halt(){goal=null;mark.a=0;if(tipKey=='to')tip()}
function arrive(){const k=goal.k;goal=null;dir=0;stop=true;if(tipKey=='to')tip();if(k)spinTo=N[k].o;wake()}
Scene.back=()=>{S.at=S.to=null;show2.k='';feed.on.clear();loading=0;feed()};
/* ---- fingers ---- */
const P=new Map();let moved=0,t0=0,tm=0;
walk.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button)return;try{walk.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1){moved=0;t0=performance.now()}else moved=99;vb=vp=0;tm=performance.now();walk.classList.add('drag');spinTo=null;wake()});
walk.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;wake();const k=C.ty*2/RAD/H(),gap=()=>{const a=[...P.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1};
 if(P.size>1){const d0=gap();P.set(e.pointerId,[e.clientX,e.clientY]);fov=clamp((fov||base())*d0/gap(),36,base()+4);return}
 const dx=(o[0]-e.clientX)*k,dy=(e.clientY-o[1])*k,now=performance.now(),dt=Math.max(4,now-tm);tm=now;moved+=Math.abs(e.clientX-o[0])+Math.abs(e.clientY-o[1]);P.set(e.pointerId,[e.clientX,e.clientY]);C.b+=dx;C.p+=dy;if(moved>8)looked=now;if(goal&&moved>40)halt();const m=Math.min(1,dt/40);vb+=(clamp(dx/dt,-.35,.35)-vb)*m;vp+=(clamp(dy/dt,-.2,.2)-vp)*m;});
const lift=e=>{if(!P.delete(e.pointerId))return;wake();if(P.size){vb=vp=0;moved=99;return}walk.classList.remove('drag');const n=performance.now();if(n-tm>70||still)vb=vp=0;if(moved<10&&e.type=='pointerup'&&n-t0<450)tap(e.clientX,e.clientY)};
for(const t of['pointerup','pointercancel','lostpointercapture'])walk.addEventListener(t,lift);
walk.addEventListener('wheel',e=>{e.preventDefault();wake();fov=clamp((fov||base())*Math.exp(e.deltaY*.001),36,base()+4)},{passive:false});
const KEYS={ArrowUp:1,KeyW:1,ArrowDown:-1,KeyS:-1},TURN={ArrowLeft:-.13,KeyA:-.13,ArrowRight:.13,KeyD:.13};
addEventListener('keydown',e=>{if(!inside||over||e.ctrlKey||e.metaKey||e.altKey)return;if(KEYS[e.code]){press(KEYS[e.code]);e.preventDefault()}else if(TURN[e.code]){vb=TURN[e.code];looked=performance.now();spinTo=null;if(goal)halt();wake();e.preventDefault()}});
addEventListener('keyup',e=>{if(KEYS[e.code])press(0)});addEventListener('blur',()=>press(0));document.addEventListener('visibilitychange',()=>press(0));
// hold to walk, let go to stop
function press(v){if(v==held||v&&(over||!inside||!on.e))return;if(v&&goal)halt();if(v&&held&&v!=held)dir=0;held=v;$('#step').classList.toggle('on',v!=0);if(v){spinTo=null;if(spd<.05)dir=0;if(tipKey=='tip')setTimeout(()=>tipKey=='tip'&&tip(),1400)}wake()}
{const b=$('#step');b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}press(1)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>press(0));b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});b.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();press(1)}});b.addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter')press(0)})}
walk.addEventListener('contextmenu',e=>e.preventDefault());
// tapping the floor walks to that spot; tapping while on the way stops
function tap(x,y){if(!on.e||!S.at)return;if(goal)return halt();const w=W(),h=H(),B=Scene.basis(C),u=(x/w*2-1)*C.tx,v=(1-y/h*2)*C.ty,d=[0,1,2].map(i=>B.f[i]+B.r[i]*u+B.u[i]*v),l=Math.hypot(...d),be=Math.atan2(d[0],d[1])/RAD,la=Math.asin(d[2]/l)/RAD,r=Math.min(Scene.reach(S.at.k,be,la),14)*.97,c=N[S.at.k],q=[c.x+d[0]/l*r,c.y+d[1]/l*r,c.z+d[2]/l*r];if(la>8)return;
 const ws=ways();let best=null;for(const e of G)for(let s=0;s<=e.len;s+=.2){const p=spot(e,s),o=Math.hypot(p[0]-q[0],p[1]-q[1],(p[2]-1.45-q[2])*1.5);if(best&&o>=best.o)continue;let g;if(e===on.e)g=Math.abs(s-on.s);else g=Math.min(ws.c[e.a]+s,ws.c[e.b]+e.len-s);if(g<=r*1.9+2)best={o,e,s,g}}
 if(!best||best.o>3||best.g<.35)return;const{e,s}=best;let way;if(e===on.e)way=[{e,d:s>on.s?1:-1,to:s}];else{const A=ws.c[e.a]+s<=ws.c[e.b]+e.len-s;way=[...wayTo(A?e.a:e.b,ws),{e,d:A?1:-1,to:s}]}begin(way,1.7);const p=spot(e,s);Object.assign(mark,{x:p[0],y:p[1],z:p[2]-1.42,a:1})}
let tipKey=null;function tip(k){tipKey=k||null;const t=$('#tip');if(k)t.textContent=L(k);t.classList.toggle('off',!k)}
/* ---- day and night ---- */
let dark=false,turnNo=0;function lamp(){$('#sun i').innerHTML=icon(dark?'sun':'moon');$('#sun span').textContent=L(dark?'day':'night')}
// the other time of day is fetched for where you stand first, then the light changes
$('#sun').onclick=async()=>{const b=+!dark,me=++turnNo;halt();dark=!dark;lamp();const near=[S.at?.k,S.to?.k].filter(Boolean);try{await Promise.all(near.map(k=>Scene.get(k,!!b)))}catch{}if(me!=turnNo)return;const a=S.night;play(still?1:1100,q=>{if(me!=turnNo)return;S.night=a+(b-a)*soft(q);wake();tone();if(q==1){feed();const k=S.at?.k;if(k&&!N[k].step)Scene.sharp(k,true)}})};
/* ---- the whole house, seen from above ---- */
const OUT=[['street','Street','الشارع',2,.5],['corner','Corner','الركن',2,.55],['side','Side','الجانب',2,.42],['aerial','From above','من فوق',1,.35]];
const stage=$('#stage');let view='0',shot=0,cur=null,cam={x:0,y:0,z:1},min=1,vel=[0,0],job=0,oW=1,oH=1;const cache={};
const img=u=>cache[u]??=new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?.()??Promise.resolve()).catch(()=>{}).then(()=>ok(i));i.onerror=()=>{delete cache[u];no(u)};i.src=u});
const tall=()=>oW/oH<.85,key=()=>view=='out'?{urls:([0,1].slice(0,OUT[shot][3])).map(n=>`i/${OUT[shot][0]}${n}.jpg`),cut:false}:{urls:[0,1].map(n=>`i/${tall()?'p':''}cut${view}${n}.jpg`),cut:true};
function area(){const d=$('#dock').getBoundingClientRect();return cur?.cut?(tall()?{l:0,t:66,r:oW,b:d.top-6}:{l:470,t:70,r:oW-20,b:oH-20}):{l:0,t:0,r:oW,b:oH}}
function fit(){if(!cur)return;const a=area(),w=cur.w,h=cur.h;if(cur.cut){min=Math.min((a.r-a.l)/w*1.04,(a.b-a.t)/h*1.16);cam={z:min,x:(a.l+a.r)/2-w*min/2,y:(a.t+a.b)/2-h*min/2}}else{min=Math.max(oW/w,oH/h);cam={z:min,x:(oW-w*min)*OUT[shot][4],y:(oH-h*min)*.5}}vel=[0,0];place()}
function hold(){const w=cur.w*cam.z,h=cur.h*cam.z;if(cur.cut){const a=area(),mx=(a.l+a.r)/2,my=(a.t+a.b)/2;cam.x=clamp(cam.x,mx-w*.93,mx-w*.07);cam.y=clamp(cam.y,my-h*.88,my-h*.12)}else{cam.x=clamp(cam.x,oW-w,0);cam.y=clamp(cam.y,oH-h,0)}}
function place(){if(!cur)return;hold();cur.el.style.transform=`translate3d(${cam.x}px,${cam.y}px,0) scale(${cam.z})`;const put=[];for(const q of cur.dots||[]){const[u,v]=tall()?q.r.p:q.r.l,x=cam.x+u*cur.w*cam.z-q.w/2,y=cam.y+v*cur.h*cam.z-q.h/2;let on=true;if(on&&put.some(r=>x<r[0]+r[2]+4&&x+q.w+4>r[0]&&y<r[1]+r[3]+4&&y+q.h+4>r[1]))on=false;if(on)put.push([x,y,q.w,q.h]);q.e.style.opacity=on?1:0;q.e.style.pointerEvents=on?'auto':'none';q.e.style.transform=`translate3d(${x}px,${y}px,0)`}}
const edge=i=>{try{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,24,24);const d=g.getImageData(0,0,24,24).data,o=[0,0,0];let n=0;for(const[x,y]of[[0,6],[0,12],[0,18],[23,4],[23,20],[6,23],[18,23]]){for(let k=0;k<3;k++)o[k]+=d[(y*24+x)*4+k];n++}return o.map(v=>v/n)}catch{return[46,40,34]}};
function tone(){if(cur?.imgs[1])cur.imgs[1].style.opacity=S.night;stage.style.backgroundColor=cur?.cut?`rgb(${cur.bg[0].map((v,i)=>Math.round(v+(cur.bg[1][i]-v)*S.night))})`:'#1a1613'}
async function show(dir=0){const me=++job,k=key();labels();let ims;try{ims=await Promise.all(k.urls.map(img))}catch{if(me==job)$('#s').textContent=L('pic');return}if(me!=job)return;const old=cur,wrap=document.createElement('div'),el=document.createElement('div');wrap.className='wrap in';el.className='view'+(k.cut?' cut':'');const w=ims[0].naturalWidth,h=ims[0].naturalHeight;el.style.width=w+'px';el.style.height=h+'px';const pic=document.createElement('div');pic.className='pic';el.append(pic);const imgs=ims.map(i=>{const c=i.cloneNode();c.alt='';pic.append(c);return c});wrap.append(el);if(!still)wrap.style.transform=k.cut?`translateY(${-dir*70}px)`:'scale(1.05)';
 cur={el,wrap,w,h,imgs,cut:k.cut,bg:k.cut?[edge(ims[0]),edge(ims[1])]:null};stage.append(wrap);if(k.cut){const box=document.createElement('div');box.id='dots';cur.dots=ROOMS[view].filter(r=>r.l).map(r=>{const e=document.createElement('button');e.className='dot'+(r.k==here?' me':'');e.textContent=ar?r.a:tall()?r.s||r.n:r.n;e.onclick=()=>drop(r);box.append(e);return{e,r}});wrap.append(box);cur.dots.forEach(q=>{q.w=q.e.offsetWidth;q.h=q.e.offsetHeight})}
 tone();fit();requestAnimationFrame(()=>requestAnimationFrame(()=>{wrap.classList.remove('in');wrap.style.transform='none';if(old){old.wrap.style.pointerEvents='none';old.wrap.style.opacity=0;setTimeout(()=>old.wrap.remove(),700)}}))}
function labels(){const o=view=='out',q=OUT[shot];$('#s').textContent=L(o?'credit':'pick');document.querySelectorAll('#floors button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==view));const R=$('#rooms');
 const list=o?OUT.map((q,i)=>[q[ar?2:1],()=>{shot=i;show()},i==shot]):ROOMS[view].filter((r,i,a)=>r.k&&a.findIndex(q=>q.k==r.k)==i).map(r=>[nm(r),()=>drop(r)]);const at=R.scrollLeft,same=R.dataset.v==view;R.dataset.v=view;R.replaceChildren(...list.map(([t,f,on])=>{const b=document.createElement('button');b.className='pill'+(o?'':' go');b.textContent=t;b.onclick=f;if(o)b.setAttribute('aria-pressed',on);return b}));R.scrollLeft=same?at:0;const c=R.querySelector('[aria-pressed=true]');c?.scrollIntoView({block:'nearest',inline:'center'})}
document.querySelectorAll('#floors button').forEach(b=>b.onclick=()=>{if(b.dataset.v==view)return fit();const d=b.dataset.v=='out'||view=='out'?0:Math.sign(b.dataset.v-view);view=b.dataset.v;show(d)});
function house(on){over=on;$('#over').classList.toggle('on',on);$('#over').setAttribute('aria-hidden',!on);if(on){press(0);halt()}for(const e of[walk,$('#top'),$('#bar'),$('#map')])e.inert=on;if(on){tip();oW=stage.clientWidth;oH=stage.clientHeight;view=String(floor);show();$('#x').focus({preventScroll:true})}else{$('#all').focus({preventScroll:true});wake()}}
$('#map').onclick=$('#all').onclick=()=>house(true);$('#x').onclick=()=>house(false);
// picking a room closes the plan and walks you there
function drop(r){house(false);if(r.k)walkTo(r.k)}
const pts=new Map();let mv=0,lt=0;const zoomAt=(x,y,k)=>{const z=clamp(cam.z*k,min,min*(cur.cut?5:3));k=z/cam.z;cam.x=x-(x-cam.x)*k;cam.y=y-(y-cam.y)*k;cam.z=z;place()};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.dot'))return;stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);mv=0;vel=[0,0];stage.classList.add('drag')});
stage.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p||!cur)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(pts.size==1){cam.x+=dx;cam.y+=dy;vel=[dx,dy];mv+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);place()}else{const m=a=>[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])],a=m([...pts.values()]);pts.set(e.pointerId,[e.clientX,e.clientY]);const b=m([...pts.values()]);cam.x+=b[0]-a[0];cam.y+=b[1]-a[1];mv=99;zoomAt(b[0],b[1],b[2]/(a[2]||1))}});
const up=e=>{if(!pts.delete(e.pointerId)||pts.size)return;stage.classList.remove('drag');if(mv<8&&e.type=='pointerup'){const n=performance.now();if(n-lt<320){cam.z>min*1.3?fit():glide(e.clientX,e.clientY,2.2,380);lt=0}else lt=n}else if(!still)coast()};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();if(cur)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0016))},{passive:false});
function coast(){if(pts.size||Math.hypot(...vel)<.4||!over)return;cam.x+=vel[0];cam.y+=vel[1];vel=vel.map(v=>v*.92);place();requestAnimationFrame(coast)}
function glide(x,y,k,ms){const z0=cam.z,z1=clamp(z0*k,min,min*5),x0=cam.x,y0=cam.y;return play(ms,q=>{const e=soft(q),z=z0+(z1-z0)*e;cam.z=z;cam.x=x-(x-x0)*z/z0;cam.y=y-(y-y0)*z/z0;place()})}
/* ---- words ---- */
const ear=()=>{$('#snd').innerHTML=icon(Sound.on?'snd':'mute');$('#snd').setAttribute('aria-pressed',Sound.on)};$('#snd').onclick=async()=>{await Sound.set(!Sound.on);ear()};
function words(){document.documentElement.lang=ar?'ar':'en';for(const e of['#app','#top','#tip','#bar','#dock','#hi','#oops'])$(e).dir=ar?'rtl':'ltr';for(const[e,k]of[['#map','all'],['#snd','snd'],['#x','close']])$(e).setAttribute('aria-label',L(k));$('#lang b').textContent=ar?'EN':'ع';$('#lang').setAttribute('aria-label',ar?'English':'العربية');$('#all i').innerHTML=icon('home');$('#all span').textContent=L('all');$('#step span').textContent=L('walk');$('#step').setAttribute('aria-label',L('walk'));$('#hi p').textContent=L('hi');$('#in').textContent=L('in');walk.setAttribute('aria-label',L('tip'));$('#over').setAttribute('aria-label',L('all'));document.querySelectorAll('#floors button').forEach(b=>b.textContent=L(b.dataset.v=='out'?'out':'f'+b.dataset.v));lamp();if(tipKey)tip(tipKey);if(here){$('#name').textContent=nm(N[here]);doors(true)}}
$('#lang').onclick=()=>{ar=!ar;words();wake()};$('#x').innerHTML=icon('x');ear();words();
let ot;function oops(k){const e=$('#oops');e.textContent=L(k);e.hidden=false;clearTimeout(ot);ot=setTimeout(()=>e.hidden=true,5000)}
addEventListener('keydown',e=>{if(e.key=='Escape'&&over)house(false)});
new ResizeObserver(()=>{wake();if(!over)return;const a=tall();oW=stage.clientWidth;oH=stage.clientHeight;a!=tall()&&view!='out'?show():fit()}).observe(stage);
/* ---- the door ---- */
// you arrive in the street, facing the house and its open gate
const FIRST='street';{const g=OUTOF[FIRST].find(q=>(q.d>0?q.e.b:q.e.a)=='carport');on.e=g.e;on.s=g.d>0?0:g.e.len}
let ready;const open1=()=>{ready=Scene.get(FIRST);ready.then(()=>{feed();Scene.sharp(FIRST,false)},()=>{})};
let gl1=false;try{gl1=Scene.init()}catch(e){console.error(e)}if(gl1)open1();else oops('nogl');
$('#in').onclick=async()=>{if(inside||!gl1)return;inside=true;Sound.set(true).then(ear);const late=setTimeout(()=>$('#in').textContent=L('opening'),250);try{await ready}catch{inside=false;clearTimeout(late);$('#in').textContent=L('in');oops('bad');open1();return}clearTimeout(late);
 C.b=N[FIRST].o;C.p=4;[pos.x,pos.y,pos.z]=spot(on.e,on.s);show2(16);where();doors(true);run=true;requestAnimationFrame(frame);$('#door').classList.add('open');walk.focus({preventScroll:true});setTimeout(()=>{if(!tipKey)tip('tip')},900)};
