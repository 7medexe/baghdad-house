/* بيت بغدادي: everything you touch. The house itself is drawn by live.js, the ground plans and rooms come from data.js */
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,app=$('#app'),walk=$('#walk'),cv=$('#gl');
const near=(a,b)=>((a-b+540)%360+360)%360-180,soft=q=>{q=clamp(q,0,1);return q*q*q*(q*(q*6-15)+10)},wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* ---------- words ---------- */
const say={in:['Come in','ادخل'],opening:['Opening','يفتح'],hi:['A courtyard house in Baghdad','بيت بحوش في بغداد'],back:['Go back to','ارجع إلى'],snd:['Sound','الصوت'],more:['More','المزيد'],plan:['Plan of the house','مخطط البيت'],close:['Close','إغلاق'],walk:['Walk','امشي'],
 tip:['Drag to look around. Hold to walk.','اسحب حتى تلتفت، واضغط باستمرار حتى تمشي.'],tipk:['Drag to look around. Walk with the arrow keys or click the floor.','اسحب حتى تلتفت. امشي بالأسهم أو المس الأرض.'],to:['On the way to','رايحين إلى'],stop:['tap to stop','المس حتى توكف'],
 credit:['Architecture: Ard Al-Emara','التصميم المعماري: أرض العمارة'],out:['Outside','من برّه'],f0:['Ground','الأرضي'],f1:['First','الأول'],f2:['Roof','السطح'],fl0:['Ground floor','الطابق الأرضي'],fl1:['First floor','الطابق الأول'],fl2:['Roof floor','طابق السطح'],up:['Upstairs','فوق'],roof:['Up to the roof','للسطح'],down:['Downstairs','جوّه'],
 well:['Light well, open to the sky','منور، مفتوح للسما'],wells:['Light well','منور'],void:['Open to the courtyard','مفتوح على الحوش'],
 d:['Midday','الظهر'],g:['Sunset','الغروب'],n:['Night','الليل'],time:['Time of day','وقت اليوم'],
 walkto:['Walk there','نمشي إلها'],goto:['Go now','وديني هناك'],here:['You are here','أنت هنا'],look:['Look around','باوع حولك'],apt:['Apartment','شقة'],house:['Main house','البيت'],
 lang:['العربية','English'],move:['Walking','طريقة المشي'],hold:['Hold','ضغط'],stick:['Thumbstick','عصا'],btn:['Buttons','أزرار'],qual:['Picture quality','دقة الصورة'],auto:['Auto','تلقائي'],low:['Low','خفيفة'],mid:['Medium','وسط'],high:['High','عالية'],max:['Ultra','أعلى'],
 names:['Names on the doors','أسماء على الأبواب'],calm:['Less motion','حركة أقل'],photo:['Take a photo','خذ صورة'],save:['Save picture','احفظ الصورة'],share:['Share this view','شارك هذا المنظر'],tour:['Show me around','خذني بجولة'],home:['Back to the gate','ارجع للباب'],full:['Full screen','ملء الشاشة'],copied:['Link copied','انّسخ الرابط'],hide:['Hide buttons','إخفاء الأزرار'],
 model:['Furnished','مؤثث'],draw:['Drawing','مخطط'],index:['All rooms','كل الغرف'],fit:['Show all','عرض الكل'],
 bad:['That did not load. Check your connection.','ما انفتح. تأكد من الإنترنت.'],again:['Try again','جرّب مرة ثانية'],nogl:['This browser cannot draw the house in 3D. The pictures and plans still work.','هذا المتصفح ما يكدر يعرض البيت ثلاثي الأبعاد. الصور والمخططات تشتغل.'],lost:['The picture stopped for a moment. Bringing it back.','الصورة وكفت لحظة، دنرجعها.'],dead:['The picture did not come back.','الصورة ما رجعت.'],see:['See the pictures','شوف الصور'],slow:['Still loading','بعده يحمّل']};
