/** Saturn's rings: radial texture, lit by the Sun, with the planet's shadow cast across them. */
export const ringVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const ringFragment = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uLightDir;
uniform vec3 uCenter;
uniform float uRadius;
uniform float uFade;
uniform float uLight;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec4 tex = texture2D(uMap, vec2(vUv.x, 0.5));
  vec3 L = normalize(uLightDir);
  vec3 o = vWorld - uCenter;
  float b = dot(o, L);
  float c = dot(o, o) - uRadius * uRadius;
  float disc = b * b - c;
  float shadow = (disc > 0.0 && b < 0.0) ? 0.06 : 1.0;
  vec3 col = tex.rgb * (0.12 + 0.88 * uLight) * shadow * uFade;
  gl_FragColor = vec4(col, tex.a * uFade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
