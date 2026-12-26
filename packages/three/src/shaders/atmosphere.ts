/**
 * A thin scattering shell: brightest at the limb on the lit side, fading into the night side.
 * Drawn additively on a sphere slightly larger than the body.
 */
export const atmosphereVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const atmosphereFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uLightDir;
uniform float uPower;
uniform float uIntensity;
uniform float uFade;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec3 n = normalize(vNormal);
  float edge = 1.0 - clamp(dot(n, normalize(vView)), 0.0, 1.0);
  // Peaks just inside the silhouette and falls to nothing at it, so there is no hard outline.
  float rim = pow(edge, uPower) * (1.0 - pow(edge, 6.0));
  float lit = smoothstep(-0.35, 0.55, dot(n, normalize(uLightDir)));
  gl_FragColor = vec4(uColor * rim * lit * uIntensity * uFade, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.a = clamp(max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b), 0.0, 1.0);
}
`;