const store=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('bb')||'{}')}catch{}return{get:k=>o[k],set(k,v){o[k]=v;try{localStorage.setItem('bb',JSON.stringify(o))}catch{}}}})();
const q0=new URLSearchParams(location.search);let ar=q0.has('ar')?true:q0.has('en')?false:store.get('ar')??(navigator.language||'').startsWith('ar');
const L=k=>say[k][ar?1:0],nm=o=>ar?o.a||o.n:o.n,short=o=>ar?o.sa||o.a:o.s||o.n;
const I={snd:'<path d="M4 9.500v5h3.500l4.500 4V5.500L7.500 9.500Z"/><path d="M15.500 9.300a4 4 0 0 1 0 5.400M18 6.800a7.600 7.600 0 0 1 0 10.400"/>',mute:'<path d="M4 9.500v5h3.500l4.500 4V5.500L7.500 9.500Z"/><path d="m16 9.700 4.600 4.600M20.600 9.700 16 14.300"/>',more:'<path d="M5 8h14M5 16h14"/>',x:'<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',ahead:'<path d="M12 19V5.500M6.500 11 12 5.500 17.500 11"/>',
 d:'<circle cx="12" cy="12" r="4.200"/><path d="M12 3v2.200M12 18.800V21M3 12h2.200M18.800 12H21M5.600 5.600l1.600 1.600M16.800 16.800l1.600 1.600M5.600 18.400l1.600-1.600M16.800 7.200l1.600-1.600"/>',g:'<path d="M3 18.500h18M7.500 18.500a4.500 4.500 0 0 1 9 0M12 8v2.600M5.200 11.200l1.600 1.600M18.800 11.200l-1.600 1.600"/>',n:'<path d="M19.500 14.300A8 8 0 0 1 9.700 4.500a8 8 0 1 0 9.800 9.800Z"/>',
 lang:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',cam:'<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4Z"/><circle cx="12" cy="13" r="3.400"/>',share:'<path d="M12 15V4M8 7.500 12 3.500l4 4M5.500 12.500v7h13v-7"/>',tour:'<circle cx="12" cy="12" r="8.500"/><path d="m15.500 8.500-2 5-5 2 2-5Z"/>',gate:'<path d="M5 20V10.500Q5 4 12 3.500q7 .5 7 7V20M12 3.500V20M3.500 20h17"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',list:'<path d="M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01"/>',draw:'<path d="M4 4h16v16H4ZM4 13h8M12 4v5M12 13v7M16 13h4"/>',model:'<path d="m12 3.500 8 4.300v8.400l-8 4.300-8-4.300V7.800ZM4 7.800l8 4.400 8-4.400M12 12.200v8.300"/>',fit:'<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500M4.500 4.500v4h4"/>',up:'<path d="M4 19h4.500v-4.500H13V10h4.500V5.500H21"/>',eye:'<path d="M3 12q9-12 18 0-9 12-18 0Z"/><circle cx="12" cy="12" r="2.600"/>',calm:'<path d="M3 9q4.500-4 9 0t9 0M3 15q4.500-4 9 0t9 0"/>',tag:'<path d="M12 21q-6-6.500-6-11a6 6 0 0 1 12 0q0 4.500-6 11Z"/><circle cx="12" cy="10" r="2"/>'};
const icon=k=>`<svg class="k" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

/* ---------- what the visitor chose last time ---------- */
const set={move:store.get('move')||'hold',q:store.get('q')||'auto',names:store.get('names')??true,calm:store.get('calm')??matchMedia('(prefers-reduced-motion:reduce)').matches,snd:store.get('snd')??true};
const keep=(k,v)=>{set[k]=v;store.set(k,v)};

/* ---------- state ---------- */
const BH=window.BASEH||'d',BASE=[0,4,7.4],EYE=1.45;
for(const[k,x,y,o,p]of[['sst0',12.2,2.6,12],['sst1',13.8,4.2,345],['aptbath',18.4,8,356],['a1bath',18.4,8,356],['a2bath',18.4,8,356],['terrace',9.2,1.2,337],['store',10.8,6.4,318],['kitchen3',1.6,14.4,317],['street',0,0,0,6],['corner',0,0,0,6]]){const n=N[k];if(!n)continue;if(x){n.vx=x;n.vy=y;n.o=o}if(p!=null)n.vp=p}
const C={b:0,p:-4,tx:.5,ty:.8,T:0},pos={x:0,y:0,z:EYE};let fov=0,vb=0,vp=0,here='',floor=0,inside=false,flat=false,over=false,run=false,first=true;
// the hour: a fades into b
const H={a:BH,b:BH,m:0};const firstHour=()=>{const t=store.get('tod');return TODS.includes(t)?t:TODS.includes('g')?'g':'d'};
const LOOK={d:{ex:1.6,lit:.62,glint:1,wet:1.5,wt:[.93,1,.99],glow:0,key:.35,wb:[1,1,1],fog:.0026},g:{ex:1.6,lit:1.05,glint:.9,wet:.85,wt:[1,.90,.76],glow:.35,key:.34,wb:[1.07,1,.90],fog:.0034},n:{ex:3.0,lit:1.5,glint:0,wet:.34,wt:[1,.93,.80],glow:1,key:.20,wb:[1,1,1],fog:.0030}};
if(!window.EHOUR){LOOK.d.lit=1;LOOK.d.wet=1.6}
const mixed=f=>{const a=LOOK[H.a],b=LOOK[H.b];return lerp(a[f],b[f],H.m)},mixv=f=>[0,1,2].map(i=>lerp(f(H.a)[i],f(H.b)[i],H.m)),dark=()=>lerp(H.a=='n',H.b=='n',H.m),hour=()=>H.m>.5?H.b:H.a;
const W=()=>walk.clientWidth||1,Hh=()=>walk.clientHeight||1,base=()=>{const a=W()/Hh();return a<.8?78:a<1.2?69:58};

let weak=store.get('weak')||0;if(store.get('on')){weak=Math.min(2,weak+1);store.set('weak',weak)}store.set('on',0);const alive=()=>store.set('on',inside&&!document.hidden?1:0);document.addEventListener('visibilitychange',alive);addEventListener('pagehide',()=>store.set('on',0));
/* ---------- picture quality: follow what this device can really do ---------- */
const LEVEL={low:{dpr:1.25,ms:2,bloom:false,px:.7e6},mid:{dpr:1.5,ms:4,bloom:true,px:1.3e6},high:{dpr:2,ms:4,bloom:true,px:2.4e6},max:{dpr:3,ms:4,bloom:true,px:8e6}},STEPS=[1,.86,.74,.63,.53];
// a few fixed sizes. it steps down at once when frames come late, and steps up rarely, so the picture does not keep changing under you
const Q=(()=>{const mem=navigator.deviceMemory||4,cores=navigator.hardwareConcurrency||4;let lv=weak>1||mem<=2||cores<=2?'low':weak?'mid':'high',START=matchMedia('(pointer:coarse)').matches?2:1,i=START,n=0,tot=0,late=0,good=0,top=0,downT=0;
 return{get lv(){return set.q=='auto'?lv:set.q},get k(){return STEPS[i]},get fps(){return tot?1000*n/tot:0},reset(){i=set.q=='max'||set.q=='high'?0:START;n=tot=late=good=top=0},
  add(ms,t){if(set.q=='max'||ms>1000){n=tot=late=0;return}n++;tot+=ms;if(ms>40)late++;if(tot<700||n<4)return;const avg=tot/n;if(avg>23||late>n*.2){good=0;if(t-downT<15000)top=Math.max(top,Math.min(i+1,STEPS.length-1));downT=t;if(i<STEPS.length-1)i=Math.min(STEPS.length-1,i+(avg>40?2:1));else if(set.q=='auto'&&lv!='low'&&avg>34){lv=lv=='high'?'mid':'low';i=1;top=0}}
   else if(avg<18.2&&i>top){if(++good>=8){good=0;i--}}else good=0;n=tot=late=0}}})();

/* ---------- drawing ---------- */
let last=0,idle=0,drawn=0,drawMs=0;const wake=()=>{idle=performance.now()},mir={a:null,b:null,m:0};const P=new Map();
const wetNear=()=>['court','living','kitchen','carport','kitchen2'].includes(here),airy=()=>!!N[here]?.out||floor==0&&pos.y<1.6;
function frame(t){if(!run)return;requestAnimationFrame(frame);if(Live.lost||over)return;const busy=spd>.01||pushing()||goal||spinTo!==null||fading||P.size||vb||vp;
 // standing still: water and leaves at a calm pace, a closed room not at all
 if(!busy&&t-idle>1800){if(set.calm||!(wetNear()||airy())){if(t-drawn<1000||t-idle>6000)return}else if(t-last<31)return}
 const raw=t-last,dt=clamp(raw,1,60);last=t;if(busy&&t-drawn<1000)Q.add(raw,t);
 C.T=(t/1000)%1000;const lv=LEVEL[Q.lv],d=Math.min(lv.dpr,devicePixelRatio||1,Math.sqrt(lv.px/(W()*Hh()))),w=Math.round(W()*d),h=Math.round(Hh()*d);Live.scale=Q.k;if(Math.abs(cv.width-w)>2||Math.abs(cv.height-h)>2){cv.width=w;cv.height=h}Live.samples(lv.ms);
 if(!P.size&&(vb||vp)){C.b+=vb*dt;C.p+=vp*dt;const k=Math.exp(-dt/200);vb*=k;vp*=k;if(Math.hypot(vb,vp)<.0015)vb=vp=0;wake()}
 advance(dt,t);paint(dt);follow(t);Sound.place(pos.x,pos.y,C.b,hour(),!!N[here]?.out,floor)}
let duskK=0,outK=0;function paint(dt){const oq=here=='court'?.4:N[here]?.out?1:0;outK=first?oq:outK+(oq-outK)*(1-Math.exp(-dt/700));const w=cv.width,h=cv.height,v=clamp(fov||base(),30,88);C.ty=Math.tan(v*RAD/2);C.tx=C.ty*w/h;C.p=clamp(C.p,-78,76);if(mark.a>0&&!goal)mark.a=Math.max(0,mark.a-dt/300);
 const nr=mirrorAt();if(nr!=mir.b){if(mir.m>=1||!mir.b){mir.a=mir.b||nr;mir.b=nr;mir.m=mir.a==nr?1:0}Live.mirror(nr,hour())}mir.m=Math.min(1,mir.m+dt/900);
 const A=N[mir.a],B=N[mir.b],od=N[here]?.out&&here!='court'?1:0;duskK=first?od:duskK+(od-duskK)*(1-Math.exp(-dt/600));const nt=dark();
 const ok=Live.draw({...C,...pos},{f:floor,at:[pos.x,pos.y,rail?RAIL.indexOf(rail):-1,rs],z0:BASE[floor],e0:mir.a,e1:mir.b,emix:mir.m,c0:[A.x,A.y,A.z],c1:[B.x,B.y,B.z],h0:H.a,h1:H.b,hm:H.m,ex:mixed('ex')+(N[here]?.out&&!window.EHOUR?-.9:0)*(1-nt),key:mixed('key')*(1-.28*duskK*nt),eye:first?1:1-Math.exp(-dt/420),lit:mixed('lit'),glint:mixed('glint'),wet:mixed('wet'),wtone:mixv(k=>LOOK[k].wt),glow:mixed('glow'),wb:mixv(k=>LOOK[k].wb.map(v=>1+(v-1)*(.25+.75*outK))),fog:mixed('fog'),haze:mixv(k=>SKYS[k].haze),sun:mixv(k=>{const s=SKYS[k].sun,l=Math.hypot(...s);return s.map(v=>v/l)}),bloom:LEVEL[Q.lv].bloom,calm:set.calm},mark.a>0?[mark]:[]);
 if(ok){first=false;drawn=performance.now()}return ok}
const KEYSN=Object.keys(N);
function mirrorAt(){let b=null,d=1e9;for(const k of KEYSN){const n=N[k];if(n.f!=floor)continue;let q=Math.hypot(n.x-pos.x,n.y-pos.y);if(k==here)q-=1.5;if(q<d){d=q;b=k}}return b}
const proj=(x,y,z)=>{const B=C.b*RAD,p=C.p*RAD,s=Math.sin(B),o=Math.cos(B),sp=Math.sin(p),cp=Math.cos(p),dx=x-pos.x,dy=y-pos.y,dz=z-pos.z,f=dx*s*cp+dy*o*cp+dz*sp,r=dx*o-dy*s,u=-dx*s*sp-dy*o*sp+dz*cp;return[(r/f/C.tx+1)*W()/2,(1-u/f/C.ty)*Hh()/2,f]};

/* ---------- the ground you can walk on ---------- */
const nav=f=>{const n=Live.navs[f];if(!n)return null;if(!n.far){const{w,h,g}=n,D=new Float32Array(w*h).fill(99);for(let i=0;i<g.length;i++)if(!g[i])D[i]=0;for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){const i=y*w+x;D[i]=Math.min(D[i],D[i-1]+1,D[i-w]+1,D[i-w-1]+1.41,D[i-w+1]+1.41)}for(let y=h-2;y>=0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;D[i]=Math.min(D[i],D[i+1]+1,D[i+w]+1,D[i+w+1]+1.41,D[i+w-1]+1.41)}n.far=D}return n};
const cell=(n,x,y)=>{const i=Math.floor((x-n.x0)/n.st),j=Math.floor((y-n.y0)/n.st);return i<0||j<0||i>=n.w||j>=n.h?-1:j*n.w+i},free=(n,x,y)=>{const i=cell(n,x,y);return i>=0&&n.g[i]>0};
function settle(f,x,y,R=3){const n=nav(f);if(!n)return null;if(free(n,x,y))return[x,y];let b=null,d=R;for(let j=-R;j<=R;j+=.06)for(let i=-R;i<=R;i+=.06){const q=Math.hypot(i,j);if(q<d&&free(n,x+i,y+j)){d=q;b=[x+i,y+j]}}return b}
// shortest comfortable way: keeps off the walls where there is room, then the corners are rounded
function way(f,a,b){const n=nav(f);if(!n)return null;a=settle(f,...a);b=settle(f,...b);if(!a||!b)return null;const{w,h,g,far,st}=n,s=cell(n,...a),e=cell(n,...b),G=new Float32Array(w*h).fill(1e9),F=new Int32Array(w*h).fill(-1),ex=e%w,ey=e/w|0,Q=[[0,s]];G[s]=0;
 const up=v=>{let i=Q.push(v)-1;while(i){const p=i-1>>1;if(Q[p][0]<=v[0])break;Q[i]=Q[p];i=p}Q[i]=v},pop=()=>{const t=Q[0],v=Q.pop();if(Q.length){let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=v[0])break;Q[i]=Q[c];i=c}Q[i]=v}return t};
 while(Q.length){const[,i]=pop();if(i==e)break;const x=i%w,y=i/w|0;for(let k=0;k<8;k++){const dx=[1,-1,0,0,1,1,-1,-1][k],dy=[0,0,1,-1,1,-1,1,-1][k],X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!g[j])continue;const c=G[i]+(k<4?1:1.414)*(1+Math.max(0,8-far[j])*.35);if(c<G[j]-1e-4){G[j]=c;F[j]=i;up([c+Math.hypot(X-ex,Y-ey),j])}}}
 if(F[e]<0&&s!=e)return null;const o=[];for(let i=e;i>=0;i=F[i])o.push([n.x0+(i%w+.5)*st,n.y0+((i/w|0)+.5)*st]);o.reverse();o[0]=a;o[o.length-1]=b;
 let p=o;for(let r=0;r<22;r++){const q=p.map(v=>v.slice());for(let i=1;i<p.length-1;i++){const x=(p[i-1][0]+2*p[i][0]+p[i+1][0])/4,y=(p[i-1][1]+2*p[i][1]+p[i+1][1])/4;if(free(n,x,y))q[i]=[x,y]}p=q}return p}
const len=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],(p[i][2]||0)-(p[i-1][2]||0));return l};
/* stairs are climbed along their own line */
const RAIL=EDGES.map(e=>{const f=N[e.a].f,z=N[e.a].z,Z=N[e.b].z;let a=e.p.findIndex(p=>p[2]>z+.02),b=e.p.length-1;while(e.p[b][2]>Z-.02)b--;const p=e.p.slice(Math.max(0,a-2),b+3).map(q=>q.slice());p[0][2]=z;p[p.length-1][2]=Z;const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(...[0,1,2].map(k=>p[i][k]-p[i-1][k])));return{f,p,l,len:l[l.length-1],z,Z}});
function onRail(r,s){s=clamp(s,0,r.len);let i=1;while(i<r.l.length-1&&r.l[i]<s)i++;const k=(s-r.l[i-1])/(r.l[i]-r.l[i-1]||1);return[0,1,2].map(j=>r.p[i-1][j]+(r.p[i][j]-r.p[i-1][j])*k)}
let rail=null,rs=0;

/* ---------- walking ---------- */
const play=(ms,fn)=>new Promise(ok=>{let t0,done=false;const end=()=>{if(!done){done=true;fn(1);ok()}};const f=t=>{if(done)return;t0??=t;const q=(t-t0)/ms;if(q>=1)return end();fn(Math.max(0,q));requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(end,ms+3000)});
const push={f:0,s:0,m:1,k:{}};let goal=null,spd=0,vx=0,vy=0,gone=0,looked=-1e9,spinTo=null,fading=false;const mark={x:0,y:0,z:0,a:0},pushing=()=>push.f||push.s;
function advance(dt,t){const n=nav(floor);if(!n)return;const sec=dt/1000;let wx=0,wy=0,top=0;
 // once you look somewhere yourself on a guided walk, your view is yours until you arrive
 if(goal&&P.size&&t-looked<60)goal.mine=true;const steer=!goal?.mine&&!P.size;
 if(goal){const g=goal.legs[0];if(!g)arrive();
  else if(g.rail){climb(g.rail,g.dir,goal.v*.8,dt,steer);if(!rail){goal.legs.shift();if(!goal.legs.length)arrive()}return after(t,dt)}
  else{const p=g.p;let i=g.i,a=p[i];while(i<p.length-1&&Math.hypot(p[i][0]-pos.x,p[i][1]-pos.y)<.34)i++;g.i=i;a=p[i];const dx=a[0]-pos.x,dy=a[1]-pos.y,d=Math.hypot(dx,dy),q=p[Math.min(p.length-1,i+10)],be=Math.atan2(q[0]-pos.x,q[1]-pos.y)/RAD,off=steer?near(be,C.b):0;
   if(i==p.length-1&&d<.10){goal.legs.shift();if(!goal.legs.length)arrive()}
   else{if(steer&&Math.hypot(q[0]-pos.x,q[1]-pos.y)>.25){const w=clamp(off*2.6,-125,125);goal.w=(goal.w||0)+(w-(goal.w||0))*(1-Math.exp(-dt/140));C.b+=goal.w*sec}let left=d;for(let k=i;k<p.length-1&&left<4;k++)left+=Math.hypot(p[k+1][0]-p[k][0],p[k+1][1]-p[k][1]);if(goal.legs.length>1)left=9;top=Math.min(goal.v*clamp(1.3-Math.abs(off)/70,.12,1),Math.sqrt(2.4*left)+.08);wx=dx/d*top;wy=dy/d*top;if(steer)C.p+=(-4-C.p)*(1-Math.exp(-dt/800))}}}
 else if(pushing()){const B=C.b*RAD,h=Math.hypot(push.f,push.s)||1,f=push.f/h,s=push.s/h;top=1.75*push.m*(push.f<0?.75:1);wx=(Math.sin(B)*f+Math.cos(B)*s)*top;wy=(Math.cos(B)*f-Math.sin(B)*s)*top}
 if(rail){const d=pushing()?(()=>{const p=onRail(rail,rs+.5),q=onRail(rail,rs-.5),be=Math.atan2(p[0]-q[0],p[1]-q[1])/RAD,o=Math.abs(near(be,push.f<0?C.b+180:C.b));return o<90?1:-1})():0;climb(rail,d,d?1.25:0,dt,t-looked>700);return after(t,dt)}
 const k=1-Math.exp(-dt/(top?190:110));vx+=(wx-vx)*k;vy+=(wy-vy)*k;let mx=vx*sec,my=vy*sec;const x0=pos.x,y0=pos.y,steps=Math.max(1,Math.ceil(Math.hypot(mx,my)/.05));mx/=steps;my/=steps;
 for(let i=0;i<steps;i++){if(free(n,pos.x+mx,pos.y+my)||!free(n,pos.x,pos.y)&&goal){pos.x+=mx;pos.y+=my}else{
   // brush past what is in the way; a wall met head on simply stops you
   let done=false;const l=Math.hypot(mx,my),a=Math.atan2(my,mx);for(const o of[.35,-.35,.7,-.7,1.05,-1.05]){const q=l*Math.cos(o),x=pos.x+Math.cos(a+o)*q,y=pos.y+Math.sin(a+o)*q;if(free(n,x,y)){pos.x=x;pos.y=y;done=true;break}}if(!done){vx*=.5;vy*=.5;break}}}
 const go=Math.hypot(pos.x-x0,pos.y-y0);spd=go/sec;if(!top&&Math.hypot(vx,vy)<.02)vx=vy=0;pos.z+=(BASE[floor]+EYE-pos.z)*(1-Math.exp(-dt/90));
 if(spd>.1&&!goal)for(const r of RAIL)for(const[f,s,d]of[[r.f,0,1],[r.f+1,r.len,-1]])if(f==floor){const p=onRail(r,s),q=onRail(r,s+d*.6),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(Math.hypot(p[0]-pos.x,p[1]-pos.y)<.42&&(vx*(q[0]-p[0])+vy*(q[1]-p[1]))/(l*Math.hypot(vx,vy)||1)>.6){rail=r;rs=s+d*.05}}
 after(t,dt,go)}
let cs=0;function climb(r,d,v,dt,turn){if(rail!==r){rail=r;rs=d>0?0:r.len}cs+=(v-cs)*(1-Math.exp(-dt/220));const s0=rs;rs+=d*cs*dt/1000;const p=onRail(r,rs),k=1-Math.exp(-dt/110);pos.x+=(p[0]-pos.x)*k;pos.y+=(p[1]-pos.y)*k;pos.z+=(p[2]-pos.z)*k;spd=cs*Math.abs(d);
 if(d&&turn&&!P.size){const a=onRail(r,rs+d*.9),b=onRail(r,rs-d*.15),be=Math.atan2(a[0]-b[0],a[1]-b[1])/RAD,up=Math.atan2(a[2]-b[2],Math.hypot(a[0]-b[0],a[1]-b[1]))/RAD,back=push.f<0&&!goal?180:0;C.b+=clamp(near(be+back,C.b)*2.5,-120,120)*dt/1000;C.p+=(-4+up*.4*(back?-1:1)-C.p)*(1-Math.exp(-dt/550))}
 const h=pos.z-r.z>1.0?r.f+1:r.f;if(h!=floor){if(Live.ready(h,H.a)&&Live.ready(h,H.b)){floor=h;here=''}else{rs=s0;cs=0;need(h)}}
 if(rs<=0&&d<0||rs>=r.len&&d>0){pos.z=rs<=0?r.z:r.Z;rail=null;cs=0;const q=onRail(r,rs<=0?0:r.len);vx=vy=0;const s=settle(floor,q[0],q[1],1);if(s&&!goal){pos.x=s[0];pos.y=s[1]}}
 gone+=Math.abs(rs-s0)}
let spinV=0,wasMoving=false,lastKeep=0;function after(t,dt,go=0){gone+=go;if(gone>.74){gone=0;Sound.step(rail?'tile':SURF[here]||'tile')}if(spd>.03)wake();
 if(spinTo!==null){if(pushing()||goal||P.size)spinTo=null;else{const off=near(spinTo,C.b),k=1-Math.exp(-dt/460);spinV+=(clamp(off*2.3,-95,95)-spinV)*(1-Math.exp(-dt/170));C.b+=spinV*dt/1000;C.p+=((N[here]?.zr?9:-4)-C.p)*k;wake();if(Math.abs(off)<.4&&Math.abs(spinV)<4)spinTo=null}}else spinV=0;
 where();const moving=!!(pushing()||goal||spd>.05);if(moving!=wasMoving){wasMoving=moving;app.classList.toggle('moving',moving);if(!moving){keepPlace();plain()}}}
function keepPlace(){if(inside&&!flat&&!rail)store.set('last',spot())}
const spot=()=>({k:here,x:+pos.x.toFixed(2),y:+pos.y.toFixed(2),f:floor,b:Math.round((C.b%360+360)%360),p:Math.round(C.p)});

/* ---------- where am I ---------- */
const rects=n=>[n.r||n.zr,...(n.rr||[])].filter(Boolean),inr=(r,x,y)=>Math.hypot(Math.max(r[0]-x,0,x-r[2]),Math.max(r[1]-y,0,y-r[3]));
function roomAt(f,x,y){let b=null,d=1e9;for(const k of KEYSN){const n=N[k],r=n.r||n.zr;if(n.f!=f||!r)continue;let q=Math.min(...rects(n).map(r=>inr(r,x,y)));if(n.zr)q+=.3;if(!q)q=1e-5*(r[2]-r[0])*(r[3]-r[1]);if(q<d){d=q;b=k}}return b}
let wx0=0,wy0=0;function where(){if(here&&Math.hypot(pos.x-wx0,pos.y-wy0)<.12)return;wx0=pos.x;wy0=pos.y;const b=roomAt(floor,pos.x,pos.y);if(b&&b!=here){const of=(k,m)=>N[k]&&N[k].f==floor&&Math.min(...rects(N[k]).map(r=>inr(r,pos.x,pos.y)))<m;if(of(here,1.6)&&!of(b,.01))return;const f0=N[here]?.f;here=b;title();mini();marks();ahead(f0!==undefined&&f0!=floor)}}
function title(){if(!here)return;$('#where b').textContent=nm(N[here]);$('#where span').textContent=N[here].out&&floor==0&&here!='court'?'':L('fl'+floor);$('#where').setAttribute('aria-label',nm(N[here])+'. '+L('plan'))}

/* ---------- what to fetch next: the rooms beside you, the floor the stairs lead to, and nothing else ---------- */
const phone=matchMedia('(pointer:coarse)').matches;let busyLoad={};function need(f,loud){const hs=[...new Set([H.a,H.b,want||H.b])],key=f+hs.join('');return busyLoad[key]??=(async()=>{await Live.floor(f);await Live.full(f);for(const h of hs)await Live.hour(f,h)})().finally(()=>{delete busyLoad[key]})}
function ahead(changed){for(const[d]of DOORS[here]||[])if(N[d].f==floor)Live.mirror(d,hour()).catch?.(()=>{});
 const next=new Set;for(const[d]of DOORS[here]||[]){if(N[d].f!=floor)next.add(N[d].f);else for(const[e]of DOORS[d]||[])if(N[e].f!=floor)next.add(N[e].f)}
 (async()=>{if(next.size)await need(floor).catch(()=>{});for(const f of next)if(!Live.ready(f,H.b))try{await need(f)}catch{}if(!fading&&H.a==H.b&&!want)Live.trim([H.b])})();
 if(!goal)for(const f of[0,1,2])if(f!=floor&&(phone?!next.has(f):Math.abs(f-floor)>1))Live.drop(f)}

/* ---------- guided walks ---------- */
function begin(legs,v){if(!legs.length)return;goal={legs,v};spinTo=null;vb=vp=0;wake()}
async function route(f,x,y){const legs=[];let a=[pos.x,pos.y],g=floor;if(rail){const up=f>rail.f;legs.push({rail,dir:up?1:-1});g=up?rail.f+1:rail.f;const q=onRail(rail,up?rail.len:0);a=[q[0],q[1]]}
 for(let k=g;;k+=Math.sign(f-g)){await need(k);if(k==f)break}
 const up=f>g,memo={},leg=(g,a,b)=>memo[[g,a,b]]??=(p=>p?{p,l:len(p)}:{l:1e9})(way(g,a,b));
 const best=(g,a)=>{if(g==f){const q=leg(g,a,[x,y]);return q.p?{l:q.l,s:[{p:q.p,i:0}]}:null}let b=null;for(const r of RAIL)if(r.f==(up?g:g-1)){const s=onRail(r,up?0:r.len),e=onRail(r,up?r.len:0),q=leg(g,a,[s[0],s[1]]);if(!q.p)continue;const n=best(g+(up?1:-1),[e[0],e[1]]);if(n&&(!b||q.l+r.len+n.l<b.l))b={l:q.l+r.len+n.l,s:[{p:q.p,i:0},{rail:r,dir:up?1:-1},...n.s]}}return b};
 const b=best(g,a);return b?legs.concat(b.s):null}
let asked=0,touring=0;async function walkTo(k,quiet){const n=N[k],me=++asked;let l;const t=setTimeout(()=>me==asked&&news(L('slow')),500);try{l=await route(n.f,n.vx??n.x,n.vy??n.y)}catch{if(me==asked)fail('bad',()=>walkTo(k));return false}finally{clearTimeout(t)}if(me!=asked)return false;hush();if(!l)return goNow(k);const d=l.reduce((s,g)=>s+(g.p?len(g.p):g.rail.len),0);if(d<.4){spinTo=n.o;wake();return true}
 begin(l,clamp(d/10,1.5,3));goal.k=k;if(!quiet)news(`${L('to')} ${nm(n)} · ${L('stop')}`);return new Promise(r=>goal.done=r)}
function halt(){asked++;const g=goal;goal=null;mark.a=0;hush();g?.done?.(false)}
function arrive(){const g=goal;goal=null;hush();if(g.k&&!g.mine)spinTo=N[g.k].o;wake();g.done?.(true)}
// straight there: the light goes down, and comes up in the other room
async function goNow(k,at){halt();const me=++asked,n=at?{...at}:N[k];letgo();$('#veil').classList.add('on');const t=setTimeout(()=>news(L('slow')),1600);
 try{await Promise.all([need(n.f),wait(set.calm?60:390),Live.mirror(at?at.k&&N[at.k]?at.k:'court':k,hour())])}catch{clearTimeout(t);$('#veil').classList.remove('on');fail('bad',()=>goNow(k,at));return false}clearTimeout(t);if(me!=asked){$('#veil').classList.remove('on');return false}hush();
 rail=null;vx=vy=cs=0;spinTo=null;const s=settle(n.f,n.vx??n.x,n.vy??n.y,2)||[n.x,n.y],f0=floor;Object.assign(pos,{x:s[0],y:s[1],z:BASE[n.f]+EYE});floor=n.f;C.b=at?at.b:n.o;C.p=at?at.p:N[k].vp??(N[k].zr?9:-4);fov=0;here='';first=true;mir.b=null;where();wake();if(f0!=floor)for(const f of[0,1,2])if(f!=floor&&(phone||Math.abs(f-floor)>1))Live.drop(f);await wait(60);$('#veil').classList.remove('on');keepPlace();plain();return true}
async function tour(){const me=++touring,stops=['court','living','reception','kitchen','office','family','gallery','master','terrace'].filter(k=>N[k]);await wait(200);for(const k of stops){if(me!=touring)return;const ok=N[k].f!=floor&&0?await goNow(k):await walkTo(k);if(!ok||me!=touring){touring++;return}await wait(4200);if(me!=touring)return}}

/* ---------- fingers ---------- */
let moved=0,t0=0,tm=0,holdT=0,holding=false,stickId=null,stickAt=null;
walk.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button)return;shutMenus();show();touring++;try{walk.setPointerCapture(e.pointerId)}catch{}
 if(set.move=='stick'&&e.pointerType!='mouse'&&stickId===null&&(ar?e.clientX>W()*.55:e.clientX<W()*.45)&&e.clientY>Hh()*.35){stickId=e.pointerId;stickAt=[e.clientX,e.clientY];const s=$('#stick');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.classList.remove('off');wake();return}
 P.set(e.pointerId,[e.clientX,e.clientY]);clearTimeout(holdT);if(P.size==1){moved=0;t0=performance.now();if(set.move=='hold'&&!goal)holdT=setTimeout(()=>{if(P.size==1&&moved<7&&!goal&&!over){holding=true;navigator.vibrate?.(8);press(1,0)}},360)}else{moved=99;if(holding){holding=false;press(0,0)}}vb=vp=0;tm=performance.now();walk.classList.add('drag');spinTo=null;wake()});
walk.addEventListener('pointermove',e=>{if(e.pointerId===stickId){const x=e.clientX-stickAt[0],y=e.clientY-stickAt[1],l=Math.hypot(x,y)||1,k=Math.min(1,42/l);$('#stick').style.setProperty('--k',`${x*k}px,${y*k}px`);l<9?press(0,0):press(-y/l,x/l,clamp((l-6)/36,.3,1));return}
 const o=P.get(e.pointerId);if(!o)return;wake();const k=C.ty*2/RAD/Hh(),gap=()=>{const a=[...P.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1};
 if(P.size>1){const d0=gap();P.set(e.pointerId,[e.clientX,e.clientY]);fov=clamp((fov||base())*d0/gap(),30,base()+4);return}
 const dx=(o[0]-e.clientX)*k,dy=(e.clientY-o[1])*k,now=performance.now(),dt=Math.max(4,now-tm);tm=now;moved+=Math.abs(e.clientX-o[0])+Math.abs(e.clientY-o[1]);P.set(e.pointerId,[e.clientX,e.clientY]);C.b+=dx;C.p+=dy;if(moved>8)looked=now;const m=Math.min(1,dt/40);vb+=(clamp(dx/dt,-.35,.35)-vb)*m;vp+=(clamp(dy/dt,-.2,.2)-vp)*m});
const lift=e=>{if(e.pointerId===stickId){stickId=null;$('#stick').classList.add('off');$('#stick').style.setProperty('--k','0,0');press(0,0);return}if(!P.delete(e.pointerId))return;clearTimeout(holdT);wake();if(P.size){vb=vp=0;moved=99;return}walk.classList.remove('drag');const n=performance.now();if(holding){holding=false;press(0,0);vb=vp=0;return}if(n-tm>70||set.calm)vb=vp=0;if(moved<10&&e.type=='pointerup'&&n-t0<360)tap(e.clientX,e.clientY)};
for(const t of['pointerup','pointercancel','lostpointercapture'])walk.addEventListener(t,lift);
walk.addEventListener('wheel',e=>{e.preventDefault();wake();fov=clamp((fov||base())*Math.exp(e.deltaY*.001),30,base()+4)},{passive:false});walk.addEventListener('contextmenu',e=>e.preventDefault());
const press=(f,s,m=1)=>{if((f||s)&&(over||!inside))return;if((f||s)&&goal)halt();push.f=f;push.s=s;push.m=m;$('#step').classList.toggle('on',!!(f||s));if(f||s){spinTo=null;tipDone()}wake()};
const KEYS={ArrowUp:['f',1],KeyW:['f',1],ArrowDown:['f',-1],KeyS:['f',-1],KeyA:['s',-1],KeyD:['s',1]},TURN={ArrowLeft:-.11,ArrowRight:.11};
const keys=()=>{let f=0,s=0;for(const c in push.k){const[a,v]=KEYS[c];a=='f'?f+=v:s+=v}press(Math.sign(f),Math.sign(s))};
addEventListener('keydown',e=>{if(e.key=='Escape'){if(!$('#menu').classList.contains('shut')||!$('#hours').classList.contains('shut'))return shutMenus();if(app.classList.contains('bare'))return bare(false);if(over)return sel?pick(null):plan(false);if(goal)return halt();return}
 if(!inside||e.ctrlKey||e.metaKey||e.altKey||e.repeat&&!KEYS[e.code]&&!TURN[e.code])return;
 if(e.code=='KeyM')return plan(!over);if(over||flat)return;
 if(KEYS[e.code]){push.k[e.code]=1;keys();e.preventDefault()}else if(TURN[e.code]){vb=TURN[e.code];looked=performance.now();spinTo=null;wake();e.preventDefault()}
 else if(e.code=='KeyH')bare(!app.classList.contains('bare'));else if(e.code=='KeyV')$('#snd').click();else if(e.code=='KeyT')setHour(TODS[(TODS.indexOf(want||hour())+1)%TODS.length])});
addEventListener('keyup',e=>{if(push.k[e.code]){delete push.k[e.code];keys()}});const letgo=()=>{push.k={};holding=false;clearTimeout(holdT);press(0,0);knob(0,0)};addEventListener('blur',letgo);document.addEventListener('visibilitychange',()=>{letgo();keepPlace()});
const knob=(x,y)=>$('#step').style.setProperty('--k',`${x}px,${y}px`);
{const b=$('#step');let o=null;b.addEventListener('pointerdown',e=>{e.preventDefault();touring++;show();try{b.setPointerCapture(e.pointerId)}catch{}o=[e.clientX,e.clientY];press(1,0)});
 b.addEventListener('pointermove',e=>{if(!o)return;const x=e.clientX-o[0],y=e.clientY-o[1],l=Math.hypot(x,y),k=Math.min(1,20/(l||1));if(l<14)return press(1,0),knob(0,0);knob(x*k,y*k);press(-y/l,x/l)});
 const up=()=>{if(!o)return;o=null;letgo()};for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,up);b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});b.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();press(1,0)}});b.addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter')press(0,0)})}
// a tap on the floor walks to that spot; a tap while walking stops
function tap(x,y){if(app.classList.contains('bare'))return bare(false);if(goal)return halt();if(rail||!nav(floor))return;const w=W(),h=Hh(),B=Live.basis(C),u=(x/w*2-1)*C.tx,v=(1-y/h*2)*C.ty,d=[0,1,2].map(i=>B.f[i]+B.r[i]*u+B.u[i]*v),l=Math.hypot(d[0],d[1]);if(d[2]>-.02)return;let r=Math.min(-EYE/d[2]*l,14);const n=nav(floor),q=[pos.x+d[0]/l*r,pos.y+d[1]/l*r],s=settle(floor,q[0],q[1],1.2);
 let e=s;if(!e)for(let k=r;k>.6;k-=.1){const X=pos.x+d[0]/l*k,Y=pos.y+d[1]/l*k;if(free(n,X,Y)){e=[X,Y];break}}if(!e)return;const p=way(floor,[pos.x,pos.y],e);if(!p||len(p)<.35||len(p)>r*3+4)return;begin([{p,i:0}],1.9);Object.assign(mark,{x:e[0],y:e[1],z:BASE[floor]+.03,a:1});tipDone()}

/* ---------- names on the doorways ---------- */
// a ray over the walls decides whether a doorway is really in sight
const BITS=WALLS.map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))),solid=(f,x,y)=>{const i=Math.floor((x+.5)*10),j=Math.floor((y+.5)*10);if(i<0||j<0||i>249||j>211)return false;const k=j*250+i;return BITS[f][k>>3]>>(7-(k&7))&1};
function seen(x,y){const d=Math.hypot(x-pos.x,y-pos.y),n=Math.ceil((d-.25)/.08);for(let i=1;i<n;i++){const k=i*.08/d;if(solid(floor,pos.x+(x-pos.x)*k,pos.y+(y-pos.y)*k))return false}return true}
let M=[];const doorName=(from,k)=>{const m=N[k];if(m.f!=floor)return m.f>floor?L(m.f==2?'roof':'up'):L('down');if(/^a\w*living/.test(k)&&/^a/.test(from))return ar?'المعيشة':'Living room';return short(m)};
function marks(){const box=$('#marks');M=(DOORS[here]||[]).map(([k,x,y,z])=>{const e=el('button','mark');e.append(el('i'),el('span','',doorName(here,k)));e.setAttribute('aria-label',`${L('walkto')}: ${nm(N[k])}`);e.onclick=()=>{touring++;walkTo(k)};return{k,x,y,z,e,a:0}});box.replaceChildren(...M.map(m=>m.e))}
function follow(t){mini2();if(set.move=='btn'||!set.names||app.classList.contains('moving')||app.classList.contains('bare')){if(M.some(m=>m.a)){for(const m of M){m.a=0;m.e.style.opacity=0;m.e.style.pointerEvents='none'}}return}
 const w=W(),h=Hh(),put=[];for(const m of M){const[x,y,f]=proj(m.x,m.y,m.z),d=Math.hypot(m.x-pos.x,m.y-pos.y);m.px=x;m.py=y;m.ok=f>.35&&d>.55&&d<9&&x>30&&x<w-30&&y>70&&y<h-96&&(N[m.k].f!=floor||seen(m.x,m.y));m.c=Math.hypot((x-w/2)/w,(y-h/2)/h*.5)}
 for(const m of[...M].sort((a,b)=>a.c-b.c)){let on=m.ok&&!put.some(p=>Math.abs(p.px-m.px)<46&&Math.abs(p.py-m.py)<46),full=on&&m.c<.46&&!put.some(p=>p.full&&Math.abs(p.px-m.px)<92&&Math.abs(p.py-m.py)<34);if(on){m.full=full;put.push(m)}const a=on?1:0;if(a!=m.a){m.a=a;m.e.style.opacity=a;m.e.style.pointerEvents=a?'':'none'}if(on){m.e.style.transform=`translate3d(${m.px.toFixed(1)}px,${m.py.toFixed(1)}px,0)`;m.e.classList.toggle('full',full)}}}
// the same choices as plain buttons, for whoever prefers them
function plain(){const b=$('#plain');b.hidden=set.move!='btn';app.classList.toggle('big',set.move=='btn');if(b.hidden||!here)return;b.replaceChildren(...(DOORS[here]||[]).slice(0,4).map(([k])=>{const e=el('button');const d=N[k].f!=floor;e.innerHTML=icon(d?'up':'ahead');if(!d){const r=near(Math.atan2(N[k].x-pos.x,N[k].y-pos.y)/RAD,C.b);e.firstChild.style.transform=`rotate(${r}deg)`}else if(N[k].f<floor)e.firstChild.style.transform='scaleY(-1)';e.append(doorName(here,k));e.onclick=()=>walkTo(k);return e}))}

/* ---------- the small plan in the corner ---------- */
let mapY=-.4;function mini(){$('#mw').setAttribute('d',PLAN[floor]);$('#mr').innerHTML=N[here]?.r?rects(N[here]).map(r=>`<rect class="on" x="${r[0]}" y="${20.4-r[3]}" width="${r[2]-r[0]}" height="${r[3]-r[1]}"/>`).join(''):''}
function mini2(){const y=20.4-pos.y,a=Math.min(36,Math.atan(C.tx)/RAD),e=s=>{const r=(C.b+s)*RAD;return`${(pos.x+Math.sin(r)*4.6).toFixed(2)} ${(y-Math.cos(r)*4.6).toFixed(2)}`};$('#mc').setAttribute('d',`M${pos.x.toFixed(2)} ${y.toFixed(2)}L${e(-a)}A4.6 4.6 0 0 1 ${e(a)}Z`);$('#me').setAttribute('cx',pos.x.toFixed(2));$('#me').setAttribute('cy',y.toFixed(2))}

/* ---------- time of day ---------- */
let want=null,turnNo=0;async function setHour(k,quick){if(k==(want||hour())&&!fading)return;const me=++turnNo;want=k;hours();const t=setTimeout(()=>me==turnNo&&news(L('slow')),700);
 try{await Promise.all([Live.sky(k),flat?0:Live.hour(floor,k)]);}catch{clearTimeout(t);if(me!=turnNo)return;want=null;hours();return fail('bad',()=>setHour(k))}clearTimeout(t);if(me!=turnNo)return;hush();store.set('tod',k);Live.mirror(mir.b||'court',k);
 if(H.m>.5)H.a=H.b;H.m=0;H.b=k;fading=true;await play(quick||set.calm?1:1700,q=>{if(me!=turnNo)return;H.m=soft(q);wake();tone()});if(me!=turnNo)return;H.a=H.b=k;H.m=0;want=null;fading=false;wake();hours();Live.trim([k]);ahead()}
function hours(){const k=want||hour();$('#sun').innerHTML=icon(k);$('#sun').setAttribute('aria-label',`${L('time')}: ${L(k)}`);$('#hours').replaceChildren(...TODS.map(t=>{const b=el('button','item');b.innerHTML=icon(t);b.append(L(t));b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',t==k);b.onclick=()=>{shutMenus();setHour(t)};return b}))}
$('#sun').onclick=()=>{const o=$('#hours').classList.contains('shut');shutMenus();if(o){$('#hours').classList.remove('shut');$('#sun').setAttribute('aria-expanded',true)}};

/* ---------- news, and what to do when something fails ---------- */
let sayT=0,tipOn=false;function news(t,ms=0,act){const s=$('#say'),b=s.lastChild;clearTimeout(sayT);s.firstChild.textContent=t;b.hidden=!act;s.classList.toggle('hard',!!act);if(act){b.textContent=act[0];b.onclick=()=>{hush();act[1]()}}s.classList.remove('off');tipOn=false;if(ms)sayT=setTimeout(hush,ms)}
function hush(){clearTimeout(sayT);$('#say').classList.add('off');tipOn=false}
const fail=(k,fn)=>news(L(k),0,[L('again'),fn]);
function tipDone(){if(tipOn){tipOn=false;setTimeout(()=>{if(!goal)hush()},900)}}

/* ---------- the interface steps back when it is not needed ---------- */
let restT=0;function show(){app.classList.remove('rest');clearTimeout(restT);restT=setTimeout(()=>{if(inside&&!over&&!flat&&$('#menu').classList.contains('shut')&&$('#hours').classList.contains('shut')&&$('#say').classList.contains('off'))app.classList.add('rest');else show()},6500)}
for(const t of['pointerdown','keydown','focusin'])addEventListener(t,show,{passive:true});addEventListener('pointermove',e=>{if(e.pointerType=='mouse')show()},{passive:true});
function shutMenus(){for(const[m,b]of[['#menu','#more'],['#hours','#sun']]){$(m).classList.add('shut');$(b).setAttribute('aria-expanded',false)}}
function bare(on){app.classList.toggle('bare',on);const s=$('#snap');s.hidden=!on;shutMenus();if(on){s.replaceChildren();const b=el('button','act',L('save'));b.style.cssText='flex:none;background:var(--ivory);color:var(--espresso)';b.onclick=snap;const c=el('button','ic lift');c.innerHTML=icon('x');c.setAttribute('aria-label',L('close'));c.onclick=()=>bare(false);s.append(b,c)}wake()}
async function snap(){const k=Q.k;const w0=cv.width,h0=cv.height,sc=Live.scale,d=phone?Math.min(2.5,1700/Math.max(W(),Hh())):Math.min(3,2400/Math.max(W(),Hh()));cv.width=W()*d;cv.height=Hh()*d;Live.scale=1;first=true;for(let i=0;i<2;i++)paint(16);const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.93));cv.width=w0;cv.height=h0;Live.scale=sc;wake();if(!blob)return;const f=new File([blob],'baghdad-house.jpg',{type:'image/jpeg'});try{if(navigator.canShare?.({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name=='AbortError')return}const a=el('a');a.href=URL.createObjectURL(blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}
async function shareView(){const s=spot(),u=`${location.origin}${location.pathname}?${ar?'ar':'en'}#${[s.k,s.x,s.y,s.b,s.p,hour()].join(',')}`;try{if(navigator.share)return await navigator.share({title:'بيت بغدادي',url:u})}catch(e){if(e.name=='AbortError')return}try{await navigator.clipboard.writeText(u);news(L('copied'),2200)}catch{prompt('',u)}}

/* ---------- the menu ---------- */
function menu(){const m=$('#menu'),it=(ic,k,fn,o={})=>{const b=el('button','item');b.innerHTML=icon(ic);b.append(L(k));b.setAttribute('role',o.on===undefined?'menuitem':'menuitemcheckbox');if(o.on!==undefined){b.classList.add('tog');b.setAttribute('aria-checked',o.on);b.append(el('i','sw'))}if(o.key)b.append(el('kbd','',o.key));b.onclick=fn;return b},seg=(t,k,opts)=>{const d=el('div','pick');d.append(el('p','',L(t)));const s=el('div','seg');for(const[v,n]of opts){const b=el('button','',L(n));b.setAttribute('aria-pressed',set[k]==v);b.onclick=()=>{keep(k,v);if(k=='q'){weak=0;store.set('weak',0);Q.reset()}plain();menu();wake()};s.append(b)}d.append(s);return d};
 m.replaceChildren(it('lang','lang',()=>{ar=!ar;store.set('ar',ar);words();menu()}),el('hr'),it('tour','tour',()=>{shutMenus();tour()}),it('share','share',()=>{shutMenus();shareView()}),it('cam','photo',()=>bare(true),{key:'H'}),it('gate','home',()=>{shutMenus();goNow('street')}),...(document.fullscreenEnabled?[it('full','full',()=>{shutMenus();document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})})]:[]),el('hr'),
  seg('move','move',[['hold','hold'],['stick','stick'],['btn','btn']]),it('tag','names',()=>{keep('names',!set.names);menu()},{on:set.names}),it('calm','calm',()=>{keep('calm',!set.calm);app.classList.toggle('calm',set.calm);menu()},{on:set.calm}),seg('qual','q',[['auto','auto'],['low','low'],['mid','mid'],['high','high'],['max','max']]),el('small','',L('credit')))}
