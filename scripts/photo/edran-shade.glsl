void main(){
 vec2 at=gl_FragCoord.xy/uScale;vec3 ro=vec3(at.x,at.y-uHeight+6.,60.),rd=vec3(0,0,-1);
 float t=15.;vec2 m;bool hit=false;for(int i=0;i<150;i++){m=map(ro+rd*t);if(m.x<.035){hit=true;break;}t+=m.x*.8;if(t>100.)break;}
 if(!hit){outColor=vec4(0);return;}
 vec3 p=ro+rd*t,n=normal(p);int id=int(m.y+.5);float g=fbm(p*1.3),big=fbm(p*.25+3.);vec3 alb=vec3(.4);float gl=.08,pw=16.,bump=.25;
 if(id==1||id==19){vec3 q=p-V(58.5,24.5-uBow.w,0);q.xz=rot(-.5)*q.xz;q.xy=rot(-.06)*q.xy;vec3 s=vec3(q.xy,abs(q.z));
  // Ashen skin; what gives the face its lines is painted: sockets, cheeks, the crease by the nose, a scar
  alb=vec3(.66,.50,.41)*(.9+.2*g);
  if(p.y>-40.&&p.x>50.){alb*=mix(1.,.5,smoothstep(2.8,6.,q.y));alb=mix(alb,vec3(.10,.055,.06),.8*smoothstep(3.1,1.9,length((s-vec3(9.2,-1.1,3.4))*vec3(.8,1.15,.85))));
   alb=mix(alb,vec3(.20,.12,.11),.6*smoothstep(3.,.8,length((s-vec3(7.,-6.2,6.2))*vec3(.8,1.2,.8))));
   alb=mix(alb,vec3(.16,.08,.075),.7*smoothstep(.75,.2,abs(s.x-10.6+.55*(s.z-1.4)))*smoothstep(-2.6,-4.,q.y));
   if(q.z>0.&&q.y<4.5&&q.y>-5.)alb=mix(alb,vec3(.78,.50,.44),smoothstep(.45,.2,abs(q.x-6.4-.3*(q.y+3.))));}
  else alb*=.62;
  if(id==19)alb=vec3(.16,.09,.085);gl=.14;bump=.05;}
 if(id==16){alb=mix(vec3(.05,.03,.035),vec3(.20,.12,.13),smoothstep(.2,.7,g));gl=.25;}
 if(id==17){alb=vec3(.92,.70,.72)*(.8+.3*g);gl=.1;}
 if(id==18)alb=vec3(.85,.45,.08);
 if(id==15){alb=mix(vec3(.15,.145,.16),vec3(.46,.44,.42),g*.8+.4*big);float row=(-p.y+p.x*.18)/6.6,at=p.x*1.1+hash(floor(row))*7.;
  float w=noise(vec3(at*1.6,floor(row)*3.,1.));float st=smoothstep(.10,.03,abs(fract(row)-.5-.75*(w-.5)))*step(.32,noise(vec3(at*.35,floor(row)*5.,7.)));if(p.y<-48.)alb=mix(alb,vec3(.42,.06,.11),st*.8);gl=.03;bump=.35;}
 if(id==2){alb=mix(vec3(.022,.024,.032),vec3(.095,.10,.125),g*.8+.5*big)*(.85+.3*noise(vec3(p.xy*3.5,1)));gl=.02;bump=.5;}
 if(id==3){alb=mix(vec3(.02,.023,.032),vec3(.08,.085,.11),g*.8+.4*big);gl=.05;bump=.35;}
 if(id==4){alb=mix(vec3(.022,.014,.010),vec3(.085,.046,.028),smoothstep(.1,.8,g*.6+.5*big));gl=.3;pw=22.;bump=.3;}
 if(id==5){alb=mix(vec3(.40,.30,.19),vec3(.88,.80,.62),smoothstep(.2,.6,g*.6+.4*big));gl=.3;pw=30.;bump=.15;}
 if(id==6){alb=mix(vec3(.008,.010,.018),vec3(.035,.042,.07),g);gl=.5;pw=22.;bump=.35;}
 if(id==7||id==14){float s=noise(vec3(p.x*(id==7?.5:3.5),p.y*(id==7?2.4:.7),p.z*3.));alb=mix(vec3(.012,.010,.010),vec3(.065,.048,.040),s);alb=mix(alb,vec3(.34,.33,.33),smoothstep(.6,.8,s*.6+big*.5)*.7);gl=.25;pw=12.;bump=.6;}
 if(id==8){alb=mix(vec3(.06,.05,.04),vec3(.26,.21,.15),g);gl=1.;pw=30.;}
 if(id==10){alb=vec3(.9,.88,.82);}
 if(id==11){alb=mix(vec3(.38,.22,.10),vec3(.62,.42,.22),noise(p*vec3(.3,3.,3.)));gl=.15;}
 if(id==12){alb=vec3(.72,.74,.78)*(.7+.4*g);}
 if(id==13){vec3 q=p-V(58.5,24.5-uBow.w,0);q.xz=rot(-.5)*q.xz;q.xy=rot(-.06)*q.xy;vec3 s=vec3(q.xy,abs(q.z));alb=length(s-vec3(10.6,-.95,3.6))<1.15?vec3(.02,.022,.03):vec3(.74,.70,.63);gl=1.2;pw=40.;bump=0.;}
 n=normalize(n+bump*(vec3(noise(p*2.3),noise(p*2.3+9.),noise(p*2.3+5.))-.5));
 float ao=occlusion(p,n);vec3 col=vec3(0);
 // The king's candles from the right, the moon from the left, the lantern from the hip
 vec3 l=normalize(vec3(.80,.34,.46));float s=shadow(p+n*.4,l,45.,10.);col+=vec3(1.,.68,.42)*1.75*s*(alb*max(dot(n,l),0.)+gl*.6*pow(max(dot(n,normalize(l-rd)),0.),pw));
 l=normalize(vec3(-.62,.62,.30));s=shadow(p+n*.4,l,45.,9.);col+=vec3(.50,.64,.95)*1.05*s*(alb*max(dot(n,l),0.)+gl*.35*pow(max(dot(n,normalize(l-rd)),0.),pw));
 vec3 L=V(66.5,76,17)-p;float r=length(L);L/=r;col+=vec3(1.,.55,.2)*1.6/(1.+r*r/90.)*(alb*max(dot(n,L),0.)+gl*.3*pow(max(dot(n,normalize(L-rd)),0.),pw));
 col+=vec3(.40,.54,.85)*.42*pow(1.-max(n.z,0.),3.)*mix(.4,1.,ao);col+=alb*vec3(.20,.23,.34)*ao;col*=mix(.3,1.,ao);
 if(id==9)col=mix(vec3(1.5,.55,.10),vec3(2.6,2.,1.),smoothstep(3.6,.4,length((p-V(66.5,77,0)).xy*vec2(1.3,.9))));
 if(id==10)col=vec3(.95,.93,.88);
 col*=uPower;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 outColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1);}
