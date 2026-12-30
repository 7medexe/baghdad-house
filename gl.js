// The walking view. Each spot is a 360 picture wrapped onto the real shape of the room (its depth map),
// so stepping away from the centre moves near things past far things.
const LO=-62,HI=58,GW=360,GH=120,RAD=Math.PI/180;
const Scene=(cv=>{
 let gl,P,Q,R,quad,dust,drops,lost=false;const nodes={};
 const VS=`attribute vec4 a;uniform vec3 e;uniform vec3 r,u,f;uniform vec2 t;varying highp vec3 v;varying float g;
 void main(){v=a.xyz;g=a.w;vec3 p=a.xyz-e;float x=dot(p,r),y=dot(p,u),z=dot(p,f);gl_Position=vec4(x/t.x,y/t.y,z*1.0008-.04,z);}`;
 const FS=`precision highp float;varying highp vec3 v;varying float g;uniform sampler2D day,ngt,msk;uniform float b0,k,hasN,hasM,T,al,off;uniform vec3 so,wa,ce;uniform vec2 px;
 vec3 at(vec2 q){vec3 C=texture2D(day,q).rgb;if(hasN>0.&&k>0.)C=mix(C,texture2D(ngt,q).rgb,k);return C;}
 float n(vec2 p){return sin(p.x*3.1+T*1.3)*sin(p.y*2.7-T*1.1)+.5*sin(p.x*7.3-T*2.1+p.y*5.);}
 void main(){vec3 d=normalize(v);float l=(atan(d.x,d.y)-b0)/6.2831853+.5,la=asin(clamp(d.z,-1.,1.))*57.29578;
 vec2 q=vec2(fract(l),clamp((${HI}.-la)/${HI-LO}.,.001,.999));vec3 m=hasM>0.?texture2D(msk,q).rgb:vec3(0.);float water=smoothstep(.7,.9,m.b),leaf=smoothstep(.25,.45,m.b)*(1.-water);
 vec3 w=v+ce;vec2 c=w.xy-vec2(2.75,8.63);float rr=length(c),wv=n(w.xy*6.)+1.6*sin(rr*34.-T*5.)*exp(-rr*1.6);
 vec2 o=water*vec2(wv,n(w.yx*6.+3.))*.0011+leaf*vec2(sin(T*1.1+w.x*4.+w.z*3.),.5*cos(T*.9+w.y*5.))*.00055*(.5+.5*sin(T*.37+w.y));
 q+=o;q.x=fract(q.x);vec3 C=at(q);float cap=max(smoothstep(-61.,-68.,la),smoothstep(57.,66.,la));if(cap>0.){vec3 A=vec3(0.);float st=.012+.10*cap;for(int i=-3;i<=3;i++)A+=at(vec2(fract(q.x+float(i)*st),q.y));C=mix(C,A/7.,cap);}
 if(g>.02&&off>.12){vec3 A=vec3(0.);for(int i=-2;i<=2;i++)for(int j=-1;j<=1;j++)A+=at(vec2(fract(q.x+float(i)*.011),clamp(q.y+float(j)*.022,.001,.999)));C=mix(C,A/15.,smoothstep(.02,.7,g)*smoothstep(.12,.6,off));}
 C*=mix(vec3(1.),so,m.r)*mix(vec3(1.),wa,m.g);C+=water*smoothstep(1.3,2.3,wv)*vec3(.30,.29,.24)*(1.-.55*k);
 vec2 s=gl_FragCoord.xy/px-.5;C*=1.-.34*dot(s,s);gl_FragColor=vec4(C,al);}`;
 const VP=`attribute vec4 a;uniform vec3 e,r,u,f;uniform vec2 t;uniform float T,mode,h;varying float o;
 void main(){vec3 p;float s;if(mode<.5){p=a.xyz+vec3(.18*sin(T*.21+a.w*40.),.18*cos(T*.17+a.w*23.),.12*sin(T*.13+a.w*31.));s=.004;o=.5+.5*sin(T*.6+a.w*60.);}
 else{float q=fract(T*a.z+a.w);if(a.y>0.){float y=q*.62;p=vec3(2.75+cos(a.x)*(.41+.04*q),8.63+sin(a.x)*(.41+.04*q),1.22-.5*9.8*y*y*.45);if(p.z<.41)p.z=.41;s=.0048;o=.75*(1.-q*.3);}
 else{float y=q*.5;p=vec3(2.75+cos(a.x)*y*.38,8.63+sin(a.x)*y*.38,1.33+1.25*y-4.*y*y);s=.0045;o=.8;}}
 p-=e;float z=dot(p,f);gl_Position=vec4(dot(p,r)/t.x,dot(p,u)/t.y,z*1.0008-.04,z);gl_PointSize=clamp(h*s/max(z,.1),1.,9.);if(z<.12)gl_Position=vec4(2.,2.,2.,1.);}`;
 const FP=`precision mediump float;varying float o;uniform vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,c.a*o*smoothstep(.5,.12,d));}`;
 const VR=`attribute vec2 a;uniform vec3 e,r,u,f,p0;uniform vec2 t;uniform float s;varying vec2 v;void main(){v=a;vec3 p=p0+vec3(a*s,0.)-e;float z=dot(p,f);gl_Position=vec4(dot(p,r)/t.x,dot(p,u)/t.y,z*1.0008-.05,z);}`;
 const FR=`precision mediump float;varying vec2 v;uniform float T,A;void main(){float d=length(v);float w=fract(T*.45);float a=smoothstep(.06,.0,abs(d-.62))*.95+smoothstep(.62,.0,d)*.20+smoothstep(.05,.0,abs(d-.62-.36*w))*(1.-w)*.7;gl_FragColor=vec4(1.,.95,.86,a*A);}`;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;U[k]=gl.getUniformLocation(p,k)}return{p,U}};
 function init(){gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl||!gl.getExtension('OES_element_index_uint'))return false;P=prog(VS,FS);Q=prog(VP,FP);R=prog(VR,FR);
  const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b};quad=buf([-1,-1,1,-1,-1,1,1,1]);
  const d=[];for(let i=0;i<60;i++)d.push(Math.random(),Math.random(),Math.random(),Math.random());dust=d;const w=[];for(let i=0;i<440;i++)w.push(i%22/22*6.2832+(Math.random()-.5)*.03,1,1.45+Math.random()*.12,Math.random());for(let i=0;i<160;i++)w.push(Math.random()*6.2832,0,1.5+Math.random()*.6,Math.random());drops=buf(w);
  const ix=[];const W=GW+1,cap=W*GH;for(let j=0;j<GH-1;j++)for(let i=0;i<GW;i++){const a=j*W+i;ix.push(a,a+W,a+1,a+1,a+W,a+W+1)}for(let i=0;i<GW;i++)ix.push(cap,i,i+1,cap+1,(GH-1)*W+i+1,(GH-1)*W+i);
  Scene.ix=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,Scene.ix);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);Scene.nx=ix.length;gl.enableVertexAttribArray(0);return true}
 const get1=async u=>{for(let i=0;;i++)try{const r=await fetch(u);if(!r.ok)throw Error(u);return r}catch(e){if(i>1)throw e;await new Promise(r=>setTimeout(r,500+i*900))}};
 // one piece of work per frame, so getting the next pictures ready never makes a step stutter
 let line=Promise.resolve();const slot=()=>line=line.then(()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,60)}));
 const calm=async()=>{while(Scene.busy?.())await new Promise(r=>setTimeout(r,90))};
 const bmp=async(u,op)=>{const r=await get1(u);const b=await r.blob();if(window.createImageBitmap)try{return await createImageBitmap(b,op||{})}catch{}return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(b)})};
 function tex(im,old){const t=old||gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);const M=gl.getParameter(gl.MAX_TEXTURE_SIZE);let s=im;if(im.width>M){s=document.createElement('canvas');s.width=M;s.height=Math.round(im.height*M/im.width);s.getContext('2d').drawImage(im,0,0,s.width,s.height)}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,s);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);im.close?.();return t}
 function shape(k,im){const c=document.createElement('canvas');c.width=GW;c.height=GH;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const px=g.getImageData(0,0,GW,GH).data,D=new Float32Array(GW*GH);for(let i=0;i<D.length;i++)D[i]=(px[i*4]*256+px[i*4+1])/65535*40;
  const W=GW+1,v=new Float32Array((W*GH+2)*4),b0=N[k].b*RAD,at=(i,j)=>D[Math.min(GH-1,Math.max(0,j))*GW+(i+GW)%GW];
  for(let j=0;j<GH;j++){const la=(HI-(j+.5)*(HI-LO)/GH)*RAD,cl=Math.cos(la),sl=Math.sin(la);for(let i=0;i<W;i++){const be=b0+((i+.5)/GW-.5)*2*Math.PI,d=at(i,j);let mn=d,mx=d;for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=at(i+x,j+y);mn=Math.min(mn,q);mx=Math.max(mx,q)}const o=(j*W+i)*4;v[o]=Math.sin(be)*cl*d;v[o+1]=Math.cos(be)*cl*d;v[o+2]=sl*d;v[o+3]=mx/mn>1.16&&mx-mn>.22?1:0}}
  const o=W*GH*4;v[o+2]=v[2*4+2]||2;v[o+6]=-(N[k].step?1.45:1.45);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);return{b,D}}
  // small picture and shape first so a step never waits; the sharp ones follow
 function load(k){const o=nodes[k]??={k};return o.first??=(async()=>{try{const z=bmp(`i/z_${k}.png`,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),l=bmp(`i/s_${k}.webp`),ln=N[k].night?bmp(`i/s_${k}_n.webp`).catch(()=>null):null;const im=await Promise.all([z,l,ln]);await slot();const g=shape(k,im[0]);await slot();o.day=tex(im[1]);if(im[2]){await slot();o.ngt=tex(im[2])}Object.assign(o,g);return o}catch(e){delete nodes[k];throw e}})()}
 // the pictures along a path: only the time of day being shown
 function step(k,nt=S.night>.5){const n=nt?'_n':'';const o=nodes[k]??={k};o.mid=true;return o['w'+n]??=(async()=>{try{const[d,l]=await Promise.all([o.D?null:bmp(`i/z_${k}.png`,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),bmp(`i/w_${k}${n}.webp`)]);let g;if(d&&!o.D){await slot();g=shape(k,d)}await slot();o[nt?'ngt':'day']=tex(l);if(g&&!o.D)Object.assign(o,g);return o}catch(e){delete o['w'+n];if(!o.D)delete nodes[k];throw e}})()}
 const get=(k,nt)=>N[k].step?step(k,nt):load(k),ready=(k,nt=S.night>.5)=>{const o=nodes[k];return!!o?.D&&(N[k].step?!!o[nt?'ngt':'day']:true)};
 // full-size pictures. They only go to the graphics chip while nothing is moving, so they never cause a stutter
 function sharp(k,both){const o=nodes[k];if(!o)return Promise.resolve();const only=N[k].night=='only',two=N[k].night&&!only,now=only||two&&S.night>.5?'n':'d';const one=(id,u,key)=>o[id]??=(async()=>{try{const im=await bmp(u);await calm();if(nodes[k]!==o){im.close?.();return}o[key]=tex(im,o[key])}catch{o[id]=null}})();
  const pic=q=>one('f'+q,`i/p_${k}${q=='n'?'_n':''}.webp`,q=='n'&&!only?'ngt':'day');return(async()=>{await pic(now);if(N[k].m)await one('fm',`i/m_${k}.webp`,'msk');if(both&&two)await pic(now=='n'?'d':'n')})()}
 // let go of pictures that are far behind; near is every picture in order of walking distance
 function prune(near){const full=near.filter(k=>!N[k].step).slice(0,4),keep=new Set(near.slice(0,44));for(const o of Object.values(nodes)){if(!o.D||o===S.at||o===S.to)continue;if(!keep.has(o.k)||(o.fd||o.fn)&&!full.includes(o.k)){for(const q of['day','ngt','msk'])o[q]&&gl.deleteTexture(o[q]);gl.deleteBuffer(o.b);delete nodes[o.k]}}}
 let ax;const aim=(A,c)=>{for(const q of['r','u','f'])gl.uniform3fv(A.U[q],ax[q]);gl.uniform2f(A.U.t,c.tx,c.ty)};
 function basis(c){const B=c.b*RAD,p=c.p*RAD,s=Math.sin(B),o=Math.cos(B),sp=Math.sin(p),cp=Math.cos(p);return ax={r:[o,-s,0],u:[-s*sp,-o*sp,cp],f:[s*cp,o*cp,sp]}}
 function one(o,c,al,first){const n=N[o.k],e=[c.x-n.x,c.y-n.y,c.z-n.z],off=Math.hypot(...e);gl.useProgram(P.p);aim(P,c);gl.uniform3fv(P.U.e,e);gl.uniform3f(P.U.ce,n.x,n.y,n.z);gl.uniform1f(P.U.b0,n.b*RAD);[['day','day',0],['ngt','ngt',1],['msk','msk',2]].forEach(([u,q,i])=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,o[q]||o.day||o.ngt);gl.uniform1i(P.U[u],i)});
  gl.uniform1f(P.U.hasN,o.ngt&&o.day?1:0);gl.uniform1f(P.U.hasM,o.msk?1:0);gl.uniform1f(P.U.k,S.night);gl.uniform1f(P.U.T,c.T);gl.uniform1f(P.U.al,al);gl.uniform1f(P.U.off,off);gl.uniform3fv(P.U.so,S.sofa);gl.uniform3fv(P.U.wa,S.wall);gl.uniform2f(P.U.px,cv.width,cv.height);
  gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,Scene.ix);
  if(al<1){gl.colorMask(false,false,false,false);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);gl.drawElements(gl.TRIANGLES,Scene.nx,gl.UNSIGNED_INT,0);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL)}gl.drawElements(gl.TRIANGLES,Scene.nx,gl.UNSIGNED_INT,0);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}
 let db;
 function draw(c,rings){const w=cv.width,h=cv.height;gl.viewport(0,0,w,h);gl.clearColor(.1,.086,.075,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);basis(c);if(!S.at?.D)return;one(S.at,c,1,true);if(S.to?.D&&S.mix>0){gl.clear(gl.DEPTH_BUFFER_BIT);one(S.to,c,S.mix,false)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);const e=[c.x,c.y,c.z];
  if(N[S.at.k].f==0){gl.useProgram(Q.p);aim(Q,c);gl.uniform3fv(Q.U.e,e);gl.uniform1f(Q.U.T,c.T);gl.uniform1f(Q.U.h,h/c.ty/2*2);
   if(Math.hypot(c.x-2.75,c.y-8.63)<9){gl.bindBuffer(gl.ARRAY_BUFFER,drops);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.uniform1f(Q.U.mode,1);gl.uniform4f(Q.U.c,1,.98,.92,.38-.1*S.night);gl.drawArrays(gl.POINTS,0,600)}}
  if(S.dust){gl.useProgram(Q.p);aim(Q,c);const n=N[S.at.k];gl.uniform3fv(Q.U.e,e);gl.uniform1f(Q.U.T,c.T);gl.uniform1f(Q.U.h,h/c.ty);if(!db||db.k!=S.at.k){const v=[];for(let i=0;i<dust.length;i+=4)v.push(n.x+(dust[i]-.5)*5,n.y+(dust[i+1]-.5)*5,n.z-1.15+dust[i+2]*2.4,dust[i+3]);db=db||{b:gl.createBuffer()};db.k=S.at.k;gl.bindBuffer(gl.ARRAY_BUFFER,db.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW)}gl.bindBuffer(gl.ARRAY_BUFFER,db.b);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.uniform1f(Q.U.mode,0);gl.uniform4f(Q.U.c,1,.86,.64,.22*(1-.75*S.night));gl.drawArrays(gl.POINTS,0,60)}
  if(rings.length){gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(R.p);aim(R,c);gl.uniform3fv(R.U.e,e);gl.uniform1f(R.U.T,c.T);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(const q of rings){if(q.a<.02)continue;gl.uniform3f(R.U.p0,q.x,q.y,q.z);gl.uniform1f(R.U.s,.34);gl.uniform1f(R.U.A,q.a);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
  gl.depthMask(true);gl.disable(gl.BLEND)}
 // straight line from the eye into the room: how far until it meets something
 function reach(k,be,la){const o=nodes[k];if(!o?.D)return 3;const l=((be-N[k].b)/360+.5)%1,i=Math.floor(((l+1)%1)*GW),j=Math.min(GH-1,Math.max(0,Math.floor((HI-la)/(HI-LO)*GH)));return o.D[j*GW+i]||30}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{for(const k in nodes)delete nodes[k];db=null;init();lost=false;Scene.back?.()});
 return{init,get,ready,load,sharp,step,prune,draw,reach,basis,nodes,get lost(){return lost}}})(document.querySelector('#gl'));