$('#more').onclick=()=>{const o=$('#menu').classList.contains('shut');shutMenus();if(o){menu();$('#menu').classList.remove('shut');$('#more').setAttribute('aria-expanded',true)}};

/* ================= the plan: a model of the house on a table ================= */
const OUT=[['street','Street','الشارع',2,.5],['corner','Corner','الركن',2,.55],['side','Side','الجانب',2,.42],['aerial','From above','من فوق',1,.35]];
const stage=$('#stage');let view='0',shot=0,mode='model',sel=null,cam={x:0,y:0,z:1},pf=0,min=1,IW=2000,IH=1860,vel=[0,0],photo=null,peek=0;const pts=new Map();
const flr=()=>+view||0,isOut=()=>view=='out';
// one canvas the size of the screen carries the whole plan. pictures are kept small, let go when the plan closes, and a large one is fetched only for a floor you zoom into
const TC={"00":[171,155,140],"01":[27,32,38],"10":[189,171,154],"11":[28,30,35],"20":[189,171,154],"21":[27,30,34]},tcv=el('canvas');stage.append(tcv);const pics={};let sharp=null,sharpT=0,drawQ=0,shutT=0;
const ver=()=>'?'+(window.VER||0),night=()=>hour()=='n'?1:0;
async function load(u){const r=await fetch(u+ver());if(!r.ok)throw Error(u);const b=await r.blob();try{return await createImageBitmap(b)}catch{const i=new Image(),l=URL.createObjectURL(b);try{await new Promise((ok,no)=>{i.onload=ok;i.onerror=()=>no(Error(u));i.src=l})}finally{URL.revokeObjectURL(l)}return i}}
const pic=u=>{const o=pics[u];if(o)return o.p;const q=pics[u]={i:null};q.p=load(u).then(i=>{if(pics[u]!==q){i.close?.();return i}return q.i=i},e=>{if(pics[u]===q)delete pics[u];throw e});return q.p};
const toss=u=>{const o=pics[u];if(!o)return;delete pics[u];o.i?.close?.()};
const small=(f,t=night())=>`i/plan${f}${t}s.webp`,large=(f,t=night())=>`i/plan${f}${t}.webp`;
function clear(){clearTimeout(sharpT);sharp=null;for(const u in pics)toss(u);photo=null;ops={};tcv.width=tcv.height=0}
// keep only what can be on the screen: the floors of this hour, or the one photograph
function tidy(keep){for(const u in pics)if(!keep.includes(u))toss(u);if(sharp&&!pics[sharp])sharp=null}
// ground coordinates to the picture of a floor and back: one perspective for each picture, a plain scale for the drawing
const SC=78,OX=1,OY=21.5;const toPic=(f,x,y)=>{if(mode=='draw')return[(x+OX)*SC,(OY-y)*SC];const h=HOMO[f],w=h[6]*x+h[7]*y+1;return[(h[0]*x+h[1]*y+h[2])/w*IW,(h[3]*x+h[4]*y+h[5])/w*IH]};
const toLand=(f,u,v)=>{if(mode=='draw')return[u/SC-OX,OY-v/SC];const h=HOMO[f];u/=IW;v/=IH;const a=h[0]-u*h[6],b=h[1]-u*h[7],c=h[3]-v*h[6],d=h[4]-v*h[7],e=u-h[2],g=v-h[5],D=a*d-b*c;return[(e*d-b*g)/D,(a*g-e*c)/D]};
const BB=f=>{const p=f==0?[[-.2,-1.9],[25.6,-1.9],[25.6,10.3],[12,20.5],[-.2,20.5]].map(q=>toPic(f,...q)):[[-.2,-.3],[24,-.3],[24,10.3],[12,20.5],[-.2,20.5]].map(q=>toPic(f,...q)),x=p.map(q=>q[0]),y=p.map(q=>q[1]);const y0=Math.min(...y),y1=Math.max(...y),t=mode=='model'?(y1-y0)*.04:0;return{x0:Math.min(...x),x1:Math.max(...x),y0:y0-t,y1}};
// the free part of the screen is whatever the panels, measured where they really are, leave over
function area(){const r=stage.getBoundingClientRect(),a={l:0,t:0,r:r.width,b:r.height};for(const s of['#pb','#pt']){const e=$(s),q=(s=='#pt'?$('#px'):e).getBoundingClientRect();if(!q.width)continue;const w=a.r-a.l,h=a.b-a.t,cut=[['t',q.bottom,(q.bottom-a.t)*w],['b',q.top,(a.b-q.top)*w],['l',q.right,(q.right-a.l)*h],['r',q.left,(a.r-q.left)*h]].filter(c=>c[2]>0).sort((x,y)=>x[2]-y[2])[0];if(!cut)continue;const[k,v]=cut;a[k]=k=='t'||k=='l'?Math.max(a[k],v+4):Math.min(a[k],v-4)}return a}
function fit(ms=0){const a=area();if(isOut()){if(!photo)return;min=Math.max(a0().w/photo.w,a0().h/photo.h);const t={z:min,x:(a0().w-photo.w*min)*OUT[shot][4],y:(a0().h-photo.h*min)/2};return glideTo(t,ms)}
 const b=BB(flr()),w=b.x1-b.x0,h=b.y1-b.y0;min=Math.min((a.r-a.l)/w*.965,(a.b-a.t)/h*.965);peek=0;return glideTo({z:min,x:(a.l+a.r)/2-(b.x0+b.x1)/2*min,y:(a.t+a.b)/2-(b.y0+b.y1)/2*min},ms)}
