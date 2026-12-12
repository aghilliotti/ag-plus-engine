// Tileable height gradients (RG), weathering (B) and lichen distribution (A).
// Build once per context. All octaves wrap at both texture boundaries.
function textureData(size) {
  const seeds = new Float32Array(256 * 256);
  let seed = 318753;
  for (let i = 0; i < seeds.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    seeds[i] = seed / 4294967296;
  }
  const sample = (u, v, f) => {
    const x = u * f,
      y = v * f,
      i = Math.floor(x),
      j = Math.floor(y),
      tx = x - i,
      ty = y - j;
    const mask = f - 1,
      a = i & mask,
      b = (i + 1) & mask,
      c = (j & mask) << 8,
      d = ((j + 1) & mask) << 8;
    const sx = tx * tx * (3 - 2 * tx),
      sy = ty * ty * (3 - 2 * ty);
    return (
      (1 - sy) * (seeds[a + c] + sx * (seeds[b + c] - seeds[a + c])) +
      sy * (seeds[a + d] + sx * (seeds[b + d] - seeds[a + d]))
    );
  };
  const out = new Uint8ClampedArray(size * size * 4);
  const h = new Float32Array(size * size);
  for (let y = 0, i = 0; y < size; y++)
    for (let x = 0; x < size; x++, i++) {
      const u = x / size,
        v = y / size;
      const a = sample(u, v, 8),
        b = sample(u + 0.322, v + 0.139, 16),
        c = sample(u, v, 128);
      const s = u + 0.048 * a + 0.012 * b + 0.0019 * c,
        t = v + 0.047 * b + 0.009 * a;
      const blocks = sample(s, t, 8),
        grain = sample(s, t, 32),
        fine = sample(s, t, 64);
      const pores = sample(u, v, 256);
      const crack = Math.max(
        0,
        1 - 17 * Math.abs(blocks + 0.21 * grain + 0.04 * fine - 0.61),
      );
      const fineCrack = Math.max(
        0,
        1 - 10 * Math.abs(grain + 0.14 * fine - 0.55),
      );
      const ridges = 0.57 * blocks + 0.24 * grain + 0.12 * fine + 0.07 * pores;
      const vein = crack * 0.42 + fineCrack * 0.12;
      h[i] = ridges - vein * 0.49 + 0.065 * c + 0.031 * pores;
      out[4 * i + 2] =
        255 * (0.58 + 1.04 * (ridges - 0.5) - vein + 0.2 * (c - 0.5));
      out[4 * i + 3] = 255 * (0.45 * a + 0.25 * b + 0.16 * c + 0.14 * pores);
    }
  for (let y = 0, i = 0; y < size; y++)
    for (let x = 0; x < size; x++, i++) {
      const mask = size - 1;
      out[i * 4] =
        128 +
        676 * (h[y * size + ((x + 1) & mask)] - h[y * size + ((x - 1) & mask)]);
      out[i * 4 + 1] =
        128 +
        676 * (h[((y + 1) & mask) * size + x] - h[((y - 1) & mask) * size + x]);
    }
  return new Uint8Array(out.buffer);
}
export function biomeTexture(gl) {
  const previous = gl.getParameter(gl.TEXTURE_BINDING_2D);
  const texture = gl.createTexture();
  if (!texture) throw Error("Cannot allocate biome texture");
  try {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      512,
      512,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      textureData(512),
    );
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  } catch (e) {
    gl.deleteTexture(texture);
    throw e;
  } finally {
    gl.bindTexture(gl.TEXTURE_2D, previous);
  }
}
export const biomeGLSL = `
uniform sampler2D biome;
// Blend slopes in world space, then project onto the geometric tangent plane.
void detail(int m, vec3 p, inout vec3 N, inout vec3 albedo, inout float rough) {
  bool leaf=m==2, bark=m==1, cliff=m==18, gold=m==5;
  if(!(leaf||bark||cliff||gold||m==0||m==4||m==15||m==19))return;
  vec3 scale=vec3(.44);
  if(m==0)scale=vec3(.62);
  if(bark)scale=vec3(.81,.14,.81);
  if(leaf)scale=vec3(1.48,.75,1.48);
  if(cliff)scale=vec3(.048,.122,.048);
  if(gold)scale=vec3(1.72);
  if(m==19)scale=vec3(.44,.027,.44);
  vec3 q=scale*p;
  vec3 w=N*N;w*=w;w/=max(.0001,w.x+w.y+w.z);
  vec4 tx=texture(biome,q.zy),ty=texture(biome,q.xz),tz=texture(biome,q.xy);
  vec2 maps=tx.ba*w.x+ty.ba*w.y+tz.ba*w.z;
  vec3 slope=vec3(0.,tx.g,tx.r)*w.x+vec3(ty.r,0.,ty.g)*w.y+vec3(tz.rg,0.)*w.z;
  slope-=(1.-w)*.50196;
  slope*=scale/max(scale.x,scale.y);
  float mottling=texture(biome,(q.xz+vec2(.63,-.74)*q.y)*.24).a;
  float relief=maps.x-.54;
  float damp=1.-smoothstep(.0,1.8,p.y);
  if(leaf){
    // Fine broadleaf ribs fade as the camera footprint spans a vein.
    float rib=dot(p,vec3(8.24,17.6,5.45))+.39*mottling+.2*maps.y;
    float blur=clamp(fwidth(rib)*1.5,0.,1.);
    float veins=(1.-smoothstep(.01,.115+blur*.08,abs(fract(rib)-.5)))*(1.-blur);
    float flecks=smoothstep(.65,.84,maps.y);
    albedo*=mix(vec3(.57,.77,.94),vec3(1.74,1.25,.66),mottling);
    albedo*=1.+.91*relief+.35*flecks+vec3(.48,.28,.16)*veins;
    rough=.275+.22*maps.y-.09*damp;
    slope*=.32;
  } else if(gold){
    float patina=(1.-smoothstep(.13,.39,maps.x))*smoothstep(.35,.7,mottling);
    albedo=mix(albedo*(1.+.38*relief),vec3(.024,.078,.075),patina);
    rough=.18+.14*maps.y+.28*patina;
    slope*=.23;
  } else if(m==19){
    albedo*=.93+relief;
    slope*=.35;
    rough=.21;
  } else {
    if (bark) {
      // Deep fissures run up the grain, crossing the low-frequency knots.
      vec2 axis=vec2(q.x+q.z,q.y);
      vec4 grain=texture(biome,axis*vec2(2.71,1.31)+.043*maps);
      float split=(1.-smoothstep(.12,.46,grain.b));
      albedo*=1.11-.63*split;
      slope+=vec3(1.,0.,1.)*.47*(grain.r-.502);
    }
    if (cliff) {
      // Weathered sediment with uneven bedding and erosion channels.
      float layer=p.y*.56+.32*maps.x+.43*mottling+.024*p.z;
      float blur=clamp(fwidth(layer),.0,1.);
      float ledge=1.-smoothstep(.04,.21,abs(fract(layer)-.5));
      albedo*=1.+(.18-.65*ledge)*(1.-blur);
      slope.y+=.24*(.22-ledge)*(1.-blur);
    }
    float moss=smoothstep(.54,.73,maps.y*.51+mottling*.49+.097*N.y+.04*damp);
    if(m==4||m==15)moss*=.25;
    float wet=clamp(damp*.74+.24+.31*(mottling-.5)-.32*relief,0.,1.);
    albedo=mix(albedo,vec3(.082,.143,.038),moss*.79);
    albedo*=clamp(1.+1.52*relief+.66*(mottling-.5),.17,1.95)*(1.-.35*wet);
    rough=clamp(.69-.42*wet+.16*moss+.17*relief,.19,.89);
    slope*=bark?.96:.74;
  }
  N=normalize(N-(slope-N*dot(N,slope)));
}
`;
