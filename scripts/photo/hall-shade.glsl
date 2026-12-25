void main(){
 vec2 at=gl_FragCoord.xy/uScale-vec2(400,300);vec3 ro=vec3(0,30,1150);vec3 rd=normalize(vec3(at,0)-ro);
 float t=960.;vec2 m;for(int i=0;i<300;i++){m=map(ro+rd*t);if(m.x<.15)break;t+=m.x*.85;if(t>1500.)break;}
 vec3 p=ro+rd*t;vec3 col;int id=int(m.y+.5);
 if(t>1420.||p.z<-150.){float y=p.y/300.;col=mix(vec3(.05,.08,.15),vec3(.20,.29,.44),smoothstep(-.3,.9,y))*(.55+.9*fbm(vec3(p.xy*.012,3.)));}
 else{vec3 n=normal(p);float g=fbm(p*.25),big=fbm(p*.03);vec3 alb=vec3(.20,.20,.25)*(.45+1.1*g)*(.5+big);float gl=.12;
  if(id==1){alb=vec3(.17,.16,.20)*(.4+1.2*g)*(.4+1.2*big);gl=.35;float rug=smoothstep(26.,22.,abs(p.z+20.));alb=mix(alb,vec3(.13,.03,.05)*(.5+g),rug*step(-292.,p.x));}
  if(id==2)alb*=p.x>165.?.5:1.05;
  if(id==3){alb=mix(vec3(.26,.20,.13),vec3(.58,.50,.36),smoothstep(.15,.6,g+.3*big));gl=.4;}
  if(id==5){alb=mix(vec3(.10,.10,.12),vec3(.25,.24,.26),g);alb=mix(alb,vec3(.22,.10,.05),smoothstep(.45,.7,big*.6+g*.5)*.7);gl=.8;}
  if(id==4){alb=vec3(.17,.035,.06)*(.4+1.2*g);gl=.02;}
  n=normalize(n+.35*(vec3(noise(p*.6),noise(p*.6+9.),noise(p*.6+5.))-.5));
  float ao=occlusion(p,n);col=alb*vec3(.20,.24,.38)*ao;
  vec3 L=vec3(262,170,70),d=L-p;float r=length(d);d/=r;float s=shadow(p+n,d,r,10.);col+=vec3(1.,.55,.22)*1.9/(1.+r*r/11000.)*s*(alb*max(dot(n,d),0.)+gl*.25*pow(max(dot(n,normalize(d-rd)),0.),24.));
  vec3 c=normalize(vec3(-.55,.55,.62));s=shadow(p+n,c,160.,8.);col+=vec3(.42,.56,.86)*.62*s*(alb*max(dot(n,c),0.)+gl*.12*pow(max(dot(n,normalize(c-rd)),0.),24.));
  // Moonlight that falls from each window on the floor
  if(id==1)for(int i=0;i<3;i++){float x=p.x-(-222.+175.*float(i))-(p.z+120.)*.35;col+=alb*vec3(.4,.55,.85)*.8*smoothstep(34.,18.,abs(x))*(.6+.4*g);}
  col*=mix(.4,1.,ao);}
 // Dust and smoke hold the light of the windows and of the crown
 for(int i=0;i<3;i++){float x=at.x-(-222.+175.*float(i))-(140.-at.y)*.16;col+=vec3(.30,.42,.66)*.075*smoothstep(46.,8.,abs(x))*smoothstep(-260.,150.,at.y)*(.5+fbm(vec3(at*.012,float(i))));}
 col+=vec3(1.,.45,.15)*.10*exp(-length(at-vec2(265,150))/150.);
 col*=mix(.45,1.,smoothstep(520.,180.,length(at*vec2(.85,1.1)-vec2(60,20))));
 col*=uPower;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 outColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1);}