const a0=()=>({w:stage.clientWidth,h:stage.clientHeight});let gl0=0;
function glideTo(t,ms){const me=++gl0,s={...cam};if(!ms||set.calm){cam=t;place();return Promise.resolve()}return play(ms,q=>{if(me!=gl0)return;const e=soft(q);const z=s.z*Math.pow(t.z/s.z,e),k=Math.abs(t.z-s.z)<1e-6?e:(z-s.z)/(t.z-s.z);cam={z,x:lerp(s.x,t.x,k),y:lerp(s.y,t.y,k)};place()})}
function bound(){const a=area();if(isOut()){const{w,h}=a0();cam.x=clamp(cam.x,w-photo.w*cam.z,0);cam.y=clamp(cam.y,h-photo.h*cam.z,0);return}const b=BB(flr()),x0=b.x0*cam.z,x1=b.x1*cam.z,y0=b.y0*cam.z,y1=b.y1*cam.z,m=.45;const cx=(a.l+a.r)/2,cy=(a.t+a.b)/2;cam.x=clamp(cam.x,Math.min(cx,a.r-(a.r-a.l)*(1-m))-x1,Math.max(cx,a.l+(a.r-a.l)*(1-m))-x0);cam.y=clamp(cam.y,Math.min(cy,a.b-(a.b-a.t)*(1-m))-y1,Math.max(cy,a.t+(a.b-a.t)*(1-m))-y0)}
const gapY=()=>{const b=BB(flr());return(b.y1-b.y0)*(mode=='model'?.93:1.06)};
function place(){if(!over||isOut()&&!photo)return;bound();if(!drawQ)drawQ=requestAnimationFrame(draw);overlay();
 if(mode=='model'&&!isOut()){clearTimeout(sharpT);sharpT=setTimeout(finer,260)}}
