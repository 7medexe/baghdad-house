const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),app=$('#app'),walk=$('#walk'),cv=$('#gl'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const say={in:['Come in','ادخل'],opening:['Opening…','جاي يفتح…'],hi:['A courtyard house in Baghdad','بيت بحوش في بغداد'],snd:['Sound','الصوت'],all:['All rooms','كل الغرف'],night:['Night','ليل'],day:['Day','نهار'],close:['Close','إغلاق'],
 tip:['Hold Walk to move. Drag to look around.','اضغط باستمرار على «امشي»، واسحب الشاشة حتى تلتفت.'],pick:['Pick a room and we walk there','اختار غرفة ونمشي إلها'],walk:['Walk','امشي'],to:['Walking to','رايحين إلى'],stop:['tap to stop','المس حتى توكف'],f2go:['Up to the roof','للسطح'],credit:['Architecture: Ard Al-Emara','التصميم المعماري: أرض العمارة'],
 out:['Outside','من برّه'],f0:['Ground','الأرضي'],f1:['First','الأول'],f2:['Roof','السطح'],up:['Upstairs','فوق'],down:['Downstairs','جوّه'],apt:['Apartment','الشقة'],houseb:['Main house','البيت'],
 bad:['This room did not open. Check your connection and try again.','الغرفة ما انفتحت. تأكد من الإنترنت وجرّب مرة ثانية.'],nogl:['This browser cannot show the house. Try Safari or Chrome.','هذا المتصفح ما يكدر يعرض البيت. جرّب سفاري أو كروم.'],pic:['This picture did not load. Tap again.','الصورة ما انفتحت. المس مرة ثانية.']};
const q0=new URLSearchParams(location.search);let ar=q0.has('ar')||!q0.has('en')&&(navigator.language||'').startsWith('ar');const L=k=>say[k][ar?1:0],nm=o=>ar?o.a||o.n:o.n;
const I={snd:'<path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',mute:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',go:'<path d="M12 19V5M6 11l6-6 6 6"/>',up:'<path d="M4 19h4.500v-4.500H13V10h4.500V5.500H21"/>',home:'<path d="M4 11 12 4.500 20 11v8.500H4Z"/><path d="M10 19.500V14h4v5.500"/>',moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>'};
const icon=k=>`<svg class="k" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
/* ---- state shared with the renderer ---- */
const S={night:0};
const C={b:0,p:-6,tx:.5,ty:.8,T:0},pos={x:0,y:0,z:1.45},BASE=[0,4,7.4];let fov=0,vb=0,vp=0,here=null,floor=0,inside=false,over=false;

const W=()=>walk.clientWidth||1,H=()=>walk.clientHeight||1,base=()=>{const a=W()/H();return a<.8?80:a<1.2?70:58};
const near=(a,b)=>((a-b+540)%360+360)%360-180;
/* ---- drawing ---- */
let last=0,slow=0,quick=0,scale=1,idle=0,run=false,first=true;const wake=()=>{idle=performance.now()},mirrors={a:null,b:null,m:0};
function frame(t){if(!run)return;requestAnimationFrame(frame);if(Live.lost||over)return;const busy=spd>.01||pushing()||goal||spinTo!==null;if(!busy&&!P.size&&t-idle>2500&&t-last<48)return;const raw=t-last,dt=clamp(raw,1,60);last=t;
 // match the sharpness to what this phone can draw smoothly
 if(busy||P.size){if(raw>24&&raw<200)slow++;else quick++;if(slow+quick>50){if(slow>32&&scale>.5)scale*=.86;else if(slow<3&&scale<1)scale=Math.min(1,scale*1.05);slow=quick=0}}
 C.T=(t/1000)%1000;const d=Math.min(2.5,devicePixelRatio||1)*scale,w=Math.round(W()*d),h=Math.round(H()*d);if(Math.abs(cv.width-w)>2||Math.abs(cv.height-h)>2){cv.width=w;cv.height=h}
 if(!P.size&&(vb||vp)){C.b+=vb*dt;C.p+=vp*dt;const k=Math.exp(-dt/210);vb*=k;vp*=k;if(Math.hypot(vb,vp)<.0015)vb=vp=0;wake()}
 advance(dt,t);const v=clamp(fov||base(),34,88);C.ty=Math.tan(v*RAD/2);C.tx=C.ty*w/h;C.p=clamp(C.p,-78,72);
 if(mark.a>0&&!goal)mark.a=Math.max(0,mark.a-dt/300);
 // the room's own reflections, eased from one room to the next
 const near=mirrorAt();if(near!=mirrors.b){if(mirrors.m>=1||!mirrors.b){mirrors.a=mirrors.b||near;mirrors.b=near;mirrors.m=mirrors.a==near?1:0}Live.mirror(near)}mirrors.m=Math.min(1,mirrors.m+dt/900);
 const A=N[mirrors.a],B=N[mirrors.b];const od={street:1,carport:.6,terrace:1}[here]||0;dusk=first?od:dusk+(od-dusk)*(1-Math.exp(-dt/600));const ok=Live.draw({...C,...pos},{f:floor,z0:BASE[floor],e0:mirrors.a,e1:mirrors.b,emix:mirrors.m,c0:[A.x,A.y,A.z],c1:[B.x,B.y,B.z],night:S.night,ex:EX(),key:.35*(1-.56*dusk*S.night),eye:first?1:1-Math.exp(-dt/420)},mark.a>0?[mark]:[]);if(ok)first=false;
 arrows();face();Sound.place(pos.x,pos.y,C.b,S.night,!!N[here]?.out&&floor==0,floor==0)}
const EX=()=>1.6+(N[here]?.out?-.9:0)*(1-S.night)+S.night*1.4;
let dusk=0;
const SEEN=Object.keys(N);
function mirrorAt(){let b=null,d=1e9;for(const k of SEEN){const n=N[k];if(n.f!=floor)continue;let q=Math.hypot(n.x-pos.x,n.y-pos.y);if(k==here)q-=1.5;if(q<d){d=q;b=k}}return b}
const proj=(x,y,z)=>{const B=C.b*RAD,p=C.p*RAD,s=Math.sin(B),o=Math.cos(B),sp=Math.sin(p),cp=Math.cos(p),dx=x-pos.x,dy=y-pos.y,dz=z-pos.z,f=dx*s*cp+dy*o*cp+dz*sp,r=dx*o-dy*s,u=-dx*s*sp-dy*o*sp+dz*cp;return[(r/f/C.tx+1)*W()/2,(1-u/f/C.ty)*H()/2,f]};
/* ---- the ground you can walk on ---- */
// each floor has a fine grid of free ground; far tells how much room there is around a spot
const nav=f=>{const o=Live.floors[f];if(!o?.nav)return null;const n=o.nav;if(!n.far){const{w,h,g}=n,D=new Float32Array(w*h).fill(99);for(let i=0;i<g.length;i++)if(!g[i])D[i]=0;for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){const i=y*w+x;D[i]=Math.min(D[i],D[i-1]+1,D[i-w]+1,D[i-w-1]+1.41,D[i-w+1]+1.41)}for(let y=h-2;y>=0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;D[i]=Math.min(D[i],D[i+1]+1,D[i+w]+1,D[i+w+1]+1.41,D[i+w-1]+1.41)}n.far=D}return n};
const cell=(n,x,y)=>{const i=Math.floor((x-n.x0)/n.st),j=Math.floor((y-n.y0)/n.st);return i<0||j<0||i>=n.w||j>=n.h?-1:j*n.w+i},free=(n,x,y)=>{const i=cell(n,x,y);return i>=0&&n.g[i]>0};
// the closest free ground to a point
function settle(f,x,y,R=3){const n=nav(f);if(!n)return null;if(free(n,x,y))return[x,y];let b=null,d=R;for(let j=-R;j<=R;j+=.06)for(let i=-R;i<=R;i+=.06){const q=Math.hypot(i,j);if(q<d&&free(n,x+i,y+j)){d=q;b=[x+i,y+j]}}return b}
// shortest comfortable way over free ground
function way(f,a,b){const n=nav(f);if(!n)return null;a=settle(f,...a);b=settle(f,...b);if(!a||!b)return null;const{w,h,g,far,st}=n,s=cell(n,...a),e=cell(n,...b),G=new Float32Array(w*h).fill(1e9),F=new Int32Array(w*h).fill(-1),ex=e%w,ey=e/w|0,Q=[[0,s]];G[s]=0;
 const up=v=>{let i=Q.push(v)-1;while(i){const p=i-1>>1;if(Q[p][0]<=v[0])break;Q[i]=Q[p];i=p}Q[i]=v},pop=()=>{const t=Q[0],v=Q.pop();if(Q.length){let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=v[0])break;Q[i]=Q[c];i=c}Q[i]=v}return t};
 while(Q.length){const[,i]=pop();if(i==e)break;const x=i%w,y=i/w|0;for(let k=0;k<8;k++){const dx=[1,-1,0,0,1,1,-1,-1][k],dy=[0,0,1,-1,1,-1,1,-1][k],j=(y+dy)*w+x+dx;if(!g[j])continue;const c=G[i]+(k<4?1:1.414)*(1+Math.max(0,8-far[j])*.35);if(c<G[j]-1e-4){G[j]=c;F[j]=i;up([c+Math.hypot(x+dx-ex,y+dy-ey),j])}}}
 if(F[e]<0&&s!=e)return null;const o=[];for(let i=e;i>=0;i=F[i])o.push([n.x0+(i%w+.5)*st,n.y0+((i/w|0)+.5)*st]);o.reverse();o[0]=a;o[o.length-1]=b;
 // round off the grid's corners where there is room to
 let p=o;for(let r=0;r<14;r++){const q=p.map(v=>v.slice());for(let i=1;i<p.length-1;i++){const x=(p[i-1][0]+2*p[i][0]+p[i+1][0])/4,y=(p[i-1][1]+2*p[i][1]+p[i+1][1])/4;if(free(n,x,y))q[i]=[x,y]}p=q}return p}
const len=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],(p[i][2]||0)-(p[i-1][2]||0));return l};
/* the two flights of stairs are climbed along their own line */
const RAIL=EDGES.map(e=>{const f=N[e.a].f,z=N[e.a].z,Z=N[e.b].z;let a=e.p.findIndex(p=>p[2]>z+.02),b=e.p.length-1;while(e.p[b][2]>Z-.02)b--;const p=e.p.slice(Math.max(0,a-2),b+3).map(q=>q.slice());p[0][2]=z;p[p.length-1][2]=Z;const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(...[0,1,2].map(k=>p[i][k]-p[i-1][k])));return{f,p,l,len:l[l.length-1],z,Z}});
function onRail(r,s){s=clamp(s,0,r.len);let i=1;while(i<r.l.length-1&&r.l[i]<s)i++;const k=(s-r.l[i-1])/(r.l[i]-r.l[i-1]||1);return[0,1,2].map(j=>r.p[i-1][j]+(r.p[i][j]-r.p[i-1][j])*k)}
let rail=null,rs=0;
/* ---- the buttons for the rooms next to you ---- */
let D=[],doorKey='';const NEXT={street:['carport','sst0','aptliving'],carport:['court','hall','street'],court:['living','kitchen','carport','kitchen2'],hall:['reception','carport','wc1'],reception:['living','hall','sst0'],living:['court','kitchen','reception'],kitchen:['dining','living','court','kitchen2'],kitchen2:['kitchen','court'],dining:['stair','kitchen'],stair:['landing','office','dining','wc0'],wc0:['stair'],office:['stair'],wc1:['hall'],sst0:['sst1','reception','street'],aptliving:['aptkit','aptbed','apttwin','street'],aptkit:['aptliving','aptbed','aptbath'],aptbed:['aptliving','aptbath'],apttwin:['aptliving','aptbath'],aptbath:['aptbed','aptkit'],landing:['corridor2','stair','corridor','bed1'],corridor:['family','landing'],family:['gallery','corridor','sst1'],gallery:['master','dressing','family','bath2'],master:['bath2','gallery'],bath2:['gallery','master'],dressing:['bath1','gallery'],bath1:['dressing'],bed1:['landing'],sst1:['sst2','sst0','a1kit','family'],a1kit:['a1living','a1bed','a1twin','sst1'],a1living:['a1kit','a1bed'],a1bed:['a1bath','a1living'],a1twin:['a1bath','a1kit'],a1bath:['a1bed','a1kit'],corridor2:['terrace','store','laundry','landing'],store:['terrace','corridor2','sst2'],terrace:['laundry','store'],laundry:['terrace','corridor2'],kitchen3:['bath3','bed2'],bath3:['kitchen3'],bed2:['corridor2','kitchen3'],sst2:['sst1','a2kit','store'],a2kit:['a2living','a2bed','a2twin','sst2'],a2living:['a2kit','a2bed'],a2bed:['a2bath','a2living'],a2twin:['a2bath','a2kit'],a2bath:['a2bed','a2kit']};
function doors(force){const key=here+'|'+floor;if(key==doorKey&&!force)return;doorKey=key;D=(NEXT[here]||[]).filter(k=>N[k]).slice(0,4).map(k=>{const m=N[k],st=m.f!=floor,b=document.createElement('button'),up=m.f>floor;b.innerHTML=icon(st?'up':'go');if(st&&!up)b.firstChild.style.transform='scaleY(-1)';b.append(st?L(up?m.f==2?'f2go':'up':'down'):/^a.*living/.test(k)&&/^a/.test(here)?(ar?'المعيشة':'Living room'):ar?m.sa||m.a:m.s||m.n);b.onclick=()=>walkTo(k);return{k,e:b,x:m.x,y:m.y,arrow:st?null:b.firstChild}});$('#go').replaceChildren(...D.map(d=>d.e))}
function arrows(){for(const d of D)if(d.arrow){const r=Math.round(near(Math.atan2(d.x-pos.x,d.y-pos.y)/RAD,C.b));if(r!==d.r){d.r=r;d.arrow.style.transform=`rotate(${r}deg)`}}}
/* ---- the small map: where you are and which way you face ---- */
let mapY=-.4;
function plan(){$('#mw').setAttribute('d',PLAN[floor]);$('#mr').innerHTML=Object.entries(N).filter(([,q])=>q.f==floor&&q.r).map(([k,q])=>`<rect${k==here?' class="on"':''} x="${q.r[0]}" y="${20.4-q.r[3]}" width="${q.r[2]-q.r[0]}" height="${q.r[3]-q.r[1]}"/>`).join('')}
function face(){const y=20.4-pos.y,a=Math.min(38,Math.atan(C.tx)/RAD),e=s=>{const r=(C.b+s)*RAD;return`${(pos.x+Math.sin(r)*4).toFixed(2)} ${(y-Math.cos(r)*4).toFixed(2)}`};$('#mc').setAttribute('d',`M${pos.x.toFixed(2)} ${y.toFixed(2)}L${e(-a)}A4 4 0 0 1 ${e(a)}Z`);$('#me').setAttribute('cx',pos.x.toFixed(2));$('#me').setAttribute('cy',y.toFixed(2));
 // out in the street the map slides down with you
 const m=clamp(y-18.6,-.4,9.6);if(Math.abs(m-mapY)>.02){mapY+=(m-mapY)*.12;$('#map svg').setAttribute('viewBox',`-.5 ${mapY.toFixed(2)} 24.9 21.2`)}}
/* ---- walking ---- */
const soft=q=>{q=clamp(q,0,1);return q*q*q*(q*(q*6-15)+10)},wait=ms=>new Promise(r=>setTimeout(r,ms));
const play=(ms,fn)=>new Promise(ok=>{let t0,done=false;const end=()=>{if(!done){done=true;fn(1);ok()}};const f=t=>{if(done)return;t0??=t;const q=(t-t0)/ms;if(q>=1)return end();fn(Math.max(0,q));requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(end,ms+4000)});
// push: which way you are pressing, forward and sideways. goal: the way to a room you picked
const push={f:0,s:0,k:{}};let goal=null,spd=0,vx=0,vy=0,gone=0,looked=-1e9,spinTo=null,stillAt=0;const mark={x:0,y:0,z:0,a:0},pushing=()=>push.f||push.s;
function advance(dt,t){const n=nav(floor);if(!n)return;const free1=t-looked>700,sec=dt/1000;let wx=0,wy=0,top=0;
 if(goal){const g=goal.legs[0];if(!g){arrive()}
  else if(g.rail){climb(g.rail,g.dir,goal.v*.8,dt,true);if(!rail){goal.legs.shift();if(!goal.legs.length)arrive()}return after(t,dt)}
  else{const p=g.p;let i=g.i,a=p[i];while(i<p.length-1&&Math.hypot(p[i][0]-pos.x,p[i][1]-pos.y)<.34)i++;g.i=i;a=p[i];const dx=a[0]-pos.x,dy=a[1]-pos.y,d=Math.hypot(dx,dy),q=p[Math.min(p.length-1,i+9)],be=Math.atan2(q[0]-pos.x,q[1]-pos.y)/RAD,off=near(be,C.b);
   if(i==p.length-1&&d<.10){goal.legs.shift();if(!goal.legs.length){arrive()}}
   else{if(free1&&!P.size&&Math.hypot(q[0]-pos.x,q[1]-pos.y)>.25)C.b+=clamp(off*2.7,-135,135)*sec;let left=d;for(let k=i;k<p.length-1&&left<4;k++)left+=Math.hypot(p[k+1][0]-p[k][0],p[k+1][1]-p[k][1]);if(goal.legs.length>1)left=9;top=Math.min(goal.v*clamp(1.3-Math.abs(off)/70,.1,1),Math.sqrt(2.6*left)+.08);wx=dx/d*top;wy=dy/d*top;C.p+=(-5-C.p)*(1-Math.exp(-dt/700))*(P.size?0:1)}}}
 else if(pushing()){const B=C.b*RAD,m=Math.min(1,Math.hypot(push.f,push.s)),h=Math.hypot(push.f,push.s)||1,f=push.f/h,s=push.s/h;top=1.75*m*(push.f<0?.75:1);wx=(Math.sin(B)*f+Math.cos(B)*s)*top;wy=(Math.cos(B)*f-Math.sin(B)*s)*top}
 if(rail){const d=pushing()?(()=>{const p=onRail(rail,rs+.5),q=onRail(rail,rs-.5),be=Math.atan2(p[0]-q[0],p[1]-q[1])/RAD,o=Math.abs(near(be,push.f<0?C.b+180:C.b));return o<90?1:-1})():0;climb(rail,d,d?1.25:0,dt,free1);return after(t,dt)}
 const k=1-Math.exp(-dt/(top?170:95));vx+=(wx-vx)*k;vy+=(wy-vy)*k;let mx=vx*sec,my=vy*sec;const x0=pos.x,y0=pos.y,steps=Math.max(1,Math.ceil(Math.hypot(mx,my)/.05));mx/=steps;my/=steps;
 for(let i=0;i<steps;i++){if(free(n,pos.x+mx,pos.y+my)||!free(n,pos.x,pos.y)&&goal){pos.x+=mx;pos.y+=my}else{
   // slide along whatever is in the way instead of sticking to it
   let done=false;const l=Math.hypot(mx,my),a=Math.atan2(my,mx);for(const o of[.35,-.35,.7,-.7,1.05,-1.05,1.35,-1.35]){const q=l*Math.cos(o),x=pos.x+Math.cos(a+o)*q,y=pos.y+Math.sin(a+o)*q;if(free(n,x,y)){pos.x=x;pos.y=y;done=true;break}}if(!done){vx*=.5;vy*=.5;break}}}
 const go=Math.hypot(pos.x-x0,pos.y-y0);spd=go/sec;if(!top&&Math.hypot(vx,vy)<.02)vx=vy=0;pos.z+=(BASE[floor]+1.45-pos.z)*(1-Math.exp(-dt/90));
 // stepping onto the stairs
 if(spd>.1&&!goal)for(const r of RAIL)for(const[f,s,d]of[[r.f,0,1],[r.f+1,r.len,-1]])if(f==floor){const p=onRail(r,s),q=onRail(r,s+d*.6),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(Math.hypot(p[0]-pos.x,p[1]-pos.y)<.42&&(vx*(q[0]-p[0])+vy*(q[1]-p[1]))/(l*Math.hypot(vx,vy)||1)>.6){rail=r;rs=s+d*.05}}
 after(t,dt,go)}
let cs=0;function climb(r,d,v,dt,turn){if(rail!==r){rail=r;rs=d>0?0:r.len}cs+=(v-cs)*(1-Math.exp(-dt/200));const s0=rs;rs+=d*cs*dt/1000;const p=onRail(r,rs),k=1-Math.exp(-dt/110);pos.x+=(p[0]-pos.x)*k;pos.y+=(p[1]-pos.y)*k;pos.z+=(p[2]-pos.z)*k;spd=cs*Math.abs(d);
 if(d&&turn&&!P.size){const a=onRail(r,rs+d*.9),b=onRail(r,rs-d*.15),be=Math.atan2(a[0]-b[0],a[1]-b[1])/RAD,up=Math.atan2(a[2]-b[2],Math.hypot(a[0]-b[0],a[1]-b[1]))/RAD,back=push.f<0&&!goal?180:0;C.b+=clamp(near(be+back,C.b)*2.6,-130,130)*dt/1000;C.p+=(-4+up*.45*(back?-1:1)-C.p)*(1-Math.exp(-dt/500))}
 const h=pos.z-r.z>1.0?r.f+1:r.f;if(h!=floor){if(Live.floors[h]?.ready){floor=h;here='';}else rs=s0}
 if(rs<=0&&d<0||rs>=r.len&&d>0){pos.z=rs<=0?r.z:r.Z;rail=null;cs=0;const q=onRail(r,rs<=0?0:r.len);vx=vy=0;const s=settle(floor,q[0],q[1],1);if(s&&!goal){pos.x=s[0];pos.y=s[1]}}
 gone+=Math.abs(rs-s0)}
function after(t,dt,go=0){gone+=go;if(gone>.74){gone=0;Sound.step()}if(spd>.03)wake();
 if(spinTo!==null){if(pushing()||goal||P.size)spinTo=null;else{const off=near(spinTo,C.b),k=1-Math.exp(-dt/420);C.b+=off*k;C.p+=(-6-C.p)*k;wake();if(Math.abs(off)<.4)spinTo=null}}
 where();const moving=!!(pushing()||goal||spd>.05);if(moving!==app.classList.contains('moving')){app.classList.toggle('moving',moving);if(!moving)doors()}}
let wx0=0,wy0=0;function where(){if(here&&Math.hypot(pos.x-wx0,pos.y-wy0)<.12)return;wx0=pos.x;wy0=pos.y;let b=null,d=1e9;for(const k in N){const n=N[k];if(n.f!=floor)continue;let q=99;if(n.r){const x=Math.max(n.r[0]-pos.x,0,pos.x-n.r[2]),y=Math.max(n.r[1]-pos.y,0,pos.y-n.r[3]);q=Math.hypot(x,y)}else if(k=='street')q=pos.y<0?0:pos.y+.4;if(n.x_&&q>0)q+=.4;if(!q&&n.r)q=1e-5*(n.r[2]-n.r[0])*(n.r[3]-n.r[1]);if(q<d){d=q;b=k}}
 if(b&&(b!=here||!here)){here=b;$('#name').textContent=nm(N[b]);plan();ready2()}}
// the floors above and below are fetched before you get to the stairs
function ready2(){const want=[floor];if(run)for(const f of[floor+1,floor-1])if(f>=0&&f<3)want.push(f);want.reduce((p,f)=>p.then(()=>Live.floor(f)).then(()=>S.night||dark?Live.night(f):0).catch(()=>{}),Promise.resolve())}
function begin(legs,v){if(!legs.length)return;goal={legs,v};spinTo=null;vb=vp=0;looked=-1e9;wake()}
// legs of a walk from here to a spot on any floor
async function route(f,x,y){const legs=[];let a=[pos.x,pos.y],g=floor;if(rail){const up=f>rail.f;legs.push({rail,dir:up?1:-1});g=up?rail.f+1:rail.f;const q=onRail(rail,up?rail.len:0);a=[q[0],q[1]]}
 for(let k=g;;k+=Math.sign(f-g)){await Live.floor(k);if(k==f)break}
 // there are two staircases: try both on every floor and keep the shorter walk
 const up=f>g,memo={},leg=(g,a,b)=>memo[[g,a,b]]??=(p=>p?{p,l:len(p)}:{l:1e9})(way(g,a,b));
 const best=(g,a)=>{if(g==f){const q=leg(g,a,[x,y]);return q.p?{l:q.l,s:[{p:q.p,i:0}]}:null}let b=null;for(const r of RAIL)if(r.f==(up?g:g-1)){const s=onRail(r,up?0:r.len),e=onRail(r,up?r.len:0),q=leg(g,a,[s[0],s[1]]);if(!q.p)continue;const n=best(g+(up?1:-1),[e[0],e[1]]);if(n&&(!b||q.l+r.len+n.l<b.l))b={l:q.l+r.len+n.l,s:[{p:q.p,i:0},{rail:r,dir:up?1:-1},...n.s]}}return b};
 const b=best(g,a);return b?legs.concat(b.s):null}
let asked=0;async function walkTo(k){const n=N[k],me=++asked;tip();if(Live.floors[n.f]?.ready!==true)tip('opening');let l;try{l=await route(n.f,n.x,n.y)}catch{tip();return oops('bad')}if(me!=asked)return;tip();if(!l)return;const d=l.reduce((s,g)=>s+(g.p?len(g.p):g.rail.len),0);if(d<.5)return;begin(l,clamp(d/10,1.6,3.2));goal.k=k;const t=$('#tip');tipKey='to';t.textContent=`${L('to')} ${nm(n)} · ${L('stop')}`;t.classList.remove('off')}
function halt(){asked++;goal=null;mark.a=0;if(tipKey=='to')tip()}
function arrive(){const k=goal.k;goal=null;if(tipKey=='to')tip();if(k)spinTo=N[k].o;wake()}
/* ---- fingers ---- */
const P=new Map();let moved=0,t0=0,tm=0;
walk.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button)return;try{walk.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1){moved=0;t0=performance.now()}else moved=99;vb=vp=0;tm=performance.now();walk.classList.add('drag');spinTo=null;wake()});
walk.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;wake();const k=C.ty*2/RAD/H(),gap=()=>{const a=[...P.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1};
 if(P.size>1){const d0=gap();P.set(e.pointerId,[e.clientX,e.clientY]);fov=clamp((fov||base())*d0/gap(),36,base()+4);return}
 const dx=(o[0]-e.clientX)*k,dy=(e.clientY-o[1])*k,now=performance.now(),dt=Math.max(4,now-tm);tm=now;moved+=Math.abs(e.clientX-o[0])+Math.abs(e.clientY-o[1]);P.set(e.pointerId,[e.clientX,e.clientY]);C.b+=dx;C.p+=dy;if(moved>8)looked=now;const m=Math.min(1,dt/40);vb+=(clamp(dx/dt,-.35,.35)-vb)*m;vp+=(clamp(dy/dt,-.2,.2)-vp)*m;});
const lift=e=>{if(!P.delete(e.pointerId))return;wake();if(P.size){vb=vp=0;moved=99;return}walk.classList.remove('drag');const n=performance.now();if(n-tm>70||still)vb=vp=0;if(moved<10&&e.type=='pointerup'&&n-t0<450)tap(e.clientX,e.clientY)};
for(const t of['pointerup','pointercancel','lostpointercapture'])walk.addEventListener(t,lift);
walk.addEventListener('wheel',e=>{e.preventDefault();wake();fov=clamp((fov||base())*Math.exp(e.deltaY*.001),36,base()+4)},{passive:false});
const KEYS={ArrowUp:['f',1],KeyW:['f',1],ArrowDown:['f',-1],KeyS:['f',-1],KeyA:['s',-1],KeyD:['s',1]},TURN={ArrowLeft:-.13,ArrowRight:.13};
const press=(f,s)=>{if((f||s)&&(over||!inside))return;if((f||s)&&goal)halt();push.f=f;push.s=s;$('#step').classList.toggle('on',!!(f||s));if(f||s){spinTo=null;if(tipKey=='tip')setTimeout(()=>tipKey=='tip'&&tip(),1200)}wake()};
const keys=()=>{let f=0,s=0;for(const c in push.k){const[a,v]=KEYS[c];a=='f'?f+=v:s+=v}press(Math.sign(f),Math.sign(s))};
addEventListener('keydown',e=>{if(!inside||over||e.ctrlKey||e.metaKey||e.altKey)return;if(KEYS[e.code]){push.k[e.code]=1;keys();e.preventDefault()}else if(TURN[e.code]){vb=TURN[e.code];looked=performance.now();spinTo=null;wake();e.preventDefault()}});
addEventListener('keyup',e=>{if(push.k[e.code]){delete push.k[e.code];keys()}});const letgo=()=>{push.k={};press(0,0);knob(0,0)};addEventListener('blur',letgo);document.addEventListener('visibilitychange',letgo);
// the round button: hold it to walk ahead, slide your thumb to go any other way
const knob=(x,y)=>$('#step').style.setProperty('--k',`${x}px,${y}px`);
{const b=$('#step');let o=null;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}o=[e.clientX,e.clientY];press(1,0)});
 b.addEventListener('pointermove',e=>{if(!o)return;const x=e.clientX-o[0],y=e.clientY-o[1],l=Math.hypot(x,y),k=Math.min(1,26/(l||1));if(l<14)return press(1,0),knob(0,0);knob(x*k,y*k);press(-y/l,x/l)});
 const up=()=>{if(!o)return;o=null;letgo()};for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,up);b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});b.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();press(1,0)}});b.addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter')press(0,0)})}
walk.addEventListener('contextmenu',e=>e.preventDefault());
// tapping the floor walks to that spot; tapping while on the way stops
function tap(x,y){if(goal)return halt();if(rail||!nav(floor))return;const w=W(),h=H(),B=Live.basis(C),u=(x/w*2-1)*C.tx,v=(1-y/h*2)*C.ty,d=[0,1,2].map(i=>B.f[i]+B.r[i]*u+B.u[i]*v),l=Math.hypot(d[0],d[1]);let r=d[2]<-.02?-1.45/d[2]*l:12;r=Math.min(r,12);const n=nav(floor),q=[pos.x+d[0]/l*r,pos.y+d[1]/l*r],s=settle(floor,q[0],q[1],1.4);
 let e=s;if(!e){for(let k=r;k>.6;k-=.1){const x=pos.x+d[0]/l*k,y=pos.y+d[1]/l*k;if(free(n,x,y)){e=[x,y];break}}}if(!e)return;const p=way(floor,[pos.x,pos.y],e);if(!p||len(p)<.35||len(p)>r*3+4)return;begin([{p,i:0}],1.9);Object.assign(mark,{x:e[0],y:e[1],z:BASE[floor]+.03,a:1})}
let tipKey=null;function tip(k){tipKey=k||null;const t=$('#tip');if(k)t.textContent=L(k);t.classList.toggle('off',!k)}
/* ---- day and night ---- */
let dark=false,turnNo=0;function lamp(){$('#sun i').innerHTML=icon(dark?'sun':'moon');$('#sun span').textContent=L(dark?'day':'night')}
// the lamps' own light is fetched the first time, then day fades into night
$('#sun').hidden=!HASNIGHT;$('#sun').onclick=async()=>{const b=+!dark,me=++turnNo;dark=!dark;lamp();if(b&&!Live.floors[floor]?.nl)tip('opening');try{if(b)await Live.night(floor)}catch{dark=!dark;lamp();tip();return oops('bad')}if(tipKey=='opening')tip();if(me!=turnNo)return;const a=S.night;play(still?1:1500,q=>{if(me!=turnNo)return;S.night=a+(b-a)*soft(q);wake();tone();if(q==1)ready2()})};
/* ---- the whole house, seen from above ---- */
const OUT=[['street','Street','الشارع',2,.5],['corner','Corner','الركن',2,.55],['side','Side','الجانب',2,.42],['aerial','From above','من فوق',1,.35]];
const stage=$('#stage');let view='0',shot=0,cur=null,cam={x:0,y:0,z:1},min=1,vel=[0,0],job=0,oW=1,oH=1;const cache={};
const img=u=>cache[u]??=new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?.()??Promise.resolve()).catch(()=>{}).then(()=>ok(i));i.onerror=()=>{delete cache[u];no(u)};i.src=u});
const tall=()=>oW/oH<.85,key=()=>view=='out'?{urls:([0,1].slice(0,OUT[shot][3])).map(n=>`i/${OUT[shot][0]}${n}.jpg`),cut:false}:{urls:[0,1].map(n=>`i/plan${view}${n}.webp?`+(window.VER||0)),cut:true};
function area(){const d=$('#dock').getBoundingClientRect();return cur?.cut?(tall()?{l:0,t:66,r:oW,b:d.top-6}:{l:470,t:70,r:oW-20,b:oH-20}):{l:0,t:0,r:oW,b:oH}}
function fit(){if(!cur)return;const a=area(),w=cur.w,h=cur.h;if(cur.cut){min=Math.min((a.r-a.l)/w*.985,(a.b-a.t)/h*1.06);cam={z:min,x:(a.l+a.r)/2-w*min/2,y:(a.t+a.b)/2-h*min/2}}else{min=Math.max(oW/w,oH/h);cam={z:min,x:(oW-w*min)*OUT[shot][4],y:(oH-h*min)*.5}}vel=[0,0];place()}
function hold(){const w=cur.w*cam.z,h=cur.h*cam.z;if(cur.cut){const a=area(),mx=(a.l+a.r)/2,my=(a.t+a.b)/2;cam.x=clamp(cam.x,mx-w*.93,mx-w*.07);cam.y=clamp(cam.y,my-h*.88,my-h*.12)}else{cam.x=clamp(cam.x,oW-w,0);cam.y=clamp(cam.y,oH-h,0)}}
function place(){if(!cur)return;hold();cur.el.style.transform=`translate3d(${cam.x}px,${cam.y}px,0) scale(${cam.z})`;const put=[];for(const q of cur.dots||[]){const[u,v]=q.r.l,x=cam.x+u*cur.w*cam.z-q.w/2,y=cam.y+v*cur.h*cam.z-q.h/2;let on=true;if(on&&put.some(r=>x<r[0]+r[2]+4&&x+q.w+4>r[0]&&y<r[1]+r[3]+4&&y+q.h+4>r[1]))on=false;if(on)put.push([x,y,q.w,q.h]);q.e.style.opacity=on?1:0;q.e.style.pointerEvents=on?'auto':'none';q.e.style.transform=`translate3d(${x}px,${y}px,0)`}}
const edge=i=>{try{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,24,24);const d=g.getImageData(0,0,24,24).data,o=[0,0,0];let n=0;for(const[x,y]of[[0,6],[0,12],[0,18],[23,4],[23,20],[6,23],[18,23]]){for(let k=0;k<3;k++)o[k]+=d[(y*24+x)*4+k];n++}return o.map(v=>v/n)}catch{return[46,40,34]}};
function tone(){if(cur?.imgs[1])cur.imgs[1].style.opacity=S.night;stage.style.backgroundColor=cur?.cut?`rgb(${cur.bg[0].map((v,i)=>Math.round(v+(cur.bg[1][i]-v)*S.night))})`:'#1a1613'}
async function show(dir=0){const me=++job,k=key();labels();let ims;try{ims=await Promise.all(k.urls.map(img))}catch{if(me==job)$('#s').textContent=L('pic');return}if(me!=job)return;const old=cur,wrap=document.createElement('div'),el=document.createElement('div');wrap.className='wrap in';el.className='view'+(k.cut?' cut':'');const w=ims[0].naturalWidth,h=ims[0].naturalHeight;el.style.width=w+'px';el.style.height=h+'px';const pic=document.createElement('div');pic.className='pic';el.append(pic);const imgs=ims.map(i=>{const c=i.cloneNode();c.alt='';pic.append(c);return c});if(k.cut){const m=ROOMS[view].find(r=>r.k==here&&r.q);if(m)el.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><polygon points="${m.q.map(p=>[p[0]*w,p[1]*h]).join(' ')}" fill="#f0e6d626" stroke="#f4ead9" stroke-width="${w/260}" stroke-linejoin="round"/></svg>`)}wrap.append(el);if(!still)wrap.style.transform=k.cut?`translateY(${-dir*70}px)`:'scale(1.05)';
 cur={el,wrap,w,h,imgs,cut:k.cut,bg:k.cut?[edge(ims[0]),edge(ims[1])]:null};stage.append(wrap);if(k.cut){const box=document.createElement('div');box.id='dots';cur.dots=ROOMS[view].filter(r=>r.l).map(r=>{const e=document.createElement('button');e.className='dot'+(r.k==here?' me':'');e.textContent=ar?r.sa||r.a:r.s||r.n;e.onclick=()=>drop(r);box.append(e);return{e,r}});wrap.append(box);cur.dots.forEach(q=>{q.w=q.e.offsetWidth;q.h=q.e.offsetHeight})}
 tone();fit();requestAnimationFrame(()=>requestAnimationFrame(()=>{wrap.classList.remove('in');wrap.style.transform='none';if(old){old.wrap.style.pointerEvents='none';old.wrap.style.opacity=0;setTimeout(()=>old.wrap.remove(),700)}}))}
