// Oswin as a skeleton under the tallow of his own candles. One unit is one canvas pixel; (0, 0) is pixel (75, 125) of the sprite.
#define TURN (uTime*6.2832)
#define JAW (.17+.07*sin(TURN)+.03*sin(TURN*2.+1.))
const vec3 HEAD=vec3(-3,43,14);
vec3 toHead(vec3 p){p-=HEAD;p.y-=.7*sin(TURN+.8);p.xz=rot(-.36-.03*sin(TURN))*p.xz;p.yz=rot(.1+.02*sin(TURN+2.))*p.yz;p.xy=rot(.05)*p.xy;return p/1.12;}
float cranium(vec3 q){float d=ell(q-vec3(0,8,-8),vec3(31,31,37));d=smin(d,ell(q-vec3(0,-20,13),vec3(17,20,17)),16.);
 return smin(d,cap(vec3(abs(q.x),q.yz),vec3(4,1,27),vec3(18,0,22),4.5),8.);}
float jawBone(vec3 q){q.y+=20.;q.z+=2.;q.yz=rot(-JAW)*q.yz;vec3 s=vec3(abs(q.x),q.yz);
 float d=cap(s,vec3(25,2,2),vec3(20,-24,8),4.);d=smin(d,cap(s,vec3(20,-25,8),vec3(8,-33,26),4.4),9.);d=smin(d,cap(s,vec3(-3,-34,27),vec3(3,-34,27),6.),9.);
 float a=atan(q.x,q.z-10.),k=clamp(floor(a/.21),-6.,5.);float u=(a-(k+.5)*.21)*17.;
 float t=box(vec3(u,q.y+23.5+hash(k+9.)*1.4,length(vec2(q.x,q.z-10.))-16.),vec3(1.45,4.6,1.7),1.1);return min(d,hash(k+4.)>.85?9.:t);}
float skull(vec3 q){vec3 s=vec3(abs(q.x),q.yz);float d=cranium(q);
 d=smax(d,-ell(s-vec3(34,-4,8),vec3(9,13,13)),7.);
 d=smin(d,cap(s,vec3(14,-17,25),vec3(25,-15,12),3.6),7.);d=smin(d,cap(s,vec3(25,-15,12),vec3(29,-11,-4),2.6),4.);
 d=smax(d,-ell(s-vec3(12.2,-8.5,30),vec3(9.6,9.2,19)),3.);
 d=smax(d,-ell(vec3(s.x-2.6,q.y+21.+s.x*.5,q.z-30.),vec3(3.2,6.6,9)),1.5);
 d=smax(d,-ell(s-vec3(19,-28,22),vec3(7,8,9)),6.);
 d=smax(d,-(q.y+36.),2.);
 float a=atan(q.x,q.z-10.),k=clamp(floor(a/.2),-6.,5.);float u=(a-(k+.5)*.2)*18.;
 float t=box(vec3(u,q.y+38.-hash(k)*1.6,length(vec2(q.x,q.z-10.))-17.),vec3(1.75,5.4,1.9),1.1);
 d=smin(d,k==2.?9.:t,1.2);
 float crack=abs(q.x-9.+3.*sin(q.y*.5)+1.5*sin(q.y*1.3));if(q.y>2.&&q.y<30.&&q.z>0.)d+=.9*smoothstep(1.,.0,crack);
 return d;}
vec2 crown(vec3 p){
 vec3 r=p;r.y-=62.+.32*p.z;float rad=length(vec2(p.x,p.z*1.35)),a=atan(p.x,p.z*1.35);
 float band=box(vec3(rad-54.,r.y,0),vec3(2.6,7.+1.5*cos(a*17.45),9),1.2);
 float stone=length(vec3((mod(a+.18,.36)-.18)*54.,r.y,rad-57.))-3.2;
 float wax=ell(p-vec3(0,64,2),vec3(50,15,36));
 wax=smin(wax,length(vec2(rad-48.,r.y-8.))-6.,7.);
 float shell=abs(rad-56.)-2.6;
 wax=smin(wax,smax(shell,smax(drips(a*56.,r.y,5.,44.,11.,3.)+2.2*step(.55,hash(floor(a*56./22.)+2.)),r.y-9.,2.),2.),3.);
 float xs[7]=float[7](-51.,-34.,-17.,0.,17.,34.,51.);float ys[7]=float[7](82.,93.,100.,104.,100.,93.,82.);
 float wick=1e3;
 for(int i=0;i<7;i++){float z=sqrt(max(0.,1.-xs[i]*xs[i]/2900.))*36.;vec3 q=p-vec3(xs[i],ys[i],z);
  float an=atan(q.x,q.z);float c=max(length(q.xz)-5.6-.5*sin(an*5.+float(i))-.6*sin(q.y*.3+float(i)*2.),abs(q.y+17.)-17.);
  c=smax(c,-(length(q-vec3(0,2.5,0))-4.6),1.5);
  c=smin(c,smax(length(q.xz)-7.2,max(drips(an*6.,q.y,-3.,26.,5.,float(i)*7.),q.y+1.),1.6),2.);
  wax=smin(wax,c,3.5);wick=min(wick,cap(q,vec3(0,-3,0),vec3(.6,2.5,0),.7));}
 return pick(pick(vec2(wax,2),vec2(band,3)),pick(vec2(stone,7),vec2(wick,6)));}