const tdpr=()=>Math.min(2,devicePixelRatio||1);
// when a floor is shown larger than its small picture, its large one takes over, one at a time
async function finer(){if(!over||isOut()||mode!='model'||cam.z*IW*tdpr()<1400*1.2)return;const u=large(flr());if(sharp==u)return;try{await pic(u)}catch{return}if(!over||isOut()||u!=large(flr()))return toss(u);if(sharp&&sharp!=u)toss(sharp);sharp=u;place()}
function draw(){drawQ=0;if(!over)return;const{w,h}=a0(),d=tdpr(),cw=Math.round(w*d),ch=Math.round(h*d);if(tcv.width!=cw||tcv.height!=ch){tcv.width=cw;tcv.height=ch}const g=tcv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.imageSmoothingQuality='high';
 if(photo){for(const p of[photo.from,photo]){if(!p?.i)continue;g.globalAlpha=p.a;const c=p==photo?cam:p.c;g.setTransform(d*c.z,0,0,d*c.z,d*c.x,d*c.y);g.drawImage(p.i,0,0,p.w,p.h)}g.globalAlpha=1;return}
 // the floors hang above one another; the ones next door show a little where the screen has room for them
 const G=gapY(),zoomed=clamp((cam.z/min-1.02)/.25,0,1),fs=[0,1,2].sort((a,b)=>Math.abs(pf-b)-Math.abs(pf-a));
 for(const f of fs){const q=pf-f,o=Math.abs(q)<.02?1:Math.abs(q)<1?lerp(1,peek?.30*(1-zoomed):0,Math.abs(q)):peek?.30*(1-zoomed)*clamp(2-Math.abs(q),0,1):0;if(o<.01)continue;g.globalAlpha=o;g.setTransform(d*cam.z,0,0,d*cam.z,d*cam.x,d*(cam.y+q*G*cam.z));
  if(mode=='draw')for(const[p,fill,line,lw]of ops[f]??=drawing(f)){if(fill){g.fillStyle=fill;g.fill(p,'evenodd')}if(line){g.strokeStyle=line;g.lineWidth=lw;g.stroke(p)}}
  else{const i=pics[large(f)]?.i||pics[small(f)]?.i||pics[small(f,1-night())]?.i;if(i)g.drawImage(i,0,0,IW,IH)}}g.globalAlpha=1}
