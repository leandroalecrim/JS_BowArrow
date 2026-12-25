// The things around them, one for each PART. (0, 0) is the top left corner of the picture and V() counts downwards.
#define V(x,y,z) vec3(x,-(y),z)
float torus(vec3 p,float r,float s){return length(vec2(length(p.xy)-r,p.z))-s;}
float ringY(vec3 p,vec2 b,float s){vec2 q=abs(p.xy)-b;return length(vec2(length(max(q,0.))+min(max(q.x,q.y),0.)-1.4,p.z))-s;}
vec2 arrowAt(vec3 r){vec2 k=vec2(cap(r,vec3(1,0,0),vec3(44,0,0),.72),11);
 k=pick(k,vec2(max(abs(r.y)*1.1+abs(r.z)*1.6-(50.-r.x)*.24,43.-r.x)*.75,5));
 float f=max(max(abs(r.x-5.)-4.,min(abs(r.z)-.2,abs(r.y)-.2)),max(abs(r.y),abs(r.z))-2.3+max(0.,r.x-5.)*.4);return pick(k,vec2(f*.7,12));}
#if PART==1
vec2 map(vec3 p){return arrowAt(p-V(0,2.5,0));}
#elif PART==2
// The floor of the lift, with the cloth of the old tournament in rags
vec2 map(vec3 p){vec2 m;float k=clamp(floor((p.x-3.)/15.),0.,5.);
 vec3 q=p-V(k*15.+10.4,2.7+.5*hash(k),0);m=vec2(box(q,vec3(7.2,2.3,11.+1.5*hash(k+4.)),.7)+.35*(noise(p*vec3(.25,2.,2.))-.5),11);
 m=pick(m,vec2(box(p-V(48,8.,2),vec3(37,2.4,6),.6)+.3*(noise(p*vec3(.3,1.5,1.5))-.5),11));
 for(float i=0.;i<2.;i++){vec3 b=p-V(8.5+i*79.,9.2,8);m=pick(m,vec2(box(b,vec3(4.4,6.2,4),1.),8));m=pick(m,vec2(length(b-vec3(0,2.6,4))-1.1,8));m=pick(m,vec2(length(b-vec3(0,-2.8,4))-1.1,8));}
 float x=(p.x-14.)/11.4,c=clamp(floor(x),0.,5.);float u=(x-c-.5)*11.4;float low=17.5+(5.7-abs(u))*1.1-2.5*noise(vec3(p.x*.5,3,1));
 float cl=max(max(abs(p.z-9.4-.8*sin(p.x*.7+c)-(p.y+11.)*.06)-.35,abs(u)-5.6),max(-p.y-low,p.y+9.5));m=pick(m,vec2(cl*.6,mod(c,2.)<.5?20.:21.));return m;}
#elif PART==3
vec2 map(vec3 p){float d=1e3;for(float i=-1.;i<3.;i++){vec3 q=p-V(4,i*12.+4.5,0);d=min(d,ringY(q,vec2(1.,2.8),.75));q=p-V(4,i*12.+10.5,0);d=min(d,ringY(q.zyx,vec2(1.,2.8),.75));}return vec2(d,8);}
#elif PART==4
vec2 map(vec3 p){vec3 q=p-V(20,20,0);q.xy=rot(uTime*1.5708)*q.xy;float d=torus(q,13.,1.9);d=smax(d,-(length(vec2(length(q.xy)-15.6,q.z))-1.7),.5);
 vec2 a=abs(q.xy);d=min(d,max(min(cap(vec3(a,q.z),vec3(0),vec3(13,0,0),1.1),cap(vec3(a,q.z),vec3(0),vec3(0,13,0),1.1)),-1.));d=smin(d,max(length(q.xy)-3.2,abs(q.z)-2.6),1.);vec2 m=vec2(d,8);
 vec3 h=p-V(20,8,3.6);m=pick(m,vec2(box(h,vec3(3.6,14.,.9),.5),8));m=pick(m,vec2(length(p-V(20,20,4.8))-1.7,8));return m;}
