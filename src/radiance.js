// Linear-light metallic/roughness direct lighting and bounded HDR display transform.
// N, V, L are unit vectors pointing away from the surface. Multiply by incident radiance.
export const radianceGLSL = `
vec3 agDirect(vec3 base,float metal,float rough,vec3 N,vec3 V,vec3 L){
 float nl=max(dot(N,L),0.), nv=max(dot(N,V),.0001);
 vec3 h=normalize(V+L+vec3(.000001));
 float nh=clamp(dot(N,h),0.,1.),vh=clamp(dot(V,h),0.,1.);
 float a=clamp(rough,.065,1.); a*=a;
 float a2=a*a, d=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159265*d*d);
 float G=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 vec3 f0=mix(vec3(.04),base,metal);
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 return nl*((1.-F)*(1.-metal)*base*.318309886+F*D*G);
}
vec3 agDisplay(vec3 c){
 c=max(vec3(0.),c);
 return pow(clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));
}`;
// Packed 11-float triangles: position, normal, linear color, bend amplitude and surface ID.
// Known-size scenes can skip intermediate allocations and growth copies.
export function surfaceBuffer(initialTriangles = 1152) {
  if (!Number.isSafeInteger(initialTriangles) || initialTriangles < 1)
    throw RangeError("Expected positive triangle capacity");
  let data = new Float32Array(33 * initialTriangles),
    used = 0;
  function writeVertex(offset, v, id) {
    if (!v || v.length < 9) throw RangeError("Missing vertex data");
    const dst = data;
    for (let j = 0; j < 9; j++) dst[offset + j] = v[j];
    dst[offset + 9] = v[9] ?? 0;
    dst[offset + 10] = id;
    // Ten finite Float32 values cannot overflow a double. Summing the
    // rounded values catches NaNs, infinities and Float32 conversion overflow.
    const sum =
      dst[offset] +
      dst[offset + 1] +
      dst[offset + 2] +
      dst[offset + 3] +
      dst[offset + 4] +
      dst[offset + 5] +
      dst[offset + 6] +
      dst[offset + 7] +
      dst[offset + 8] +
      dst[offset + 9];
    if (!Number.isFinite(sum)) throw RangeError("Invalid vertex");
  }
  function tri(a, b, c, id) {
    if (used + 33 > data.length) {
      const next = new Float32Array(data.length * 2);
      next.set(data);
      data = next;
    }
    if (!Number.isSafeInteger(id) || id < 0 || id > 65535)
      throw RangeError("Invalid surface ID");
    writeVertex(used, a, id);
    writeVertex(used + 11, b, id);
    writeVertex(used + 22, c, id);
    used += 33;
  }
  // Convert AG+ Cluster or decodeGLB output. Normals follow triangle winding.
  function mesh({ vertices: v, indices: idx }, id, color = [0.5, 0.5, 0.5]) {
    if (v.length % 4 || idx.length % 3 || color.length !== 3)
      throw RangeError("Invalid mesh layout");
    const start = used;
    try {
      for (let i = 0; i < idx.length; i += 3) {
        const a = 4 * idx[i],
          b = 4 * idx[i + 1],
          c = 4 * idx[i + 2];
        const x = v[b] - v[a],
          y = v[b + 1] - v[a + 1],
          z = v[b + 2] - v[a + 2];
        const u = v[c] - v[a],
          w = v[c + 1] - v[a + 1],
          t = v[c + 2] - v[a + 2];
        const nx = y * t - z * w,
          ny = z * u - x * t,
          nz = x * w - y * u,
          l = Math.hypot(nx, ny, nz);
        if (l === 0) continue;
        const point = (j) => [
          v[j],
          v[j + 1],
          v[j + 2],
          nx / l,
          ny / l,
          nz / l,
          ...color,
        ];
        tri(point(a), point(b), point(c), id);
      }
    } catch (e) {
      used = start;
      throw e;
    }
  }
  return { tri, mesh, finish: () => data.subarray(0, used) };
}
