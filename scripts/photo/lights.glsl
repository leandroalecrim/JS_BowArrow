// Flames, smoke, souls and halos: only light, with no shape behind it. y counts downwards.
void main(){
 vec2 p=vec2(gl_FragCoord.x,uHeight*uScale-gl_FragCoord.y)/uScale;float T=uTime*6.2832;vec3 c=vec3(0);float a=0.;vec3 loop_=vec3(cos(T),sin(T),0)*.6;
#if PART==1
 // A flame of the crown. Its root is at row 19, like the one the arrow can hit.
 float H=15.8+.9*sin(T)+.4*sin(T*3.);float v=(20.-p.y)/H;float u=p.x-8.-(.9*sin(T+v*2.4)+.35*sin(T*2.+v*5.))*v*v*1.5;
 float w=13.*sqrt(max(v,0.))*pow(max(1.-v,0.),1.2);
 float d=abs(u)/max(w,.01);if(v>0.&&v<1.){float core=1.-d*d;float e=smoothstep(0.,.22,1.-d);
  c=mix(vec3(1.,.30,.03),vec3(1.,.62,.12),smoothstep(.05,.45,core));c=mix(c,vec3(1.,.93,.62),smoothstep(.40,.85,core*(1.12-.5*v)));
  c=mix(c,vec3(.35,.38,.85),smoothstep(.16,.0,v)*.75);c=mix(c,vec3(.75,.30,.05),exp(-dot(vec2(u*1.4,(v-.13)*14.),vec2(u*1.4,(v-.13)*14.)))*.6);a=e*smoothstep(0.,.06,v);}
#elif PART==2
 // Snuffed: the ember of the wick and a thread of smoke
 float t=uTime,q=(20.-p.y);float x=p.x-8.-(1.5*sin(q*.42-t*7.)+.8*sin(q*.8+t*9.))*q/14.;float reach=min(20.,t*46.);
 float s=smoothstep(1.+q*.11,0.,abs(x))*step(0.,q)*smoothstep(reach,reach-5.,q)*(1.-t)*.75;c=vec3(.62,.66,.74);a=s;
 float e=exp(-dot(p-vec2(8.,19.5),p-vec2(8.,19.5))*1.1)*(1.-t);c=mix(c,vec3(1.,.45,.1),clamp(e*2.,0.,1.));a=max(a,e);
 float f=smoothstep(.22,0.,t)*exp(-dot(p-vec2(8,13),p-vec2(8,13))*.045);c=mix(c,vec3(1.,.8,.45),f);a=max(a,f);
#elif PART==3
 // A soul: a face that the smoke remembers
 vec2 q=p-vec2(12,11);float y=clamp(q.y/20.,0.,1.);q.x-=2.6*y*sin(T-y*4.5);float n=fbm(vec3(p*.28+vec2(0,2.),3.)+loop_);float w=7.4*(q.y<0.?sqrt(max(0.,1.-q.y*q.y/96.)):pow(1.-y,.75));
 a=smoothstep(1.15,.35,abs(q.x)/max(w,.01))*(.45+.75*n)*smoothstep(1.,.75,y)*step(-9.8,q.y);c=mix(vec3(.45,.68,.86),vec3(.93,.98,1.),clamp(a*1.1-.1,0.,1.));
 vec2 f=vec2(abs(q.x)-2.7,q.y+1.2);float eye=smoothstep(1.25,.6,length(f*vec2(.8,1.15)));float mo=smoothstep(1.2,.6,length((q-vec2(0,4.2))*vec2(1.05,.62)));float dark=max(eye,mo);c=mix(c,vec3(.05,.10,.20),dark*.7);a=max(a*.95,dark*.65);
#elif PART==4
 float d=length(p-60.)/58.;a=pow(max(0.,1.-d),2.2);c=mix(vec3(1.,.42,.10),vec3(1.,.72,.34),a);
#endif
 outColor=vec4(c,clamp(a,0.,1.));}
