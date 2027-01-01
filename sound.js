// Every sound is made here, nothing is downloaded: water, birds, crickets, wind, the town far off, footsteps
const Sound=(()=>{let c,out,dry,wet,water,wp,wl,room,wind,wf,town,leaf,timer,on=false,near=0,hr='d',open=0,roof=0,beat=0,place_='';
 const noise=(sec,brown)=>{const b=c.createBuffer(1,c.sampleRate*sec,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=brown?(l+.02*w)/1.02:w;d[i]=brown?l*3.5:w}const f=Math.floor(c.sampleRate*.05);for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*k+d[d.length-f+i]*(1-k)}return b};
 const node=(t,p={},...to)=>{const n=c['create'+t]();for(const k in p)n[k]?.setValueAtTime?n[k].value=p[k]:n[k]=p[k];let q=n;for(const x of to){q.connect(x);q=x}return n};
 const loop=(buf,...to)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;let q=s;for(const x of to){q.connect(x);q=x}s.start(0,Math.random()*buf.duration);return s};
 const wobble=(par,rate,depth)=>{const l=c.createOscillator(),g=node('Gain',{gain:depth});l.frequency.value=rate;l.connect(g);g.connect(par);l.start()};
 // a plastered room answers a little; a yard hardly at all
 const echo=()=>{const n=c.sampleRate*.9,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){const q=i/n;l+=((Math.random()*2-1)-l)*(.55-.4*q);d[i]=l*Math.pow(1-q,5.5)*(i<c.sampleRate*.006?0:1)}}return b};
 function build(){c=new(window.AudioContext||webkitAudioContext)();out=node('Gain',{gain:0},node('DynamicsCompressor'),c.destination);dry=node('Gain',{gain:1},out);wet=node('Gain',{gain:0},node('Convolver',{buffer:echo()}),out);dry.connect(wet);
  wp=c.createStereoPanner?node('StereoPanner',{},dry):node('Gain',{},dry);wl=node('BiquadFilter',{type:'lowpass',frequency:6000},wp);water=node('Gain',{gain:0},wl);
  for(const[f,q,g]of[[1900,.5,.040],[5200,.6,.060]]){const a=node('Gain',{gain:g},water);wobble(a.gain,.3+f/3000,g*.35);loop(noise(7.3+f/2000),node('BiquadFilter',{type:'bandpass',frequency:f,Q:q}),node('BiquadFilter',{type:'lowpass',frequency:5200}),a)}
  const br=noise(11,true);room=node('Gain',{gain:.010},out);loop(br,node('BiquadFilter',{type:'lowpass',frequency:240}),room);
  // wind: one slow breath over another, so it never repeats in step
  wind=node('Gain',{gain:0},out);wf=node('BiquadFilter',{type:'bandpass',frequency:420,Q:.7},wind);wobble(wf.frequency,.071,170);wobble(wf.frequency,.113,90);const wg=node('Gain',{gain:.55},wf);wobble(wg.gain,.053,.25);wobble(wg.gain,.19,.13);loop(noise(9.1),wg);
  leaf=node('Gain',{gain:0},out);const lg=node('Gain',{gain:.3},node('BiquadFilter',{type:'highpass',frequency:3200}),leaf);wobble(lg.gain,.083,.2);wobble(lg.gain,.31,.1);loop(noise(6.7),lg);
  // the town: a low far hum of traffic
  town=node('Gain',{gain:0},out);const tg=node('Gain',{gain:.8},node('BiquadFilter',{type:'lowpass',frequency:170}),town);wobble(tg.gain,.037,.25);loop(br,tg)}
 const at=(pan,g,f)=>{const p=c.createStereoPanner?node('StereoPanner',{pan},dry):dry;return node('Gain',{gain:g},node('BiquadFilter',{type:'lowpass',frequency:f||900+open*7000},p))};
 const tone=(d,t,f0,f1,len,g,type='sine')=>{const o=c.createOscillator(),a=node('Gain',{gain:0},d);o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+len*.18);a.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(a);o.start(t);o.stop(t+len+.02)};
 const blip=(t,f0,f1,len,g)=>{const o=c.createOscillator(),a=node('Gain',{gain:0},water);o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+len);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.002);a.gain.setTargetAtTime(0,t+.002,len*.32);o.connect(a);o.start(t);o.stop(t+len*2.2)};
 function tick(){if(!on||c.state!='running')return;const t=c.currentTime+.03,r=Math.random;
  if(near>.05){const n=26+Math.floor(r()*12);for(let i=0;i<n;i++){const f=480*Math.pow(5.4,r()),l=.010+r()*r()*.055;blip(t+r()*.25,f,f*(1.08+r()*.35),l,(.022+.12*r()*r()*r())*Math.pow(500/f,.35))}}
  // sparrows by day; at sunset they gather and talk over one another; crickets take the night
  const birds={d:.045,g:.11,n:0}[hr];if(r()<birds){const d=at(r()*1.6-.8,.05+.15*open*(.5+.5*r())),b=2300+r()*1500,n=2+Math.floor(r()*5);let q=t;for(let i=0;i<n;i++){tone(d,q,b*(1+r()*.25),b*(.75+r()*.6),.06+r()*.09,.5);q+=.10+r()*.13}}
  // now and then a laughing dove, as on every roof in Baghdad
  if(hr!='n'&&r()<.006){const d=at(r()*1.2-.6,.05+.10*open,1400);let q=t;for(const[l,f]of[[.16,560],[.12,600],[.22,640],[.14,600],[.16,560]]){tone(d,q,f,f*.94,l,.8);q+=l+.07}}
  if(hr=='n')for(const[k,b,pan]of[[0,4310,-.5],[1,4620,.6]]){if(((beat+k*2)%(3+k))==0){const d=at(pan,.02+.09*open);for(let i=0;i<4;i++)tone(d,t+i*.036+k*.09,b,b*.985,.030,.6)}}
  // a car passing at the end of the street
  if(open&&r()<.004){const g=node('Gain',{gain:0},node('BiquadFilter',{type:'lowpass',frequency:320}),dry),s=c.createBufferSource();s.buffer=noise(6,true);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+2.6);g.gain.linearRampToValueAtTime(0,t+5.8);s.connect(g);s.start(t);s.stop(t+6)}beat++}
 const STEP={tile:[[.50,190,.11,1.1],[.28,95,.16,.9],[.10,640,.10,.6]],wood:[[.55,150,.13,1.6],[.34,82,.19,1.2],[.05,420,.12,.7]],grit:[[.34,170,.11,.8],[.20,90,.15,.9],[.16,1500,.13,.35]]};
 return{get on(){return on},async set(v){if(v&&!c)try{build()}catch{return on=false}on=v&&!!c;if(on){await c.resume();out.gain.cancelScheduledValues(c.currentTime);out.gain.setTargetAtTime(.9,c.currentTime,.9);timer??=setInterval(tick,250)}else if(c)out.gain.setTargetAtTime(0,c.currentTime,.15);return on},
  // where you stand decides how loud the fountain is and from which ear, and how much of the outside reaches you
  place(x,y,b,h,isOut,f){if(!on)return;hr=h;const dx=2.75-x,dy=8.63-y,d=Math.hypot(dx,dy);near=f==0?1/(1+d*d*(isOut?.08:.22)):f==1&&d<7?.10/(1+d*.3):0;open=isOut?1:.25;roof=isOut&&f==2?1:0;const T=c.currentTime,to=(p,v,k=.6)=>p.setTargetAtTime(v,T,k);to(water.gain,near*1.1,.25);to(wl.frequency,isOut?7500:1500,.3);if(wp.pan)to(wp.pan,Math.sin(Math.atan2(dx,dy)-b*Math.PI/180)*Math.min(.75,d*.3),.1);
   to(wind.gain,roof?.085:isOut?.022:.004,1.2);to(leaf.gain,isOut?.020:0,1.2);to(town.gain,roof?.16:isOut&&y<1?.13:isOut?.06:.018,1.2);to(wet.gain,isOut?.05:.16,.8);to(room.gain,isOut?0:.010,.8)},
  step(k){if(!on)return;const t=c.currentTime+.01;for(const[g,f,len,q]of STEP[k]||STEP.tile){const s=c.createBufferSource();s.buffer=steps_[Math.floor(Math.random()*steps_.length)]??(steps_.push(noise(.3)),steps_.at(-1));const a=node('Gain',{gain:0},dry),v=g*(.8+Math.random()*.35);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.014);a.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(node('BiquadFilter',{type:'bandpass',frequency:f*(.9+Math.random()*.25),Q:q},node('BiquadFilter',{type:'lowpass',frequency:k=='grit'?2600:800}),a));s.start(t);s.stop(t+len)}},
  quiet(h){if(!c||!on)return;h?c.suspend():c.resume()}}})(),steps_=[];
document.addEventListener('visibilitychange',()=>Sound.quiet(document.hidden));
