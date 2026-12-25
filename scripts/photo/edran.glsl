// Edran in the poses of the archer. (x, y) are the pixels of his drawing in scripts/art/drawings.js, y downwards in V().
#define V(x,y,z) vec3(x,-(y),z)
uniform vec4 uArm;     // hand and elbow of the arm that draws
uniform vec4 uBow;     // x of the string, x of the arrow's tail (below zero without one), string loose, head
uniform vec2 uWind;    // how far the cloak and the hair swing, and rise
uniform float uNamed;  // 1 with the cloak of the names and the bow in bloom
// The bow, the string and the arrow stand in front of him, where nothing hides them.
const float NEAR=18.;
float strands(vec3 q,float a,float b){return fbm(vec3(q.x*a,q.y*b,q.z*b));}
float feather(vec3 p,vec3 a,vec3 b,vec3 up,float w){vec3 d=b-a;float l=length(d);d/=l;vec3 s=normalize(cross(d,up)),n=cross(s,d);vec3 q=p-a;q=vec3(dot(q,d)/l,dot(q,s),dot(q,n));
 float k=clamp(q.x,0.,1.);float half_=w*pow(max(k*4.,.02),.4)*pow(max(1.-k,0.),.55)*.9;q.z+=abs(q.y)*.25-.6*sin(k*3.1);
 float e=length(vec3((q.x-k)*l,max(abs(q.y)-half_,0.),max(abs(q.z)-.22,0.)))-.28;return min(e,length(vec3((q.x-k)*l,q.y,q.z))-.42*(1.-k*.7))*.8;}