vec2 head(vec3 p){vec3 q=toHead(p);
 float b=min(skull(q),jawBone(q))*1.12;
 float side=smoothstep(13.,17.,q.x);float a=atan(q.x,q.z+4.);
 float w=smax(abs(cranium(q)-.8)-2.3,drips(a*32.,q.y,14.-6.*side,mix(15.,62.,side),6.5,21.),2.2);
 w=smin(w,cap(q,vec3(-20,-16,20),vec3(-19.5,-39,17),1.3),4.);w=smin(w,length(q-vec3(-19.5,-41,17))-2.1,2.);
 w=smin(w,cone(q,vec3(6,-52,27),vec3(6.5,-74,27),2.4,.9),4.);w=smin(w,length(q-vec3(6.5,-75,27))-1.9,2.);
 w=smin(w,cone(q,vec3(-5,-54,27),vec3(-5,-64,27),2.2,1.2),3.);
 w=smin(w,cone(q,vec3(16,-46,18),vec3(17,-70,16),2.6,1.),4.);
 // A drop runs down the longest strand and grows on its way
 float run=fract(uTime+.3);w=smin(w,length(q-mix(vec3(6,-53,27),vec3(6.5,-75,27),run))-3.*sin(run*3.1416),2.);
 // Strands across the open mouth
 w=min(w,cone(q,vec3(-7,-39,25),vec3(-5,-50,26),1.3,.8));w=min(w,cone(q,vec3(10,-39,23),vec3(9,-51,25),1.6,.9));
 vec2 m=vec2(w*1.12,2);m=pick(m,vec2(ell(q-vec3(0,-37,3),vec3(16,14,14)),6));m=pick(m,vec2(b,1));
 return pick(m,vec2((length(vec3(abs(q.x+1.)-11.,q.y+9.,q.z-22.))-3.)*1.1,5));}
float bone(vec3 p,vec3 a,vec3 b,float r){return smin(cap(p,a,b,r),min(length(p-a),length(p-b))-r*1.6,r*1.5);}
vec2 arm(vec3 p){
 vec3 S=vec3(-46,-34,4),E=vec3(-64,-66.+.8*sin(TURN),26),W=vec3(-61.5+1.3*sin(TURN+1.),-29.+1.1*sin(TURN+.4),40);
 float d=bone(p,S,E,3.6);d=min(d,bone(p,E+vec3(-2,1,0),W+vec3(-2.4,0,0),2.));d=min(d,bone(p,E+vec3(2.5,1,1),W+vec3(2.4,0,1),1.8));
 for(int i=0;i<5;i++){float f=float(i);vec3 k=W+vec3(-6.4+f*3.1,12.-abs(f-1.5)*1.4,3);if(i==4)k=W+vec3(8,6,6);
  vec3 m=k+vec3((f-1.6)*1.3-1.,8.-abs(f-1.5),4),t=m+vec3(-1.5+(f-1.6)*.2,4.5+.9*sin(TURN+f*.9),8.);
  d=min(d,bone(p,W+vec3((f-2.)*1.4,3,1),k,1.15));d=min(d,bone(p,k,m,1.1));d=min(d,cone(p,m,t,1.3,.4));}
 float w=cone(p,E+vec3(1,14,6),E+vec3(0,2,2),2.,5.);w=smin(w,cone(p,E+vec3(0,2,2),E+vec3(0,-26,2),3.6,1.),5.);w=smin(w,length(p-E+vec3(0,28,-2))-2.2,3.);
 w=smin(w,cone(p,W+vec3(-3,-6,2),W+vec3(-4,-24,1),2.8,.8),3.);w=smin(w,cone(p,W+vec3(1,1,1),W+vec3(1,-8,2),4.4,3.),3.);
 // And lets go of the elbow
 float fall=fract(uTime+.55);float drop=fall<.55?length(p-E+vec3(0,28.+1.5*fall,-2))-2.2*(.5+fall):length(p-E+vec3(0,29.+150.*(fall-.55)*(fall-.55),-2))-2.2;w=smin(w,drop,fall<.55?2.:.3);
 return pick(vec2(d,1),vec2(w,2));}
