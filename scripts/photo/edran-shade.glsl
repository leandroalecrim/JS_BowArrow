void main(){
 vec2 at=gl_FragCoord.xy/uScale;vec3 ro=vec3(at.x,at.y-uHeight+6.,60.),rd=vec3(0,0,-1);
 float t=15.;vec2 m;bool hit=false;for(int i=0;i<150;i++){m=map(ro+rd*t);if(m.x<.035){hit=true;break;}t+=m.x*.8;if(t>100.)break;}
 if(!hit){outColor=vec4(0);return;}
 vec3 p=ro+rd*t,n=normal(p);int id=int(m.y+.5);float g=fbm(p*1.3),big=fbm(p*.25+3.);vec3 alb=vec3(.4);float gl=.08,pw=16.,bump=.25;
 if(id==1){alb=mix(vec3(.42,.24,.17),vec3(.66,.43,.31),g+.3*big);vec3 q=p-V(58.5,24.5-uBow.w,0);q.xz=rot(-.5)*q.xz;alb=mix(alb,vec3(.40,.17,.13),.5*smoothstep(4.,0.,length(q-vec3(11,-4,2))));float sc=abs(q.x-6.5-.25*(q.y+3.));if(q.z>0.&&q.y<0.&&q.y>-7.&&p.x>50.)alb=mix(alb,vec3(.80,.55,.46),smoothstep(.5,.2,sc));gl=.16;bump=.14;}
 if(id==16){alb=mix(vec3(.05,.03,.035),vec3(.20,.12,.13),smoothstep(.2,.7,g));gl=.25;}
 if(id==17){alb=vec3(.92,.70,.72)*(.8+.3*g);gl=.1;}
 if(id==18)alb=vec3(.85,.45,.08);
 if(id==15){alb=mix(vec3(.26,.24,.25),vec3(.62,.58,.53),g*.8+.4*big);float row=(-p.y+p.x*.18)/6.6,at=p.x*1.1+hash(floor(row))*7.;
  float w=noise(vec3(at*1.6,floor(row)*3.,1.));float st=smoothstep(.10,.03,abs(fract(row)-.5-.75*(w-.5)))*step(.32,noise(vec3(at*.35,floor(row)*5.,7.)));if(p.y<-48.)alb=mix(alb,vec3(.42,.06,.11),st*.8);gl=.03;bump=.35;}
 if(id==2){alb=mix(vec3(.045,.048,.06),vec3(.17,.175,.21),g*.8+.5*big)*(.85+.3*noise(vec3(p.xy*3.5,1)));gl=.02;bump=.5;}
 if(id==3){alb=mix(vec3(.035,.04,.055),vec3(.13,.14,.18),g*.8+.4*big);gl=.05;bump=.35;}
 if(id==4){alb=mix(vec3(.09,.042,.022),vec3(.25,.125,.062),smoothstep(.1,.8,g*.6+.5*big));gl=.3;pw=22.;bump=.3;}
 if(id==5){alb=mix(vec3(.40,.30,.19),vec3(.88,.80,.62),smoothstep(.2,.6,g*.6+.4*big));gl=.3;pw=30.;bump=.15;}
 if(id==6){alb=mix(vec3(.018,.022,.04),vec3(.07,.085,.14),g);gl=.75;pw=14.;bump=.35;}
 if(id==7||id==14){float s=noise(vec3(p.x*(id==7?.5:3.5),p.y*(id==7?2.4:.7),p.z*3.));alb=mix(vec3(.03,.02,.016),vec3(.15,.095,.065),s);alb=mix(alb,vec3(.40,.37,.34),smoothstep(.62,.85,s*.6+big*.5)*.7);gl=.22;pw=12.;bump=.6;}
 if(id==8){alb=mix(vec3(.10,.07,.05),vec3(.45,.36,.24),g);gl=1.;pw=30.;}
 if(id==10){alb=vec3(.9,.88,.82);}
 if(id==11){alb=mix(vec3(.38,.22,.10),vec3(.62,.42,.22),noise(p*vec3(.3,3.,3.)));gl=.15;}
 if(id==12){alb=vec3(.72,.74,.78)*(.7+.4*g);}
 if(id==13){vec3 q=p-V(58.5,24.5-uBow.w,0);q.xz=rot(-.5)*q.xz;alb=length(q-vec3(10.7,-.95,3.3))<1.05?vec3(.03,.035,.05):vec3(.62,.58,.53);gl=.9;pw=50.;}
 n=normalize(n+bump*(vec3(noise(p*2.3),noise(p*2.3+9.),noise(p*2.3+5.))-.5));
 float ao=occlusion(p,n);vec3 col=vec3(0);
 // The king's candles from the right, the moon from the left, the lantern from the hip
 vec3 l=normalize(vec3(.80,.30,.52));float s=shadow(p+n*.4,l,45.,10.);col+=vec3(1.,.66,.36)*1.75*s*(alb*max(dot(n,l),0.)+gl*.6*pow(max(dot(n,normalize(l-rd)),0.),pw));
 l=normalize(vec3(-.5,.62,.6));s=shadow(p+n*.4,l,45.,9.);col+=vec3(.50,.64,.95)*.80*s*(alb*max(dot(n,l),0.)+gl*.35*pow(max(dot(n,normalize(l-rd)),0.),pw));
 vec3 L=V(66.5,76,17)-p;float r=length(L);L/=r;col+=vec3(1.,.55,.2)*1.6/(1.+r*r/90.)*(alb*max(dot(n,L),0.)+gl*.3*pow(max(dot(n,normalize(L-rd)),0.),pw));
 col+=vec3(.40,.54,.85)*.34*pow(1.-max(n.z,0.),3.)*mix(.4,1.,ao);col+=alb*vec3(.30,.32,.42)*ao;col*=mix(.3,1.,ao);
 if(id==9)col=mix(vec3(1.5,.55,.10),vec3(2.6,2.,1.),smoothstep(3.6,.4,length((p-V(66.5,77,0)).xy*vec2(1.3,.9))));
 if(id==10)col=vec3(.95,.93,.88);
 col*=uPower;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 outColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1);}
