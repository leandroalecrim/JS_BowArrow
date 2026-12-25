// Noise and shapes shared by every model. Shapes return the distance to their surface; pick() keeps the nearest and its material.
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*noise(p)+.25*noise(p*2.03+3.)+.125*noise(p*4.1+7.)+.0625*noise(p*8.2+1.);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float ell(vec3 p,vec3 r){float k=length(p/r),m=length(p/(r*r));return k*(k-1.)/max(m,1e-4);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// Tallow that runs down a surface unrolled as (u, y): below zero where there is wax.
float drips(float u,float y,float top,float len,float cell,float seed){
 float d=1e3,c=floor(u/cell);
 for(float i=-1.;i<=1.;i++){float k=c+i,h=hash(k*3.7+seed),w=cell*(.26+.26*hash(k+seed*2.));
  float x=u-(k+.5+.5*(hash(k*5.1+seed)-.5))*cell; float e=top-len*h*h;
  float r=w*(1.+.35*exp(-(y-e)*(y-e)/20.)); d=smin(d,y>e?abs(x)-r:length(vec2(x,y-e))-r,3.);}
 return smin(d,top-y,6.);}
vec2 pick(vec2 a,vec2 b){return a.x<b.x?a:b;}