function labels(){const o=view=='out',q=OUT[shot];$('#s').textContent=L(o?'credit':'pick');document.querySelectorAll('#floors button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==view));const R=$('#rooms');
 const list=o?OUT.map((q,i)=>[q[ar?2:1],()=>{shot=i;show()},i==shot]):ROOMS[view].filter((r,i,a)=>r.k&&a.findIndex(q=>q.k==r.k)==i).map(r=>[nm(r),()=>drop(r)]);const at=R.scrollLeft,same=R.dataset.v==view;R.dataset.v=view;R.replaceChildren(...list.map(([t,f,on])=>{const b=document.createElement('button');b.className='pill'+(o?'':' go');b.textContent=t;b.onclick=f;if(o)b.setAttribute('aria-pressed',on);return b}));R.scrollLeft=same?at:0;const c=R.querySelector('[aria-pressed=true]');c?.scrollIntoView({block:'nearest',inline:'center'})}
document.querySelectorAll('#floors button').forEach(b=>b.onclick=()=>{if(b.dataset.v==view)return fit();const d=b.dataset.v=='out'||view=='out'?0:Math.sign(b.dataset.v-view);view=b.dataset.v;show(d)});
function house(on){over=on;$('#over').classList.toggle('on',on);$('#over').setAttribute('aria-hidden',!on);if(on){letgo();halt()}for(const e of[walk,$('#top'),$('#bar'),$('#map')])e.inert=on;if(on){tip();oW=stage.clientWidth;oH=stage.clientHeight;view=String(floor);show();$('#x').focus({preventScroll:true})}else{$('#all').focus({preventScroll:true});wake()}}
$('#map').onclick=$('#all').onclick=()=>house(true);$('#x').onclick=()=>house(false);
// picking a room closes the plan and walks you there
function drop(r){house(false);if(r.k)walkTo(r.k)}
let pick1=0;function touch(x,y){if(!over||!cur?.cut)return;const u=(x-cam.x)/cam.z/cur.w,v=(y-cam.y)/cam.z/cur.h;const size=q=>Math.abs((q[2][0]-q[0][0])*(q[2][1]-q[0][1]));const r=ROOMS[view].filter(r=>r.q).sort((a,b)=>size(a.q)-size(b.q)).find(r=>{let c=false;for(let i=0,j=3;i<4;j=i++){const[a,b]=r.q[i],[d,e]=r.q[j];if((b>v)!=(e>v)&&u<(d-a)*(v-b)/(e-b)+a)c=!c}return c});if(r)drop(r)}
const pts=new Map();let mv=0,lt=0;const zoomAt=(x,y,k)=>{const z=clamp(cam.z*k,min,min*(cur.cut?5:3));k=z/cam.z;cam.x=x-(x-cam.x)*k;cam.y=y-(y-cam.y)*k;cam.z=z;place()};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.dot'))return;stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);mv=0;vel=[0,0];stage.classList.add('drag')});
stage.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p||!cur)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(pts.size==1){cam.x+=dx;cam.y+=dy;vel=[dx,dy];mv+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);place()}else{const m=a=>[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])],a=m([...pts.values()]);pts.set(e.pointerId,[e.clientX,e.clientY]);const b=m([...pts.values()]);cam.x+=b[0]-a[0];cam.y+=b[1]-a[1];mv=99;zoomAt(b[0],b[1],b[2]/(a[2]||1))}});
const up=e=>{if(!pts.delete(e.pointerId)||pts.size)return;stage.classList.remove('drag');if(mv<8&&e.type=='pointerup'){const n=performance.now();if(n-lt<330){clearTimeout(pick1);cam.z>min*1.3?fit():glide(e.clientX,e.clientY,2.2,380);lt=0}else{lt=n;const x=e.clientX,y=e.clientY;clearTimeout(pick1);pick1=setTimeout(()=>touch(x,y),340)}}else if(!still)coast()};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();if(cur)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0016))},{passive:false});
function coast(){if(pts.size||Math.hypot(...vel)<.4||!over)return;cam.x+=vel[0];cam.y+=vel[1];vel=vel.map(v=>v*.92);place();requestAnimationFrame(coast)}
function glide(x,y,k,ms){const z0=cam.z,z1=clamp(z0*k,min,min*5),x0=cam.x,y0=cam.y;return play(ms,q=>{const e=soft(q),z=z0+(z1-z0)*e;cam.z=z;cam.x=x-(x-x0)*z/z0;cam.y=y-(y-y0)*z/z0;place()})}
/* ---- words ---- */
const ear=()=>{$('#snd').innerHTML=icon(Sound.on?'snd':'mute');$('#snd').setAttribute('aria-pressed',Sound.on)};$('#snd').onclick=async()=>{await Sound.set(!Sound.on);ear()};
function words(){document.documentElement.lang=ar?'ar':'en';for(const e of['#app','#top','#tip','#bar','#dock','#hi','#oops'])$(e).dir=ar?'rtl':'ltr';for(const[e,k]of[['#map','all'],['#snd','snd'],['#x','close']])$(e).setAttribute('aria-label',L(k));$('#lang b').textContent=ar?'EN':'ع';$('#lang').setAttribute('aria-label',ar?'English':'العربية');$('#all i').innerHTML=icon('home');$('#all span').textContent=L('all');$('#step span').textContent=L('walk');$('#step').setAttribute('aria-label',L('walk'));$('#hi p').textContent=L('hi');$('#in').textContent=L('in');walk.setAttribute('aria-label',L('tip'));$('#over').setAttribute('aria-label',L('all'));document.querySelectorAll('#floors button').forEach(b=>b.textContent=L(b.dataset.v=='out'?'out':'f'+b.dataset.v));lamp();if(tipKey)tip(tipKey);if(here){$('#name').textContent=nm(N[here]);doors(true)}}
$('#lang').onclick=()=>{ar=!ar;words();wake()};$('#x').innerHTML=icon('x');ear();words();
let ot;function oops(k){const e=$('#oops');e.textContent=L(k);e.hidden=false;clearTimeout(ot);ot=setTimeout(()=>e.hidden=true,5000)}
addEventListener('keydown',e=>{if(e.key=='Escape'&&over)house(false)});
new ResizeObserver(()=>{wake();if(!over)return;oW=stage.clientWidth;oH=stage.clientHeight;fit()}).observe(stage);
/* ---- the door ---- */
// you arrive in the street, facing the house and its open gate
const FIRST='street',BYTES=SIZES[0];let ready,gl1=false;const bar=q=>$('#load i').style.transform=`scaleX(${q})`;
const open1=()=>{let a=0;bar(.02);ready=Promise.all([Live.floor(0,n=>bar(.04+.70*Math.min(1,n/BYTES))),Live.skies(),Live.mirror(FIRST)]);ready.then(()=>{bar(1);$('#load').classList.add('done')},()=>{})};
try{gl1=Live.init()}catch(e){console.error(e)}if(gl1&&'DecompressionStream'in window)open1();else{gl1=false;oops('nogl')}
$('#in').onclick=async()=>{if(inside||!gl1)return;inside=true;Sound.set(true).then(ear);const late=setTimeout(()=>$('#in').textContent=L('opening'),250);try{await ready}catch{inside=false;clearTimeout(late);$('#in').textContent=L('in');oops('bad');open1();return}clearTimeout(late);
 const n=N[FIRST];Object.assign(pos,{x:n.x,y:n.y,z:n.z});floor=0;C.b=n.o;C.p=4;mirrors.a=mirrors.b=FIRST;mirrors.m=1;run=true;where();doors(true);wake();requestAnimationFrame(frame);$('#door').classList.add('open');walk.focus({preventScroll:true});setTimeout(()=>{if(!tipKey)tip('tip')},900);setTimeout(()=>{if(tipKey=='tip')tip()},9000);ready2();
 // reflections of the other rooms, quietly
 for(const k of SEEN)await Live.mirror(k)};