vec2 headOf(vec3 p){
 vec3 q=p-V(58.5,24.5-uBow.w,0);q.xz=rot(-.5)*q.xz;q.xy=rot(-.06)*q.xy;vec3 s=vec3(q.xy,abs(q.z));
 float d=ell(q-vec3(-1,5,0),vec3(10.2,9.8,8.4));d=smin(d,ell(q-vec3(3.6,-4,0),vec3(7.2,9.6,6.4)),4.);
 // Heavy brow, deep sockets, high cheekbones over hollow cheeks
 d=smin(d,cap(s,vec3(9.9,1.9,.4),vec3(8.,2.5,4.9),1.3),.9);
 d=smax(d,-ell(s-vec3(11.2,-.9,3.5),vec3(2.9,2.1,2.3)),.7);
 d=smin(d,cap(s,vec3(8.9,-3.4,3.6),vec3(5.2,-2.9,6.7),1.),.9);
 d=smax(d,-ell(s-vec3(7.4,-6.9,7.6),vec3(3.6,2.5,2.6)),1.);
 d=smin(d,cone(q,vec3(10.2,1.4,0),vec3(12.,-1.4,0),.75,.95),.8);d=smin(d,cone(q,vec3(12.,-1.4,0),vec3(13.3,-4.7,0),.95,.95),.5);d=smin(d,length(s-vec3(11.4,-4.9,1.15))-.8,.6);
 d=smin(d,cap(q,vec3(-1,-6,0),vec3(-2.5,-18,0),5.4),3.);d=smin(d,ell(s-vec3(-1.4,-1.6,7.6),vec3(2.,3.1,1.)),.8);
 vec2 m=vec2(d,1);
 float eye=length(s-vec3(8.75,-.85,3.45))-1.8;m=pick(m,vec2(eye,13));m=pick(m,vec2(smax(length(s-vec3(8.75,-.7,3.45))-2.1,-(q.y-.05+.15*(s.z-3.3)),.15),19));m=pick(m,vec2(smax(length(s-vec3(8.75,-.9,3.45))-2.05,q.y+1.95,.15),1));
 m=pick(m,vec2((cone(s,vec3(11.,1.5,1.),vec3(8.4,2.9,5.4),.95,.45)+.5*(noise(q*vec3(1.,1.,3.))-.5))*.8,14));
 float ang=atan(q.y-2.,q.x+3.),rad=length(q.xy-vec2(-3,2));float st=fbm(vec3(ang*2.2+.12*rad,rad*1.5+ang*1.6,q.z*1.5));
 float hair=ell(q-vec3(-2.6,5.6,0),vec3(11.2,10.4,9.4))+1.5*(st-.5);
 hair=smax(hair,-ell(q-vec3(11.8,-4.4,0),vec3(10.4,8.8,11.)),1.2);hair=smax(hair,-(length(q-vec3(1.6,-4.5,9.))-3.6),1.5);hair=smax(hair,-(q.y+7.+q.x*.4),3.);
 for(float i=0.;i<5.;i++)hair=smin(hair,cone(q,vec3(6.-i*3.,13.2-i*.4,-4.+i*1.9),vec3(-1.5-i*3.4,15.6-i*1.8,-3.+i*2.1),1.7,.3),2.);
 // Lank locks over the forehead and beside the face
 hair=smin(hair,min(cone(q,vec3(5.5,10.,3.),vec3(9.6,4.6,5.6),1.7,.3),cone(q,vec3(-.2,6.,8.),vec3(.6,-10.5,8.8),2.1,.4))+.7*(noise(vec3(q.x*2.2,q.y*.4,q.z*2.2))-.5),1.);
 vec3 tie=V(47,28,1),end=V(29.+uWind.x,31.-uWind.y,2);vec3 mid=mix(tie,end,.5)+vec3(0,2.4,0);
 float tail=min(cone(p,tie,mid,3.6,2.9),cone(p,mid,end,2.9,.4))+.9*(fbm(vec3(p.x*.2,(p.y+p.x*.15)*1.6,p.z*1.6))-.5);
 hair=smin(hair,tail,3.);m=pick(m,vec2(hair*.7,7));
 float br=ell(q-vec3(5.2,-9.6,0),vec3(7.,7.4,6.5))+1.1*(fbm(vec3(q.x*1.5+q.y*.4,q.y*.3,q.z*1.5))-.5);br=smax(br,-(-(q.y+5.2)+abs(q.x-2.)*.18-2.*smoothstep(5.,0.,q.x)),1.4);
 br=smax(br,-(length((q-vec3(11.6,-7.9,0))*vec3(1,2.6,.8))-2.),.6);br=smin(br,cap(s,vec3(11.4,-6.3,.4),vec3(9.2,-8.2,4.),.8),.8);
 return pick(m,vec2(br*.7,14));}
