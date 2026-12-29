// Shared lighting: soft sunlight and sky light for the world, one big shadow map for the island and a small one for Willy
export const COMMON = `
uniform vec3 uSun, uEye; uniform float uT; uniform sampler2D sF, sH; uniform mat4 mF, mH; uniform vec2 uTexel;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
float cloudShade(vec2 p){ p = p*.0105 + vec2(uT*.014, uT*.006); return 1. - .40*smoothstep(.53, .66, vn(p)*.65 + vn(p*2.3)*.35); }
float tap(sampler2D s, vec3 q, float b){ return step(q.z - b, textureLod(s, q.xy, 0.).r); }
float sunFar(vec3 w, vec3 n){ vec3 q = (mF * vec4(w + n*.22, 1.)).xyz*.5 + .5; if (any(lessThan(q, vec3(.002))) || any(greaterThan(q, vec3(.998)))) return 1.; vec2 e = vec2(uTexel.x); float r = h2(fragXY())*6.28; vec2 a = vec2(cos(r), sin(r))*1.3, b = vec2(-a.y, a.x); return (tap(sF, q, .0007)*1.5 + tap(sF, q + vec3(a*e, 0.), .0008) + tap(sF, q - vec3(a*e, 0.), .0008) + tap(sF, q + vec3(b*e, 0.), .0008) + tap(sF, q - vec3(b*e, 0.), .0008) + tap(sF, q + vec3((a+b)*.5*e, 0.), .0008)) / 6.5; }
float sunHero(vec3 w, vec3 n){ vec3 q = (mH * vec4(w + n*.012, 1.)).xyz*.5 + .5; if (any(lessThan(q, vec3(0.))) || any(greaterThan(q, vec3(1.)))) return 1.; vec2 e = vec2(uTexel.y); return (tap(sH, q, .002) + tap(sH, q + vec3(e.x, 0., 0.), .002) + tap(sH, q - vec3(e.x, 0., 0.), .002) + tap(sH, q + vec3(0., e.y, 0.), .002) + tap(sH, q - vec3(0., e.y, 0.), .002)) / 5.; }
vec3 light(vec3 c, vec3 N, float sun){ vec3 sky = mix(vec3(.64,.61,.56), vec3(.62,.74,.95), N.y*.5 + .5); return c * (sky*.76 + vec3(1.12,.97,.74) * .64 * smoothstep(-.04, .62, dot(N, uSun)) * sun); }
vec3 air(vec3 c, vec3 w){ vec3 v = w - uEye; float d = length(v); vec3 u = v / d; float s = pow(max(dot(u, uSun), 0.), 4.); vec3 f = mix(vec3(.60,.80,.95), vec3(1.,.93,.80), s*.7); float lo = exp(-max(w.y, 0.)*.012); return mix(c, f, (1. - exp(-pow(d*.00225*(.55 + .45*lo), 1.45)))*.94); }
// Whether to leave this pixel out: things in uThin (x, z, radius, how faded) stand between the camera and Willy.
uniform vec4 uThin[3];
bool veiled(vec3 w){ float f = 0.; for (int i = 0; i < 3; i++) f = max(f, uThin[i].w * step(length(w.xz - uThin[i].xy), uThin[i].z)); return h2(fragXY()) < f; }
// The same for a small creature right in front of the camera.
bool tooNear(vec3 w){ return h2(fragXY()) > smoothstep(1.1, 2.4, length(w - uEye)); }
float heroSun(vec3 w, vec3 n){ return sunFar(w, n) * mix(1., sunHero(w, n), .9); }`;
export const FRAGCOORD = 'vec2 fragXY(){ return gl_FragCoord.xy; }\n';
export const VERTCOORD = 'vec2 fragXY(){ return vec2(1.); }\n';
// Surface patterns, by number: 1 plaster, 2 wood, 3 roof tiles, 4 glass, 5 stone, 6 lamp, 7 boards, 8 glass curtain wall, 9 stripes, 10 fine brick,
// 11 brick with a dark diamond pattern, 12 small wall tiles, 13 terrazzo, 14 slabs of chiselled stone, 15 rubble: uneven stones in mortar.
export const SURF = `
vec2 aa(float x, float w){ return vec2(x, w); }
float seam(float x, float w){ float f = fwidth(x); return (1. - smoothstep(w, w + f*1.4 + .001, min(fract(x), 1. - fract(x)))) * clamp(1.6 - f*2.6, 0., 1.); }
vec3 surface(vec3 c, vec3 mq, vec3 w, inout vec3 N, vec3 v, float sh, out float glow){ glow = 0.; vec2 q = mq.xy; int m = int(mq.z + .5); float far = clamp(1.5 - fwidth(q.x)*5., 0., 1.);
  if (m == 1) { float s = vn(w.xz*1.7 + w.y*1.3)*.6 + vn(vec2(w.x + w.z, w.y*3.)*2.7)*.4; c *= .93 + .12*s; c = mix(c, c*vec3(.86,.84,.80), smoothstep(1.3, 0., q.y)*.5*s); }
  else if (m == 2) { c *= .84 + .3*mix(.5, vn(vec2(q.x*2., q.y*34.)), far); }
  else if (m == 3) { float r = q.y/.36, u = q.x/.30 + .5*floor(mod(floor(r), 2.)); float id = h2(vec2(floor(u), floor(r))); c *= mix(1., .82 + .34*id, clamp(1.4 - fwidth(r)*1.8, 0., 1.)); float f = fract(r), a = abs(fract(u) - .5)*2.; float low = clamp(1.5 - fwidth(r)*2.2, 0., 1.); c *= 1. - low*.42*smoothstep(.72 + .2*a*a, 1., f)*1.; c += low*.10*(1. - a)*(1. - f); }
  else if (m == 5) { float r = q.y/.42, u = q.x/.78 + .5*floor(mod(floor(r), 2.)); float id = h2(vec2(floor(u), floor(r))); c *= mix(1., .84 + .30*id, far) * (.94 + .12*vn(w.xy*5. + w.z*4.)); c *= 1. - .24*max(seam(r, .05), seam(u, .03)); }
  else if (m == 10) { float r = q.y/.17, u = q.x/.44 + .5*floor(mod(floor(r), 2.)); float id = h2(vec2(floor(u), floor(r))), near = clamp(1.6 - fwidth(r)*2.4, 0., 1.); c *= mix(1., .86 + .28*id, near) * (.95 + .10*vn(w.xy*1.3 + w.z)); c = mix(c, mix(c, vec3(.86,.78,.70), .5), max(seam(r, .07), seam(u, .03))*near); }
  else if (m == 11) { float r = q.y/.17, u = q.x/.44 + .5*floor(mod(floor(r), 2.)); float id = h2(vec2(floor(u), floor(r))), near = clamp(1.6 - fwidth(r)*2.4, 0., 1.); c *= mix(1., .86 + .28*id, near); c = mix(c, mix(c, vec3(.86,.78,.70), .5), max(seam(r, .07), seam(u, .03))*near); vec2 d = vec2(q.x + q.y*1.35, q.x - q.y*1.35)/.92; c = mix(c, vec3(.27,.13,.12), .62*max(seam(d.x, .05), seam(d.y, .05))); }
  else if (m == 12) { vec2 g = q/vec2(.17, .075); g.x += .5*floor(mod(floor(g.y), 2.)); float id = h2(floor(g)), near = clamp(1.7 - fwidth(g.y)*2., 0., 1.); c *= mix(1., .90 + .16*id, near); c = mix(c, c*.80, max(seam(g.x, .05), seam(g.y, .09))*near); }
  else if (m == 13) { float n = clamp(1.5 - fwidth(q.x)*22., 0., 1.), a = h2(floor(q*58.)), b = h2(floor(q*41. + 9.)); c *= mix(1., .92 + .12*a, n); c = mix(c, vec3(.93,.90,.84), step(.90, b)*.34*n); c = mix(c, vec3(.42,.36,.33), step(b, .08)*.34*n); }
  else if (m == 14) { float r = q.y/.78, id = h2(vec2(floor(r), 5.)), u = q.x/(1.1 + .5*id) + id*3.; float k = h2(vec2(floor(u), floor(r))), n = clamp(1.5 - fwidth(q.x)*14., 0., 1.); c *= .95 + .09*k; c *= mix(1., .88 + .2*vn(vec2(q.x*62. + k*9., q.y*9.)), n); c *= 1. - .2*max(seam(r, .012), seam(u, .008)); }
  else if (m == 15) { vec2 p = q*3.1, g = floor(p), f = p - g; float a = 9., b = 9., id = 0.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 o = vec2(i, j), e = o + .5 + .42*(vec2(h2(g + o), h2(g + o + 31.7))*2. - 1.) - f; float d = dot(e, e); if (d < a) { b = a; a = d; id = h2(g + o + 7.3); } else if (d < b) b = d; } float n = clamp(1.6 - fwidth(p.x)*2.2, 0., 1.); c *= mix(1., .80 + .38*id, n); c = mix(c, c*mix(vec3(.98, 1., 1.03), vec3(1.05, 1., .92), id), n); c *= mix(1., mix(.62, 1., smoothstep(.02, .13, sqrt(b) - sqrt(a))), n); }
  else if (m == 7) { float u = q.x/.24; c *= mix(1., .86 + .24*h2(vec2(floor(u), 3.)), far) * (.94 + .12*vn(vec2(u*5., q.y*.9))); c *= 1. - .42*seam(u, .035); }
  else if (m == 9) { c = mix(c, vec3(.99,.96,.88), step(.5, fract(q.x/.72))); }
  else if (m == 4 || m == 8) { float line = 0.; if (m == 8) { line = max(seam(q.x/.62, .06), seam(q.y/1.15, .09)); } vec3 rf = reflect(-v, N); vec3 sky = mix(vec3(.80,.92,.97), vec3(.24,.55,.86), smoothstep(-.05, .6, rf.y)); sky = mix(sky, vec3(1.), .55*smoothstep(.5, .72, vn(rf.xz*3. + rf.y*2.)));  float fr = .28 + .62*pow(1. - max(dot(N, v), 0.), 2.5); vec3 g = mix(c, sky, fr); g += vec3(1.,.95,.8)*pow(max(dot(rf, uSun), 0.), 60.)*sh; c = mix(g, m == 8 ? vec3(.74,.93,.87) : c, line*.75); glow = m == 4 ? .55 : .25; }
  else if (m == 6) { glow = 1.; c *= 1.35; }
  return c; }`;
