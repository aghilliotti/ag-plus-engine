import { createIndirectRenderer } from "../src/indirect.js";
import { Cluster, random } from "../src/landscape.js";
import { Instances } from "../src/instances.js";
const sky = `
fn hash(x:vec2f)->f32{
 var p=fract(x.xyx*vec3f(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
fn noise(p:vec2f)->f32 {
 let w=floor(p);let a=fract(p);let k=a*a*(3.-2.*a);
 return mix(mix(hash(w),hash(w+vec2f(1,0)),k.x),mix(hash(w+vec2f(0,1)),hash(w+1.),k.x),k.y);
}
fn mist(pos:vec2f)->f32{
 var p=pos;
 var s=0.;var w=.5;
 for(var i=0;i<6;i++){
 s+=w*noise(p);
 w*=.51;p=mat2x2f(vec2f(1.38,-1.51),vec2f(1.51,1.38))*p+6.;
 }
 return s;
}
fn background(d:vec3f,time:f32)->vec3f{
 let axis=normalize(vec3f(-.31,.14,1.));
 let right=normalize(cross(vec3f(0,1,0),axis));
 let plane=vec2f(dot(d,right),dot(d,cross(axis,right)));
 let p=plane/.365;
 let dist=length(p);
 let light=normalize(vec3f(.46,.285,.86));
 let l=length(d-light);
 let sun=vec3f(1.,.55,.24);
 let q=d.xy*4.+d.z*2.;
 let n=mist(q);
 var c=vec3f(.001,.002,.007)+vec3f(.014,.056,.12)*n*n;
 let ribbon=abs(d.y-.28*d.x-.11+(n-.5)*.25);
 c+=vec3f(.13,.087,.098)*exp(-ribbon*8.)*mist(q*4.)*n;
 let stars=(d.xy+d.z*.3)*360.;
 c+=vec3f(.65,.83,1.)*pow(hash(floor(stars)),82.)*exp(-26.*dot(fract(stars)-.5,fract(stars)-.5));
 if(dot(d,axis)>0.){
 let lit=vec3f(.12,.53,1.1)*(.15+.85*saturate(1.-l));
 c+=lit*(.31*exp(-abs(dist-1.)*20.)+.083*exp(-abs(dist-1.)*5.));
 if(dist<1.){
 let normal=normalize(right*p.x+cross(axis,right)*p.y-axis*sqrt(max(0.,1.-dist*dist)));
 let lat=dot(normal,normalize(vec3f(.26,1.,.13)));
 let longitude=atan2(normal.x,-normal.z);
 let uv=vec2f(longitude*.86+time*.001,lat*6.);
 let storm=mist(uv*3.);
 let stripe=lat+.06*mist(uv*2.)+.019*storm;
 let bands=noise(vec2f(stripe*78.,.4))*.5+.5*noise(vec2f(stripe*24.,.7));
 let albedo=mix(vec3f(.031,.16,.28),vec3f(1.,.57,.3),smoothstep(.2,.91,bands+.18*storm));
 let diffuse=saturate(dot(normal,light));
 c=albedo*(.009+diffuse*vec3f(2.9,2.1,1.5))*(.5+.65*storm);
 c+=lit*(.045+.23*pow(dist,8.));
 }
 c+=lit*1.6*exp(-abs(dist-1.)*185.);
 }
 c+=sun*(.0035/(.00015+l*l)+.095*exp(-l*5.)+exp(-abs(d.y-light.y)*300.-l*8.));
 return sqrt(c/(1.+c));
}`;
function rock(detail) {
  const mesh = new Cluster(),
    randomize = random(370);
  const segments = detail ? 10 : 4,
    rows = detail ? 7 : 2;
  for (let y = 0; y <= rows; y++) {
    const v = (Math.PI * y) / rows;
    for (let x = 0; x < segments; x++) {
      const u = (2 * Math.PI * x) / segments,
        r = y === 0 || y === rows ? 0.82 : 0.72 + 0.42 * randomize();
      mesh.point(
        1.32 * r * Math.sin(v) * Math.cos(u),
        0.8 * r * Math.cos(v),
        r * Math.sin(v) * Math.sin(u),
      );
      if (y) {
        const a = (y - 1) * segments + x,
          b = (y - 1) * segments + ((x + 1) % segments);
        if (y > 1) mesh.i.push(a, b, a + segments);
        if (y < rows) mesh.i.push(b, b + segments, a + segments);
      }
    }
  }
  return mesh.finish();
}
function belt() {
  const rnd = random(910),
    batch = new Instances(rock(true), 65536);
  for (let i = 0; i < 65536; i++) {
    const angle = rnd() * 6.283185;
    const r = 88 + Math.floor(rnd() * 4) * 24 + Math.pow(rnd(), 1.6) * 19;
    const y = (rnd() + rnd() - 1) * 6 + Math.sin(angle * 3) * 2;
    const t = rnd();
    batch.add(
      [r * Math.cos(angle) - 96, y, r * Math.sin(angle) + 38],
      0.046 + Math.pow(rnd(), 6) * 1.06,
      [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5],
      [0.42 + 0.37 * t, 0.42 + 0.27 * t, 0.52 + 0.18 * t, 0.37 + rnd() * 0.9],
    );
  }
  return batch;
}
const $ = (s) => document.querySelector(s),
  canvas = $("canvas");