vec2 bowOf(vec3 p){p.z-=NEAR;
 float bend=max(0.,80.5-uBow.x)/26.;float side=p.y>-46.?1.:-1.;vec3 q=vec3(p.x,-46.+abs(p.y+46.),p.z);
 vec2 c[7]=vec2[7](vec2(93.4,45),vec2(93.6,38),vec2(94.5,31),vec2(92.5,22.5),vec2(87.5,14),vec2(82.5,7),vec2(79.5,2));vec3 a[7];
 for(int i=0;i<7;i++){float k=(42.-c[i].y)/42.;a[i]=V(c[i].x-bend*2.4*k,c[i].y+bend*3.*k,0);}
 float d=1e3;for(int i=0;i<6;i++){float k=float(i);d=smin(d,cone(q,a[i],a[i+1],2.3-k*.26,2.3-(k+1.)*.26),.8);d=min(d,length(q-a[i+1])-2.35+(k+1.)*.24);}
 d=smin(d,cone(q,a[2],a[2]+V(5.5,-4.5,0),1.5,.2),1.2);d=smin(d,cone(q,a[3],a[3]+V(4.6,-4.6,0),1.3,.2),1.2);d=smin(d,cone(q,a[4],a[4]+V(3.6,-4.6,0),1.1,.2),1.);
 d+=.35*(noise(q*.9)-.5);vec2 m=vec2(d*.85,uNamed>.5?16.:5.);
 if(uNamed>.5)for(int i=2;i<5;i++){vec3 f=q-a[i]-V(1.2,-1.5,1.5);float t=atan(f.y,f.x);m=pick(m,vec2(max(length(f.xy)-1.9-.75*cos(t*5.+float(i)),abs(f.z-.12*length(f.xy)*length(f.xy))-.3)*.7,17));m=pick(m,vec2(length(f-vec3(0,0,.4))-.6,18));}
 m=pick(m,vec2(cap(p,V(93.5,39.5,0),V(93.5,52.5,0),2.75)+.22*sin(p.y*3.4),4));m=pick(m,vec2(smax(d-.45,abs(q.y+34.8)-1.6,.3)+.15*sin(q.y*5.),4));
 vec3 nock=V(uBow.x,42.5,0);m=pick(m,vec2(min(cap(p,a[6],nock,.32),cap(p,vec3(a[6].x,-92.-a[6].y,0),nock,.32)),10));
 if(uBow.y>=0.){vec3 r=p-V(uBow.y,42.5,0);vec2 k=vec2(cap(r,vec3(1,0,0),vec3(44,0,0),.72),11);
  float hd=max(abs(r.y)*1.1+abs(r.z)*1.6-(50.-r.x)*.24,43.-r.x)*.75;k=pick(k,vec2(hd,5));
  float f=max(max(abs(r.x-5.)-4.,min(abs(r.z)-.2,abs(r.y)-.2)),max(abs(r.y),abs(r.z))-2.3+max(0.,r.x-5.)*.4);k=pick(k,vec2(f*.7,12));m=pick(m,k);}
 return m;}
vec2 bodyOf(vec3 p){
 float y=-p.y,h=clamp((y-39.)/56.,0.,1.);vec2 m=vec2(1e3,0);
 // Cloak of worn wool, torn at the hem
 float cx=mix(49.5,29.-3.*uNamed+uWind.x*1.2,pow(h,.85)),hw=mix(8.5,16.+4.*uNamed,h),hz=mix(9.,13.,h);vec2 e=vec2((p.x-cx)/hw,(p.z+1.)/hz);float a=atan(e.y,e.x);
 float d=(length(e)-1.)*min(hw,hz)+h*(1.5*sin(a*8.+h*3.)+.8*sin(a*17.+1.+uWind.x*.5))+.6*(fbm(p*.4)-.5);
 float hem=91.+4.*uNamed-uWind.y+5.*sin(a*7.+1.)+8.*(noise(vec3(a*5.,1,2))-.5)-6.*smoothstep(.6,-.4,e.x*-1.);
 d=smax(d,y-hem,.8);d=smax(d,38.-y,3.);m=vec2(d*.7,uNamed>.5?15.:2.);
 if(uNamed>.5){vec3 l=p-V(56.5+uWind.x*.4*(y-66.)/20.,76.,10.5+.12*(y-66.));m=pick(m,vec2(max(box(l,vec3(4.,10.5,.45),.3)+.3*sin(p.x*1.6),l.y*-1.-9.-1.5*sin(p.x*1.1))*.8,15));}
 // Legs and boots
 float leg=cone(p,V(50,66,-4),V(45,79,-5),6.2,4.6);leg=smin(leg,cone(p,V(45,79,-5),V(35,94,-5),4.6,3.4),2.);
 float fl=cone(p,V(57,66,4),V(65.5,79,5),6.6,4.8);fl=smin(fl,cone(p,V(65.5,79,5),V(64,94,5),4.8,3.5),2.);
 m=pick(m,vec2(min(leg,fl)+.5*(noise(p*vec3(.4,.9,.4))-.5),3));
 float bb=cone(p,V(38,88.5,-5),V(34,98,-5),4.7,3.8);bb=smin(bb,cone(p,V(33,100,-5),V(43,101,-3),3.5,2.4),3.);
 float bf=cone(p,V(64.2,87.5,5),V(64,98,5),4.9,3.9);bf=smin(bf,cone(p,V(64,100,5),V(76,101.2,7),3.6,2.3),3.);
 float b=max(min(bb,bf),y-103.4);float str=abs(mod(y,4.4)-2.2)-1.5;m=pick(m,vec2(b-.35*smoothstep(.0,.6,str)*step(y,98.)+.25*(noise(p*.8)-.5),4));
 // Coat, its skirt split at the front, and the belt
 float t=smin(ell(p-V(54.5,50.5,0),vec3(11.8,13,9.8)),ell(p-V(53.5,61,0),vec3(10.6,9,9)),5.);
 float k=clamp((y-61.)/21.,0.,1.);vec2 s=vec2((p.x-54.)/mix(10.4,14.5,k),p.z/mix(8.8,12.,k));float sa=atan(s.y,s.x);float sk=(length(s)-1.)*9.5+k*(1.3*sin(sa*7.+.6)+.6*sin(sa*15.));
 sk=smax(sk,y-81.-2.5*sin(sa*5.),.8);sk=smax(sk,61.-y,1.);sk=smax(sk,-(abs(sa-1.0)-.16*k)*8.,.6);t=smin(t,sk*.75,1.5);
 float but=1e3;for(float i=0.;i<4.;i++)but=min(but,length(p-V(61.5-i*.5,47.+i*4.2,7.6))-1.);
 m=pick(m,vec2(t+.35*(noise(p*vec3(.7,.35,.7))-.5),3));m=pick(m,vec2(but,8));
 float belt=max((length(vec2((p.x-53.8)/11.4,p.z/9.9))-1.)*9.9,abs(y-64.3)-2.1);m=pick(m,vec2(belt*.9,4));
 m=pick(m,vec2(abs(box(p-V(59.5,64.3,8.9),vec3(2.8,2.5,.7),.5))-.25,8));
 return m;}
