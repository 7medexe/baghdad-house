// The house itself, drawn live: real shapes and materials with the light baked on.
const RAD=Math.PI/180;
const Live=(cv=>{
 const small=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;let gl,ok16=false,r11=false,scale=1,P={},FB={},lost=false,aniso=null;const tex={},floors={},env={},navs={},skies={};
 const TM=`vec3 agx(vec3 c){c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;return 15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;}
 vec3 agxo(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.26));l=pow(max(l,0.),1.26);c=l+(c-l)*1.12;c*=vec3(.985,1.,1.035);c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;return pow(max(c,0.),vec3(2.2));}`;
 const DEC=`vec3 dec(vec3 c){vec3 x=c*c*(.8+.2*c);return x/max(1.-x,.004);}`;
 const VS=`#version 300 es
 precision highp float;layout(location=0)in vec4 p;layout(location=1)in vec2 n;layout(location=2)in vec4 a;layout(location=3)in vec4 b;layout(location=4)in vec4 c;
 uniform vec3 lo,e,r,u,f,sz;uniform float z0,T,sw;uniform vec4 M[5];uniform vec2 t;centroid out vec3 w,N;centroid out vec4 A,B,D;
 void main(){vec3 q=p.xyz*sz+lo;w=q;vec3 m=vec3(n,1.-abs(n.x)-abs(n.y));float k=max(-m.z,0.);m.xy-=vec2(m.x>=0.?k:-k,m.y>=0.?k:-k);N=normalize(m);A=a;B=b;D=c;float sway=M[3].z*sw;if(sway>0.){float h=sin(w.x*2.3+T*.9)+.6*sin(w.y*3.1+T*1.37+w.z*2.)+.35*sin(w.x*7.1-T*2.3+w.z*5.);q.xy+=vec2(h,sin(w.x*1.7+w.y*2.1-T*.8)+.4*sin(w.y*6.+T*2.1))*sway;q.z+=h*sway*.35;}q.z+=z0;q-=e;float z=dot(q,f);gl_Position=vec4(dot(q,r)/t.x,dot(q,u)/t.y,z*1.0002-.06,z);}`;
 const FS=k=>`#version 300 es
 precision highp float;precision highp sampler2D;centroid in vec3 w,N;centroid in vec4 A,B,D;layout(location=0)out vec4 O;
 uniform vec3 e,C0,C1,haze,sun;uniform float z0,mixl,lit,T,ex,exv,emix,fog;uniform vec4 M[5];uniform vec2 lg;uniform float lit0;uniform sampler2D map,lmd,lmn,e0,e1;
 #define tint M[0].xyz
 #define sc M[1].x
 #define val M[1].y
 #define sat M[1].z
 #define con M[1].w
 #define rough M[2].x
 #define bump M[2].y
 #define coat M[2].z
 #define metal M[2].w
 #define leaf M[3].y
 #define grey M[3].w
 #define ec M[4].xyz
 #define em M[4].w
 float p5(float x){float y=x*x;return y*y*x;}
 vec3 lm(sampler2D s,vec2 q){float y=q.y*lg.y,u=clamp(q.x*.5,lg.x,.5-lg.x),v=.66666667+max(y*.5,lg.x*lg.y);float Y=texture(s,vec2(q.x,y)).r,b=texture(s,vec2(u,v)).r-.50196,r=texture(s,vec2(u+.5,v)).r-.50196;return clamp(vec3(Y+1.402*r,Y-.344136*b-.714136*r,Y+1.772*b),0.,1.);}
 ${DEC}
 vec3 envo(sampler2D s,vec3 d,float l){vec2 q=vec2(atan(d.x,d.y)/6.2831853+.5,clamp((58.-asin(clamp(d.z,-1.,1.))*57.29578)/120.,.01,.99));vec3 c=textureLod(s,q,l).rgb;return dec(c*.985);}
 vec3 RZ(vec3 P,vec3 C,vec3 R){vec3 d=P-C;return normalize(d+R*(2.6+length(d)));}
 vec3 ev(vec3 P,vec3 R,float l){if(emix<=.002)return envo(e0,RZ(P,C0,R),l);if(emix>=.998)return envo(e1,RZ(P,C1,R),l);return mix(envo(e0,RZ(P,C0,R),l),envo(e1,RZ(P,C1,R),l),emix);}
 float wv(vec2 p){return sin(p.x*3.1+T*1.3)*sin(p.y*2.7-T*1.1)+.5*sin(p.x*7.3-T*2.1+p.y*5.);}
 void main(){int m=int(M[0].w+.5);vec3 V=normalize(e-vec3(w.xy,w.z+z0)),n=normalize(N);if(!gl_FrontFacing&&dot(n,V)<0.)n=-n;vec3 al=tint,E;float h=0.;
 ${k=='L'?`vec3 d0=dec(lm(lmd,A.xy));E=mixl>0.?mix(d0,dec(lm(lmn,A.xy)),mixl):d0;`:`vec3 d0=dec(clamp(A.rgb,0.,.97));E=mixl>0.?mix(d0,dec(clamp(B.rgb,0.,.97)),mixl):d0;`}
 if(m==1||m==2){vec2 q;${k=='L'?`if(m==2)q=vec2(B.x,1.-B.y);else`:''}{vec3 s=abs(n);q=s.x>s.y&&s.x>s.z?w.yz:s.y>s.z?w.xz:w.xy;if(M[3].x>.5)q=q.yx;q/=sc;}
  vec3 c=texture(map,q).rgb;if(grey>0.)c=c.rrr*grey;float v=max(c.r,max(c.g,c.b));h=v;c=mix(vec3(v),c,sat)*val;c=max(c*con-(con-1.)*.5,0.);al*=c;}
 ${k=='V'?`if(m==3)al=D.rgb*D.rgb*(.8+.2*D.rgb);`:''}
 vec3 nb=n;if(bump>0.){vec3 px=dFdx(w),py=dFdy(w);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(py,n),r2=cross(n,px);float d=dot(px,r1);vec3 g=sign(d)*(hx*r1+hy*r2);nb=normalize(max(abs(d),1e-9)*n-g*bump*.012);float a=min(1.,length(e-w-vec3(0,0,z0))*.12);nb=normalize(mix(nb,n,a));if(dot(nb,n)<.7)nb=n;}
 if(leaf>0.){float back=clamp(dot(-V,sun)*.5+.5,0.,1.);back*=back*back;al=mix(al,al*vec3(1.05,1.25,.55)+vec3(.012,.03,0.),leaf*(.25+.75*back));E*=1.+.55*back*leaf;}
 float nv=max(dot(nb,V),0.),L=dot(E,vec3(.3,.6,.1));
 vec3 R=reflect(-V,nb);E*=clamp(1.+dot(nb-n,normalize(vec3(.35,-.3,.8)))*1.1,.45,1.6);
 float rg=clamp(rough,.03,1.);vec3 f0=mix(vec3(.04),al,metal);vec3 F=f0+(max(vec3(1.-rg),f0)-f0)*p5(clamp(1.-nv,0.,1.));
 vec3 PW=vec3(w.xy,w.z+z0);float ld=rg*7.;
 vec3 S=ev(PW,R,ld)/exv;float occ=clamp(L*ex*2.4+.06,0.,1.);
 S=min(S,vec3(3.2)/ex);vec3 col=al*E*mix(1.-F,vec3(.42),metal)+S*F*occ*mix(1.,.75,rg)*(m==3&&metal<.5?.45:1.);
 if(coat>0.){float lc=1.2;vec3 S2=ev(PW,R,lc)/exv;float Fc=(.04+.96*p5(1.-nv))*coat;col=mix(col,S2*occ,Fc);}
 float alpha=1.;
 ${k=='G'?`if(m==10){float Fg=.05+.95*p5(1.-nv);col=ev(PW,R,1.2)/exv*occ*.9;alpha=clamp(Fg*.6,.025,.38);}
  else if(m==11){col=vec3(.90,.86,.78)*E;alpha=.62;}
  else if(m==12){vec2 c=w.xy-vec2(2.75,8.63);float rr=length(c),fw,dz=1.;vec2 g=.030*vec2(cos(w.x*11.+T*.9)+.6*cos(w.x*5.-w.y*9.-T*1.2),cos(w.y*10.-T*1.1)+.6*sin(w.x*8.+w.y*6.+T*.8));
   if(rr<2.6&&w.z<.8){float a=atan(c.y,c.x)/6.2831853*14.,k=(fract(a+.5)-.5)/14.*6.2831853;vec2 er=c/max(rr,.02),et=vec2(-er.y,er.x);vec2 o=vec2(rr-.515,k*rr);float q=length(o),id=floor(a+.5),ph=T*9.-id*1.7;float am=exp(-q*7.)*smoothstep(0.,.03,q);vec2 rg=(er*o.x+et*o.y)/max(q,.01);g+=rg*am*.13*cos(q*80.-ph)+rg*.022*exp(-q*4.)*cos(q*40.-T*5.+id);}
   else if(rr<2.6)g*=.7;
   vec3 nn=normalize(vec3(g,1.));fw=.03+.97*pow(1.-max(dot(nn,V),0.),5.);vec3 rf=reflect(-V,nn);rf.z=abs(rf.z);vec3 S3=mix(envo(e0,normalize((PW-C0)+rf*(2.6+length(PW-C0))),1.),envo(e1,normalize((PW-C1)+rf*(2.6+length(PW-C1))),1.),emix)/exv;float gl2=pow(max(dot(rf,sun),0.),420.)*18.*lit0;
   vec3 body=rr>2.6?vec3(.10,.27,.23)*max(E,vec3(.20)):vec3(.016,.085,.070)*E;col=mix(body,S3,fw)+gl2*E;float dp=1.-exp(-(rr>2.6?.5:.30)*3.4/max(V.z,.18));alpha=clamp(mix(dp*.62,1.,fw),0.,1.);}
  else if(m==13){col=ev(PW,R,.3)/exv*.85;}
  else if(m==14){float Fg=.06+.9*pow(1.-nv,3.);col=S+vec3(.02);alpha=clamp(Fg,.08,.7);}`:''}
 ${k=='E'?`col=ec*em*lit+al*E*.5;`:''}
 if(fog>0.){float d=max(length(e-PW)-14.,0.);col=mix(col,haze,(1.-exp(-d*fog))*.86);}
 O=vec4(min(col,vec3(60.)),alpha);}`;
 const SKYV=`#version 300 es
 precision highp float;const vec2 q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));uniform vec3 r,u,f;uniform vec2 t;out vec3 d;void main(){vec2 p=q[gl_VertexID];d=f+r*p.x*t.x+u*p.y*t.y;gl_Position=vec4(p,.99999,1.);}`;
 const SKYF=`#version 300 es
 precision highp float;in vec3 d;out vec4 O;uniform sampler2D s0,s1;uniform float night,turn;${DEC}
 void main(){vec3 v=normalize(d);vec2 q=vec2(fract(atan(v.x,v.y)/6.2831853+.5+turn),clamp(.5-asin(clamp(v.z,-.02,1.))/3.14159265,0.,1.));O=vec4(mix(dec(textureLod(s0,q,0.).rgb),dec(textureLod(s1,q,0.).rgb),night),1.);}`;
 const QV=`#version 300 es
 precision highp float;const vec2 q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 v;void main(){vec2 p=q[gl_VertexID];v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
 const DN=`#version 300 es
 precision highp float;in vec2 v;out vec4 O;uniform sampler2D a;uniform vec2 px,S,mx;void main(){vec2 t=v*S;vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;vec3 s=min(texture(a,min(t+o*px,mx)).rgb,vec3(24.));c+=s*.25;}O=vec4(c,1.);}`;
 const UPS=`#version 300 es
 precision highp float;in vec2 v;out vec4 O;uniform sampler2D a;uniform vec2 px;uniform float k;void main(){vec3 c=texture(a,v).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;c+=texture(a,v+o*px).rgb*.125;vec2 g=i<2?vec2(o.x*1.6,0.):vec2(0.,o.x*1.6);c+=texture(a,v+g*px).rgb*.0625;}O=vec4(c*k,1.);}`;
 // the eye: how bright the view is, followed slowly
 const EYE=`#version 300 es
 precision highp float;in vec2 v;out vec4 O;uniform sampler2D a,p;uniform float k,lo,hi;void main(){float s=0.,w=0.;for(int j=0;j<7;j++)for(int i=0;i<7;i++){vec2 q=(vec2(i,j)+.5)/7.;float l=dot(texture(a,q).rgb,vec3(.25,.65,.1)),g=1.-.55*length(q-.5);s+=log(max(l,.0008))*g;w+=g;}float t=clamp(exp(s/w),lo,hi),o=texture(p,vec2(.5)).r;O=vec4(o<=0.?t:exp(mix(log(o),log(t),k)));}`;
 const FINV=`#version 300 es
 precision highp float;const vec2 q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));uniform sampler2D ey;uniform float key;out vec2 v;flat out float x;void main(){vec2 p=q[gl_VertexID];v=p*.5+.5;x=key/pow(textureLod(ey,vec2(.5),0.).r,.80);gl_Position=vec4(p,0.,1.);}`;
 const FIN=`#version 300 es
 precision highp float;in vec2 v;flat in float x;out vec4 O;uniform sampler2D a,b;uniform float T,night;uniform vec3 wb;uniform vec2 px,S,mx;${TM}
 void main(){vec2 t=min(v*S,mx);vec3 c=texture(a,t).rgb;
  vec3 s=(texture(a,min(t+vec2(px.x,0.),mx)).rgb+texture(a,t-vec2(px.x,0.)).rgb+texture(a,min(t+vec2(0.,px.y),mx)).rgb+texture(a,t-vec2(0.,px.y)).rgb)*.25;c=max(c+(c-s)*clamp(.35/(1.+dot(s,vec3(1.))),0.,.35),0.);
  c=mix(c,texture(b,v).rgb,.035+.03*night)*x;vec2 q=v-.5;c*=1.-.45*dot(q,q);c=agxo(agx(c*wb));c=mix(c,c*c*(3.-2.*c),.22);c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+T,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;O=vec4(c,1.);}`;
 const DRV=`#version 300 es
 precision highp float;layout(location=0)in vec4 a;uniform vec3 e,r,u,f;uniform vec2 t;uniform float T;out vec4 o;out vec3 P,nx;
 vec3 path(float q,float an,float kd,float ph){vec2 d=vec2(cos(an),sin(an));
  if(kd<.5){float s=q*.60;float wob=.0035*q*sin(T*5.+ph*40.+q*9.);return vec3(vec2(2.75,8.63)+d*(.405+.18*s)+vec2(-d.y,d.x)*wob,max(1.228-4.9*s*s*.46-.02*s,.40)-(q>.995?.0:0.));}
  float s=q*.40;return vec3(vec2(2.75,8.63)+d*(.015+.34*s),1.325+.92*s*(1.+.08*sin(T*3.+ph*20.))-4.9*s*s);}
 void main(){float q=a.x,an=a.z+a.w*.02,kd=step(20.,a.z);an=a.z-20.*kd;float q1=min(q+.02,1.);vec3 p=path(q,an,kd,a.w),p1=path(q+.02,an,kd,a.w);vec3 tg=normalize(p1-p+1e-5),v=normalize(p-e),sd=normalize(cross(tg,v));
  float w=(kd<.5?mix(.0046,.0022,sqrt(q)):.0034*(1.-.3*q))*(1.+.35*sin(q*26.-T*13.+a.w*50.)*q);P=p+sd*w*a.y;o=vec4(q,a.y,a.w,kd);nx=sd;vec3 z=P-e;float d=dot(z,f);gl_Position=vec4(dot(z,r)/t.x,dot(z,u)/t.y,d*1.0002-.06,d);}`;
 const DRF=`#version 300 es
 precision highp float;in vec4 o;in vec3 P,nx;out vec4 O;uniform vec3 e,sun;uniform float L,T,sl;uniform vec3 tone;
 float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7)*437.5),fract(sin((i+1.)*91.7)*437.5),f);}
 void main(){float y=o.y,q=o.x;float round_=sqrt(max(1.-y*y,0.));float br=n1(q*34.-T*7.5+o.z*77.);float solid=mix(1.,smoothstep(.30,.62,br),smoothstep(.45,1.,q)*.9);
  vec3 V=normalize(e-P);vec3 N=normalize(nx*y+V*round_);float fr=.05+.75*pow(1.-round_,2.2);float gl=pow(max(dot(reflect(-V,N),sun),0.),40.)*sl;float core=.05+.10*n1(q*20.-T*6.+o.z*31.);
  O=vec4(tone*L*(1.1+.9*fr)+gl*L*5.,clamp((core+fr*.55+gl)*solid,0.,.7)*smoothstep(0.,.02,q+.01));}`;
 const RGV=`#version 300 es
 precision highp float;uniform vec3 e,r,u,f,p0;uniform vec2 t;uniform float s;out vec2 v;const vec2 q[4]=vec2[4](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1));void main(){v=q[gl_VertexID];vec3 p=p0+vec3(v*s,0.)-e;float z=dot(p,f);gl_Position=vec4(dot(p,r)/t.x,dot(p,u)/t.y,z*1.0002-.08,z);}`;
 const RGF=`#version 300 es
 precision mediump float;in vec2 v;out vec4 O;uniform float T,A,L;void main(){float d=length(v),w=fract(T*.45);float a=smoothstep(.07,.0,abs(d-.62))*.95+smoothstep(.62,.0,d)*.18+smoothstep(.05,.0,abs(d-.62-.36*w))*(1.-w)*.7;O=vec4(vec3(1.,.93,.80)*L,a*A);}`;
 const prog=(v,f)=>{const p=gl.createProgram(),sh=[];for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o);sh.push(o)}gl.linkProgram(p);return{p,sh,U:{}}};
 // the programs are handed over together and asked about later, so the page never waits while they are built
 let warm=null;const heat=async()=>{const x=gl.getExtension('KHR_parallel_shader_compile'),mine=Object.values(P);for(const q of mine){if(x)for(let i=0;i<400&&!gl.isContextLost()&&!gl.getProgramParameter(q.p,x.COMPLETION_STATUS_KHR);i++)await new Promise(r=>setTimeout(r,15));else await breath();if(gl.isContextLost())throw Error('lost');if(!gl.getProgramParameter(q.p,gl.LINK_STATUS))throw Error(q.sh.map(o=>gl.getShaderInfoLog(o)).join()+gl.getProgramInfoLog(q.p));const n=gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const k=gl.getActiveUniform(q.p,i).name.replace('[0]','');q.U[k]=gl.getUniformLocation(q.p,k)}for(const o of q.sh)gl.deleteShader(o);q.sh=[]}
  // which socket each picture goes into never changes
  const S={map:0,lmd:1,lmn:2,e0:3,e1:4,s0:0,s1:1,a:0,b:1,p:1,ey:2};for(const q of mine){gl.useProgram(q.p);for(const k in S)if(q.U[k])gl.uniform1i(q.U[k],S[k])}};
 let maxT=4096,maxS=4,maxA=8,drops,nDrop=0,white,MAT=null,blank,ms=4,workers=false,asked=false;
 function init(){gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!gl)return false;const full=gl.getExtension('EXT_color_buffer_float');ok16=!!(full||gl.getExtension('EXT_color_buffer_half_float'));r11=!!full;gl.getExtension('OES_texture_float_linear');aniso=gl.getExtension('EXT_texture_filter_anisotropic');maxT=gl.getParameter(gl.MAX_TEXTURE_SIZE);maxS=gl.getParameter(gl.MAX_SAMPLES);if(aniso)maxA=Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
  for(const k of'LVGE')P[k]=prog(VS,FS(k));P.sky=prog(SKYV,SKYF);P.dn=prog(QV,DN);P.up=prog(QV,UPS);P.eye=prog(QV,EYE);P.fin=prog(FINV,FIN);P.drop=prog(DRV,DRF);P.ring=prog(RGV,RGF);warm=heat();warm.catch(()=>{});
  const w=[],SG=28;const strip=(a,p)=>{for(let i=0;i<SG;i++)for(const[x,y]of[[0,-1],[1,-1],[0,1],[0,1],[1,-1],[1,1]])w.push((i+x)/SG,y,a,p)};for(let i=0;i<14;i++)strip(i/14*6.2831853,(i*.618)%1);for(let i=0;i<9;i++)strip(20+i/9*6.2831853+.2,(i*.37)%1);nDrop=w.length/4;
  drops=gl.createVertexArray();gl.bindVertexArray(drops);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(w),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);blank=gl.createVertexArray();
  white=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,122,112,255]));held.fill(undefined);return true}

 /* ---- fetching: one queue for everything. 0 is needed to go on, 1 is a few steps away, 2 further off, 3 only if nothing else is waiting */
 const url=p=>{const q=window.FILES?.[p];return q?p.replace(/(\.\w+)$/,`.${q}$1`):p},net=navigator.connection,thin=()=>!!net&&(net.saveData||/(^|-)[23]g/.test(net.effectiveType||''));
 const jobs=new Map;let active=0,bytes=0,onbytes=null;const stop=()=>{const e=Error('cancelled');e.name='AbortError';return e};
 const bump=(p,w)=>{const j=jobs.get(p);if(j&&w<j.w)j.w=w};
 function grab(p,w=0){let j=jobs.get(p);if(j){if(w<j.w)j.w=w;return j.pr}j={p,w,on:false,ac:null};j.pr=new Promise((ok,no)=>{j.ok=ok;j.no=no});j.pr.catch(()=>{});jobs.set(p,j);queueMicrotask(pump);return j.pr}
 function pump(){while(active<(thin()?3:6)){let b=null,urgent=false;for(const j of jobs.values()){if(!j.w)urgent=true;if(!j.on&&(!b||j.w<b.w))b=j}if(!b||b.w>1&&urgent)return;run(b)}}
 async function run(j){j.on=true;active++;j.ac=new AbortController();try{for(let i=0;;i++)try{const r=await fetch(url(j.p),{signal:j.ac.signal,priority:j.w?'low':'high'});if(!r.ok)throw Error(j.p+' '+r.status);if(!r.body?.getReader){const b=new Uint8Array(await r.arrayBuffer());bytes+=b.length;onbytes?.(bytes);j.ok(b);break}
   const rd=r.body.getReader(),L=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;bytes+=value.length;onbytes?.(bytes)}let o=L[0];if(L.length!=1){o=new Uint8Array(n);n=0;for(const q of L){o.set(q,n);n+=q.length}}j.ok(o);break}catch(e){if(e.name=='AbortError'||i>1)throw e;await new Promise(r=>setTimeout(r,600+i*1100))}}catch(e){j.no(e)}finally{active--;if(jobs.get(j.p)===j)jobs.delete(j.p);pump()}}
 // give up on what is no longer wanted
 const cancel=(re,w=1)=>{for(const j of[...jobs.values()])if(j.w>=w&&re.test(j.p)){jobs.delete(j.p);if(j.on)j.ac.abort();else j.no(stop())}};

 const unzip=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const helpers=()=>{if(asked)return;asked=true;try{if(typeof Worker!='undefined'&&(navigator.hardwareConcurrency||2)>2){MeshoptDecoder.useWorkers(2);workers=true}}catch{}};
 // helpers unpack on the side; if one is ever killed or silent, the page does the work itself
 const undo=async(n,st,b,kind)=>{if(workers){let t;try{return await Promise.race([MeshoptDecoder.decodeGltfBufferAsync(n,st,b,kind),new Promise((_,no)=>{t=setTimeout(no,5000)})])}catch{workers=false}finally{clearTimeout(t)}}const v=new Uint8Array(n*st);(kind=='TRIANGLES'?MeshoptDecoder.decodeIndexBuffer:MeshoptDecoder.decodeVertexBuffer)(v,n,st,b);return v};
 // once you are walking, about two megabytes are unpacked between two pictures, and a big one makes the next wait; at the door there is nothing to disturb
 let pace=false,busyT=-1e9;const tint=v=>{for(let i=0;i<v.length;i+=4){const g=v[i];v[i]=v[i+1]+g;v[i+1]=g;v[i+2]+=g;v[i+3]=255}return v};const line=[];let due=false,owed=0;const next=()=>{due=false;owed=Math.max(0,owed-2e6);while(line.length&&owed<=0){const q=line.shift();owed+=q.n-.5e6;q.r()}if(line.length)call()},call=()=>{if(due)return;due=true;let d=0;const f=()=>{if(!d){d=1;next()}};requestAnimationFrame(f);setTimeout(f,40)};const breath=(n=1)=>new Promise(r=>{if(!pace)return setTimeout(r);line.push({n,r});call()});
 let ver=0,onfresh=()=>{};const fresh=()=>{ver++;busyT=performance.now();onfresh()};
 const open=b=>createImageBitmap(b.b,{colorSpaceConversion:'none',premultiplyAlpha:'none',...b.half?{resizeWidth:512,resizeHeight:512,resizeQuality:'high'}:{}}).catch(()=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(b.b);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no(Error('picture'))};i.src=u}));
 const top=u=>{gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,u)};
 // kind: grey material, colour material, or a plain picture (sky, reflections)
 async function pic(u,w,kind){const half=small&&kind=='colour'&&!/carpet|art|z3|z4|zell|mos/.test(u),raw=await grab(u,w);let im=await open({b:new Blob([raw]),half});await breath(im.width*im.height*(kind=='grey'?1:4));if(gl.isContextLost())throw Error('lost');const M=maxT;if(im.width>M){const s=document.createElement('canvas');s.width=M;s.height=Math.round(im.height*M/im.width);s.getContext('2d').drawImage(im,0,0,s.width,s.height);im.close?.();im=s}
  const t=gl.createTexture(),W=im.width,H=im.height,tile=kind=='grey'||kind=='colour',mip=kind!='sky';top(t);if(kind=='grey')gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);else gl.texImage2D(gl.TEXTURE_2D,0,kind=='colour'?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);if(mip)gl.generateMipmap(gl.TEXTURE_2D);
  for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,tile?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);if(aniso&&tile)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,maxA);im.close?.();return{t,n:W*H*(kind=='grey'?1:4)*(mip?4/3:1),u:0}}

 /* ---- materials */
 const greys=new Set;let useN=0;// from across the street half-size ones look the same; the full ones take their place once you are in
 let distant=false;const LO=new Set(['yellow_brick','hessian_230_g','white_plaster_02_g','rough_linen_g','smoked_walnut_veneer_g','marble_01','z3','marb']);
 const sheet=(k,w)=>{const q=tex[k],kind=greys.has(k)?'grey':'colour',u=`t/${k}.webp`;if(q?.then){bump(u,w);bump(`t/s_${k}.webp`,w);return q}if(q){q.u=++useN;if(q.lo&&!distant&&!q.up){q.up=true;pic(u,1,kind).then(t=>{if(tex[k]!==q)return gl.deleteTexture(t.t);gl.deleteTexture(q.t);t.u=q.u;tex[k]=t;fresh()},()=>{q.up=false})}return null}
  const lo=distant&&LO.has(k);return tex[k]=pic(lo?`t/s_${k}.webp`:u,w,kind).then(t=>{t.u=++useN;t.lo=lo;tex[k]=t;fresh()},e=>{delete tex[k];throw e})};
 // materials of rooms you have left go when they take too much room, the longest unseen first
 const ROOM=(small?44:130)*1048576;const spare=keep=>{let n=0;const L=[];for(const k in tex){const q=tex[k];if(!q.t)continue;n+=q.n;if(!keep.has(k))L.push(k)}if(n<=ROOM)return;L.sort((a,b)=>tex[a].u-tex[b].u);for(const k of L){if(n<=ROOM)break;n-=tex[k].n;gl.deleteTexture(tex[k].t);delete tex[k];ver++}};

 /* ---- baked light: a sheet for each floor and hour, brought in strip by strip */
 const light=(o,h,w)=>{if(o.lm[h])return null;bump(`d/l${o.f}${h}.bin`,w);return o.lp[h]??=(async()=>{const g=o.gen,b=await grab(`d/l${o.f}${h}.bin`,w),d=new DataView(b.buffer,b.byteOffset),W=d.getUint32(0,true),H=d.getUint32(4,true),n=d.getUint32(12,true);let at=16+n*4,y=0,t=null;try{for(let i=0;i<n;i++){const l=d.getUint32(16+i*4,true),im=await open({b:new Blob([b.subarray(at,at+l)],{type:'image/webp'})});at+=l;await breath(im.width*im.height);if(gl.isContextLost()||o.gen!=g||!hrs.includes(h)){im.close?.();throw stop()}
    if(!t){t=gl.createTexture();top(t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R8,W,H);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v)}else top(t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RED,gl.UNSIGNED_BYTE,im);y+=im.height;im.close?.()}}catch(e){t&&gl.deleteTexture(t);throw e}o.lm[h]={t,g:[.5/W,W/H]};fresh()})().finally(()=>{o.lp[h]=null})};

 /* ---- a floor: its map first (ground to walk on, what is seen from where, what is in each parcel), then parcels by room */
 let hrs=['g'],now=['g'];const ID=i=>String.fromCharCode(97+i);
 const meta=(f,w=0)=>{const o=floors[f]??={f,gen:0,ch:[],lm:{},lp:{},info:new Map};bump(`d/m${f}.bin`,w);return o.meta??=(async()=>{helpers();const[,b,m]=await Promise.all([MeshoptDecoder.ready,grab(`d/m${f}.bin`,w).then(unzip),MAT?null:grab('d/materials.json',w)]);if(m&&!MAT){MAT=JSON.parse(new TextDecoder().decode(m));for(const k in MAT)if(MAT[k].g)greys.add(MAT[k].t)}
   const n=new DataView(b.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),at=([o,l])=>b.subarray(4+n+o,4+n+o+l),G=h.nav,bits=at(G.b),g=new Uint8Array(G.w*G.h);for(let i=0;i<g.length;i++)g[i]=bits[i>>3]>>(7-(i&7))&1;navs[f]??={x0:G.x0,y0:G.y0,st:G.st,w:G.w,h:G.h,g};
   const S=h.see;o.see={...S,g:new Uint16Array(at(S.g).slice().buffer),s:at(S.s)};o.mk=new Uint8Array(S.n);o.cur=-1;o.home=new Uint8Array(S.n).fill(255);o.tx=new Array(S.n);
   o.M=h.mats.map(k=>{const M=MAT[k]||{m:0,c:[.8,.8,.8],r:.6},lf=k=='*ml'||k=='leafT',c=M.c||[1,1,1],e=M.ec||[1,1,1];return{t:M.t||null,d:new Float32Array([...c,GM[k]??M.m,M.sc||1,M.val||1,M.sat??1,M.con||1,M.r??.6,M.b||0,M.coat||0,M.metal||0,M.rot||0,lf?1:0,lf?.0035:0,M.g||0,...e,M.e||1])}});
   o.ch=h.ch.map((c,i)=>{if(!c)return null;for(const q of c.p){const k=q.r.length,R={n:k,m:new Uint16Array(k),s:new Uint32Array(k),c:new Uint32Array(k),id:new Uint16Array(k),b:new Float32Array(k*6)};q.r.forEach((r,j)=>{R.m[j]=r[0];R.s[j]=r[1];R.c[j]=r[2];for(let z=0;z<6;z++)R.b[j*6+z]=r[3+z];R.id[j]=r[9];o.home[r[9]]=i;o.tx[r[9]]=o.M[r[0]].t});q.R=R;q.r=null}return{i,b:c.b,p:c.p,r:null,go:null,L:{},P:{},a:'',d:0}});return o})().catch(e=>{o.meta=null;throw e})};
 const shape=(o,c,w)=>{if(c.r)return null;const u=`d/c${o.f}${ID(c.i)}.bin`;bump(u,w);return c.go??=(async()=>{const g=o.gen,b=await unzip(await grab(u,w)),at=([x,l])=>b.subarray(x,x+l),out=[];try{for(const p of c.p){const L=p.c=='L',[v,i,k]=await Promise.all([undo(p.nv,L?24:8,at(p.v),'ATTRIBUTES'),undo(p.ni,2,at(p.i),'TRIANGLES'),p.k?undo(p.nv,4,at(p.k),'ATTRIBUTES'):null]);await breath(v.length+i.length);if(gl.isContextLost()||o.gen!=g)throw stop();
    const a=gl.createVertexArray(),B=[];gl.bindVertexArray(a);const put=(t,d)=>{const q=gl.createBuffer();B.push(q);gl.bindBuffer(t,q);gl.bufferData(t,d,gl.STATIC_DRAW)},on=(l,n,t,m,st,off)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,m,st,off)};put(gl.ARRAY_BUFFER,v);if(L){on(0,3,gl.FLOAT,false,24,0);on(1,2,gl.BYTE,true,24,12);on(2,2,gl.UNSIGNED_SHORT,true,24,16);on(3,2,gl.HALF_FLOAT,false,24,20)}else{on(0,3,gl.UNSIGNED_SHORT,true,8,0);on(1,2,gl.BYTE,true,8,6)}if(k){put(gl.ARRAY_BUFFER,tint(k));on(4,4,gl.UNSIGNED_BYTE,true,4,0)}put(gl.ELEMENT_ARRAY_BUFFER,i);gl.bindVertexArray(null);out.push({c:p.c,a,B,R:p.R,lo:new Float32Array(p.lo),sz:new Float32Array(p.sz)})}}catch(e){out.forEach(scrap);throw e}c.r=out;c.a='';fresh()})().finally(()=>{c.go=null})};
 const scrap=q=>{gl.deleteVertexArray(q.a);q.B.forEach(b=>gl.deleteBuffer(b))};
 const shine=(o,c,h,w)=>{if(c.L[h])return null;const u=`d/${h}${o.f}${ID(c.i)}.bin`;bump(u,w);return c.P[h]??=(async()=>{const g=o.gen,b=await unzip(await grab(u,w)),out=[];try{for(const p of c.p){if(!p.l){out.push(null);continue}const[x,l]=p.l[h],v=await undo(p.nv,4,b.subarray(x,x+l),'ATTRIBUTES');await breath(v.length);if(gl.isContextLost()||o.gen!=g||!hrs.includes(h))throw stop();const q=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,tint(v),gl.STATIC_DRAW);out.push(q)}}catch(e){out.forEach(q=>q&&gl.deleteBuffer(q));throw e}c.L[h]=out;fresh()})().finally(()=>{c.P[h]=null})};
 // point a parcel at the two hours being mixed
 const aim=(c,a,b)=>{const k=a+b;if(c.a==k)return;c.r.forEach((q,i)=>{if(!c.L[a][i])return;gl.bindVertexArray(q.a);for(const[l,h]of[[2,a],[3,b]]){gl.bindBuffer(gl.ARRAY_BUFFER,c.L[h][i]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.UNSIGNED_BYTE,true,4,0)}});c.a=k};

 /* ---- what can be seen from a spot, and what that takes */
 const spot=(o,x,y,rail,s)=>{const S=o.see;if(rail>=0){const a=S.rails[rail];return a?a[Math.max(0,Math.min(a.length-1,Math.round(s/.4)))]:-1}const i=Math.floor((x-S.x0)/S.cs),j=Math.floor((y-S.y0)/S.cs);if(i<0||j<0||i>=S.w||j>=S.h)return-1;const q=S.g[j*S.w+i];return q==65535?-1:q};
 const info=(o,q)=>{let I=o.info.get(q);if(I)return I;const S=o.see,c=new Set,t=new Set;for(let i=0;i<S.n;i++)if(S.s[q*S.nb+(i>>3)]>>(i&7)&1&&o.home[i]<255){c.add(o.home[i]);if(o.tx[i])t.add(o.tx[i])}I={c:[...c],t:[...t]};o.info.set(q,I);return I};
 const fetchSet=(o,q,w)=>{const I=info(o,q),L=[];for(const h of hrs)L.push(light(o,h,w));for(const i of I.c){const c=o.ch[i];L.push(shape(o,c,w));for(const h of hrs)L.push(shine(o,c,h,w))}for(const k of I.t)L.push(sheet(k,w));return L.filter(Boolean)};
 // is everything you would see from here already in hand?
 const memo={o:null,q:-2,v:-1,r:false};const hasSet=(o,q)=>{if(q<0)return o.ch.some(c=>c?.r);if(memo.o==o&&memo.q==q&&memo.v==ver)return memo.r;const I=info(o,q);let r=now.every(h=>o.lm[h]);if(r)for(const i of I.c){const c=o.ch[i];if(!c.r||!now.every(h=>c.L[h])){r=false;break}}if(r)for(const k of I.t)if(!tex[k]?.t){r=false;break}Object.assign(memo,{o,q,v:ver,r});return r};
 const has=(f,x,y,rail=-1,s=0)=>{const o=floors[f];if(!o?.see)return false;return hasSet(o,spot(o,x,y,rail,s))};
 async function need(f,x,y,rail=-1,s=0){const o=await meta(f);for(let i=0;i<6;i++){const q=spot(o,x,y,rail,s);if(q<0){await Promise.all(hrs.map(h=>light(o,h,0)).filter(Boolean));return}if(hasSet(o,q))return;const L=await Promise.allSettled(fetchSet(o,q,0));if(hasSet(o,q))return;const bad=L.find(r=>r.status=='rejected'&&r.reason?.name!='AbortError');if(bad)throw bad.reason;await new Promise(r=>setTimeout(r,30))}if(!has(f,x,y,rail,s))throw Error('not ready')}
 // what you could walk to in the next few seconds, nearest first, along the ground and not through the walls
 const RING=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4],[1,-1,1.4],[-1,1,1.4],[-1,-1,1.4]];
 function around(o,x,y,R){const S=o.see,c0=Math.floor((x-S.x0)/S.cs)+Math.floor((y-S.y0)/S.cs)*S.w,D=new Map([[c0,0]]),Q=[c0],out=[];for(let i=0;i<Q.length;i++){const k=Q[i],d=D.get(k);if(S.g[k]!=65535)out.push([S.g[k],d]);for(const[a,b,l]of RING){const X=k%S.w+a,Y=(k/S.w|0)+b,e=d+l*S.cs;if(X<0||Y<0||X>=S.w||Y>=S.h||e>R)continue;const z=Y*S.w+X;if(S.g[z]==65535||D.has(z)&&D.get(z)<=e)continue;if(!D.has(z))Q.push(z);D.set(z,e)}}return out.sort((a,b)=>a[1]-b[1])}
 let soonK='';function soon(f,x,y,rail=-1,s=0){const o=floors[f];if(!o?.see||lost)return;const at=spot(o,x,y,rail,s),key=[f,at,hrs,thin()].join();if(key==soonK)return;soonK=key;const keep=new Set,done=new Set,go=(q,w)=>{if(q<0||done.has(q))return;done.add(q);for(const k of info(o,q).t)keep.add(k);for(const p of fetchSet(o,q,w))p.catch(()=>{soonK=''})};const demote=[];for(const j of jobs.values())if(!j.on&&j.w&&j.w<9&&!/^d\/e_/.test(j.p)){j.w=9;demote.push(j)}
  go(at,0);if(rail>=0)for(const d of[-1.6,-.8,.8,1.6])go(spot(o,x,y,rail,s+d),1);else for(const[q,d]of around(o,x,y,thin()?4.5:8.5))go(q,d<4?1:2);spare(keep);for(const j of demote)if(!j.on&&j.w==9){jobs.delete(j.p);j.no(stop())}}
 // the first steps of a floor you may be about to reach
 async function ahead(f,rail,s){const o=await meta(f,2);for(const q of[spot(o,0,0,rail,s),spot(o,0,0,rail,Math.abs(s-1.2))])if(q>=0)for(const p of fetchSet(o,q,2))p.catch(()=>{})}
 // the hours to fetch, and those of them already on the screen
 const hours=(h,n=h)=>{hrs=h;now=n;ver++;soonK=''};
 const hour=async(f,h)=>{const o=await meta(f),L=[light(o,h,0)];for(const c of o.ch)if(c&&(c.r||c.go))L.push(shine(o,c,h,0));await Promise.all(L.filter(Boolean))};
 const trim=hs=>{hours(hs);for(const h of'dgn')if(!hs.includes(h)){cancel(new RegExp(`^d/(${h}\\d|l\\d${h})`),0);for(const f in floors){const o=floors[f];if(o.lm[h]){gl.deleteTexture(o.lm[h].t);o.lm[h]=null}for(const c of o.ch)if(c?.L[h]){for(const q of c.L[h])q&&gl.deleteBuffer(q);c.L[h]=null;c.a=''}}if(skies[h]?.t){gl.deleteTexture(skies[h].t);delete skies[h]}}};
 // hand a floor's memory back when you are far from it; its map is kept
 const drop=f=>{const o=floors[f];if(!o)return;cancel(new RegExp(`^d/([cdgn]${f}|l${f})`),0);o.gen++;for(const c of o.ch){if(!c)continue;c.r?.forEach(scrap);c.r=null;c.a='';for(const h in c.L)c.L[h]?.forEach(q=>q&&gl.deleteBuffer(q));c.L={}}for(const h in o.lm)o.lm[h]&&gl.deleteTexture(o.lm[h].t);o.lm={};soonK='';ver++};
 const sky=(h,w=0)=>{const q=skies[h];if(q)return q.then?q:null;return skies[h]=pic(`t/sky_${h}.webp`,w,'sky').then(t=>{skies[h]=t;onfresh()},e=>{delete skies[h];throw e})};
 const mirror=(k,h,w=1)=>{const id=k+'_'+h,o=env[id];if(o){o.u=++useN;bump(`d/e_${id}.webp`,w);return o.p}const q=env[id]={u:++useN};return q.p=pic(`d/e_${id}.webp`,w,'env').then(t=>{q.t=t.t;const all=Object.keys(env).filter(z=>env[z].t).sort((a,b)=>env[a].u-env[b].u);while(all.length>(small?6:12)){const z=all.shift();gl.deleteTexture(env[z].t);delete env[z]}onfresh()}).catch(()=>{delete env[id]})};const mir=(k,h)=>env[k+'_'+h]?.t||null;

 /* ---- sheets to draw on. they are made once for the size of the window; a smaller picture simply uses a part of them */
 let W=0,H=0;function targets(w,h){if(w==W&&h==H)return;W=w;H=h;for(const k in FB){const o=FB[k];if(k[0]=='y')continue;gl.deleteFramebuffer(o.f);o.t&&gl.deleteTexture(o.t);o.rb&&gl.deleteRenderbuffer(o.rb);o.d&&gl.deleteRenderbuffer(o.d);delete FB[k]}const F=r11?gl.R11F_G11F_B10F:ok16?gl.RGBA16F:gl.RGBA8,F1=ok16?gl.RGBA16F:gl.RGBA8,ty=ok16?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
  const mk=(w,h,one)=>{const o={w,h,f:gl.createFramebuffer(),t:gl.createTexture()};top(o.t);gl.texImage2D(gl.TEXTURE_2D,0,one?F1:F,w,h,0,!one&&r11?gl.RGB:gl.RGBA,ty,null);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,one?gl.NEAREST:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,one?gl.NEAREST:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);return o};
  FB.ms={f:gl.createFramebuffer(),rb:gl.createRenderbuffer(),d:gl.createRenderbuffer()};const s=Math.min(ms,maxS);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms.f);gl.bindRenderbuffer(gl.RENDERBUFFER,FB.ms.rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,F,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,FB.ms.rb);gl.bindRenderbuffer(gl.RENDERBUFFER,FB.ms.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,FB.ms.d);
  FB.full=mk(w,h);let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);FB['b'+i]=mk(a,b)}
  // how bright the view was is remembered when the window changes
  if(!FB.y0){FB.y0=mk(1,1,1);FB.y1=mk(1,1,1);for(const k of['y0','y1']){gl.bindFramebuffer(gl.FRAMEBUFFER,FB[k].f);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}}}
 const ax={r:new Float32Array(3),u:new Float32Array(3),f:new Float32Array(3)},PL=new Float32Array(15);function basis(c){const B=c.b*RAD,p=c.p*RAD,s=Math.sin(B),o=Math.cos(B),sp=Math.sin(p),cp=Math.cos(p),{r,u,f}=ax;r[0]=o;r[1]=-s;r[2]=0;u[0]=-s*sp;u[1]=-o*sp;u[2]=cp;f[0]=s*cp;f[1]=o*cp;f[2]=sp;return ax}
 // the five sides of what the eye takes in
 const sides=c=>{for(let i=0;i<3;i++){PL[i]=ax.f[i];PL[3+i]=ax.f[i]*c.tx-ax.r[i];PL[6+i]=ax.f[i]*c.tx+ax.r[i];PL[9+i]=ax.f[i]*c.ty-ax.u[i];PL[12+i]=ax.f[i]*c.ty+ax.u[i]}};
 const inside=(b,k,X,Y,Z)=>{const x0=b[k]-X,y0=b[k+1]-Y,z0=b[k+2]-Z,x1=b[k+3]-X,y1=b[k+4]-Y,z1=b[k+5]-Z;for(let i=0;i<15;i+=3){const a=PL[i],q=PL[i+1],c=PL[i+2];if((a>0?a*x1:a*x0)+(q>0?q*y1:q*y0)+(c>0?c*z1:c*z0)<0)return false}return true};
 const held=new Array(8),bind=(t,i)=>{t=t||white;if(held[i]===t)return;held[i]=t;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
 const view=(U,c)=>{gl.uniform3fv(U.r,ax.r);gl.uniform3fv(U.u,ax.u);gl.uniform3fv(U.f,ax.f);gl.uniform2f(U.t,c.tx,c.ty)};
 const GM={glass:10,sheer:11,pool:12,water:12,mirror:13,tglass:14},order=[];let ping=0;const CB=new Array(1),CD=new Array(2);
 const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3),to=o=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);CB[0]=gl.COLOR_ATTACHMENT0;gl.invalidateFramebuffer(gl.FRAMEBUFFER,CB);gl.viewport(0,0,o.w,o.h)};
 function pass(kind,o,c,fl,E0,E1){const q=P[kind],U=q.U,mk=fl.mk,G=kind=='G',X=c.x,Y=c.y,Z=c.z-o.z0;gl.useProgram(q.p);view(U,c);gl.uniform3f(U.e,c.x,c.y,c.z);gl.uniform1f(U.z0,o.z0);gl.uniform1f(U.mixl,o.h0==o.h1?0:o.hm);gl.uniform1f(U.lit,o.lit);gl.uniform1f(U.lit0,o.glint);gl.uniform1f(U.T,c.T);gl.uniform1f(U.sw,o.calm?0:1);gl.uniform1f(U.fog,o.fog);gl.uniform3fv(U.haze,o.haze);gl.uniform3fv(U.sun,o.sun);gl.uniform1f(U.ex,o.ex);gl.uniform1f(U.exv,.72);gl.uniform1f(U.emix,E1?o.emix:0);gl.uniform3fv(U.C0,o.c0);gl.uniform3fv(U.C1,o.c1);
  if(kind=='L'){const a=fl.lm[o.h0],b=fl.lm[o.h1];bind(a.t,1);bind(b.t,2);gl.uniform2fv(U.lg,a.g)}bind(E0||E1,3);bind(E1||E0,4);let cur=-1;
  for(let z=0;z<order.length;z++){const ch=order[G?order.length-1-z:z];for(const p of ch.r){if(p.c!=kind)continue;const R=p.R,b=R.b;let on=false,st=0,n=0;
    for(let i=0;i<R.n;i++){if(!mk[R.id[i]]||!inside(b,i*6,X,Y,Z))continue;if(!on){on=true;gl.bindVertexArray(p.a);gl.uniform3fv(U.lo,p.lo);gl.uniform3fv(U.sz,p.sz)}const m=R.m[i];if(m!=cur){if(n)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,st*2);cur=m;const M=fl.M[m];gl.uniform4fv(U.M,M.d);if(M.t){const t=tex[M.t];bind(t&&t.t,0)}st=R.s[i];n=R.c[i]}else if(n&&st+n==R.s[i])n+=R.c[i];else{if(n)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,st*2);st=R.s[i];n=R.c[i]}}if(n)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,st*2)}}}
 const near=(b,X,Y)=>Math.hypot(Math.max(b[0]-X,0,X-b[3]),Math.max(b[1]-Y,0,Y-b[4]));
 function draw(c,o,rings){const fl=floors[o.f];if(!fl?.see||!fl.lm[o.h0]||!fl.lm[o.h1]||!skies[o.h0]?.t||!skies[o.h1]?.t||lost)return false;const S=fl.see,q=spot(fl,o.x,o.y,o.rail,o.rs);if(q>=0&&q!=fl.cur){fl.cur=q;for(let i=0;i<S.n;i++)fl.mk[i]=S.s[q*S.nb+(i>>3)]>>(i&7)&1}
  order.length=0;for(const ch of fl.ch)if(ch?.r&&ch.L[o.h0]&&ch.L[o.h1]){ch.d=near(ch.b,c.x,c.y);let i=order.length;order.push(ch);while(i&&order[i-1].d>ch.d){order[i]=order[i-1];i--}order[i]=ch}if(!order.length)return false;for(const ch of order)aim(ch,o.h0,o.h1);
  targets(cv.width,cv.height);const w=Math.max(2,Math.round(cv.width*scale)),h=Math.max(2,Math.round(cv.height*scale));basis(c);sides(c);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms.f);gl.viewport(0,0,w,h);gl.clearColor(.2,.2,.2,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);held[0]=undefined;held[1]=undefined;held[2]=undefined;
  const E0=mir(o.e0,o.h0),E1=mir(o.e1,o.hm>.5?o.h1:o.h0)||E0;pass('L',o,c,fl,E0,E1);pass('V',o,c,fl,E0,E1);pass('E',o,c,fl,E0,E1);
  gl.bindVertexArray(blank);gl.depthFunc(gl.LEQUAL);let U=P.sky.U;gl.useProgram(P.sky.p);view(U,c);gl.uniform1f(U.night,o.h0==o.h1?0:o.hm);gl.uniform1f(U.turn,window.SKYO||0);bind(skies[o.h0].t,0);bind(skies[o.h1].t,1);tri();gl.depthFunc(gl.LESS);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);pass('G',o,c,fl,E0,E1);
  if(o.f==0&&Math.hypot(c.x-2.75,c.y-8.63)<11){U=P.drop.U;gl.useProgram(P.drop.p);view(U,c);gl.uniform3f(U.e,c.x,c.y,c.z);gl.uniform1f(U.T,c.T);gl.uniform1f(U.L,o.wet);gl.uniform3fv(U.tone,o.wtone);gl.uniform3fv(U.sun,o.sun);gl.uniform1f(U.sl,o.glint);gl.bindVertexArray(drops);gl.drawArrays(gl.TRIANGLES,0,nDrop)}
  for(const k of rings){U=P.ring.U;gl.useProgram(P.ring.p);view(U,c);gl.uniform3f(U.e,c.x,c.y,c.z);gl.uniform1f(U.T,c.T);gl.uniform3f(U.p0,k.x,k.y,k.z);gl.uniform1f(U.s,.34);gl.uniform1f(U.A,k.a);gl.uniform1f(U.L,1.1/o.ex);gl.bindVertexArray(blank);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(blank);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.full.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);CD[0]=gl.COLOR_ATTACHMENT0;CD[1]=gl.DEPTH_ATTACHMENT;gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,CD);
  const sx=w/W,sy=h/H,mx=(w-.5)/W,my=(h-.5)/H,bloom=o.bloom!==false;U=P.dn.U;gl.useProgram(P.dn.p);let a=FB.full;for(let i=0;i<(bloom?6:4);i++){const b=FB['b'+i];to(b);bind(a.t,0);gl.uniform2f(U.px,.75/a.w,.75/a.h);gl.uniform2f(U.S,i?1:sx,i?1:sy);gl.uniform2f(U.mx,i?1:mx,i?1:my);tri();a=b}
  const E=FB['y'+(ping^=1)],F=FB['y'+(ping^1)];to(E);U=P.eye.U;gl.useProgram(P.eye.p);bind(FB.b3.t,0);bind(F.t,1);gl.uniform1f(U.k,o.eye);gl.uniform1f(U.lo,.02);gl.uniform1f(U.hi,3.);tri();
  if(bloom){U=P.up.U;gl.useProgram(P.up.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.uniform1f(U.k,.85);for(let i=5;i>0;i--){const b=FB['b'+(i-1)],s=FB['b'+i];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(s.t,0);gl.uniform2f(U.px,1/s.w,1/s.h);tri()}gl.disable(gl.BLEND)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);U=P.fin.U;gl.useProgram(P.fin.p);bind(FB.full.t,0);bind(FB.b0.t,1);bind(E.t,2);gl.uniform1f(U.T,c.T);gl.uniform1f(U.night,o.glow);gl.uniform1f(U.key,o.key);gl.uniform3fv(U.wb,o.wb);gl.uniform2f(U.px,1/W,1/H);gl.uniform2f(U.S,sx,sy);gl.uniform2f(U.mx,mx,my);tri();return true}
 let onlost=()=>{},onback=()=>{};cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onlost()});
 // everything on the card is gone; forget it, build the programs again and let the page ask for its rooms anew
 cv.addEventListener('webglcontextrestored',()=>{cancel(/./,0);for(const o of[tex,env,skies])for(const k in o)delete o[k];for(const f in floors){floors[f].gen++;delete floors[f]}P={};FB={};W=H=0;soonK='';ver++;try{init();lost=false;onback()}catch(e){console.error(e);onlost('dead')}});
 return{init,meta,need,has,soon,ahead,hours,hour,drop,trim,sky,mirror,draw,basis,floors,navs,get warm(){return warm},set pace(v){pace=v},set distant(v){distant=v},get busy(){return busyT},set scale(v){scale=v},get scale(){return scale},samples(n){if(n!=ms){ms=n;W=H=0}},get lost(){return lost},on(a,b,c){onlost=a;onback=b;onfresh=c},set onbytes(f){bytes=0;onbytes=f},get gl(){return gl}}})(document.querySelector('#gl'));
