import { NOISE_GLSL } from './noise';

export const billboardVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/**
 * A corona on a camera-facing plane. Distances are in body radii (the body sits at r = 1).
 * Streamers come from angular noise; fine rays from a sharper, faster layer. The same shader
 * draws the Sun's glow and the pearly corona of Rahu's eclipse.
 */
export const coronaFragment = /* glsl */ `
${NOISE_GLSL}
uniform float uTime;
uniform float uFade;
uniform float uScale;
uniform vec3 uColor;
uniform vec3 uRimColor;
uniform float uFalloff;
uniform float uStreamers;
uniform float uIntensity;
uniform float uRim;
varying vec2 vUv;
void main() {
  vec2 c = (vUv - 0.5) * 2.0 * uScale;
  float r = length(c);
  if (r < 0.98) discard;
  float a = atan(c.y, c.x);
  float t = uTime * 0.03;
  vec3 dir = vec3(cos(a), sin(a), 0.0);
  float broad = nzFbm(dir * 1.6 + vec3(0.0, 0.0, t)) * 0.5 + 0.5;
  float rays = nzNoise(vec3(dir.xy * 9.0, t * 2.0 + r * 0.35)) * 0.5 + 0.5;
  float streak = mix(1.0, pow(broad, 1.6) * 2.2 * (0.6 + 0.8 * rays), uStreamers);
  float d = max(r - 1.0, 0.0);
  float glow = exp(-d * uFalloff) * streak + exp(-d * uFalloff * 0.35) * 0.18;
  float rim = exp(-d * 38.0) * uRim;
  float edge = smoothstep(uScale, uScale * 0.55, r);
  vec3 col = (uColor * glow + uRimColor * rim) * uIntensity * edge * uFade;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.a = clamp(max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b), 0.0, 1.0);
}
`;

/** A four-point flare, for the "diamond ring" at the edge of Rahu's eclipse. */
export const flareFragment = /* glsl */ `
uniform float uFade;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  vec2 c = (vUv - 0.5) * 2.0;
  float r = length(c);
  float core = exp(-r * 11.0) * 2.4;
  float halo = exp(-r * 3.2) * 0.5;
  float spikes = (exp(-abs(c.x) * 90.0) + exp(-abs(c.y) * 90.0)) * exp(-r * 3.4) * 0.7;
  float a = (core + halo + spikes) * smoothstep(1.0, 0.7, r);
  gl_FragColor = vec4(uColor * a * uFade, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.a = clamp(max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b), 0.0, 1.0);
}
`;
