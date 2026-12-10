precision highp float;

uniform vec2 resolution;
uniform float descent;
uniform float mood;
uniform float strata;
uniform float breach;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float waterNoise(vec2 p) {
  vec2 tile = floor(p);
  vec2 f = fract(p);
  vec2 t = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(tile), hash(tile + vec2(1.0, 0.0)), t.x),
    mix(hash(tile + vec2(0.0, 1.0)), hash(tile + 1.0), t.x), t.y);
}

float swell(vec2 p) {
  return sin(p.y * 2.4 + p.x * .72 + .8 * sin(p.x * 1.55 - p.y * .47))
    + .62 * sin(p.y * 4.1 - p.x * 2.1 + sin(p.x * 1.15 + p.y * 1.3))
    + .32 * sin(p.y * 6.8 + p.x * 3.2);
}

float marineSnow(vec2 p, float size) {
  vec2 tile = floor(p);
  float seed = hash(tile);
  vec2 center = .18 + .64 * vec2(seed, hash(tile + 31.7));
  vec2 delta = (fract(p) - center) * vec2(1.0, .86);
  float radius = mix(.4, 1.0, seed) * size;
  return (1.0 - smoothstep(radius * .16, radius, length(delta))) * smoothstep(.42, .93, seed);
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  float aspect = resolution.x / resolution.y;
  vec2 p = vec2((uv.x - .5) * aspect, uv.y);
  float fall = smoothstep(0.0, .93, descent);
  float daylight = exp(-3.55 * descent);
  float horizon = mix(.57, 1.012, smoothstep(0.0, .71, descent));
  float source = -.19 * min(aspect, 1.4);

  // Scattered light becomes a narrow, distant column as the camera sinks.
  float x = p.x - source;
  float fromAbove = 1.07 - uv.y;
  float cone = exp(-dot(vec2(x + fromAbove * .15, fromAbove * .55),
    vec2(x + fromAbove * .15, fromAbove * .55)) * mix(1.25, 4.2, fall));
  vec2 current = vec2(p.x * 2.4 + uv.y * 1.25, uv.y * 1.55 - descent * 3.6);
  float haze = .67 * waterNoise(current) + .33 * waterNoise(current * 2.7 + 17.0);
  float deepMix = clamp(mood, 0.0, 1.0);
  float abyssMix = clamp(mood - 1.0, 0.0, 1.0);
  float voidMix = clamp(mood - 2.0, 0.0, 1.0);

  vec3 baseShallow = mix(vec3(.018, .033, .046), vec3(.009, .017, .029), fall);
  vec3 baseDeep = mix(vec3(.007, .016, .042), vec3(.004, .009, .026), fall);
  vec3 baseAbyss = mix(vec3(.026, .004, .007), vec3(.011, .001, .003), fall);
  vec3 baseVoid = vec3(.003, .003, .005);
  vec3 water = mix(mix(mix(baseShallow, baseDeep, deepMix), baseAbyss, abyssMix), baseVoid, voidMix);

  float lightDamp = 1.0 - voidMix * .96;
  vec3 coneColor = mix(mix(vec3(.032, .088, .111), vec3(.020, .058, .148), deepMix), vec3(.175, .018, .030), abyssMix) * lightDamp;
  vec3 hazeColor = mix(mix(vec3(.027, .061, .071), vec3(.015, .040, .104), deepMix), vec3(.118, .012, .022), abyssMix) * lightDamp;
  vec3 currentColor = mix(mix(vec3(.024, .057, .076), vec3(.016, .046, .122), deepMix), vec3(.145, .016, .028), abyssMix) * lightDamp;
  vec3 shaftColor = mix(mix(vec3(.110, .172, .174), vec3(.052, .104, .210), deepMix), vec3(.220, .032, .048), abyssMix) * lightDamp;

  water += coneColor * cone * (.19 + .81 * daylight) * (.67 + haze * .65);
  water += hazeColor * haze * cone * (.28 + .72 * daylight) * smoothstep(.04, .75, uv.y);

  // The middle water briefly catches wide currents of suspended matter.
  float currentHeight = uv.y - .62 - .13 * sin(p.x * 2.4 + descent * 4.6) - haze * .19;
  float currentLight = exp(-currentHeight * currentHeight * 20.0 - p.x * p.x * .62);
  float visibleCurrent = smoothstep(.13, .44, descent) * (1.0 - smoothstep(.55, .93, descent));
  water += currentColor * currentLight * visibleCurrent * (.28 + haze * .84);

  // Deep abyssal undercurrent glow fades completely once entering the pitch-black void.
  float abyssPulse = exp(-dot(vec2(p.x * .62, (uv.y - .46) * 1.15), vec2(p.x * .62, (uv.y - .46) * 1.15)));
  water += vec3(.052, .005, .010) * abyssPulse * (.45 + .55 * haze) * abyssMix * (1.0 - voidMix) * smoothstep(.15, .55, descent);

  float angle = (x + fromAbove * .09) / (fromAbove + .19);
  float shafts = pow(max(0.0, sin(angle * 36.0 + .7 * sin(angle * 13.1))), 7.0) * .40;
  shafts += pow(max(0.0, sin(angle * 16.0 + 1.2)), 3.0) * .48;
  shafts *= exp(-angle * angle * .82) * smoothstep(.07, .78, uv.y) * (.70 + haze * .45);
  water += shaftColor * shafts * cone * daylight;

  // Project the underside of a rippled water plane into perspective.
  float above = uv.y - horizon;
  if (above > -.025) {
    float range = (.16 + descent * .38) / max(above + .028, .026);
    vec2 world = vec2(p.x - source * .14, 1.03) * range;
    world.y -= descent * .52;
    float wave = swell(world * 1.35);
    float fold = swell(world * 2.95 + vec2(wave * .31, wave * .16));
    float tilt = swell(world * 1.35 + vec2(.015, .065)) - wave;
    float caustic = pow(1.0 - abs(sin(world.y * 5.3 + world.x * 2.25 + wave + fold * .38)), 7.0);
    float detail = waterNoise(world * vec2(14.0, 9.0) + vec2(fold * .77, wave * .49));
    float filaments = pow(max(0.0, sin(world.y * 17.0 + world.x * 5.3 + fold * 3.0 + detail * 4.3)), 5.0);
    filaments *= smoothstep(.44, .78, detail) * (1.0 - smoothstep(.94, 3.0, range));
    float facet = smoothstep(-.22, .16, tilt + fold * .12);
    float silver = max(0.0, facet - .45) * .27 + caustic * smoothstep(-.45, 1.2, wave) * .26 + filaments * .21;
    float apertureX = (x + sin(uv.y * 12.0) * .075) / mix(.65, .32, fall);
    float aperture = exp(-apertureX * apertureX);
    vec3 surfaceDark = mix(mix(vec3(.026, .059, .078), vec3(.014, .032, .072), deepMix), vec3(.052, .008, .014), abyssMix);
    vec3 surfaceLight = mix(mix(vec3(.18, .34, .38), vec3(.09, .18, .36), deepMix), vec3(.26, .04, .06), abyssMix);
    vec3 silverColor = mix(mix(vec3(.72, .84, .82), vec3(.50, .68, .90), deepMix), vec3(.82, .26, .32), abyssMix);
    vec3 surface = mix(surfaceDark, surfaceLight, facet * .26 + aperture * .43);
    surface += silverColor * silver * (.33 + .67 * aperture);
    surface *= .89 + detail * .22;
    float edge = smoothstep(-.018, .093, above + .009 * sin(p.x * 14.0 + descent * 3.0));
    water = mix(water, surface, edge * (1.0 - smoothstep(.08, .65, descent)));
  }

  vec2 eddy = vec2(.25 * sin(uv.y * 4.0 + descent * 5.0), -descent * 11.0);
  float distant = marineSnow(p * 26.0 + eddy * 2.4, .056) * .15;
  float middle = marineSnow(p * 13.0 + eddy * 1.55 + 7.2, .071) * .24;
  float close = marineSnow(p * 6.0 + eddy + 9.1, .11) * .13;
  vec3 snowColor = mix(mix(vec3(.66, .78, .79), vec3(.44, .64, .92), deepMix), vec3(.82, .22, .28), abyssMix) * (1.0 - voidMix * .92);
  water += snowColor * (distant + middle + close)
    * (.25 + .75 * cone) * (.46 + .54 * daylight) * (1.0 - smoothstep(horizon, horizon + .14, uv.y));

  float vignette = exp(-dot(vec2(p.x * .22, (uv.y - .56) * .66), vec2(p.x * .22, (uv.y - .56) * .66)));
  water *= mix(vignette, vignette * vignette, abyssMix * .28);

  if (strata > .001) {
    // Conceptual strata bands beneath the abyssal current.
    float strataTilt = uv.y + .025 * sin(p.x * 1.45) + (haze - .5) * .03;
    float bands = pow(max(0.0, sin(strataTilt * 32.0 + .6 * sin(p.x * 2.8))), 6.0);
    float deepFade = (1.0 - smoothstep(.18, .66, uv.y)) * smoothstep(.05, .36, uv.y);
    vec3 strataTint = mix(vec3(.120, .012, .022), vec3(.026, .022, .034), voidMix);
    strataTint = mix(strataTint, vec3(.14, .04, .22), breach * .55);
    water += strataTint * bands * deepFade * strata * .68;

    // Contoured black sand floor lifting smoothly if the user tries to pull past the Strata.
    float duneNoise = waterNoise(vec2(p.x * 7.5 + 4.2, 2.3)) - .5;
    float ridge = (.16 + .030 * sin(p.x * 1.9 + .6) + .015 * sin(p.x * 5.2 - 1.1) + duneNoise * .020) * strata + breach * .22;
    float rim = exp(-pow((uv.y - ridge) * 34.0, 2.0)) * strata;
    vec3 rimTint = mix(vec3(.18, .018, .028), vec3(.036, .030, .048), voidMix);
    rimTint = mix(rimTint, vec3(.26, .08, .44), breach * .72);
    water += rimTint * rim * (.55 + .45 * haze);

    float sandMask = (1.0 - smoothstep(ridge - .010, ridge + .014, uv.y)) * smoothstep(0.0, .18, strata);
    float grain = hash(floor(gl_FragCoord.xy * .65));
    float ripple = pow(max(0.0, sin(uv.y * 54.0 + p.x * 2.4 + duneNoise * 3.0)), 4.0);
    vec3 sand = mix(vec3(.012, .004, .006), vec3(.006, .005, .008), voidMix)
      + mix(vec3(.036, .005, .009), vec3(.018, .014, .024), voidMix) * ripple * (1.0 - smoothstep(0.0, ridge, uv.y))
      + mix(vec3(.045, .010, .014), vec3(.024, .020, .032), voidMix) * smoothstep(.86, .99, grain) * .55;
    water = mix(water, sand, sandMask);

    // Dark-purple Shores breach peeking open beneath the lifted black sand.
    if (breach > .001) {
      float breachFloor = breach * (.19 + .014 * sin(p.x * 2.6 + .9) + duneNoise * .014);
      float openMask = (1.0 - smoothstep(breachFloor - .012, breachFloor + .010, uv.y)) * smoothstep(.02, .22, breach);
      float violetMist = waterNoise(vec2(p.x * 3.4 + sin(uv.y * 8.0) * .3, uv.y * 10.0 - breach * 2.4));
      vec3 shoresDark = vec3(.048, .012, .092) + vec3(.14, .035, .25) * violetMist;
      float seamGlow = exp(-pow((uv.y - breachFloor) * 40.0, 2.0)) * breach;
      water = mix(water, shoresDark, openMask);
      water += vec3(.34, .10, .58) * seamGlow * (.65 + .35 * violetMist);
    }
  }

  water += (hash(gl_FragCoord.xy) - .5) * .009;
  gl_FragColor = vec4(max(water, 0.0), 1.0);
}