async function dress(f){if(mode=='model')await pic(small(f))}
// the table under the model takes its colour from the picture's own edge; the lettering answers it
function table(){const p=$('#plan');p.classList.toggle('ink',mode=='draw'&&!isOut());if(isOut()){p.style.backgroundColor='#1d1511';p.classList.remove('light');return}const c=mode=='draw'?[236,226,208]:TC[''+flr()+night()];p.style.backgroundColor=`rgb(${c})`;p.classList.toggle('light',c[0]*.3+c[1]*.6+c[2]*.1>118)}
// a clean drawing from the same measured walls
let ops={};function drawing(f){const o=[],X=x=>(x+OX)*SC,Y=y=>(OY-y)*SC,box=r=>{const p=new Path2D;p.rect(X(r[0]),Y(r[3]),(r[2]-r[0])*SC,(r[3]-r[1])*SC);return p},line=l=>{const p=new Path2D;l.forEach(([x,y],i)=>i?p.lineTo(X(x),Y(y)):p.moveTo(X(x),Y(y)));return p};
 if(f==0)o.push([line([[-4,-.3],[24.1,-.3],[24.1,24],[26.3,24],[26.3,-2.4],[-4,-2.4]]),'#ddd2bd']);
 for(const k of KEYSN){const n=N[k];if(n.f!=f||!n.r)continue;for(const r of[n.r,...n.rr||[]])o.push([box(r),/^a|^sst/.test(k)?'#e3dcc8':'#f6efe0'])}
 for(const v of VOIDS[f])o.push([box(v),'#cfdad2','#7c8f8a',2],[line([[v[0],v[1]],[v[2],v[3]]]),0,'#7c8f8a',2],[line([[v[0],v[3]],[v[2],v[1]]]),0,'#7c8f8a',2]);
 for(const q of RAIL)if(q.f==f||q.f==f-1){for(let s=.5;s<q.len;s+=.3){const a=onRail(q,s),b=onRail(q,s+.05),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*.5,ny=(b[0]-a[0])/l*.5;if(a[2]>q.z+.05&&a[2]<q.Z-.05)o.push([line([[a[0]-nx,a[1]-ny],[a[0]+nx,a[1]+ny]]),0,'#8d7a66',2])}if(q.f==f)o.push([line(q.p.filter((_,i)=>i%2==0)),0,'#a5552c',2.5])}
 const w=new Path2D;w.addPath(new Path2D(PLAN[f]),new DOMMatrix([SC,0,0,SC,OX*SC,(OY-20.4)*SC]));o.push([w,'#3a2b21']);return o}