vec2 gearOf(vec3 p){
 vec2 m=vec2(1e3,0);
 // Quiver at the hip, with three arrows
 vec3 q=p-V(32,60,11);q.xy=rot(-.42)*q.xy;float r=length(q.xz);float c=max(r-mix(4.6,6.,smoothstep(-24.,3.,q.y)),abs(q.y+10.5)-13.5);c=max(c,-max(r-4.6,-(q.y+4.)));
 c=min(c,max(abs(r-6.)-.7,abs(q.y-1.8)-1.6));c+=.25*(noise(p*.9)-.5);m=pick(m,vec2(c*.85,4));m=pick(m,vec2(max(abs(r-5.6)-.8,abs(q.y+11.)-.9),5));
 for(float i=0.;i<3.;i++){vec3 s=q-vec3(-2.6+i*2.6,0,(i-1.)*1.4*(i==1.?-2.:1.));s.xy=rot((i-1.)*.07)*s.xy;float top=13.+3.*hash(i+3.);m=pick(m,vec2(max(length(s.xz)-.72,abs(s.y-top*.5)-top*.5),11));
  float f=max(max(abs(s.y-top+5.)-4.2,min(abs(s.x)-.2,abs(s.z)-.2)),max(abs(s.x),abs(s.z))-2.3+max(0.,top-5.-s.y)*.4);m=pick(m,vec2(f*.7,12));}
 // Lantern on the belt
 vec3 l=p-V(66.5,76.5+.4*uWind.x,10);l.xz=rot(.5)*l.xz;float g=box(l,vec3(2.7,3.4,2.7),.5);m=pick(m,vec2(g,9));
 vec3 al=abs(l);float fr=min(box(vec3(al.x-2.9,l.y,al.z-2.9),vec3(.5,4.2,.5),.2),box(vec3(l.x,al.y-4.1,l.z),vec3(3.5,.6,3.5),.3));fr=min(fr,cone(l,vec3(0,4.4,0),vec3(0,6.6,0),2.7,.8));fr=min(fr,length(vec2(length(l.xy-vec2(0,7.8))-1.5,l.z))-.35);m=pick(m,vec2(fr,8));
 return m;}
