/**
 * Smooth 3D value noise and fractal noise, written for Naazhi. Hash-based, no texture lookups,
 * so every surface is generated on the GPU at full resolution: crisp at any size.
 */
export const NOISE_GLSL = /* glsl */ `
float nzHash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float nzNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = nzHash(i);
  float n100 = nzHash(i + vec3(1.0, 0.0, 0.0));
  float n010 = nzHash(i + vec3(0.0, 1.0, 0.0));
  float n110 = nzHash(i + vec3(1.0, 1.0, 0.0));
  float n001 = nzHash(i + vec3(0.0, 0.0, 1.0));
  float n101 = nzHash(i + vec3(1.0, 0.0, 1.0));
  float n011 = nzHash(i + vec3(0.0, 1.0, 1.0));
  float n111 = nzHash(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  ) * 2.0 - 1.0;
}

float nzFbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * nzNoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 4.1);
    amp *= 0.5;
  }
  return sum;
}

float nzRidge(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    float n = 1.0 - abs(nzNoise(p));
    sum += amp * n * n;
    p = p * 2.1 + vec3(3.1, 1.3, 7.7);
    amp *= 0.5;
  }
  return sum;
}
`;
