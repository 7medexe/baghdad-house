const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),app=$('#app'),walk=$('#walk'),cv=$('#gl'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const say={in:['Come in','ادخل'],opening:['Opening…','جاي يفتح…'],hi:['A courtyard house in Baghdad','بيت بحوش في بغداد'],snd:['Sound','الصوت'],all:['All rooms','كل الغرف'],night:['Night','ليل'],day:['Day','نهار'],close:['Close','إغلاق'],
 tip:['Drag to look around','اسحب حتى تشوف حواليك'],pick:['Tap a room to stand in it','المس غرفة حتى توكف بيها'],credit:['Architecture: Ard Al-Emara','التصميم المعماري: أرض العمارة'],
 out:['Outside','من برّه'],f0:['Ground','الأرضي'],f1:['First','الأول'],f2:['Roof','السطح'],up:['Upstairs','فوق'],down:['Downstairs','جوّه'],apt:['Apartment','الشقة'],houseb:['Main house','البيت'],
 bad:['This room did not open. Check your connection and try again.','الغرفة ما انفتحت. تأكد من الإنترنت وجرّب مرة ثانية.'],nogl:['This browser cannot show the house. Try Safari or Chrome.','هذا المتصفح ما يكدر يعرض البيت. جرّب سفاري أو كروم.'],pic:['This picture did not load. Tap again.','الصورة ما انفتحت. المس مرة ثانية.']};
const q0=new URLSearchParams(location.search);let ar=q0.has('ar')||!q0.has('en')&&(navigator.language||'').startsWith('ar');const L=k=>say[k][ar?1:0],nm=o=>ar?o.a||o.n:o.n;
const I={snd:'<path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',mute:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',go:'<path d="M12 19V5M6 11l6-6 6 6"/>',up:'<path d="M4 19h4.500v-4.500H13V10h4.500V5.500H21"/>',home:'<path d="M4 11 12 4.500 20 11v8.500H4Z"/><path d="M10 19.500V14h4v5.500"/>',moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>'};
const icon=k=>`<svg class="k" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
/* ---- state shared with the renderer ---- */
const S={at:null,to:null,mix:0,night:0,sofa:[1,1,1],wall:[1,1,1],dust:!still};
const C={b:0,p:-6,tx:.5,ty:.8,T:0},pos={x:0,y:0};let fov=0,vb=0,vp=0,here=null,moving=false,inside=false,over=false;

const W=()=>walk.clientWidth||1,H=()=>walk.clientHeight||1,base=()=>{const a=W()/H();return a<.8?80:a<1.2?70:58};
const near=(a,b)=>((a-b+540)%360+360)%360-180;
Scene.busy=()=>moving||P.size>0||Math.abs(vb)>.01;
/* ---- drawing ---- */
let last=0,slow=0,scale=1,idle=0,run=false;const wake=()=>{idle=performance.now()};
function frame(t){if(!run)return;requestAnimationFrame(frame);if(Scene.lost||over&&!moving)return;if(!moving&&!P.size&&t-idle>4000&&t-last<30)return;const dt=clamp(t-last,1,60);last=t;
 // a slow phone gets a slightly smaller picture, decided once while walking, never in the middle of a look
 if(moving&&dt>30)slow++;C.T=(t/1000)%1000;const d=Math.min(2,devicePixelRatio||1)*scale,w=Math.round(W()*d),h=Math.round(H()*d);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 if(!P.size&&(vb||vp)){C.b+=vb*dt;C.p+=vp*dt;const k=Math.exp(-dt/210);vb*=k;vp*=k;if(Math.hypot(vb,vp)<.0015)vb=vp=0;wake()}
 const v=clamp(fov||base(),34,88);C.ty=Math.tan(v*RAD/2);C.tx=C.ty*w/h;C.p=clamp(C.p,-60+v*.46,56-v*.46);
 const q={...C,x:pos.x,y:pos.y,z:1.45};const fade=Math.exp(-dt/160);for(const o of D)o.a=moving?o.a*fade:1-(1-o.a)*fade;Scene.draw(q,D.filter(o=>o.ring));arrows();face();Sound.place(q.x,q.y,C.b,S.night,!!N[here]?.out&&N[here].f==0,N[here]?.f==0)}
const proj=(x,y,z)=>{const B=C.b*RAD,p=C.p*RAD,s=Math.sin(B),o=Math.cos(B),sp=Math.sin(p),cp=Math.cos(p),dx=x-pos.x,dy=y-pos.y,dz=z-1.45,f=dx*s*cp+dy*o*cp+dz*sp,r=dx*o-dy*s,u=-dx*s*sp-dy*o*sp+dz*cp;return[(r/f/C.tx+1)*W()/2,(1-u/f/C.ty)*H()/2,f]};
/* ---- where you can go ---- */
let D=[];
// the clear path between two rooms, as evenly spaced points
function path(a,b){const A=[N[a].x,N[a].y],Z=[N[b].x,N[b].y],f=ROUTES[a+'-'+b],r=ROUTES[b+'-'+a],m=f||(r?[...r].reverse():[]),K=[A,...m,Z],o=[];K.unshift([2*A[0]-K[1][0],2*A[1]-K[1][1]]);const e=K[K.length-2];K.push([2*Z[0]-e[0],2*Z[1]-e[1]]);
 for(let i=1;i<K.length-2;i++)for(let j=0;j<12;j++){const t=j/12;o.push([0,1].map(n=>{const[p,q,r,s]=[K[i-1][n],K[i][n],K[i+1][n],K[i+2][n]];return.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t**3)}))}o.push(Z);
 const l=[0];for(let i=1;i<o.length;i++)l.push(l[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));const len=l[l.length-1];
 return{len,at(s){s=clamp(s,0,len);let i=1;while(i<l.length-1&&l[i]<s)i++;const k=(s-l[i-1])/(l[i]-l[i-1]||1);return[o[i-1][0]+(o[i][0]-o[i-1][0])*k,o[i-1][1]+(o[i][1]-o[i-1][1])*k]}}}
function doors(){const n=N[here];D=n.l.map(([k,how,vx,vy])=>{const m=N[k],stairs=m.f!=n.f,known=how=='walk'||vx!==undefined;let x,y;if(how=='walk'){const p=path(here,k);[x,y]=p.at(Math.min(1.9,p.len*.6))}else if(known){const be=Math.atan2(vx-n.x,vy-n.y),r=Math.min(Math.hypot(vx-n.x,vy-n.y),2.2);x=n.x+Math.sin(be)*r;y=n.y+Math.cos(be)*r}
  const e=document.createElement('button');e.innerHTML=stairs?icon('up'):known?icon('go'):'';if(stairs&&m.f<n.f)e.firstChild.style.transform='scaleX(-1)';e.append(stairs?(k=='lounge'&&n.f==0||n.f<m.f&&k!='terrace'?L('up'):k=='terrace'?nm(m):L('down')):k=='aptliving'&&here=='reception'?L('apt'):k=='reception'&&here=='aptliving'?L('houseb'):nm(m));e.onclick=()=>go(k);
  return{k,e,x,y,ring:known,arrow:known&&!stairs?e.firstChild:null,a:0}});$('#go').replaceChildren(...D.map(d=>d.e))}
// each button's arrow points at its doorway as you turn
function arrows(){for(const d of D)if(d.arrow){const r=Math.round(near(Math.atan2(d.x-pos.x,d.y-pos.y)/RAD,C.b));if(r!==d.r){d.r=r;d.arrow.style.transform=`rotate(${r}deg)`}}}
/* ---- the small map: where you are and which way you face ---- */
function plan(){const n=N[here];$('#mw').setAttribute('d',PLAN[n.f]);$('#mr').innerHTML=Object.entries(N).filter(([,q])=>q.f==n.f&&q.r).map(([k,q])=>`<rect${k==here?' class="on"':''} x="${q.r[0]}" y="${20.4-q.r[3]}" width="${q.r[2]-q.r[0]}" height="${q.r[3]-q.r[1]}"/>`).join('')}
function face(){const y=20.4-pos.y,a=Math.min(38,Math.atan(C.tx)/RAD),e=s=>{const r=(C.b+s)*RAD;return`${(pos.x+Math.sin(r)*4).toFixed(2)} ${(y-Math.cos(r)*4).toFixed(2)}`};$('#mc').setAttribute('d',`M${pos.x.toFixed(2)} ${y.toFixed(2)}L${e(-a)}A4 4 0 0 1 ${e(a)}Z`);$('#me').setAttribute('cx',pos.x.toFixed(2));$('#me').setAttribute('cy',y.toFixed(2))}
/* ---- moving ---- */
const soft=q=>{q=clamp(q,0,1);return q*q*q*(q*(q*6-15)+10)},wait=ms=>new Promise(r=>setTimeout(r,ms));
const play=(ms,fn)=>new Promise(ok=>{let t0,done=false;const end=()=>{if(!done){done=true;fn(1);ok()}};const f=t=>{if(done)return;t0??=t;const q=(t-t0)/ms;if(q>=1)return end();fn(Math.max(0,q));requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(end,ms+4000)});
// one continuous move: turn to the path, follow it, and settle on the best view of the room
function stroll(a,b,b0){const p=path(a,b),n=N[b],h0=p.at(.9),turn=Math.abs(near(Math.atan2(h0[0]-N[a].x,h0[1]-N[a].y)/RAD,b0)),wait=Math.min(.24,turn/180*.26);let hd=b0,out=null,prev=0;
 return{ms:1300+p.len*430+turn*4.5,len:p.len,set(q){const u=soft((q-wait)/(1-wait)),s=u*p.len,[x,y]=p.at(s),z=p.at(s+.9),l=Math.hypot(z[0]-x,z[1]-y);if(l>.35)hd+=near(Math.atan2(z[0]-x,z[1]-y)/RAD,hd);if(q>.55&&out===null)out=near(n.o,hd);const w1=soft(q/(.34+wait)),w2=soft((q-.55)/.45),goal=b0+(hd-b0)*w1,want=goal+(out===null?0:(near(n.o,hd)+Math.round((out-near(n.o,hd))/360)*360))*w2;
  pos.x=x;pos.y=y;C.b+=want-prev;prev=want;
  // stand between the two nearest pictures and blend by how far along you are
  const L=this.chain,f=u*(L.length-1),i=Math.min(L.length-2,Math.floor(f));S.at=L[i];S.to=L[i+1];S.mix=soft((f-i-.18)/.64);return s},from(v){prev=v}}}
async function go(k,jump){if(moving||going||!here||k==here)return;going=true;try{await travel(k,jump)}finally{going=false}}
let going=false;
// names of the pictures along the walk, in walking order
const STEPS=(a,b)=>{const f=a+'-'+b,r=b+'-'+a,q=WALKS[f]?f:WALKS[r]?r:null;if(!q)return[];const l=Array.from({length:WALKS[q]},(_,i)=>q+(i+1));return q==f?l:l.reverse()};
async function travel(k,jump){const link=N[here].l.find(l=>l[0]==k),foot=!still&&!jump&&link?.[1]=='walk';moving=true;vb=vp=0;tip();app.classList.add('moving');const late=setTimeout(()=>tip('opening'),600);let o,mids=[];
 try{moving=false;[o,...mids]=await Promise.all([Scene.load(k),...(foot?STEPS(here,k).map(q=>Scene.step(q).catch(()=>null)):[])]);mids=mids.filter(Boolean);moving=true}catch{moving=false;app.classList.remove('moving');clearTimeout(late);tip();$('#veil').classList.remove('on');return oops('bad')}clearTimeout(late);if(tipKey=='opening')tip();const p0=C.p;$('#name').textContent=nm(N[k]);
 if(foot){const m=stroll(here,k,C.b);m.from(C.b);m.chain=[S.at,...mids,o];let n=0;await play(m.ms,q=>{const s=m.set(q);if(!P.size)C.p+=(-6-C.p)*.035;if(s>n*.72+.4&&s<m.len-.2){n++;Sound.step()}})}
 else{$('#veil').classList.add('on');if(link)Sound.step();await wait(still?0:300);C.b=N[k].o;C.p=-6;pos.x=N[k].x;pos.y=N[k].y}
 land(k,o);await wait(foot?0:60);$('#veil').classList.remove('on');moving=false;app.classList.remove('moving');wake();if(slow>40&&scale>.65){scale*=.82}slow=0}
function land(k,o){here=k;S.at=o;S.to=null;S.mix=0;pos.x=N[k].x;pos.y=N[k].y;doors();plan();$('#sun').hidden=N[k].night!==1;$('#name').textContent=nm(N[k]);
 prepare(k)}
// sharpen this room, then get the next ones ready so walking on is instant
function prepare(k){(async()=>{await Scene.sharp(k,true);for(const[l]of N[k].l){if(here!=k)return;await Scene.load(l).catch(()=>{});if(here==k)await Scene.sharp(l);if(here==k)await Promise.all(STEPS(k,l).map(q=>Scene.step(q).catch(()=>{})))}})()}
Scene.back=()=>{const k=here;if(!k)return;S.at=S.to=null;Scene.load(k).then(o=>land(k,o)).catch(()=>oops('bad'))};
/* ---- fingers ---- */
const P=new Map();let moved=0,t0=0,tm=0;
walk.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button)return;try{walk.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1){moved=0;t0=performance.now()}else moved=99;vb=vp=0;tm=performance.now();walk.classList.add('drag');wake()});
walk.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;wake();const k=C.ty*2/RAD/H(),gap=()=>{const a=[...P.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1};
 if(P.size>1){const d0=gap();P.set(e.pointerId,[e.clientX,e.clientY]);fov=clamp((fov||base())*d0/gap(),36,base()+4);return}
 const dx=(o[0]-e.clientX)*k,dy=(e.clientY-o[1])*k,now=performance.now(),dt=Math.max(4,now-tm);tm=now;moved+=Math.abs(e.clientX-o[0])+Math.abs(e.clientY-o[1]);P.set(e.pointerId,[e.clientX,e.clientY]);C.b+=dx;C.p+=dy;const m=Math.min(1,dt/40);vb+=(clamp(dx/dt,-.35,.35)-vb)*m;vp+=(clamp(dy/dt,-.2,.2)-vp)*m;if(moved>60&&tipKey=='tip')tip()});
const lift=e=>{if(!P.delete(e.pointerId))return;wake();if(P.size){vb=vp=0;moved=99;return}walk.classList.remove('drag');const n=performance.now();if(n-tm>70||still||moving)vb=vp=0;if(moved<10&&e.type=='pointerup'&&n-t0<450)tap(e.clientX,e.clientY)};
for(const t of['pointerup','pointercancel','lostpointercapture'])walk.addEventListener(t,lift);
walk.addEventListener('wheel',e=>{e.preventDefault();wake();fov=clamp((fov||base())*Math.exp(e.deltaY*.001),36,base()+4)},{passive:false});
walk.addEventListener('keydown',e=>{const m={ArrowLeft:[-.11,0],ArrowRight:[.11,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]}[e.key];if(!m||moving)return;if(m[0])vb=m[0];if(m[1])vp=m[1];wake();e.preventDefault()});
// tapping a ring on the floor walks there too
function tap(x,y){if(moving||!here)return;let best;for(const d of D)if(d.ring){const[a,b,f]=proj(d.x,d.y,.05),l=Math.hypot(a-x,(b-y)*1.2);if(f>.2&&l<Math.max(46,H()*.34/C.ty/f*.5)&&(!best||l<best[0]))best=[l,d]}if(best)go(best[1].k)}
let tipKey=null;function tip(k){tipKey=k||null;const t=$('#tip');if(k)t.textContent=L(k);t.classList.toggle('off',!k)}
/* ---- day and night ---- */
let dark=false,turnNo=0;function lamp(){$('#sun i').innerHTML=icon(dark?'sun':'moon');$('#sun span').textContent=L(dark?'day':'night')}
$('#sun').onclick=()=>{if(moving)return;dark=!dark;lamp();const a=S.night,b=+dark,me=++turnNo;play(still?1:1100,q=>{if(me!=turnNo)return;S.night=a+(b-a)*soft(q);wake();tone()});if(here)prepare(here)};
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
 cur={el,wrap,w,h,imgs,cut:k.cut,bg:k.cut?[edge(ims[0]),edge(ims[1])]:null};stage.append(wrap);if(k.cut){const box=document.createElement('div');box.id='dots';cur.dots=ROOMS[view].map(r=>{const e=document.createElement('button');e.className='dot'+(r.k==here?' me':'');e.textContent=ar?r.a:tall()?r.s||r.n:r.n;e.onclick=()=>drop(r);box.append(e);return{e,r}});wrap.append(box);cur.dots.forEach(q=>{q.w=q.e.offsetWidth;q.h=q.e.offsetHeight})}
 tone();fit();requestAnimationFrame(()=>requestAnimationFrame(()=>{wrap.classList.remove('in');wrap.style.transform='none';if(old){old.wrap.style.pointerEvents='none';old.wrap.style.opacity=0;setTimeout(()=>old.wrap.remove(),700)}}))}
function labels(){const o=view=='out',q=OUT[shot];$('#s').textContent=L(o?'credit':'pick');document.querySelectorAll('#floors button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==view));const R=$('#rooms');
 const list=o?OUT.map((q,i)=>[q[ar?2:1],()=>{shot=i;show()},i==shot]):ROOMS[view].filter((r,i,a)=>r.k&&a.findIndex(q=>q.k==r.k)==i).map(r=>[nm(r),()=>drop(r)]);const at=R.scrollLeft,same=R.dataset.v==view;R.dataset.v=view;R.replaceChildren(...list.map(([t,f,on])=>{const b=document.createElement('button');b.className='pill'+(o?'':' go');b.textContent=t;b.onclick=f;if(o)b.setAttribute('aria-pressed',on);return b}));R.scrollLeft=same?at:0;const c=R.querySelector('[aria-pressed=true]');c?.scrollIntoView({block:'nearest',inline:'center'})}
document.querySelectorAll('#floors button').forEach(b=>b.onclick=()=>{if(b.dataset.v==view)return fit();const d=b.dataset.v=='out'||view=='out'?0:Math.sign(b.dataset.v-view);view=b.dataset.v;show(d)});
function house(on){over=on;$('#over').classList.toggle('on',on);$('#over').setAttribute('aria-hidden',!on);for(const e of[walk,$('#top'),$('#bar'),$('#map')])e.inert=on;if(on){tip();oW=stage.clientWidth;oH=stage.clientHeight;view=String(N[here].f);show();$('#x').focus({preventScroll:true})}else{$('#all').focus({preventScroll:true});wake()}}
$('#map').onclick=$('#all').onclick=()=>{if(!moving)house(true)};$('#x').onclick=()=>house(false);
let dropping=false;async function drop(r){if(moving||dropping)return;dropping=true;try{await into(r)}finally{dropping=false}}
async function into(r){Scene.load(r.k).catch(()=>{});if(!still){const[u,v]=tall()?r.p:r.l;await glide(cam.x+u*cur.w*cam.z,cam.y+v*cur.h*cam.z,3.2,560)}if(r.k==here)return house(false);$('#veil').style.zIndex=11;$('#veil').classList.add('on');await wait(220);house(false);$('#veil').style.zIndex='';await go(r.k,true)}
const pts=new Map();let mv=0,lt=0;const zoomAt=(x,y,k)=>{const z=clamp(cam.z*k,min,min*(cur.cut?5:3));k=z/cam.z;cam.x=x-(x-cam.x)*k;cam.y=y-(y-cam.y)*k;cam.z=z;place()};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.dot'))return;stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);mv=0;vel=[0,0];stage.classList.add('drag')});
stage.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p||!cur)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(pts.size==1){cam.x+=dx;cam.y+=dy;vel=[dx,dy];mv+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);place()}else{const m=a=>[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])],a=m([...pts.values()]);pts.set(e.pointerId,[e.clientX,e.clientY]);const b=m([...pts.values()]);cam.x+=b[0]-a[0];cam.y+=b[1]-a[1];mv=99;zoomAt(b[0],b[1],b[2]/(a[2]||1))}});
const up=e=>{if(!pts.delete(e.pointerId)||pts.size)return;stage.classList.remove('drag');if(mv<8&&e.type=='pointerup'){const n=performance.now();if(n-lt<320){cam.z>min*1.3?fit():glide(e.clientX,e.clientY,2.2,380);lt=0}else lt=n}else if(!still)coast()};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();if(cur)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0016))},{passive:false});
function coast(){if(pts.size||Math.hypot(...vel)<.4||!over)return;cam.x+=vel[0];cam.y+=vel[1];vel=vel.map(v=>v*.92);place();requestAnimationFrame(coast)}
function glide(x,y,k,ms){const z0=cam.z,z1=clamp(z0*k,min,min*5),x0=cam.x,y0=cam.y;return play(ms,q=>{const e=soft(q),z=z0+(z1-z0)*e;cam.z=z;cam.x=x-(x-x0)*z/z0;cam.y=y-(y-y0)*z/z0;place()})}
/* ---- words ---- */
const ear=()=>{$('#snd').innerHTML=icon(Sound.on?'snd':'mute');$('#snd').setAttribute('aria-pressed',Sound.on)};$('#snd').onclick=async()=>{await Sound.set(!Sound.on);ear()};
function words(){document.documentElement.lang=ar?'ar':'en';for(const e of['#app','#top','#tip','#bar','#dock','#hi','#oops'])$(e).dir=ar?'rtl':'ltr';for(const[e,k]of[['#map','all'],['#snd','snd'],['#x','close']])$(e).setAttribute('aria-label',L(k));$('#lang b').textContent=ar?'EN':'ع';$('#lang').setAttribute('aria-label',ar?'English':'العربية');$('#all i').innerHTML=icon('home');$('#all span').textContent=L('all');$('#hi p').textContent=L('hi');$('#in').textContent=L('in');walk.setAttribute('aria-label',L('tip'));$('#over').setAttribute('aria-label',L('all'));document.querySelectorAll('#floors button').forEach(b=>b.textContent=L(b.dataset.v=='out'?'out':'f'+b.dataset.v));lamp();if(tipKey)tip(tipKey);if(here){$('#name').textContent=nm(N[here]);doors()}}
$('#lang').onclick=()=>{if(moving)return;ar=!ar;words();wake()};$('#x').innerHTML=icon('x');ear();words();
let ot;function oops(k){const e=$('#oops');e.textContent=L(k);e.hidden=false;clearTimeout(ot);ot=setTimeout(()=>e.hidden=true,5000)}
addEventListener('keydown',e=>{if(e.key=='Escape'&&over)house(false)});
new ResizeObserver(()=>{wake();if(!over)return;const a=tall();oW=stage.clientWidth;oH=stage.clientHeight;a!=tall()&&view!='out'?show():fit()}).observe(stage);
/* ---- the door ---- */
const FIRST='court';let ready;const open1=()=>{ready=Scene.load(FIRST);ready.then(()=>Scene.sharp(FIRST),()=>{})};
let gl1=false;try{gl1=Scene.init()}catch(e){console.error(e)}if(gl1)open1();else oops('nogl');
$('#in').onclick=async()=>{if(inside||!gl1)return;inside=true;Sound.set(true).then(ear);const late=setTimeout(()=>$('#in').textContent=L('opening'),250);let o;try{o=await ready}catch{inside=false;clearTimeout(late);$('#in').textContent=L('in');oops('bad');open1();return}clearTimeout(late);
 const n=N[FIRST],r=n.o*RAD;C.b=n.o;land(FIRST,o);moving=true;app.classList.add('moving');run=true;requestAnimationFrame(frame);$('#door').classList.add('open');walk.focus({preventScroll:true});let was=18;C.b=n.o+18;
 await play(still?1:2600,q=>{const k=1-soft(q);pos.x=n.x-Math.sin(r)*.4*k;pos.y=n.y-Math.cos(r)*.4*k;C.b+=18*k-was;was=18*k});moving=false;app.classList.remove('moving');wake();tip('tip');setTimeout(()=>{if(tipKey=='tip')tip()},6000)};