vec2 armsOf(vec3 p){
 vec3 S=V(60,46.5,-3),E=V(78,47.6,NEAR-6.),W=V(89.5,46.4,NEAR-1.);float wr=.5*(noise(p*vec3(.9,.4,.6))-.5);
 float d=smin(cone(p,S,E,4.8,3.5),cone(p,E,W,3.4,2.7),1.5)+wr;vec2 m=vec2(d,3);
 float br=cone(p,V(79.5,47.4,NEAR-5.8),V(88.6,46.4,NEAR-1.4),4.,3.2);br=max(br,-(p.x-79.));float sx=abs(mod(p.x,3.6)-1.8);m=pick(m,vec2(br-.3*smoothstep(.7,.4,sx),4));
 float f=ell(p-V(93.4,46.4,NEAR+.3),vec3(3.4,4.2,3.4));for(float i=0.;i<4.;i++)f=smin(f,cap(p,V(95.2,43.6+i*1.9,NEAR-1.),V(94.4,43.7+i*1.9,NEAR+3.),1.05),.5);m=pick(m,vec2(f,4));
 vec3 s=V(48,46,8),e=V(uArm.z,uArm.w,19),h=V(uArm.x,uArm.y,NEAR+2.);
 d=smin(cone(p,s,e,5.2,3.8),cone(p,e,mix(e,h,.6),3.8,3.),1.5)+wr;m=pick(m,vec2(d,3));
 vec3 b0=mix(e,h,.42),b1=mix(e,h,.8);float ax=dot(p-b0,normalize(b1-b0));float g=cone(p,b0,b1,3.9,3.1);m=pick(m,vec2(g-.3*smoothstep(.7,.4,abs(mod(ax,3.4)-1.7)),4));
 vec3 dir=normalize(h-e);float ha=ell(p-h+dir*1.8,vec3(3.1,2.7,2.3));for(float i=0.;i<3.;i++){vec3 o=h+vec3(-.6,(1.-i)*1.9,.6);vec3 tip=uBow.z>.5?o+vec3(3.4,(1.-i)*1.2,.4):o+vec3(2.,0.,-1.6);ha=smin(ha,cap(p,o,tip,.85),.6);}
 return pick(m,vec2(ha,1));}
vec2 collarOf(vec3 p){float d=1e3;
 for(float j=0.;j<3.;j++)for(float i=0.;i<9.;i++){float a=(i+.5*mod(j,2.))/8.*3.5-.2,h=hash(i*3.+j*11.);vec3 o=vec3(cos(a),0,sin(a));
  float len=(18.-j*3.6)*(.85+.3*h);vec3 b=V(55.5-j*.2,39.5-j*1.3,0)+o*vec3(6.8-j,0,6.4-j);vec3 t=V(54.,42.5+len*.55-j*1.5+.5*sin(uWind.x+i),0)+o*vec3(6.+len*.95,0,6.+len*.45);
  d=min(d,feather(p,b,t,normalize(o+vec3(0,1.1,.3)),2.7-j*.25));}
 return vec2(d,6);}
vec2 map(vec3 p){vec2 m=bodyOf(p);
 float b=length(p-V(52,26,0))-27.;m=pick(m,b<3.?headOf(p):vec2(b,0));
 b=max(min(76.,uBow.x-2.)-p.x,max(abs(p.y+46.)-46.,abs(p.z-NEAR)-6.))-1.;if(uBow.y>=0.)b=min(b,box(p-V(uBow.y+25.,42.5,NEAR),vec3(27,4,4),0.));m=pick(m,b<3.?bowOf(p):vec2(max(b,2.),0));
 b=min(length(p-V(33,58,11))-24.,length(p-V(66,76,10))-9.);m=pick(m,b<3.?gearOf(p):vec2(b,0));
 m=pick(m,armsOf(p));b=length(p-V(54,46,3))-23.;return pick(m,b<3.?collarOf(p):vec2(b,0));}