/* outlines, the visitor and the names are laid over in screen units, so they stay crisp at any zoom */
let labs=[];function names(){const box=$('#labs');if(isOut()){labs=[];box.replaceChildren();return}const f=flr();labs=ROOMS[f].map((r,i)=>({k:r.k,n:N[r.k]})).filter((q,i,a)=>q.n?.r&&a.findIndex(z=>z.k==q.k)==i).map(q=>({k:q.k,x:(q.n.r[0]+q.n.r[2])/2,y:(q.n.r[1]+q.n.r[3])/2,t:short(q.n),w:q.n.r[2]-q.n.r[0],rank:RANK.indexOf(q.k)})).concat(VOIDS[f].map(v=>({x:(v[0]+v[2])/2,y:(v[1]+v[3])/2,t:v[0]==.12&&v[1]==6.13?short(N.court):L('wells'),w:v[2]-v[0],rank:200,v:1}))).concat(f==0?[{x:9,y:-1.25,t:nm({n:'Street',a:'الشارع'}),w:9,rank:190,v:1},{x:25.1,y:3.6,t:nm({n:'Street',a:'شارع'}),w:9,rank:190,v:1}]:[]);labs.sort((a,b)=>(b.k==here&&b.k!=null)-(a.k==here&&a.k!=null)||a.rank-b.rank);for(const q of labs){q.e=el('span','lab'+(q.v?' void':q.k==here&&!flat?' me':''),q.t)}box.replaceChildren(...labs.map(q=>q.e));for(const q of labs){q.W=q.e.offsetWidth;q.H=q.e.offsetHeight}overlay()}
const scr=(f,x,y)=>{const[u,v]=toPic(f,x,y);return[cam.x+u*cam.z,cam.y+v*cam.z]};
const quad=(f,r)=>{const o=[];for(const[x,y]of[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])o.push(scr(f,x,y).map(v=>v.toFixed(1)).join(' '));return'M'+o.join('L')+'Z'};
function overlay(){const ink=$('#ink');if(isOut()||Math.abs(pf-flr())>.02){ink.innerHTML='';for(const q of labs)q.e.style.opacity=0;return}const f=flr();let s='';if(here&&N[here].f==f&&N[here].r&&!flat&&sel!=here)s+=`<path class="here" d="${rects(N[here]).map(r=>quad(f,r)).join('')}"/>`;if(sel&&N[sel]?.r)s+=`<path class="pick" d="${rects(N[sel]).map(r=>quad(f,r)).join('')}"/>`;let you=null;
 if(floor==f&&!flat&&inside){const[x,y]=you=scr(f,Math.min(pos.x,25.6),Math.max(pos.y,-1.7)),R=clamp(cam.z/min*16,16,30),p=a=>{const r=(C.b+a)*RAD,q=scr(f,Math.min(pos.x,25.6)+Math.sin(r),Math.max(pos.y,-1.7)+Math.cos(r)),l=Math.hypot(q[0]-x,q[1]-y)||1;return[x+(q[0]-x)/l*R*1.9,y+(q[1]-y)/l*R*1.9]},a=p(-30),m=p(0),b=p(30);s+=`<path class="cone" d="M${x} ${y}L${a}Q${[2*m[0]-(a[0]+b[0])/2,2*m[1]-(a[1]+b[1])/2]} ${b}Z"/><circle class="you" cx="${x}" cy="${y}" r="7"/>`}ink.innerHTML=s;
 const a=area(),W0=a0().w,put=you?[[you[0]-13,you[1]-13,26,26]]:[];for(const q of labs){const[x,y]=scr(f,q.x,q.y),X=x-q.W/2,Y=y-q.H/2,wide=Math.hypot(scr(f,q.x+q.w/2,q.y)[0]-x)*2;let on=(q.k==here&&!flat||q.k==sel&&sel||wide>q.W*(q.rank<12?.8:1.05))&&X>2&&X+q.W<W0-2&&Y>a.t-4&&Y+q.H<a.b+2&&!put.some(r=>X<r[0]+r[2]+3&&X+q.W+3>r[0]&&Y<r[1]+r[3]+2&&Y+q.H+2>r[1]);if(q.k==here&&!flat&&you){const Y2=you[1]+16;if(Y2+q.H<a.b){on=true;put.push([you[0]-q.W/2,Y2,q.W,q.H]);q.e.style.transform=`translate3d(${you[0]-q.W/2}px,${Y2}px,0)`;q.e.style.opacity=1;continue}}if(on)put.push([X,Y,q.W,q.H]);q.e.style.opacity=on?(q.v?.8:1):0;if(on)q.e.style.transform=`translate3d(${X}px,${Y}px,0)`}
 $('#fitb').style.visibility=Math.abs(cam.z/min-1)>.06?'visible':'hidden'}
const sizeOf=k=>{const r=N[k].r;if(!r||N[k].rr)return'';const a=(r[2]-r[0]).toFixed(1),b=(r[3]-r[1]).toFixed(1);return ar?`${b} × ${a} م`:`${b} × ${a} m`};
async function pick(k){sel=k;const c=$('#card');$('#list').classList.add('shut');if(!k){c.classList.add('shut');return overlay()}const n=N[k],me=k==here&&!flat;c.replaceChildren();const still=STILLS.includes(k);if(flat&&still){const i=new Image();i.src=`i/r_${k}.webp`;i.alt='';c.append(i)}c.append(el('h3','disp',nm(n)));const p=el('p','',[L('fl'+n.f),/^a|^sst/.test(k)?L('apt'):null,k.startsWith('sst')?null:sizeOf(k)].filter(Boolean).join(' · '));p.dir=ar?'rtl':'ltr';c.append(p);
 if(!flat){const r=el('div','row');if(me){const b=el('button','act',L('here'));b.onclick=()=>plan(false);r.append(b)}else{const a=el('button','act',L('walkto')),b=el('button','act alt',L('goto'));a.onclick=()=>{plan(false);touring++;walkTo(k)};b.onclick=()=>{plan(false);touring++;goNow(k)};r.append(a,b)}c.append(r)}c.classList.remove('shut');overlay();
 // bring the room out from under the card
 if(n.r){const q=c.getBoundingClientRect(),[x,y]=scr(n.f,(n.r[0]+n.r[2])/2,(n.r[1]+n.r[3])/2);if(x>q.left-10&&x<q.right+10&&y>q.top-24)glideTo({...cam,y:cam.y-(y-q.top+70)},300)}}
