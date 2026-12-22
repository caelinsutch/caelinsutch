precision highp float;
uniform sampler2D depthMap;
uniform vec2 resolution, pointer;
uniform float power;
uniform bool mural;
out vec4 pixel;

float hash(vec2 p) {
	vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
	q += dot(q, q.yzx + 33.33);
	return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
	vec2 f = fract(p), i = floor(p);
	f = f*f*(3.-2.*f);
	return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
		mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float stone(vec2 p) {
	float n = 0., a = .5;
	for(int i=0;i<6;i++){
		n += noise(p)*a;
		p = mat2(1.6,1.3,-1.3,1.6)*p+7.;
		a *= .52;
	}
	return n;
}
float heightAt(vec2 uv, vec2 offset, float lod) {
	return textureLod(depthMap, uv + offset*(mural ? vec2(.0005,.001) : vec2(.001,.0005)), lod).r;
}
vec2 slope(vec2 uv, float r, float lod) {
	vec2 e = vec2(r,0.);
	return vec2(heightAt(uv,-e,lod)-heightAt(uv,e,lod),
		heightAt(uv,-e.yx,lod)-heightAt(uv,e.yx,lod));
}
// Trace toward the lamp. As the ray rises, widen the sampling
// footprint to soften the shadows from more distant ridges.
float castShadow(vec2 uv, float h, vec2 delta, float lod) {
	float blocked = 0.;
	for(int i=1; i<=14; i++){
		float t = float(i)/14.;
		float rise = .94*t*t+.06*t;
		vec2 offset = delta*(158.*rise);
		float blur = log2(1.+length(offset)*.19);
		float ridge = heightAt(uv,offset,max(lod,blur));
		float softness = .032+.24*rise;
		blocked = max(blocked,smoothstep(-softness,softness,
			ridge-h-rise-.036));
	}
	return blocked;
}
float boxDistance(vec2 p) {
	vec2 d = abs(p)-vec2(.5,1.);
	return length(max(d,0.))+min(max(d.x,d.y),0.);
}
void main(){
	vec2 screen = gl_FragCoord.xy/resolution;
	screen.y = 1.-screen.y;
	float width = mural ? resolution.y : min(.88*resolution.x,.454*resolution.y);
	vec2 p = (screen-.5)*resolution/width;
	float grain = hash(gl_FragCoord.xy)-.5;
	vec2 delta = pointer-p;
	float proximity = power*exp(-3.2*dot(delta,delta));
	float d = boxDistance(p);
	if(!mural && d>0.){
		float wall = .78 - .15*screen.y - .09*screen.x
			+ .09*(noise(p*2.)-.5) + .019*grain;
		float shadow = .08*exp(-16.*max(0.,boxDistance(p-vec2(.016,.022))))
			+.095*exp(-60.*d);
		float projected = boxDistance(p+.16*delta);
		wall += .14*proximity;
		shadow += .21*power*exp(-1.6*dot(delta,delta))
			*(1.-smoothstep(-.045,.065,projected));
		pixel = vec4(vec3(1.,.975,.93)*(wall-shadow),1.);
		return;
	}

	vec2 uv = mural ? p*vec2(.5,1.)+.5 : p*vec2(.985,.495)+.5;
	float lod = max(0.,log2(870./width)-.5);
	if(mural) lod=max(0.,log2(1200./width)-.5);
	float h = heightAt(uv,vec2(0.),lod);
	vec2 fine = slope(uv,2.,lod);
	vec2 broad = slope(uv,9.,3.);
	vec3 normal = normalize(vec3(5.*fine+1.85*broad,1.));
	vec3 key = normalize(vec3(-.48,-.72,.86));
	vec3 lamp = normalize(vec3(delta,.33));
	float facing = dot(normal,lamp);
	float shadow = castShadow(uv,h,delta,lod);
	float occlusion = max(0.,heightAt(uv,vec2(0.),4.)-h);
	float cloud = stone(p*5.);
	float seam = abs(stone(p*vec2(3.,6.)+cloud*1.8+p.x*3.)-.5);
	float vein = .045*exp(-seam*32.)+.055*exp(-seam*180.);
	float marble = .655+.115*h+.085*dot(normal,key)-.165*occlusion
		+.10*(cloud-.5)-vein*(mural ? .52 : 1.);
	float light = proximity*(1.-shadow);
	marble += .195*light*max(facing,-.25) - .215*shadow*power*exp(-2.*dot(delta,delta));
	marble -= .67*max(0.,marble-.94);
	if(mural) {
		// Raking daylight keeps the carving legible when the pointer is idle.
		float daylight = castShadow(uv,h,vec2(-.43,-.68),lod);
		marble = .875+(marble-.77)*.83-.085*daylight-.05*light;
	}
	vec3 color = vec3(1.,.98,.938)*marble;

	// Reveal the leaf on lit bevels, with a narrow travelling glint.
	float edge = smoothstep(.045,.21,length(fine)+.24*length(broad));
	float reflection = reflect(-lamp,normal).z;
	float shine = smoothstep(.49,.995,reflection);
	float band = .5+.5*sin(10.*facing+cloud*4.);
	vec3 gold = mix(vec3(.43,.21,.04),vec3(1.,.76,.29),
		clamp(.32+.49*facing+.27*band,0.,1.));
	gold += vec3(.48,.52,.62)*(shine+.49*pow(band,6.));
	float reveal = smoothstep(.025,.62,light)*smoothstep(-.45,.22,facing);
	color = mix(color,gold,edge*(.025+.975*reveal));
	if(mural) {
    float gilding = smoothstep(.035,.16,length(fine));
    vec3 leaf = mix(vec3(.68,.48,.22),vec3(1.,.90,.62),.55+.45*dot(normal,key));
    color = mix(color,leaf,gilding*(.44+.18*reveal));
  }
  pixel = vec4(color+.033*grain,1.);
}
