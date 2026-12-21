shader_type spatial;
render_mode unshaded,cull_disabled,depth_draw_always;
uniform sampler2D ripples:repeat_enable,filter_nearest;
uniform bool river=false;
void vertex(){VERTEX.y+=0.045*sin(VERTEX.x*2.+TIME*1.5)+0.03*cos(VERTEX.z*3.-TIME);}
void fragment(){
 vec2 p=UV*vec2(2.,8.);float a=texture(ripples,p+TIME*vec2(.026,.06)).g+texture(ripples,p*1.6-TIME*.05).g;
 vec2 n=vec2(dFdx(a),dFdy(a)); NORMAL=normalize(NORMAL+vec3(n,0.)*.2);
 vec2 q=(UV-.5)*vec2(46.,32.);
 float d=abs(q.y)-4.;
 float hull=min(length((q-vec2(-5.,-6.3))*vec2(.37,1.)),length((q-vec2(4.,-6.3))*vec2(.37,1.)))-.75;
 float depth=min(d,river?10.:hull);
 float foam=1.-smoothstep(.015,.18,abs(depth-.12+a*.31));
 vec3 base=mix(vec3(.012,.25,.22),vec3(.012,.09,.135),clamp(depth*.24,0.,1.));
 ALBEDO=base+vec3(.1,.26,.35)*a+vec3(.82,.68,.35)*smoothstep(.87,.96,a)*(.45+.4*cos(q.x*3.+TIME))+foam*.54;
 ALPHA=.86+.13*smoothstep(.1,1.3,depth);
}
