// Each animal is modeled around its shoulders. Flight is evaluated in the vertex
// stage for both the reflected and direct views.
export const flight = `
vec3 fly(vec3 p,int id,float elapsed){
 float i=float(id-10),side=mod(i,2.)*2.-1.;
 float t=elapsed-i*.58;
 if(t<0.)return vec3(0.,5.,-20.);
 float z=mod(t*4.7,34.)-16.;
 float ds=clamp((z+13.)*.145,0.,1.);
 float phase=t*(3.14+i*.14)+i;
 float w=abs(p.x);
 float flap=.54*sin(phase-1.65*w+p.z*.67);
 p.y+=flap*w*w*.62;
 p.x*=1.-.28*flap*flap*w;
 float tail=max(0.,-p.z-.55);
 p.x+=.15*tail*sin(phase*.72+p.z*2.);
 p.y+=.12*tail*sin(phase+p.z*2.);
 float bank=side*.38*sin(.88*t+.93*i);
 p.xy=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*p.xy;
 p.y-=p.z*.17;
 float lane=side*(.55+.24*i);
 vec3 path=vec3(lane*(.55+.44*ds)+.72*sin(t*.9+i)*ds,5.-1.31*ds+.29*sin(phase-.6)+.32*cos(2.2*i),z);
 float scale=(i==0.?1.21:.73+.07*i)*smoothstep(-16.,-13.25,z)*(1.-smoothstep(14.,18.,z));
 return path+p*scale;
}`;

export function rays({ tri }) {
  const { sin, cos, PI, abs, sqrt, exp } = Math;
  const sea = [0.016, 0.067, 0.204],
    cyan = [0.16, 1.89, 2.2],
    glow = [1.4, 3.6, 3.95];
  for (let id = 10; id <= 14; id++) {
    const quad = (a, b, c, d) => {
      tri(a, b, c, id);
      tri(a, c, d, id);
    };
    const grid = (n, m, v) => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          quad(
            v(i / n, j / m),
            v((i + 1) / n, j / m),
            v((i + 1) / n, (j + 1) / m),
            v(i / n, (j + 1) / m),
          );
        }
    };
    // Spanwise sections, cambered fins tapering to a swept tip.
    function wing(u, v, star = false) {
      const x = 2 * u - 1,
        t = abs(x),
        a = v * PI * 2;
      const body = exp(-t * t * 17),
        chord = 0.012 + 0.442 * (1 - t) + 0.29 * body;
      const thick = 0.009 + 0.055 * (1 - t) + 0.137 * body;
      const y = sin(a) * thick + 0.095 * sin(t * PI * 1.7);
      const z = chord * cos(a) - 0.545 * t * t;
      const ny = sin(a) / thick,
        nz = cos(a) / chord,
        len = Math.hypot(ny, nz);
      const c = star
        ? glow
        : t > 0.95 || abs(sin(a)) < 0.05
          ? cyan
          : sin(a) < 0
            ? [0.025, 0.23 + 0.23 * body, 0.48 + 0.14 * body]
            : sea;
      return [1.5 * x, y, z, 0, ny / len, nz / len, ...c, 0];
    }
    grid(36, 16, wing);
    for (const s of [-1, 1]) {
      // Spots lie flush on both faces of the fins.
      for (const side of [0.25, 0.75])
        for (let j = 0; j < 24; j++) {
          const u = 0.5 + s * (0.048 + 0.016 * j),
            v = side + 0.104 * sin(2.19 * j + id);
          const spot = (x, y) => {
            const p = wing(u + x, v + y, true);
            p[1] += side === 0.25 ? 0.008 : -0.008;
            return p;
          };
          const r = 0.004 + 0.004 * cos(j * 2.4);
          quad(spot(-r, 0), spot(0, -r * 2), spot(r, 0), spot(0, r * 2));
        }
      // Paired cephalic fins roll into curved light-tipped feelers.
      grid(9, 6, (t, v) => {
        const a = v * 2 * PI,
          w = 0.086 - 0.073 * t;
        return [
          s * (0.225 + 0.084 * sin(t * PI)) + w * cos(a),
          -0.04 - 0.085 * sin(t * PI) + w * sin(a),
          0.45 + 0.57 * t,
          cos(a),
          sin(a),
          0,
          ...(t > 0.74 ? glow : sea),
          0,
        ];
      });
    }
    grid(20, 6, (t, v) => {
      const a = v * 2 * PI,
        w = 0.068 * (1 - t) + 0.008;
      return [
        w * cos(a),
        w * sin(a),
        -0.48 - 1.69 * t,
        cos(a),
        sin(a),
        0,
        ...(t > 0.78 ? glow : cyan),
        0,
      ];
    });
  }
}