#elif PART==5
vec2 map(vec3 p){vec3 q=p-V(12,20,0);float w=mix(4.6,8.4,smoothstep(14.,7.,q.y))*step(-99.,q.y);w=q.y>6.8?mix(8.6,4.6,(q.y-6.8)/7.5):mix(5.2,8.6,(q.y+13.4)/20.2);
 float d=max(max((abs(q.x)-w)*.9,abs(q.y)-13.6),abs(q.z)-5.);d+=.3*(noise(p*vec3(1.6,.3,1.6))-.5);vec2 m=vec2(d*.9,11);
 m=pick(m,vec2(max(d-.5,min(abs(q.y-9.)-.9,abs(q.y+9.)-.9)),8));m=pick(m,vec2(min(box(q-vec3(0,1,5.3),vec3(.9,6.5,.7),.3),box(q-vec3(0,3.4,5.3),vec3(3.6,.9,.7),.3)),8));
 return pick(m,vec2(min(cap(p,V(12,0,0),V(12,4,0),.9),torus(p-V(12,4.6,0),1.8,.7)),8));}
#elif PART==6
// Boiling tallow
vec2 map(vec3 p){vec3 q=p-V(7.6,8,0);float t=uTime*6.2832;float d=length(q)-5.+.9*(noise(q*.55+vec3(0,0,uTime<.5?uTime*4.:4.-uTime*4.))-.5)+.35*sin(t+q.x*.9)*.6;
 for(float i=0.;i<4.;i++){float a=i*1.7+t,k=fract(uTime+i*.25);d=smin(d,length(q-vec3(3.6+k*3.4,1.8*sin(a),1.5*cos(a)))-1.5*(1.-k*.8),1.6);}return vec2(d*.8,2);}
#elif PART==7
vec2 map(vec3 p){vec3 q=p-V(12,12,0);q.xy=rot(-.7854)*q.xy;return arrowAt(vec3(q.x*1.7+25.,q.yz*1.02)*vec3(1,.8,.8))*vec2(.6,1);}
#elif PART==8
// A crow's feather
vec2 map(vec3 p){vec3 a=V(2.5,21.5,0),d=normalize(V(20.5,2.5,0)-a);vec3 q=p-a;float x=dot(q,d),y=dot(q,vec3(-d.y,d.x,0))+.012*(x-13.)*(x-13.)-1.2;float k=clamp((x-5.)/20.5,0.,1.);
 float w=3.9*pow(max(k*3.,.0),.5)*pow(1.-k,.5)*1.1;w=min(w,4.2)-1.1*smoothstep(.75,1.,noise(vec3(x*.8,1.,2.))+.25);float s=.05*sin((x-abs(y)*1.1)*4.5);
 vec2 m=vec2(max(max(abs(q.z+abs(y)*.22+s)-.3,abs(y)-w),max(5.-x,x-25.5))*.6,6);return pick(m,vec2(max(length(vec2(y,q.z-.3))-.5*(1.-k*.7),abs(x-12.)-12.)*.8,5));}
#elif PART==9
// The hourglass
vec2 map(vec3 p){vec3 q=p-V(12,12,0);float y=abs(q.y);float r=length(q.xz);vec2 m=vec2(max(r-7.8,abs(y-9.6)-1.5)-.2,11);for(float i=0.;i<3.;i++){float a=i*2.094+.55;m=pick(m,vec2(max(length(q.xz-6.4*vec2(cos(a),sin(a)))-.8,y-9.),8));}
 float g=mix(.9,5.4,smoothstep(.0,5.5,y));float glass=max(r-g,y-8.4);float level=q.y>0.?4.2:-8.4+max(0.,3.8-r*.7);float sand=max(r-g+.5,q.y>0.?q.y-level:max(q.y-level,-8.4-q.y));sand=min(sand,max(r-.35,y-8.));
 return pick(m,sand<glass+.55?vec2(sand*.7,22):vec2(glass*.7,23));}
#elif PART==10
// An iron plate, for the buttons
vec2 map(vec3 p){vec3 q=p-V(18,18,0);float d=box(q,vec3(17.,17.,3.),2.)-.0;d=max(d,-box(q-vec3(0,0,3.4),vec3(13.6,13.6,1.4),1.));d+=.35*(noise(p*.6)-.5);vec2 a=abs(q.xy)-15.2;return vec2(min(d,length(vec3(a,q.z-3.))-1.),8);}
#elif PART==11
// The lintel that holds the numbers: worn blocks with tallow over the edge
vec2 map(vec3 p){float k=floor(p.x/100.);float x=mod(p.x,100.)-50.;float d=box(vec3(x,p.y+26.,p.z),vec3(49.3,24.6,8.),2.2)+1.1*(fbm(vec3(p.xy*.11,k))-.5)+.5*(noise(p*.5)-.5);return vec2(d,24);}
#elif PART==12
vec2 map(vec3 p){float d=length(vec2(p.y+2.5,p.z))-2.45-.35*noise(vec3(p.x*.35,1,1));return vec2(d,2);}
#endif