const STILLS=window.STILLSET||[];
function bar(){document.querySelectorAll('#pb [data-v]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v==view);b.textContent=L(b.dataset.v=='out'?'out':'f'+b.dataset.v)});$('#how').innerHTML=icon(mode=='model'?'draw':'model');$('#how').setAttribute('aria-label',L(mode=='model'?'draw':'model'));$('#how').title=L(mode=='model'?'draw':'model');$('#idx').innerHTML=icon('list');$('#idx').setAttribute('aria-label',L('index'));$('#fitb').innerHTML=icon('fit');$('#fitb').setAttribute('aria-label',L('fit'));for(const b of['#how','#idx'])$(b).style.display=isOut()?'none':'';$('#fitb').style.display=isOut()?'none':'';$('#pb u').style.display=isOut()?'none':'';$('#px').innerHTML=icon(flat?'fit':'x');$('#px').hidden=flat;$('#px').setAttribute('aria-label',L('close'));
 $('#pname').textContent=isOut()?nm({n:'Outside',a:'من برّه'}):L('fl'+flr());const s=$('#shots');s.hidden=!isOut();if(isOut())s.replaceChildren(...OUT.map((q,i)=>{const b=el('button','',q[ar?2:1]);b.setAttribute('aria-pressed',i==shot);b.onclick=()=>{shot=i;go2('out')};return b}))}
let tok=0;async function go2(v){const old=view,me=++tok;view=v;pick(null);bar();$('#list').classList.add('shut');
 try{if(v=='out'){table();names();overlay();const k=OUT[shot],u=`i/${k[0]}${night()&&k[3]>1?1:0}.jpg`,i=await pic(u);if(me!=tok||!over)return;const o=photo;photo={i,u,w:i.width,h:i.height,a:0,from:o&&{i:o.i,w:o.w,h:o.h,a:1,c:{...cam}}};const p=photo;fit();await play(set.calm?1:380,q=>{p.a=soft(q);place()});if(me!=tok)return;p.from=null;p.a=1;tidy([u]);place();return}
  const f=+v;if(mode=='model'){IW=2800;IH=2604}else{IW=2000;IH=1760}await dress(f);if(me!=tok||!over)return;photo=null;table();names();
  if(old=='out'||old===v||!over2){pf=f;over2=true;fit();names()}else{const p0=pf;cam.z=Math.max(cam.z,min);fit(460);await play(set.calm?1:460,q=>{if(me!=tok)return;pf=lerp(p0,f,soft(q));place()});if(me!=tok)return;pf=f;names();place()}
  tidy(mode=='model'?[small(f),large(f)]:[])}
 catch(e){if(me==tok)fail('bad',()=>go2(v))}}
let over2=false;
function tone(){if(!over||isOut())return;if(mode=='model')dress(flr()).then(()=>{table();tidy([small(flr()),large(flr())]);place()}).catch(()=>{})}
function plan(on,v){if(on==over)return;over=on;shutMenus();clearTimeout(shutT);if(!on)shutT=setTimeout(clear,480);$('#plan').classList.toggle('on',on);$('#plan').setAttribute('aria-hidden',!on);for(const e of[walk,$('#top'),$('#foot'),$('#marks'),$('#plain')])e.inert=on;if(on){letgo();halt();hush();over2=false;sel=null;$('#card').classList.add('shut');go2(v??String(floor));$('#stage').focus({preventScroll:true})}else{wake();show();walk.focus({preventScroll:true})}}
$('#map').onclick=$('#where').onclick=()=>{touring++;plan(true)};$('#px').onclick=()=>plan(false);
document.querySelectorAll('#pb [data-v]').forEach(b=>b.onclick=()=>b.dataset.v==view?fit(320):go2(b.dataset.v));
$('#how').onclick=()=>{mode=mode=='model'?'draw':'model';over2=false;go2(view)};$('#fitb').onclick=()=>fit(320);
$('#idx').onclick=()=>{const l=$('#list'),o=l.classList.contains('shut');pick(null);if(!o)return l.classList.add('shut');l.replaceChildren(...RANK.filter(k=>N[k]?.f==flr()).map(k=>{const b=el('button','item',nm(N[k]));b.onclick=()=>pick(k);return b}));l.classList.remove('shut')};
function touch(x,y){if(isOut())return;const[u,v]=[(x-cam.x)/cam.z,(y-cam.y)/cam.z],f=flr(),[X,Y]=toLand(f,u,v);for(const q of VOIDS[f])if(X>q[0]&&X<q[2]&&Y>q[1]&&Y<q[3]){pick(null);return news(L(f&&q[0]==.12&&q[1]==6.13?'void':'well'),2400)}
 let b=null,d=.35;for(const k of KEYSN){const r=N[k].r;if(N[k].f!=f||!r)continue;let q=Math.min(...rects(N[k]).map(r=>inr(r,X,Y)));if(!q)q=-1/((r[2]-r[0])*(r[3]-r[1]));if(q<d){d=q;b=k}}
 if(!b&&peek){const g=gapY()*cam.z,c=BB(f),top=cam.y+c.y0*cam.z,bot=cam.y+c.y1*cam.z;if(y<top-8&&f<2)return go2(String(f+1));if(y>bot+8&&f>0)return go2(String(f-1))}pick(b==sel?null:b)}
let mv=0,lt=0,pick1=0;const zoomAt=(x,y,k)=>{const z=clamp(cam.z*k,min*.92,Math.max(min*4.5,isOut()?min*3:0));k=z/cam.z;cam.x=x-(x-cam.x)*k;cam.y=y-(y-cam.y)*k;cam.z=z;place()};
stage.addEventListener('pointerdown',e=>{gl0++;stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1)mv=0;vel=[0,0];stage.classList.add('drag')});
stage.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(pts.size==1){cam.x+=dx;cam.y+=dy;vel=[dx,dy];mv+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);place()}else{const m=a=>[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])],a=m([...pts.values()]);pts.set(e.pointerId,[e.clientX,e.clientY]);const b=m([...pts.values()]);cam.x+=b[0]-a[0];cam.y+=b[1]-a[1];mv=99;zoomAt(b[0],b[1],b[2]/(a[2]||1))}});
const up=e=>{if(!pts.delete(e.pointerId)||pts.size)return;stage.classList.remove('drag');if(mv<8&&e.type=='pointerup'){const n=performance.now();if(n-lt<300){clearTimeout(pick1);lt=0;if(cam.z>min*1.3)fit(320);else{const x=e.clientX,y=e.clientY,z=min*2.4,k=z/cam.z;glideTo({z,x:x-(x-cam.x)*k,y:y-(y-cam.y)*k},340)}}else{lt=n;const x=e.clientX,y=e.clientY;clearTimeout(pick1);pick1=setTimeout(()=>touch(x,y),cam.z>min*1.3?300:240)}}else if(cam.z<min)fit(260);else if(!set.calm)coast()};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();gl0++;zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0016));clearTimeout(stage.w);stage.w=setTimeout(()=>{if(cam.z<min*1.01)fit(220)},160)},{passive:false});
function coast(){if(pts.size||Math.hypot(...vel)<.4||!over)return;cam.x+=vel[0];cam.y+=vel[1];vel=vel.map(v=>v*.92);place();requestAnimationFrame(coast)}
new ResizeObserver(()=>{wake();if(over)fit()}).observe(stage);

/* ---------- sound and language ---------- */
const ear=()=>{$('#snd').innerHTML=icon(set.snd?'snd':'mute');$('#snd').setAttribute('aria-pressed',set.snd);$('#snd').setAttribute('aria-label',L('snd'))};$('#snd').onclick=async()=>{keep('snd',!set.snd);ear();await Sound.set(set.snd)};
function words(){document.documentElement.lang=ar?'ar':'en';for(const e of['#top','#foot','#menu','#plan','#say','#hi','#door','#plain','#snap','#app'])$(e).dir=ar?'rtl':'ltr';$('#foot').dir='ltr';$('#hours').dir=ar?'rtl':'ltr';$('#hours').style.insetInlineEnd='auto';$('#hours').style.right=0;$('#hi p').textContent=L('hi');$('#in span').textContent=L('in');$('#door .lang').textContent=L('lang');$('#more').innerHTML=icon('more');$('#more').setAttribute('aria-label',L('more'));$('#map').setAttribute('aria-label',L('plan'));$('#step').setAttribute('aria-label',L('walk'));$('#step i').innerHTML=icon('ahead');walk.setAttribute('aria-label',L('tip'));$('#plan').setAttribute('aria-label',L('plan'));ear();hours();title();marks();plain();lastPlace();if(over){bar();names()}}
$('#door .lang').onclick=()=>{ar=!ar;store.set('ar',ar);words()};

/* ---------- the door ---------- */
const link=(()=>{const a=decodeURIComponent(location.hash.slice(1)).split(',');return a.length>=5&&N[a[0]]?{k:a[0],x:+a[1],y:+a[2],b:+a[3],p:+a[4],f:N[a[0]].f,t:a[5]}:N[a[0]]?{...N[a[0]],k:a[0],b:N[a[0]].o,p:-4}:null})();
const prev=store.get('last');function lastPlace(){const b=$('#back');b.hidden=inside||!!link||!prev||!N[prev.k]||prev.k=='street';if(!b.hidden)b.textContent=`${L('back')} ${nm(N[prev.k])}`}
let ready=null,gl1=false,startF=0;
function open1(f){startF=f;const h=H.b,total=SIZES[BH+f]+(h!=BH?SIZES[h+f]:0),got=q=>{$('#in i').style.transform=`scaleX(${q})`};got(.02);ready=(async()=>{await Promise.all([Live.floor(f,n=>got(.04+.82*Math.min(1,n/SIZES[BH+f]))),Live.hour(f,h),Live.sky(h),Live.mirror(f==0?'street':'court',h)]);if(link&&link.f==0&&f==0&&!N[link.k]?.out)await Live.full(0);got(1)})();ready.then(()=>{if(f==0)need(0).catch(()=>{})},()=>{});ready.then(()=>{$('#in i').style.opacity=0},()=>{});return ready}
function start(){const h=link&&TODS.includes(link.t)?link.t:firstHour();H.a=H.b=h;hours();try{gl1=Live.init()}catch(e){console.error(e);gl1=false}if(gl1&&!('DecompressionStream'in window))gl1=false;if(gl1)open1(link?link.f:0);else{news(L('nogl'),0,[L('again'),()=>location.reload()])}}
async function enter(at){if(inside)return;if(!gl1){flat=inside=true;app.classList.add('flat','in');$('#door').classList.add('open');hush();plan(true,'out');return}
 const tx=$('#in span');let tick=0;try{let done=false;if(at&&at.f!=startF)open1(at.f);const go=at&&at.f==0&&at.k!='street'?ready.then(()=>need(0)):ready;go.then(()=>done=true,()=>{});Sound.set(set.snd);await Promise.race([go,wait(120)]);if(!done){tx.textContent=L('opening')+'…';await go}}catch{tx.textContent=L('in');return fail('bad',()=>{open1(at?at.f:0);enter(at)})}
 if(inside)return;inside=true;alive();app.classList.add('in');const n=at||{...N.street,k:'street',b:N.street.o,p:8,f:0};floor=n.f;const s=at?settle(n.f,n.x,n.y,2)||[n.x,n.y]:[n.x,n.y];Object.assign(pos,{x:s[0],y:s[1],z:BASE[n.f]+EYE});C.b=n.b;C.p=n.p;mir.b=null;run=true;where();plain();app.classList.toggle('calm',set.calm);wake();show();requestAnimationFrame(frame);requestAnimationFrame(()=>$('#door').classList.add('open'));walk.focus({preventScroll:true});
 setTimeout(()=>{$('#door').hidden=true},1400);if(!store.get('met'))setTimeout(()=>{if(!goal&&inside&&!over&&!app.classList.contains('moving')){news(L(matchMedia('(pointer:fine)').matches?'tipk':'tip'),8000);tipOn=true;store.set('met',1)}},1300)}
$('#in').onclick=()=>enter(link);$('#back').onclick=()=>enter(prev);
Live.on(how=>{if(how=='dead')return fail('dead',()=>{keepPlace();location.hash='';location.reload()});app.classList.add('gone');news(L('lost'));setTimeout(()=>{if(Live.lost)fail('dead',()=>{keepPlace();location.reload()})},6000)},async()=>{first=true;mir.b=null;busyLoad={};try{await Promise.all([...new Set([H.a,H.b])].map(h=>Live.sky(h)));await need(floor);app.classList.remove('gone');hush();wake();$('#in i').style.opacity=0}catch{fail('bad',()=>location.reload())}});
document.addEventListener('fullscreenchange',wake);
words();start();
if('serviceWorker'in navigator&&location.protocol=='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
