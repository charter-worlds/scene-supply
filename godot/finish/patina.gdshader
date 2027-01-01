shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D field : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec4 pigment : source_color;
uniform int family;
uniform float metal;
uniform float matte;
uniform bool upgrain;
uniform float post_height;
uniform bool apron;
uniform bool flue;
uniform vec4 bounds_xz[64];
uniform vec4 axes[64];
uniform int shadow_count;
uniform mat3 installed;
uniform vec3 placement;
uniform vec3 offset;
varying vec3 rest;
varying vec3 orientation;
varying vec3 ws;

void vertex(){
    rest = VERTEX;
    orientation = NORMAL;
    ws = installed * VERTEX + placement;
}

// Mirror the field at its edges. Its mean light and broad gradients are discarded.
// Fractional coordinates live in the mesh's own basis, even when the door turns.
vec3 relief(vec2 uv){
    vec2 t = 1.0 - abs(mod(uv,2.)-1.0);
    vec3 texel = textureGrad(field,t,dFdx(uv),dFdy(uv)).rgb;
    vec3 glaze = textureLod(field,t,6.5).rgb;
    return texel-glaze;
}

float floor_wear(){
    float grime = 0.;
    for(int i=0; i<shadow_count; i++){
        vec4 b = bounds_xz[i];
        vec4 a = axes[i];
        vec2 q = ws.xz-b.xy;
        vec2 r=abs(vec2(dot(q,a.xy),dot(q,a.zw)))-b.zw;
        float d=length(max(r,vec2(0.)));
        grime=max(grime,.32*exp(-d*6.)+.39*exp(-d*31.));
    }
    return 1.0-grime;
}

void fragment(){
    vec3 n=abs(normalize(orientation));
    vec3 wt=pow(n,vec3(6.0));
    wt/=max(dot(wt,vec3(1.0)),.00001);
    vec3 p=rest + offset;
    p*=family==1 ? vec3(.60,.74,.74) : vec3(family==0 ? 1.01 : 1.24);
    bool vertical = upgrain || (post_height>0. && rest.y < post_height && abs(rest.x)>.61);
    vec2 left=(vertical ? p.yz : p.zy);
    vec2 front=(vertical ? p.yx : p.xy);
    vec3 a = relief(left)*wt.x + relief(p.xz)*wt.y + relief(front)*wt.z;
    vec3 b = relief(p.zy*2.57+.31)*wt.x + relief(p.xz*2.57+.17)*wt.y + relief(p.xy*2.57+.12)*wt.z;
    float grain=dot(.69*a+.31*b,vec3(.25,.63,.12));
    float val=clamp(grain*(family==0?(apron?.83:1.13):(family==1?.96:1.15)),-.31,.23);
    vec3 color=pigment.rgb;
    float age=1.;
    if(family==0) {
        color*=vec3(.86,.89,.92);
        if(apron) color*=.96;
        else if(rest.y>2.99 && n.y>.9) color*=1.38;
        color*=mix(vec3(1.), vec3(.82,.89,.91), smoothstep(.07,.18,b.r));
    }
    if(family==1){
        color*=vec3(.91,.90,.85);
        color=mix(color,vec3(.19,.091,.051),smoothstep(.15,.34,-a.g)*.32);
    }
    if(family==2) {
        float oxide=smoothstep(.012,.21,a.b-a.r*.57)*.53;
        color=mix(color,vec3(.14,.35,.30),oxide);
        age-=oxide*.53;
    }
    if(family==3) {
        color=mix(color,vec3(.30,.182,.09),.39*smoothstep(.13,.29,-a.r));
    }
    float contact=1.;
    if(apron){
        contact=floor_wear();
    } else {
        contact=.68+.32*smoothstep(-.02,.53,ws.y+grain*.23);
    }
    if(flue) {
        float crown=rest.y+grain*.28;
        float soot=(1.-smoothstep(.40,.92,abs(rest.x+grain*.3)))*smoothstep(2.22,2.45,crown)*(1.-smoothstep(2.49,2.94,crown));
        contact*=1.-.64*soot;
    }
    ALBEDO=clamp(color*(1.+val)*contact,vec3(.008),vec3(1.));
    ROUGHNESS=clamp(matte+grain*.63+(1.-age)*.28,.32,1.);
    METALLIC=metal*age;
    SPECULAR=.43;
}
