// The house itself, drawn live: real shapes and materials with the light baked on.
const RAD=Math.PI/180;
const Live=(cv=>{
 const BH=window.BASEH||'d';const small=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;let small11=false,scale=1;let o0w=0,gl,ok16=false,P={},FB={},lost=false,aniso=null;const tex={},floors={},env={},navs={};
 const TM=`vec3 agx(vec3 c){c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;return 15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;}
 vec3 agxo(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.26));l=pow(max(l,0.),1.26);c=l+(c-l)*1.12;c*=vec3(.985,1.,1.035);c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;return pow(max(c,0.),vec3(2.2));}`;
 const DEC=`vec3 dec(vec3 c){vec3 x=c*c*(.8+.2*c);return x/max(1.-x,.004);}`;
 const VS=`#version 300 es
 precision highp float;layout(location=0)in vec4 p;layout(location=1)in vec2 n;layout(location=2)in vec4 a;layout(location=3)in vec4 b;layout(location=4)in vec4 c;
 uniform vec3 lo,e,r,u,f,sz;uniform float z0,T,sway;uniform vec2 t;centroid out vec3 w,N;centroid out vec4 A,B,D;
 void main(){vec3 q=p.xyz*sz+lo;w=q;vec3 m=vec3(n,1.-abs(n.x)-abs(n.y));float k=max(-m.z,0.);m.xy-=vec2(m.x>=0.?k:-k,m.y>=0.?k:-k);N=normalize(m);A=a;B=b;D=c;if(sway>0.){float h=sin(w.x*2.3+T*.9)+.6*sin(w.y*3.1+T*1.37+w.z*2.)+.35*sin(w.x*7.1-T*2.3+w.z*5.);q.xy+=vec2(h,sin(w.x*1.7+w.y*2.1-T*.8)+.4*sin(w.y*6.+T*2.1))*sway;q.z+=h*sway*.35;}q.z+=z0;q-=e;float z=dot(q,f);gl_Position=vec4(dot(q,r)/t.x,dot(q,u)/t.y,z*1.0002-.06,z);}`;
 const FS=k=>`#version 300 es
 precision highp float;precision highp sampler2D;centroid in vec3 w,N;centroid in vec4 A,B,D;layout(location=0)out vec4 O;
 uniform vec3 e,tint,ec,C0,C1,haze,sun;uniform float z0,mixl,lit,T,sc,val,sat,con,rough,bump,coat,metal,em,ex,exv,emix,leaf,fog;uniform int m,rot;uniform float lit0;uniform sampler2D map,lmd,lmn,e0,e1;
 ${DEC}
 vec3 envo(sampler2D s,vec3 d,float l){vec2 q=vec2(atan(d.x,d.y)/6.2831853+.5,clamp((58.-asin(clamp(d.z,-1.,1.))*57.29578)/120.,.01,.99));vec2 g=vec2(1100.,367.);float fl=l;vec3 c=textureLod(s,q,fl).rgb;return dec(c*.985);}
 vec3 ev(vec3 a,vec3 b,float l){if(emix<=.002)return envo(e0,a,l);if(emix>=.998)return envo(e1,b,l);return mix(envo(e0,a,l),envo(e1,b,l),emix);}
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 float wv(vec2 p){return sin(p.x*3.1+T*1.3)*sin(p.y*2.7-T*1.1)+.5*sin(p.x*7.3-T*2.1+p.y*5.);}
 void main(){vec3 V=normalize(e-vec3(w.xy,w.z+z0)),n=normalize(N);if(!gl_FrontFacing&&dot(n,V)<0.)n=-n;vec3 al=tint,E;float h=0.;
 ${k=='L'?`vec3 d0=dec(texture(lmd,A.xy).rgb);E=mixl>0.?mix(d0,dec(texture(lmn,A.xy).rgb),mixl):d0;`:`vec3 d0=dec(clamp(A.rgb,0.,.97));E=mixl>0.?mix(d0,dec(clamp(B.rgb,0.,.97)),mixl):d0;`}
 if(m==1||m==2){vec2 q;${k=='L'?`if(m==2)q=vec2(B.x,1.-B.y);else`:''}{vec3 s=abs(n);q=s.x>s.y&&s.x>s.z?w.yz:s.y>s.z?w.xz:w.xy;if(rot==1)q=q.yx;q/=sc;}
  vec3 c=texture(map,q).rgb;float v=max(c.r,max(c.g,c.b));h=v;c=mix(vec3(v),c,sat)*val;c=max(c*con-(con-1.)*.5,0.);al*=c;}
 ${k=='V'?`if(m==3)al=D.rgb*D.rgb*(.8+.2*D.rgb);`:''}
 vec3 nb=n;if(bump>0.){vec3 px=dFdx(w),py=dFdy(w);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(py,n),r2=cross(n,px);float d=dot(px,r1);vec3 g=sign(d)*(hx*r1+hy*r2);nb=normalize(max(abs(d),1e-9)*n-g*bump*.012);float a=min(1.,length(e-w-vec3(0,0,z0))*.12);nb=normalize(mix(nb,n,a));if(dot(nb,n)<.7)nb=n;}
 if(leaf>0.){float back=pow(clamp(dot(-V,sun)*.5+.5,0.,1.),3.);al=mix(al,al*vec3(1.05,1.25,.55)+vec3(.012,.03,0.),leaf*(.25+.75*back));E*=1.+.55*back*leaf;}
 float nv=max(dot(nb,V),0.),L=dot(E,vec3(.3,.6,.1));
 vec3 R=reflect(-V,nb);E*=clamp(1.+dot(nb-n,normalize(vec3(.35,-.3,.8)))*1.1,.45,1.6);
 float rg=clamp(rough,.03,1.);vec3 f0=mix(vec3(.04),al,metal);vec3 F=f0+(max(vec3(1.-rg),f0)-f0)*pow(clamp(1.-nv,0.,1.),5.);
 vec3 PW=vec3(w.xy,w.z+z0);float ld=rg*7.;vec3 q0=normalize((PW-C0)+R*(2.6+length(PW-C0))),q1=normalize((PW-C1)+R*(2.6+length(PW-C1)));
 vec3 S=ev(q0,q1,ld)/exv;float occ=clamp(L*ex*2.4+.06,0.,1.);
 S=min(S,vec3(3.2)/ex);vec3 col=al*E*mix(1.-F,vec3(.42),metal)+S*F*occ*mix(1.,.75,rg)*(m==3&&metal<.5?.45:1.);
 if(coat>0.){float lc=1.2;vec3 S2=ev(q0,q1,lc)/exv;float Fc=(.04+.96*pow(1.-nv,5.))*coat;col=mix(col,S2*occ,Fc);}
 float alpha=1.;
 ${k=='G'?`if(m==10){float Fg=.05+.95*pow(1.-nv,5.);col=ev(q0,q1,1.2)/exv*occ*.9;alpha=clamp(Fg*.6,.025,.38);}
  else if(m==11){col=vec3(.90,.86,.78)*E;alpha=.62;}
  else if(m==12){vec2 c=w.xy-vec2(2.75,8.63);float rr=length(c),fw,dz=1.;vec2 g=.030*vec2(cos(w.x*11.+T*.9)+.6*cos(w.x*5.-w.y*9.-T*1.2),cos(w.y*10.-T*1.1)+.6*sin(w.x*8.+w.y*6.+T*.8));
   if(rr<2.6&&w.z<.8){float a=atan(c.y,c.x)/6.2831853*14.,k=(fract(a+.5)-.5)/14.*6.2831853;vec2 er=c/max(rr,.02),et=vec2(-er.y,er.x);vec2 o=vec2(rr-.515,k*rr);float q=length(o),id=floor(a+.5),ph=T*9.-id*1.7;float am=exp(-q*7.)*smoothstep(0.,.03,q);vec2 rg=(er*o.x+et*o.y)/max(q,.01);g+=rg*am*.13*cos(q*80.-ph)+rg*.022*exp(-q*4.)*cos(q*40.-T*5.+id);}
   else if(rr<2.6)g*=.7;
   vec3 nn=normalize(vec3(g,1.));fw=.03+.97*pow(1.-max(dot(nn,V),0.),5.);vec3 rf=reflect(-V,nn);rf.z=abs(rf.z);vec3 S3=mix(envo(e0,normalize((PW-C0)+rf*(2.6+length(PW-C0))),1.),envo(e1,normalize((PW-C1)+rf*(2.6+length(PW-C1))),1.),emix)/exv;float gl2=pow(max(dot(rf,sun),0.),420.)*18.*lit0;
   vec3 body=rr>2.6?vec3(.10,.27,.23)*max(E,vec3(.20)):vec3(.016,.085,.070)*E;col=mix(body,S3,fw)+gl2*E;float dp=1.-exp(-(rr>2.6?.5:.30)*3.4/max(V.z,.18));alpha=clamp(mix(dp*.62,1.,fw),0.,1.);}
  else if(m==13){col=ev(q0,q1,.3)/exv*.85;}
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
 precision highp float;in vec2 v;out vec4 O;uniform sampler2D a;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;vec3 s=min(texture(a,v+o*px).rgb,vec3(24.));c+=s*.25;}O=vec4(c,1.);}`;
 const UPS=`#version 300 es
 precision highp float;in vec2 v;out vec4 O;uniform sampler2D a;uniform vec2 px;uniform float k;void main(){vec3 c=texture(a,v).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;c+=texture(a,v+o*px).rgb*.125;vec2 g=i<2?vec2(o.x*1.6,0.):vec2(0.,o.x*1.6);c+=texture(a,v+g*px).rgb*.0625;}O=vec4(c*k,1.);}`;
 // the eye: how bright the view is, followed slowly
 const EYE=`#version 300 es
 precision highp float;in vec2 v;out vec4 O;uniform sampler2D a,p;uniform float k,lo,hi;void main(){float s=0.,w=0.;for(int j=0;j<7;j++)for(int i=0;i<7;i++){vec2 q=(vec2(i,j)+.5)/7.;float l=dot(texture(a,q).rgb,vec3(.25,.65,.1)),g=1.-.55*length(q-.5);s+=log(max(l,.0008))*g;w+=g;}float t=clamp(exp(s/w),lo,hi),o=texture(p,vec2(.5)).r;O=vec4(o<=0.?t:exp(mix(log(o),log(t),k)));}`;
 const FIN=`#version 300 es
 precision highp float;in vec2 v;out vec4 O;uniform sampler2D a,b,ey;uniform float T,night,key;uniform vec3 wb;uniform vec2 px;${TM}
 void main(){float x=key/pow(texture(ey,vec2(.5)).r,.80);vec3 c=texture(a,v).rgb;
  vec3 s=(texture(a,v+vec2(px.x,0.)).rgb+texture(a,v-vec2(px.x,0.)).rgb+texture(a,v+vec2(0.,px.y)).rgb+texture(a,v-vec2(0.,px.y)).rgb)*.25;c=max(c+(c-s)*clamp(.35/(1.+dot(s,vec3(1.))),0.,.35),0.);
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
 let warm=null;const heat=async()=>{const x=gl.getExtension('KHR_parallel_shader_compile'),mine=Object.values(P);for(const q of mine){if(x)for(let i=0;i<400&&!gl.isContextLost()&&!gl.getProgramParameter(q.p,x.COMPLETION_STATUS_KHR);i++)await new Promise(r=>setTimeout(r,15));else await breath();if(gl.isContextLost())throw Error('lost');if(!gl.getProgramParameter(q.p,gl.LINK_STATUS))throw Error(q.sh.map(o=>gl.getShaderInfoLog(o)).join()+gl.getProgramInfoLog(q.p));const n=gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const k=gl.getActiveUniform(q.p,i).name;q.U[k]=gl.getUniformLocation(q.p,k)}for(const o of q.sh)gl.deleteShader(o);q.sh=[]}};
 let drops,nDrop=0,white,MAT,PIC,blank,ms=4,workers=false;
 function init(){gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!gl)return false;ok16=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));small11=small&&!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  for(const k of'LVGE')P[k]=prog(VS,FS(k));P.sky=prog(SKYV,SKYF);P.dn=prog(QV,DN);P.up=prog(QV,UPS);P.eye=prog(QV,EYE);P.fin=prog(QV,FIN);P.drop=prog(DRV,DRF);P.ring=prog(RGV,RGF);warm=heat();warm.catch(()=>{});
  const w=[],SG=28;const strip=(a,p)=>{for(let i=0;i<SG;i++)for(const[x,y]of[[0,-1],[1,-1],[0,1],[0,1],[1,-1],[1,1]])w.push((i+x)/SG,y,a,p)};for(let i=0;i<14;i++)strip(i/14*6.2831853,(i*.618)%1);for(let i=0;i<9;i++)strip(20+i/9*6.2831853+.2,(i*.37)%1);nDrop=w.length/4;
  drops=gl.createVertexArray();gl.bindVertexArray(drops);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(w),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);blank=gl.createVertexArray();
  white=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,122,112,255]));return true}
 // ---- fetching
 const get1=async(u,on)=>{for(let i=0;;i++)try{const r=await fetch(u+'?'+(window.VER||0));if(!r.ok)throw Error(u);if(!on||!r.body)return new Uint8Array(await r.arrayBuffer());const rd=r.body.getReader(),L=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;on(n)}const o=new Uint8Array(n);n=0;for(const q of L){o.set(q,n);n+=q.length}return o}catch(e){if(i>1)throw e;await new Promise(r=>setTimeout(r,600+i*1100))}};
 const unzip=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const open=async(u,on)=>{const b=await unzip(await get1(u,on)),n=new DataView(b.buffer).getUint32(0,true);return{h:JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),at:([o,l])=>b.subarray(4+n+o,4+n+o+l)}};
 const vert=async(n,st,b)=>{if(workers)try{return await MeshoptDecoder.decodeGltfBufferAsync(n,st,b,'ATTRIBUTES')}catch{workers=false}const v=new Uint8Array(n*st);MeshoptDecoder.decodeVertexBuffer(v,n,st,b);return v},tri=async(n,b)=>{if(workers)try{return await MeshoptDecoder.decodeGltfBufferAsync(n,4,b,'TRIANGLES')}catch{workers=false}const v=new Uint8Array(n*4);MeshoptDecoder.decodeIndexBuffer(v,n,4,b);return v};
 const breath=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,40)});
 async function pic(u,srgb,rep,mip=true){const half=small&&rep===true&&!/carpet|art|z3|z4|zell|mos/.test(u);const b=new Blob([await get1(u)]);let im;try{im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none',...half?{resizeWidth:512,resizeHeight:512,resizeQuality:'high'}:{}})}catch{im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(b)})}
  await breath();const M=gl.getParameter(gl.MAX_TEXTURE_SIZE);let s=im;if(im.width>M){s=document.createElement('canvas');s.width=s.height=M;s.getContext('2d').drawImage(im,0,0,M,M)}const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,s);if(mip)gl.generateMipmap(gl.TEXTURE_2D);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const[a,v]of[[gl.TEXTURE_WRAP_S,w],[gl.TEXTURE_WRAP_T,rep=='x'?gl.CLAMP_TO_EDGE:w],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);if(aniso&&rep===true)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));im.close?.();return t}
 const sheet=k=>tex[k]??=pic(`t/${k}.webp`,true,true).then(t=>(tex[k]=t)).catch(()=>{delete tex[k]});
 const light=(f,s)=>{const o=floors[f];if(!o)return Promise.reject(Error('gone'));return o['p'+s]??=(async()=>{const t=await pic(`d/l${f}${s}.webp`,false,false,false);if(floors[f]!==o){gl.deleteTexture(t);throw Error('gone')}o['lm'+s]=t})().catch(e=>{o['p'+s]=null;throw e})};
 const SPLIT={0:1};
 const build=async(o,D,hs)=>{const out=[];for(const p of D.h.parts){const[v,i,...ls]=await Promise.all([vert(p.nv,p.stride,D.at(p.v)),tri(p.ni,D.at(p.i)),...(p.c=='L'?[]:hs.map(([,Q])=>vert(p.nv,4,Q.at(Q.h[p.name]))))]);await breath();if(gl.isContextLost())throw Error('lost');
   const a=gl.createVertexArray();gl.bindVertexArray(a);const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);o.bytes+=v.length+i.length;const at=(l,n,t,m,off)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,m,p.stride,off)};if(p.c=='L'){at(0,3,gl.FLOAT,false,0);at(1,2,gl.BYTE,true,12);at(2,2,gl.UNSIGNED_SHORT,true,16);at(3,2,gl.HALF_FLOAT,false,20)}else{at(0,4,gl.UNSIGNED_SHORT,true,0);at(1,2,gl.BYTE,true,8);at(2,4,gl.UNSIGNED_BYTE,true,12);at(4,4,gl.UNSIGNED_BYTE,true,16)}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);gl.bindVertexArray(null);const q={...p,a,vb,ib};ls.forEach((v,k)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);q['l'+hs[k][0]]=b});out.push(q)}return out};
 const cloth=(o,ps,near)=>Promise.all([...new Set(ps.flatMap(p=>p.r.filter(r=>!near||r[4]<3.4||r[3]<-.6||r[6]>24.5).map(r=>MAT[o.mats[r[0]]]?.t).filter(Boolean)))].map(sheet));
 const scrap=p=>{gl.deleteVertexArray(p.a);gl.deleteBuffer(p.vb);gl.deleteBuffer(p.ib);for(const s of'dgn')p['l'+s]&&gl.deleteBuffer(p['l'+s])};
 function floor(f,on){return(floors[f]??={}).load??=(async()=>{const o=floors[f];await MeshoptDecoder.ready;if(!workers&&!o0w){o0w=1;try{if(typeof Worker!='undefined'&&(navigator.hardwareConcurrency||2)>2){MeshoptDecoder.useWorkers(2);workers=true}}catch{}}
   const[D,V]=await Promise.all([open(`d/f${f}a.bin`,on),open(`d/v${f}.bin`),(async()=>{MAT??=(await(await fetch('d/materials.json?'+(window.VER||0))).json())})()]);o.mats=D.h.mats;o.bytes=0;o.a=o.b=BH;
   const n=D.h.nav,b=D.at(n.b),g=new Uint8Array(n.w*n.h);for(let i=0;i<g.length;i++)g[i]=b[i>>3]>>(7-(i&7))&1;o.nav=navs[f]||{...n,g};navs[f]=o.nav;o.see=sight(V);
   const ps=await build(o,D,[]);await Promise.all([cloth(o,ps,SPLIT[f]),warm]);if(floors[f]!==o){ps.forEach(scrap);throw Error('gone')}o.parts=ps;o.ready=true;return o})().catch(e=>{floors[f]=null;delete floors[f];throw e})}
 // the rest of a floor, with the light of whatever hours are in use
 const full=f=>{const o=floors[f];if(!o)return Promise.reject(Error('no floor'));if(!SPLIT[f])return o.load;return o.more??=(async()=>{await o.load;await Promise.all(['d','n','g'].map(s=>o['h'+s]).filter(Boolean)).catch(()=>{});const hs=['d','g','n'].filter(s=>s!=BH&&o['has_'+s]);const[D,...L]=await Promise.all([open(`d/f${f}b.bin`),...hs.map(s=>open(`d/${s}${f}b.bin`))]);const ps=await build(o,D,hs.map((s,i)=>[s,L[i]]));await cloth(o,o.parts.concat(ps));if(floors[f]!==o){ps.forEach(scrap);throw Error('gone')}o.parts=o.parts.concat(ps).sort((a,b)=>(a.c=='G')-(b.c=='G'));o.a=null;o.whole=1;return o})().catch(e=>{o.more=null;throw e})};
 // which pieces can be seen from where you stand, worked out beforehand
 const sight=V=>{const h=V.h,G=V.at(h.g),grid=new Uint16Array(G.slice().buffer),sets=V.at(h.s),nb=h.nb,cur={k:-1,m:new Uint8Array(h.n)};const put=i=>{if(i===cur.k)return cur.m;cur.k=i;for(let q=0;q<h.n;q++)cur.m[q]=sets[i*nb+(q>>3)]>>(q&7)&1;return cur.m};
  return(x,y,rail,s)=>{if(rail>=0){const a=h.rails[rail];return a?put(a[Math.max(0,Math.min(a.length-1,Math.round(s/.4)))]):null}const i=Math.floor((x-h.x0)/h.cs),j=Math.floor((y-h.y0)/h.cs);if(i<0||j<0||i>=h.w||j>=h.h)return null;const q=grid[j*h.w+i];return q==65535?null:put(q)}};
 // the light of another hour, for one floor: d is part of the floor itself, the others are fetched when asked for
 const hour=(f,s)=>{const o=floors[f];if(!o)return Promise.reject(Error('no floor'));if(s==BH)return Promise.all([o.load,light(f,s)]);return o['h'+s]??=(async()=>{const first=o.ready&&o.more;if(first)await o.more.catch(()=>{});const[A,,,B]=await Promise.all([open(`d/${s}${f}a.bin`),light(f,s),o.load,o.whole?open(`d/${s}${f}b.bin`):null]);for(const p of o.parts){if(p.c=='L')continue;const D=A.h[p.name]?A:B;const v=await vert(p.nv,4,D.at(D.h[p.name]));if(floors[f]!==o)throw Error('gone');const b=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);p['l'+s]=b;o.bytes+=v.length;await breath()}o['has_'+s]=1})().catch(e=>{o['h'+s]=null;throw e})};
 // point a floor at the two hours being mixed
 const aim=(o,a,b)=>{if(o.a==a&&o.b==b)return;for(const p of o.parts){if(p.c=='L')continue;gl.bindVertexArray(p.a);for(const[l,s]of[[2,a],[3,b]]){gl.enableVertexAttribArray(l);if(s==BH){gl.bindBuffer(gl.ARRAY_BUFFER,p.vb);gl.vertexAttribPointer(l,4,gl.UNSIGNED_BYTE,true,p.stride,12)}else{gl.bindBuffer(gl.ARRAY_BUFFER,p['l'+s]);gl.vertexAttribPointer(l,4,gl.UNSIGNED_BYTE,true,4,0)}}}gl.bindVertexArray(null);o.a=a;o.b=b};
 const ready=(f,s)=>{const o=floors[f];return!!(o?.ready&&o['lm'+s]&&(s==BH||o['has_'+s]))};
 // let go of the light of every hour that is not being looked at
 const trim=hs=>{for(const f in floors){const o=floors[f];if(!o.ready||!hs.every(s=>ready(f,s)))continue;aim(o,hs[0],hs[0]);for(const s of'dgn'){if(hs.includes(s)||!ready(f,s))continue;gl.deleteTexture(o['lm'+s]);o['lm'+s]=o['p'+s]=null;if(s!=BH){for(const p of o.parts)if(p['l'+s]){gl.deleteBuffer(p['l'+s]);p['l'+s]=null}o['h'+s]=null;o['has_'+s]=0}}}for(const s of'dgn')if(!hs.includes(s)&&tex['s_'+s]){gl.deleteTexture(tex['s_'+s]);delete tex['s_'+s];skyp[s]=null}};
 const skyp={};
 // hand a floor's memory back when you are far from it; the ground you can walk on is kept
 const drop=f=>{const o=floors[f];if(!o?.ready)return;o.parts.forEach(scrap);for(const s of'dgn')o['lm'+s]&&gl.deleteTexture(o['lm'+s]);navs[f]=o.nav;delete floors[f];sweep()};
 // and the materials no floor in memory uses any more
 const sweep=()=>{const k=new Set;for(const f in floors){const o=floors[f];if(!o.ready)return;for(const p of o.parts)for(const r of p.r){const t=MAT[o.mats[r[0]]]?.t;t&&k.add(t)}}for(const n in tex)if(!n.startsWith('s_')&&!k.has(n)&&tex[n]instanceof WebGLTexture){gl.deleteTexture(tex[n]);delete tex[n]}};
 const sky=s=>skyp[s]??=pic(`t/sky_${s}.webp`,false,'x').then(t=>{tex['s_'+s]=t}).catch(e=>{skyp[s]=null;throw e});
 let useN=0;const mirror=(k,s=BH)=>{const id=k+(window.EHOUR?'_'+s:'');const o=env[id];if(o){o.u=++useN;return o.p}const q=env[id]={u:++useN};return q.p=pic(`d/e_${id}.webp`,false,'x').then(t=>{q.t=t;const all=Object.keys(env).filter(z=>env[z].t).sort((a,b)=>env[a].u-env[b].u);while(all.length>12){const z=all.shift();gl.deleteTexture(env[z].t);delete env[z]}}).catch(()=>{delete env[id]})};const mir=(k,s)=>env[k+(window.EHOUR?'_'+s:'')]?.t||null;
 // ---- targets
 let W=0,H=0;function targets(w,h){if(w==W&&h==H)return;W=w;H=h;for(const k in FB){const o=FB[k];o.f&&gl.deleteFramebuffer(o.f);o.t&&gl.deleteTexture(o.t);o.rb&&gl.deleteRenderbuffer(o.rb);o.d&&gl.deleteRenderbuffer(o.d)}FB={};const F=small11?gl.R11F_G11F_B10F:ok16?gl.RGBA16F:gl.RGBA8,F1=ok16?gl.RGBA16F:gl.RGBA8,ty=ok16?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
  const mk=(w,h,near)=>{const o={w,h,f:gl.createFramebuffer(),t:gl.createTexture()};gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,near?F1:F,w,h,0,!near&&small11?gl.RGB:gl.RGBA,ty,null);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,near?gl.NEAREST:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,near?gl.NEAREST:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);return o};
  FB.ms={f:gl.createFramebuffer(),rb:gl.createRenderbuffer(),d:gl.createRenderbuffer()};const s=Math.min(ms,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms.f);gl.bindRenderbuffer(gl.RENDERBUFFER,FB.ms.rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,F,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,FB.ms.rb);gl.bindRenderbuffer(gl.RENDERBUFFER,FB.ms.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,FB.ms.d);
  FB.full=mk(w,h);let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);FB['b'+i]=mk(a,b)}FB.y0=mk(1,1,1);FB.y1=mk(1,1,1);for(const k of['y0','y1']){gl.bindFramebuffer(gl.FRAMEBUFFER,FB[k].f);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}}
 let ax;function basis(c){const B=c.b*RAD,p=c.p*RAD,s=Math.sin(B),o=Math.cos(B),sp=Math.sin(p),cp=Math.cos(p);return ax={r:[o,-s,0],u:[-s*sp,-o*sp,cp],f:[s*cp,o*cp,sp]}}
 const bind=(U,n,t,i)=>{if(U[n]===undefined)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t||white);gl.uniform1i(U[n],i)};
 const view=(q,c)=>{for(const k of['r','u','f'])gl.uniform3fv(q.U[k],ax[k]);gl.uniform2f(q.U.t,c.tx,c.ty)};
 // is a box of the house anywhere in view?
 function inside(r,z0,c){for(const[a,b,k,s]of[['f',null,0,1],['r','f',c.tx,1],['r','f',c.tx,-1],['u','f',c.ty,1],['u','f',c.ty,-1]]){const n=b?[0,1,2].map(i=>ax.f[i]*k-s*ax[a][i]):ax.f;let m=0;for(let i=0;i<3;i++){const lo=r[3+i]+(i==2?z0:0)-c.xyz[i],hi=r[6+i]+(i==2?z0:0)-c.xyz[i];m+=n[i]>0?n[i]*hi:n[i]*lo}if(m<0)return false}return true}
 // rooms behind solid walls are skipped: the apartment from the house, the back of the house from the street
 function hidden(r,c,f){const inn=c.y>1.75;if(c.x>11.87&&c.x<14.03)return false;if(f)return inn&&(c.x<11.6&&r[3]>14.3&&r[4]>5.9||c.x>14.27&&r[6]<11.6&&r[4]>6.2);if(r[8]>3.9)return false;if(inn&&c.x<11.6&&r[3]>14.3&&r[4]>1.7)return true;if(inn&&c.x>14.03&&r[6]<11.6&&r[4]>1.7)return true;if(c.x>24)return r[6]<11.6&&r[4]>1.7;return c.y<0&&c.x<23&&r[6]<23.5&&r[4]>6.4&&(r[3]>5.7||r[6]>5.7&&r[4]>11.4)}
 const GM={glass:10,sheer:11,pool:12,water:12,mirror:13,tglass:14};let ping=0,stat={};
 function draw(c,o,rings){const w=Math.max(2,Math.round(cv.width*scale)),h=Math.max(2,Math.round(cv.height*scale));targets(w,h);const fl=floors[o.f];if(!fl?.ready||!ready(o.f,o.h0)||!ready(o.f,o.h1))return false;aim(fl,o.h0,o.h1);c.xyz=[c.x,c.y,c.z];basis(c);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms.f);gl.viewport(0,0,w,h);gl.clearColor(.2,.2,.2,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  const z0=o.z0;let calls=0,tris=0;const E0=mir(o.e0,o.h0),E1=mir(o.e1,o.hm>.5?o.h1:o.h0)||E0;
  const see=o.at?fl.see?.(...o.at):null;const pass=(kind)=>{const q=P[kind],U=q.U;gl.useProgram(q.p);view(q,c);gl.uniform3fv(U.e,c.xyz);gl.uniform1f(U.z0,z0);gl.uniform1f(U.mixl,o.h0==o.h1?0:o.hm);gl.uniform1f(U.lit,o.lit);gl.uniform1f(U.lit0,o.glint);gl.uniform1f(U.T,c.T);gl.uniform1f(U.fog,o.fog);gl.uniform3fv(U.haze,o.haze);gl.uniform3fv(U.sun,o.sun);gl.uniform1f(U.ex,o.ex);gl.uniform1f(U.exv,window.EHOUR?.72:o.ex);gl.uniform1f(U.emix,E1?o.emix:0);gl.uniform3fv(U.C0,o.c0);gl.uniform3fv(U.C1,o.c1);bind(U,'lmd',fl['lm'+o.h0],1);bind(U,'lmn',fl['lm'+o.h1],2);bind(U,'e0',E0||E1,3);bind(U,'e1',E1||E0,4);
   for(const p of fl.parts){if(p.c!=kind)continue;gl.bindVertexArray(p.a);gl.uniform3fv(U.lo,p.lo);gl.uniform3fv(U.sz,p.sz);let cur=-1,st=0,n=0;const go=()=>{if(n){gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,st*4);calls++;tris+=n/3;n=0}};
    for(const r of p.r){if(see?kind!='G'&&!see[r[9]]:hidden(r,c,o.f))continue;if(!inside(r,z0,c))continue;if(r[0]!=cur){go();cur=r[0];const k=fl.mats[cur],M=MAT[k]||{m:0,c:[.8,.8,.8],r:.6};if(kind=='G')gl.uniform1i(U.m,GM[k]||10);else gl.uniform1i(U.m,M.m);{const lf=k=='*ml'||k=='leafT';gl.uniform1f(U.sway,lf?(o.calm?0:.0035):0);gl.uniform1f(U.leaf,lf?1:0)}gl.uniform3fv(U.tint,M.c||[1,1,1]);if(M.t)bind(U,'map',tex[M.t]?.then?null:tex[M.t],0);gl.uniform1f(U.sc,M.sc||1);gl.uniform1f(U.val,M.val||1);gl.uniform1f(U.sat,M.sat??1);gl.uniform1f(U.con,M.con||1);gl.uniform1f(U.rough,M.r??.6);gl.uniform1f(U.bump,M.b||0);gl.uniform1f(U.coat,M.coat||0);gl.uniform1f(U.metal,M.metal||0);gl.uniform1i(U.rot,M.rot||0);if(U.ec){gl.uniform3fv(U.ec,M.ec||[1,1,1]);gl.uniform1f(U.em,M.e||1)}st=r[1];n=r[2]}
     else if(n&&st+n==r[1])n+=r[2];else{go();st=r[1];n=r[2]}}go()}};
  pass('L');pass('V');pass('E');
  gl.bindVertexArray(blank);gl.depthFunc(gl.LEQUAL);gl.useProgram(P.sky.p);view(P.sky,c);gl.uniform1f(P.sky.U.night,o.h0==o.h1?0:o.hm);gl.uniform1f(P.sky.U.turn,window.SKYO||0);bind(P.sky.U,'s0',tex['s_'+o.h0],0);bind(P.sky.U,'s1',tex['s_'+o.h1],1);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);pass('G');
  if(o.f==0&&Math.hypot(c.x-2.75,c.y-8.63)<11){const q=P.drop;gl.useProgram(q.p);view(q,c);gl.uniform3fv(q.U.e,c.xyz);gl.uniform1f(q.U.T,c.T);gl.uniform1f(q.U.L,o.wet);gl.uniform3fv(q.U.tone,o.wtone);gl.uniform3fv(q.U.sun,o.sun);gl.uniform1f(q.U.sl,o.glint);gl.bindVertexArray(drops);gl.drawArrays(gl.TRIANGLES,0,nDrop)}
  for(const k of rings){const q=P.ring;gl.useProgram(q.p);view(q,c);gl.uniform3fv(q.U.e,c.xyz);gl.uniform1f(q.U.T,c.T);gl.uniform3f(q.U.p0,k.x,k.y,k.z);gl.uniform1f(q.U.s,.34);gl.uniform1f(q.U.A,k.a);gl.uniform1f(q.U.L,1.1/o.ex);gl.bindVertexArray(blank);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(blank);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.full.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
  const to=o=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.w,o.h)},tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(P.dn.p);let a=FB.full;for(let i=0;i<(o.bloom===false?4:6);i++){const b=FB['b'+i];to(b);bind(P.dn.U,'a',a.t,0);gl.uniform2f(P.dn.U.px,.5/a.w*1.5,.5/a.h*1.5);tri();a=b}
  const E=FB['y'+(ping^=1)],F=FB['y'+(ping^1)];to(E);gl.useProgram(P.eye.p);bind(P.eye.U,'a',FB.b3.t,0);bind(P.eye.U,'p',F.t,1);gl.uniform1f(P.eye.U.k,o.eye);gl.uniform1f(P.eye.U.lo,.02);gl.uniform1f(P.eye.U.hi,3.);tri();
  gl.useProgram(P.up.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=o.bloom===false?0:5;i>0;i--){const b=FB['b'+(i-1)],s=FB['b'+i];to(b);bind(P.up.U,'a',s.t,0);gl.uniform2f(P.up.U.px,1/s.w,1/s.h);gl.uniform1f(P.up.U.k,.85);tri()}gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(P.fin.p);bind(P.fin.U,'a',FB.full.t,0);bind(P.fin.U,'b',FB.b0.t,1);bind(P.fin.U,'ey',E.t,2);gl.uniform1f(P.fin.U.T,c.T);gl.uniform1f(P.fin.U.night,o.glow);gl.uniform1f(P.fin.U.key,o.key);gl.uniform3fv(P.fin.U.wb,o.wb||[1,1,1]);gl.uniform2f(P.fin.U.px,1/w,1/h);tri();stat={calls,tris};return true}
 let onlost=()=>{},onback=()=>{};cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onlost()});
 // everything on the card is gone; forget it, build the programs again and let the app ask for its floors anew
 cv.addEventListener('webglcontextrestored',()=>{for(const o of[tex,env,skyp])for(const k in o)delete o[k];for(const f in floors){if(floors[f].nav)navs[f]=floors[f].nav;delete floors[f]}FB={};W=H=0;try{init();lost=false;onback()}catch(e){console.error(e);onlost('dead')}});
 return{init,full,set scale(v){scale=v},get scale(){return scale},floor,hour,ready,drop,trim,sky,mirror,draw,basis,floors,env,navs,samples(n){if(n!=ms){ms=n;W=H=0}},get bytes(){let b=0;for(const f in floors)b+=floors[f].bytes||0;return b},get stat(){return stat},get lost(){return lost},on(a,b){onlost=a;onback=b},get gl(){return gl}}})(document.querySelector('#gl'));
