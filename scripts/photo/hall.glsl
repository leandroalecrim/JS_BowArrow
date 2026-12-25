// The throne hall behind him. (0, 0) is the middle of the canvas; the camera stands far away, so the level keeps its places.
float cap2(vec3 p,float r,float h){return max(length(p.xz)-r,abs(p.y)-h);}
float arch(vec2 p,float w,float h){return p.y>h?length(vec2(p.x,(p.y-h)*.8))-w:max(abs(p.x)-w,-p.y);}
vec2 map(vec3 p){
 vec2 m=vec2(p.y+232.-1.2*noise(vec3(p.xz*.05,1.)),1);
 // Wall of worn blocks, with three tall windows
 vec2 b=p.xy/vec2(62,34);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float joint=smoothstep(.5,.455,f.x)*smoothstep(.5,.43,f.y);
 float wall=p.z+120.-3.5*joint-3.*hash(floor(b.x)+floor(b.y)*17.)-2.*noise(p*.09);
 float win=1e3,frame=1e3;for(int i=0;i<3;i++){vec2 w=p.xy-vec2(-222.+175.*float(i),-38.);float a=arch(w,31.,170.);win=min(win,a);
  frame=min(frame,max(abs(a-5.)-5.,abs(p.z+116.)-9.));
  frame=min(frame,max(max(min(abs(w.x)-2.2,abs(mod(w.y,58.)-29.)-1.8),a),abs(p.z+126.)-3.));}
 wall=max(wall,-max(win,-(p.z+190.)));m.x=min(m.x,wall);if(frame<m.x)m=vec2(frame,2);
 // Columns drowned in tallow
 for(int i=0;i<3;i++){vec3 q=p-vec3(-292.+190.*float(i),0,-62);float a=atan(q.x,q.z);
  float c=length(q.xz)-15.+1.3*abs(sin(a*6.));c=min(c,box(q-vec3(0,-214,0),vec3(24,18,24),3.));
  float w=smax(length(q.xz)-19.5-1.5*noise(q*.06),drips(a*19.,q.y,40.,-1.,11.,float(i)*9.+2.),3.);
  w=smax(length(q.xz)-19.-2.*noise(q*.05),smax(-drips(a*19.,-q.y,-900.,1.,11.,1.),0.,1.),2.)*0.+smax(length(q.xz)-19.,max(drips(a*19.,q.y,310.,480.,11.,float(i)*9.+2.),-1e3),3.);
  float pool=ell(q-vec3(0,-232,0),vec3(46,20,40));w=smin(w,pool,12.);
  m=pick(m,vec2(c*.8,2));m=pick(m,vec2(w*.8,3));}
 // The posts of the lift, and the beam its wheel hangs from
 for(int i=0;i<2;i++){vec3 q=p-vec3(-389.+79.*float(i),0,-30);float c=length(q.xz)-4.2;c=min(c,max(length(q.xz)-6.6,abs(mod(q.y,62.)-31.)-4.));m=pick(m,vec2(c*.8,5));}
 m=pick(m,vec2(box(p-vec3(-350,297,-30),vec3(54,7,9),1.5),5));
 // The throne: spires of the same stone
 vec3 t=p-vec3(266,0,-70);float s=box(t-vec3(0,-40,0),vec3(92,260,14),4.);
 for(int i=-2;i<3;i++){float k=float(i);s=min(s,cone(t,vec3(k*42.,190,0),vec3(k*46.,330.-abs(k)*48.,0),13.,1.5));s=min(s,box(t-vec3(k*42.,-20,12),vec3(5,220,6),3.));}
 m=pick(m,vec2(s,2));
 // Banners, rotten
 for(int i=0;i<2;i++){vec3 q=p-vec3(-130.+160.*float(i),120,-100);float h=noise(vec3(q.x*.14,float(i)*4.,2));
  float c=max(max(abs(q.z-3.*sin(q.x*.22+q.y*.02))-1.2,abs(q.x)-20.+3.*noise(vec3(q.y*.07,1,1))),max(q.y-120.,-q.y-90.-60.*h));m=pick(m,vec2(c*.6,4));}
 // Dead candles, thicker near the king
 vec2 g=p.xz/19.;vec2 id=floor(g);for(int i=0;i<9;i++){vec2 c=id+vec2(i%3-1,i/3-1);float h=hash(c.x*7.3+c.y*31.7);
  float near=smoothstep(-330.,190.,c.x*19.);if(h<.12+.62*near&&c.y*19.<70.&&c.y*19.>-95.&&c.x*19.>-285.){
   vec3 q=p-vec3((c.x+.5+.4*(hash(h*9.)-.5))*19.,-232.,(c.y+.5+.4*(hash(h*5.)-.5))*19.);float H=10.+hash(h*77.)*34.*(.4+near);
   float a=atan(q.x,q.z);float d=smax(length(q.xz)-4.6-1.2*hash(h*3.)-.5*sin(a*4.+q.y*.2),abs(q.y-H*.5)-H*.5,2.);d=smin(d,ell(q,vec3(10,3.5,10)),5.);m=pick(m,vec2(d*.8,3));}}
 return m;}
