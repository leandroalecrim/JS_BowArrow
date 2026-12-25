void main(){
 vec2 at=gl_FragCoord.xy/uScale;vec3 ro=vec3(at.x,at.y-uHeight,40.),rd=vec3(0,0,-1);
 float t=5.;vec2 m;bool hit=false;for(int i=0;i<150;i++){m=map(ro+rd*t);if(m.x<.03){hit=true;break;}t+=m.x*.8;if(t>75.)break;}
 if(!hit){outColor=vec4(0);return;}
 vec3 p=ro+rd*t,n=normal(p);int id=int(m.y+.5);float g=fbm(p*1.1),big=fbm(p*.2+3.);vec3 alb=vec3(.4),glow=vec3(0);float gl=.1,pw=20.,bump=.25;
 if(id==2){alb=mix(vec3(.62,.46,.24),vec3(.92,.78,.52),g+.3*big);gl=.7;pw=40.;bump=.06;glow=vec3(1.,.50,.16)*(PART==6?.30:.06);}
 if(id==5){alb=mix(vec3(.45,.35,.22),vec3(.90,.82,.64),g);gl=.3;}
 if(id==6){alb=mix(vec3(.03,.036,.065),vec3(.12,.145,.25),g);gl=1.1;pw=12.;}
 if(id==8){alb=mix(vec3(.075,.072,.08),vec3(.21,.205,.22),smoothstep(.2,.7,g));alb=mix(alb,vec3(.20,.085,.035),smoothstep(.5,.75,big*.7+g*.45)*.7);gl=.75;pw=18.;bump=.3;}
 if(id==11){float w=PART==5?noise(p*vec3(2.5,.25,2.)):noise(p*vec3(.22,2.6,2.6));alb=mix(vec3(.085,.052,.032),vec3(.27,.175,.105),w*.7+g*.4);if(PART==1||PART==7)alb*=2.;gl=.1;bump=.35;}
 if(id==12)alb=vec3(.74,.76,.80)*(.7+.4*g);
 if(id==20)alb=vec3(.24,.05,.085)*(.5+g);if(id==21)alb=vec3(.50,.45,.36)*(.4+g);
 if(id==22){alb=vec3(.85,.52,.18);gl=.05;}if(id==23){alb=vec3(.20,.24,.30);gl=2.2;pw=50.;}
 if(id==24){alb=mix(vec3(.05,.052,.075),vec3(.17,.175,.225),smoothstep(.15,.75,g*.7+big*.5));gl=.1;bump=.6;}
 n=normalize(n+bump*(vec3(noise(p*2.3),noise(p*2.3+9.),noise(p*2.3+5.))-.5));
 float ao=occlusion(p,n);vec3 col=vec3(0);vec3 l=normalize(vec3(.78,.35,.52));float s=shadow(p+n*.4,l,30.,10.);
 col+=vec3(1.,.66,.36)*1.6*s*(alb*max(dot(n,l),0.)+gl*.5*pow(max(dot(n,normalize(l-rd)),0.),pw));
 l=normalize(vec3(-.5,.62,.6));s=shadow(p+n*.4,l,30.,9.);col+=vec3(.55,.66,.95)*1.1*s*(alb*max(dot(n,l),0.)+gl*.4*pow(max(dot(n,normalize(l-rd)),0.),pw));
 col+=vec3(.40,.54,.85)*.25*pow(1.-max(n.z,0.),3.)*ao+alb*vec3(.32,.34,.44)*ao;col=col*mix(.3,1.,ao)+glow;
 col*=uPower;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);outColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1);}