vec2 body(vec3 p){
 vec3 r=p-vec3(5,-84,-8);float a=atan(r.x,r.z),d=1e3;
 // Ribs, sternum, spine and collar bones
 float shell=ell(r,vec3(41,52,29));float yy=r.y+.45*r.z-abs(r.x)*.12;float k=clamp(floor(yy/11.+.5),-4.,4.);
 float ribs=length(vec2(shell,(yy-k*11.)*.95))-2.7+.4*sin(a*9.+k);
 float gap=smoothstep(-8.,-46.,r.y)*30.;ribs=smax(ribs,min(gap,40.)-abs(r.x)-step(r.z,0.)*99.,3.);
 d=ribs*.8;d=smin(d,box(r-vec3(0,10,29),vec3(4.5,24,2.5),2.),3.);
 vec3 s=vec3(p.x-5.,mod(p.y,9.)-4.5,p.z+26.);if(p.y<-4.&&p.y>-190.)d=min(d,min(ell(s,vec3(7,3.6,6)),cap(s,vec3(-11,0,0),vec3(11,0,0),1.6)));
 vec3 n=vec3(p.x-1.,mod(p.y,7.)-3.5,p.z+2.);if(p.y<8.&&p.y>-34.)d=min(d,ell(n,vec3(6.5,2.9,6)));
 d=min(d,bone(p,vec3(2,-37,20),vec3(-44,-29,6),2.8));d=min(d,bone(p,vec3(9,-37,20),vec3(52,-32,0),2.8));
 vec2 m=vec2(d,1);
 // Tallow over the shoulders and down the ribs, then the mound he rises from
 float w=ell(p-vec3(6,-33.+2.5*sin(p.x*.17)-.006*p.x*p.x,-8),vec3(60,12,25))-1.5*noise(p*.16);
 {vec3 c=p-vec3(5,0,-8);float ca=atan(c.x,c.z);w=smin(w,smax(abs(length(vec2(c.x,c.z*1.2))-(57.+3.*sin(a*13.+p.y*.012)-14.*smoothstep(-60.,-26.,p.y)))-3.2,max(drips(ca*58.,p.y,-36.,95.,10.,11.),p.y+27.-.004*p.x*p.x*-1.),4.)*.75,7.);}
 float sheet=abs(ell(r,vec3(45,56,33)))-2.;
 float side=smoothstep(-10.,30.,r.x);
 w=smin(w,smax(sheet,drips(a*42.,p.y,-40.+4.*side,mix(62.,150.,side),8.5,5.),2.5),5.);
 float R=50.+10.*smoothstep(-170.,-440.,p.y)+2.6*sin(a*11.+2.*noise(p*.03))+1.6*sin(a*23.+p.y*.02)+4.*noise(vec3(a*3.,p.y*.03,1));
 float mr=length(vec2(r.x,r.z*1.3));float mound=mr-R;float mk=smoothstep(6.,30.,mr);mound=smax(mound,p.y+138.+(r.x*r.x)*.012+mk*(9.*sin(a*3.+1.)+5.*sin(a*9.)),16.)*.75;
 w=smin(w,mound,8.);m=pick(m,vec2(w,2));
 // A torn mantle, open in front
 float fold=3.*sin(a*13.+p.y*.012)+1.5*sin(a*29.);float cr=length(vec2(r.x,r.z*1.2))-(58.+fold+6.*smoothstep(-60.,-420.,p.y)-smoothstep(-60.,-24.,p.y)*16.);
 float open=(a<0.?.62:.5)+.09*noise(vec3(p.y*.06,3,a>0.?1.:5.))+.04*sin(p.y*.21);
 float cloth=max(max(abs(cr)-1.6,(open-abs(a))*40.),p.y+27.+3.*sin(a*7.))*.7;
 return pick(m,vec2(cloth,4));}
vec2 map(vec3 p){
 vec2 m=vec2(1e3,0);
 float b=p.y-(-30.);
 if(p.y>2.)m=pick(m,crown(p));else m.x=min(m.x,8.-p.y);
 float hb=length(p-vec3(-4,30,16))-68.;if(hb<6.)m=pick(m,head(p));else m.x=min(m.x,hb);
 if(p.y<14.)m=pick(m,body(p));else m.x=min(m.x,p.y-8.);
 float ab=length(p-vec3(-60,-48,26))-52.;if(ab<4.)m=pick(m,arm(p));else m.x=min(m.x,ab);
 return m;}