async function init() {
  const draw = await createIndirectRenderer(canvas, belt(), {
    coarse: rock(false),
    background: sky,
  });
  const test = location.hash === "#test";
  let t = 0,
    close = false,
    paused = matchMedia("(prefers-reduced-motion:reduce)").matches,
    auto = true,
    yaw = 0,
    pitch = 0,
    last = 0,
    record = -1,
    pending = false;
  function size() {
    const s = Math.min(
      devicePixelRatio,
      Math.sqrt(1600000 / (innerWidth * innerHeight)),
    );
    canvas.width = Math.round(innerWidth * s);
    canvas.height = Math.round(innerHeight * s);
  }
  size();
  window.addEventListener("resize", size);
  function paint(time, extra = {}) {
    const eye = close
      ? [
          4 + 3 * Math.cos(time * 0.2),
          1.5,
          15 + 47 * Math.sin(time * 0.06 - 1.57),
        ]
      : [
          8 * Math.sin(time * 0.19),
          12 + Math.cos(time * 0.12) * 3,
          -64 + Math.sin(time * 0.12) * 10,
        ];
    draw({
      eye,
      pitch: pitch + (close ? 0 : -0.095),
      yaw: yaw + 0.08 * Math.cos(time * 0.14),
      fov: 1.07,
      time,
      lodPixels: auto ? 12 : 0,
      ...extra,
    });
  }
  if (test) {
    document.body.className = "clean";
    window.orbit = { paint, inspect: draw.inspect, dispose: draw.dispose };
    return;
  }
  const update = () => {
    $("#pause").textContent = paused ? "Resume" : "Pause";
  };
  update();
  $("#pause").onclick = () => {
    paused = !paused;
    update();
  };
  $("#mode").onclick = () => {
    close = !close;
    t = 0;
    $("#mode").textContent = close ? "Overview" : "Through the belt";
  };
  $("#detail").onclick = () => {
    auto = !auto;
    $("#detail").textContent = auto ? "Auto detail" : "Full detail";
  };
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    yaw -= e.movementX * 0.004;
    pitch = Math.min(1.2, Math.max(-1.2, pitch + e.movementY * 0.004));
  };
  $("#label").textContent = "2 indexed indirect draws · Drag to look";
  function frame(now) {
    if (!paused) t += Math.min(0.05, (now - last) / 1000);
    last = now;
    paint(t);
    if (!pending && now - record >= 480) {
      pending = true;
      record = now;
      draw
        .inspect()
        .then((s) => {
          $("#stats").innerHTML =
            "<strong>" +
            s.submitted.toLocaleString("en-US") +
            "</strong> / 65,536 visible · " +
            s.triangles.toLocaleString("en-US") +
            " tris\n" +
            s.fine +
            " detailed · " +
            s.coarse +
            " coarse";
        })
        .catch(fail)
        .finally(() => (pending = false));
    }
    if ($("#fail").hidden) requestAnimationFrame(frame);
  }
  draw.lost.then(() => fail(Error("Graphics device lost. Reload to retry.")));
  requestAnimationFrame(frame);
}
function fail(e) {
  if (location.protocol.startsWith("http")) {
    canvas.style.background =
      "linear-gradient(#0006,#0008),center / cover url(orbit.jpg)";
    $("#fail small").textContent = "WebGPU still frame";
  }
  document.body.className = "clean";
  $("#fail").hidden = false;
  $("#fail p").textContent =
    e.message +
    ". This scene needs WebGPU. Try a compatible browser with hardware acceleration.";
}
init().catch(fail);
