uniform float uTop; // canvas pixels above the picture
void main(){
 vec2 at=gl_FragCoord.xy/uScale;vec3 ro=vec3(at.x-75.,125.-uTop-(uHeight-at.y),150.),rd=vec3(0,0,-1);
 float t=20.;vec2 m;bool hit=false;for(int i=0;i<170;i++){m=map(ro+rd*t);if(m.x<.06){hit=true;break;}t+=m.x*.75;if(t>290.)break;}
 if(!hit){outColor=vec4(0);return;}
 vec3 p=ro+rd*t,n=normal(p);int id=int(m.y+.5);
 vec3 q=id==1&&p.y>-20.?toHead(p):p;float grain=fbm(q*.9),big=fbm(q*.12+4.);
 vec3 alb=vec3(.5);float gloss=.1,pw=20.;
 if(id==1){alb=mix(vec3(.34,.22,.11),vec3(.88,.74,.50),smoothstep(.25,.62,big*.6+grain*.5));n=normalize(n+.35*(vec3(noise(q*1.7),noise(q*1.7+9.),noise(q*1.7+5.))-.5));gloss=.12;}
 if(id==2){alb=mix(vec3(.40,.27,.13),vec3(.80,.67,.43),smoothstep(.12,.55,big*.7+grain*.45));n=normalize(n+.10*(vec3(noise(p*.5),noise(p*.5+9.),noise(p*.5+5.))-.5));gloss=.55;pw=38.;}
 if(id==3){alb=mix(vec3(.18,.10,.05),vec3(.80,.50,.16),smoothstep(.3,.6,grain+big*.4));gloss=1.1;pw=26.;}
 if(id==4){alb=mix(vec3(.035,.012,.02),vec3(.15,.035,.05),grain+big*.5);gloss=.03;}
 if(id==6)alb=vec3(.02);
 if(id==7){alb=vec3(.15,.32,.42);gloss=1.6;pw=60.;}
 float ao=occlusion(p,n);vec3 col=vec3(0);
 vec3 L[3]=vec3[3](vec3(-46,112,62),vec3(0,132,74),vec3(46,112,56));
 for(int i=0;i<3;i++){vec3 d=L[i]-p;float r=length(d);d/=r;float att=1./(1.+r*r/5200.);
  float df=max(dot(n,d),0.);float sh=shadow(p+n*.6,d,r,9.);
  float wrap=id==2?max((dot(n,d)+.5)/1.5,0.)*.5:0.;
  col+=vec3(1.,.60,.27)*uPower*att*(alb*(df*sh+wrap*(.35+.65*sh))+gloss*sh*pow(max(dot(n,normalize(d-rd)),0.),pw));}
 // Moonlight from the windows on the left, and a cold edge from behind
 vec3 c=normalize(vec3(-.75,.12,.6));float cs=shadow(p+n*.6,c,90.,7.);
 col+=vec3(.42,.56,.86)*.62*alb*max(dot(n,c),0.)*cs+vec3(.42,.56,.86)*.35*gloss*cs*pow(max(dot(n,normalize(c-rd)),0.),pw);
 col+=vec3(.35,.5,.8)*.42*pow(1.-max(n.z,0.),3.)*ao*(id==4?.35:1.);
 col+=alb*vec3(.09,.10,.17)*ao;
 vec3 f=normalize(vec3(-.5,-.35,.75));col+=vec3(1.,.55,.26)*.62*alb*max(dot(n,f),0.)*shadow(p+n*.6,f,70.,8.);
 // Tallow lets light through, most of all near the flames
 if(id==2){float thin=clamp(map(p-n*5.+vec3(0,4,0)).x+4.,0.,5.)/5.;float near=0.;
  float xs[7]=float[7](-51.,-34.,-17.,0.,17.,34.,51.);float ys[7]=float[7](82.,93.,100.,104.,100.,93.,82.);
  for(int i=0;i<7;i++)near+=exp(-length((p.xy-vec2(xs[i],ys[i]))*vec2(1.3,1.))/8.);
  col+=vec3(1.,.42,.12)*(near*.13+thin*.10);}
 col*=mix(.12,1.,ao*ao)*mix(1.,.30,smoothstep(20.,-300.,p.y));
 // The souls he keeps burn deep in the sockets
 vec3 h=toHead(p);float e=length(vec3(abs(h.x)-12.,h.y+8.5,h.z-21.));if(id!=5&&p.y>0.){float r2=length((vec2(abs(h.x),h.y)-vec2(12.2,-8.5))/vec2(10.2,9.8));col*=mix(1.,mix(.05,1.,smoothstep(15.,29.,h.z)),id==1?smoothstep(1.15,.85,r2):0.);}
 if(p.y>0.&&p.y<70.)col+=vec3(1.,.34,.06)*(1.1+.18*sin(TURN)+.10*sin(TURN*3.))*exp(-e/2.);
 if(id==5)col=mix(vec3(1.5,.32,.04),vec3(2.6,1.5,.5),smoothstep(.55,.95,n.z));
 col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 outColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1);}
