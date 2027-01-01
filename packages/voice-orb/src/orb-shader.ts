/** How much wider the glow around the orb is than the orb itself. */
export const glowScale = 1.7;

const reach = glowScale.toFixed(2);

// Both sides of the orb share its outline and its currents, so the light in front of the mark is the
// same light that is behind it. Two folds of a sine field make the currents. The voice swells the ball and
// speeds its clock up.
const ball = `
uniform float size;
uniform float time;
uniform float energy;
uniform float4 blue;
uniform float4 teal;
uniform float4 light;

float outline(float2 q) {
  float a = atan(q.y, q.x);
  return 0.86 + energy * 0.11
    + (0.006 + energy * 0.016) * (sin(a * 2.0 + time * 1.4) + 0.7 * sin(a * 3.0 - time * 1.9));
}

// The flow of colour, then the sheen of light, each from 0 to 1.
float2 currents(float2 q) {
  float2 f = q * 1.05;
  f += 0.6 * sin(f.yx * 1.5 + time * float2(0.7, 0.53));
  f += 0.4 * sin(f.yx * 2.3 - time * float2(0.41, 0.83));
  return 0.5 + 0.5 * float2(
    sin(f.x * 1.1 + f.y * 1.4 + time * 0.35),
    sin(f.x * 1.4 - f.y * 1.2 - time * 0.3)
  );
}

float3 liquid(float2 q, float r, float edge) {
  float2 current = currents(q);
  float outer = smoothstep(0.1, edge, r);
  float3 body = blue.rgb * (0.78 + 0.22 * outer);
  body = mix(body, teal.rgb, smoothstep(0.1, 1.0, current.x) * (0.22 + 0.68 * outer));
  return mix(body, light.rgb, current.y * current.y * (0.05 + 0.2 * outer + energy * 0.14));
}

// One screen pixel of softness, so the outline is sharp at any density.
float within(float r, float edge) {
  float pixel = 2.0 * ${reach} / size;
  return 1.0 - smoothstep(edge - pixel, edge + pixel, r);
}
`;

/** The orb behind the mark: the ball, its glow, and a deep blue core that the white mark lights up. */
export const orbShader = `${ball}
half4 main(float2 p) {
  float2 q = (p / size - 0.5) * 2.0 * ${reach};
  float r = length(q);
  if (r > ${reach}) return half4(0.0);
  float edge = outline(q);
  float3 body = liquid(q, r, edge);
  float core = 1.0 - smoothstep(0.12, 0.74, r);
  body = mix(body, blue.rgb * 0.62, core * 0.62);
  float shimmer = exp(-r * r * 9.0);
  body += mix(blue.rgb, light.rgb, 0.35) * shimmer * (0.2 + energy * 0.22);
  float rim = smoothstep(edge - 0.34, edge, r);
  body += mix(teal.rgb, light.rgb, 0.4) * rim * rim * (0.36 - 0.26 * q.y);

  float inside = within(r, edge);
  float spread = max(0.0, 1.0 - (r - edge) / (${reach} - edge));
  float glow = spread * spread * spread * (0.34 + energy * 0.5) * (1.0 - inside);
  float3 halo = mix(blue.rgb, teal.rgb, 0.5 + 0.5 * sin(atan(q.y, q.x) + time * 0.6));
  // Half a step of noise hides the banding a wide, dark glow would show.
  float grain = (fract(sin(dot(p, float2(12.99, 78.23))) * 43758.5) - 0.5) / 255.0;
  float alpha = clamp(inside + glow, 0.0, 1.0);
  float3 colour = clamp(body, 0.0, 1.0) * inside + halo * glow;
  return half4(half3(clamp(colour + grain * alpha, 0.0, alpha)), half(alpha));
}
`;

/** The orb in front of the mark: the same liquid, deep at its foot and thin at its middle, under glass. */
export const orbFrontShader = `${ball}
half4 main(float2 p) {
  float2 q = (p / size - 0.5) * 2.0 * ${reach};
  float r = length(q);
  float edge = outline(q);
  if (r > edge + 0.05) return half4(0.0);
  float2 current = currents(q + float2(0.35, -0.2));

  // The surface of the deep part rocks slowly from side to side.
  float level = q.y + 0.05 * sin(q.x * 3.2 + time * 1.1) + 0.03 * sin(q.x * 5.7 - time * 0.8);
  float depth = smoothstep(-0.02, 0.5, level) * 0.8;
  float ribbon = smoothstep(0.62, 1.0, current.x) * 0.2;
  float side = smoothstep(0.46, edge, r) * 0.7;
  float film = clamp(0.06 + depth + ribbon * (1.0 - depth) + side * (1.0 - depth), 0.0, 0.94);
  float3 colour = liquid(q, r, edge);
  float rim = smoothstep(edge - 0.34, edge, r);
  colour += mix(teal.rgb, light.rgb, 0.4) * rim * rim * (0.36 - 0.26 * q.y);
  colour = clamp(colour, 0.0, 1.0) * film;

  // Glass: a soft window of light at the top left and a thin answer at the bottom right.
  float2 g = q - float2(-0.3, -0.5);
  g = float2(g.x * 0.86 - g.y * 0.5, g.x * 0.5 + g.y * 0.86);
  float gloss = exp(-dot(g * float2(3.4, 8.5), g * float2(3.4, 8.5))) * 0.62;
  float bounce = smoothstep(edge - 0.12, edge - 0.04, r) *
    smoothstep(0.55, 1.0, dot(q / max(r, 0.01), float2(0.6, 0.8)));
  float shine = clamp(gloss + bounce * 0.3 * (1.0 - smoothstep(edge - 0.05, edge, r)), 0.0, 1.0);
  float alpha = film + shine * (1.0 - film);
  colour = colour * (1.0 - shine) + light.rgb * shine;

  float inside = within(r, edge);
  return half4(half3(min(colour, float3(alpha)) * inside), half(alpha * inside));
}
`;
