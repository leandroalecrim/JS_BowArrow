vec3 normal(vec3 p){vec2 e=vec2(.25,-.25);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shadow(vec3 p,vec3 l,float far,float k){float t=1.5,s=1.;for(int i=0;i<40;i++){float d=map(p+l*t).x;s=min(s,k*d/t);t+=clamp(d,.7,12.);if(s<.01||t>far)break;}return clamp(s,0.,1.);}
float occlusion(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=5;i++){float h=float(i*i)*.9;o+=(h-map(p+n*h).x)*s/h;s*=.75;}return clamp(1.-.42*o,0.,1.);}
