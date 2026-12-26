import { NOISE_GLSL } from './noise';

/** Shared vertex shader: object-space position, world normal and view direction. */
export const surfaceVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vView;
void main() {
  vPos = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/**
 * The photosphere: fine granulation cells on top of slow supergranulation, faint dark spots,
 * and physically shaped limb darkening. Values go above 1 so tone mapping rolls the centre
 * off to white-hot, like a real exposure of the Sun through a filter.
 */
export const sunFragment = /* glsl */ `
${NOISE_GLSL}
uniform float uTime;
uniform float uFade;
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vView;

float cells(vec3 p) {
  // Worley-ish granulation from two offset value-noise layers.
  float a = abs(nzNoise(p));
  float b = abs(nzNoise(p * 1.97 + 11.3));
  return 1.0 - smoothstep(0.0, 0.55, min(a, b));
}

void main() {
  vec3 p = normalize(vPos);
  float t = uTime * 0.02;
  float big = nzFbm(p * 2.4 + vec3(t, -t * 0.7, t * 0.4));
  float gran = cells(p * 38.0 + vec3(0.0, t * 6.0, 0.0) + big * 0.8);
  float fine = nzNoise(p * 90.0 + t * 9.0);
  float spots = smoothstep(0.62, 0.78, nzFbm(p * 3.1 + 40.0)) * smoothstep(0.55, 0.2, abs(p.y));
  float mu = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
  // Eddington-style limb darkening.
  float limb = 0.38 + 0.62 * pow(mu, 0.55);
  float heat = 0.62 + 0.22 * big + 0.16 * gran + 0.05 * fine - 0.55 * spots;
  vec3 deep = vec3(0.78, 0.2, 0.02);
  vec3 warm = vec3(1.0, 0.5, 0.08);
  vec3 hot = vec3(1.0, 0.78, 0.42);
  vec3 col = mix(deep, warm, smoothstep(0.2, 0.62, heat * limb));
  col = mix(col, hot, smoothstep(0.6, 0.98, heat * limb));
  col *= limb * (0.95 + 0.35 * heat);
  gl_FragColor = vec4(col * uFade, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
