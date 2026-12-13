import { readFileSync } from "node:fs";
const {runs: luxRuns} = JSON.parse(readFileSync("benchmarks/lux-check.json"));
const reuseTest = JSON.parse(readFileSync("benchmarks/lux-reuse.json"));
const mirrorTest = JSON.parse(readFileSync("benchmarks/reflection-load.json"));
const mirrorRuns = Object.values(mirrorTest.backends);
for (const { previous, current } of mirrorRuns) {
  if (current.length !== 6 || previous.length !== current.length ||
      !current.every((v,i) => v.sha256 === previous[i].sha256) ||
      !current[1].reused || !current[5].reused)
    throw Error("Missing reflection parity evidence");
}
const vaultCPU = luxRuns.find(r => r.software);
const vaultGL = luxRuns.find(r => !r.software && !r.gpu);
const vaultGPU = luxRuns.find(r => r.gpu);
const native = JSON.parse(readFileSync("benchmarks/native-check.json"));
const { webgpu, animation } = JSON.parse(readFileSync("benchmarks/native-pipeline.json"));
const gpuRows = [
  ["Unchanged", "idle"],
  ["One transform", "edit"],
  ["One material", "painted"],
  ["100 transforms", "scattered"],
  ["10,000 transforms", "dense"],
].map(([label, key]) => {
  const { gpu, visible, glVisible } = webgpu[key];
  if (visible !== glVisible) throw Error("WebGPU visibility mismatch");
  return `<tr><th scope="row">${label}</th><td>${gpu.uploadedBytes.toLocaleString("en-US")} B</td><td>${visible.toLocaleString("en-US")}</td></tr>`;
}).join("");
const {skinning} = JSON.parse(readFileSync("benchmarks/native-renderer.json"));
const [cold,animated,one,idlePose]=skinning.runs;
const skinRows=[["First draw",cold],["All joints",animated],["One joint",one],["Unchanged",idlePose]]
  .map(([name,row]) => `<tr><th scope="row">${name}</th><td>${row.cpu.uploadedBytes.toLocaleString("en-US")} B</td><td>${row.gpu.uploadedBytes.toLocaleString("en-US")} B</td></tr>`)
  .join("");
const graph = JSON.parse(readFileSync("benchmarks/graph.json"));
const meridian = JSON.parse(readFileSync("benchmarks/meridian-current.json"));
const series = JSON.parse(readFileSync("benchmarks/graph-series.json"));
const detail = JSON.parse(readFileSync("benchmarks/native-detail.json"));
const quality = JSON.parse(readFileSync("benchmarks/native-quality.json"));
const contactSeries = JSON.parse(readFileSync("benchmarks/rigid-series.json"));
const picking = JSON.parse(readFileSync("benchmarks/pick-series.json"));
const pickNames = { triangle: "One triangle", boxes: "16 boxes", dense: "Dense sphere", instances: "4,096 instances" };
const islands = JSON.parse(readFileSync("benchmarks/rigid-islands.json"));
const rigid = JSON.parse(readFileSync("benchmarks/rigid-world.json"));
const addRows=(rows,read)=>rows.reduce((n,row)=>n+read(row),0);
const triangles=k=>addRows(detail.captures,row=>row[k].triangles);
const savings=(a,b)=>(100*(1-b/a)).toFixed(1)+"%";
// Derive the table from the samples. Reject missing trials and changed images.
const reuseRows = [["webgl2", "WebGL 2"], ["webgpu", "WebGPU"]].map(([api, name]) => {
  const {trials} = reuseTest.backends[api];
  const order = [false, true, true, false, false, true, true, false];
  if (trials.length !== order.length || reuseTest.viewport.join("x") !== "384x240")
    throw Error("Check the LUX timing setup");
  const totals = trials.map(({reuse,frames}, i) => {
    if (reuse !== order[i] || frames.length !== 8 ||
        frames.some((f, j) => !Number.isFinite(f.ms) || f.ms <= 0 || f.bytes !== 384*240*4 ||
          f.reused !== (reuse && j > 0) || !/^[a-f0-9]{64}$/.test(f.sha256) ||
          f.sha256 !== trials[0].frames[j].sha256))
      throw Error("Check LUX timing and sample hashes for " + api);
    return frames.reduce((sum, f) => sum + f.ms, 0);
  });
  const [redraw, reuse] = [false, true].map(mode => {
    const sorted = totals.filter((_, i) => mode === order[i]).sort((a,b) => a-b);
    return (sorted[1] + sorted[2])/2;
  });
  const seconds = ms => (ms/1000).toFixed(2) + " s";
  return `<tr><th scope="row">${name}</th><td>${seconds(redraw)}</td><td>${seconds(reuse)}</td><td>${savings(redraw,reuse)}</td></tr>`;
}).join("");
const edge=k=>addRows(quality.edges,row=>row[k]);
const number=(n)=>n.toLocaleString("en-US");
const graphRows = Object.entries(graph.scenarios)
  .map(([workload, { editsPerFrame }]) => {
    const {before,after:summary}=series.summary[workload];
    const cell = (x) =>
      `<td>${x.p50.toFixed(3)}<br><small>${x.p95.toFixed(3)}</small></td>`;
    return `<tr><th scope="row">${editsPerFrame.toLocaleString("en-US")}</th>${cell(before.native)}${cell(summary.native)}${cell(summary.threeDefault)}${cell(summary.threeDirty)}</tr>`;
  })
  .join("");
const renderRows = Object.entries(meridian.summary)
  .map(([name, stats]) => {
    const pair = (x) =>
      `<td>${x.mean.toFixed(2)}<br><small>${x.p95.toFixed(2)}</small></td>`;
    return `<tr><th scope="row">${name}</th>${pair(stats.moving)}${pair(stats.anchored)}</tr>`;
  })
  .join("");
const visibility = JSON.parse(readFileSync("benchmarks/tide-cull.json"));
const current = JSON.parse(readFileSync("benchmarks/tide-balanced.json"));
const ranges = Object.values(current.summary).map((s) =>
  s.medianSpeedupRange.map((x) => x.toFixed(2) + "×").join(" to "),
);
const counts = Object.entries(visibility.summary)
  .map(([key, stat]) => {
    const ref = stat.prior ?? stat.full;
    const name = key[0].toUpperCase() + key.slice(1);
    return `<tr><th scope="row">${name}</th><td>${ref.combined.toLocaleString("en-US")}</td><td>${stat.candidate.combined.toLocaleString("en-US")}</td><td>${(100 * stat.reduction).toFixed(1)}%</td></tr>`;
  })
  .join("");
const speed = JSON.parse(readFileSync("benchmarks/eden-speed10.json"));
const trials = JSON.parse(readFileSync("benchmarks/scenarios.json"));
const normal = JSON.parse(readFileSync("benchmarks/eden-balanced10.json"));
const visual = JSON.parse(readFileSync("benchmarks/eden-visual.json"));
const puzzles = JSON.parse(readFileSync("benchmarks/puzzles.json"));
const probe = JSON.parse(readFileSync("benchmarks/lumen-software.json"));
const summit = JSON.parse(readFileSync("summit/check.json"));
const lastStop = summit.samples.at(-1);
const orbit = JSON.parse(readFileSync("indirect/check.json"));
const timingTable = (runs) =>
  runs
    .map((run) =>
      Object.entries(run.summary)
        .map(([scene, result]) => {
          const { baseline, candidate } = result;
          return `<tr><th scope="row">${run.tier === "balanced" ? "Balanced" : "Fast"} · ${scene === "grove" ? "Grove" : "Flight"}</th><td>${baseline.medianMs.toFixed(1)} ms</td><td>${candidate.medianMs.toFixed(1)} ms</td><td>${result.medianSpeedup.toFixed(2)}×</td></tr>`;
        })
        .join(""),
    )
    .join("");
import { writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const dir = process.argv[2] || "dist/site";
mkdirSync(dir, { recursive: true });
const github = "https://github.com/aghilliotti/ag-plus-engine";
const brand =
  '<a class="logo" href="/" aria-label="AG+ Engine home">AG<span>+</span></a>';
const git =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 .6a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.25.8-.56l-.02-2.16c-3.24.7-3.92-1.4-3.92-1.4-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.09-.71.09-.71 1.17.08 1.78 1.2 1.78 1.2 1.05 1.8 2.74 1.29 3.4.99.1-.76.4-1.28.74-1.58-2.58-.3-5.3-1.3-5.3-5.76 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.82 0c2.22-1.5 3.2-1.19 3.2-1.19.63 1.6.23 2.79.1 3.08.75.82 1.2 1.85 1.2 3.12 0 4.47-2.71 5.45-5.3 5.74.42.36.8 1.07.8 2.16l-.02 3.22c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .6"/></svg>';
const play =
  '<svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2.5v15L17 10z"/></svg>';
const download =
  '<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 15v5h16v-5"/></svg>';
function page(file, title, body) {
  const home = file === "index";
  const description = {
    index:
      "Fly through the mountains in Summit, race in EDEN and build a 3D browser game with the open-source AG+ JavaScript SDK.",
    benchmarks:
      "Profile AG+ with WebGL 2 or WebGPU on your device and compare CPU and rendering measurements with Three.js.",
    docs: "Start a WebGL game with the AG+ JavaScript SDK, inspect textured GLB scenes or create playable puzzles in Forge.",
  }[file];
  const origin = "https://ag-plus-engine.aghilliotti.chatgpt.site/";
  const url = origin + (home ? "" : file + ".html");
  writeFileSync(
    join(dir, file + ".html"),
    `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0a090d">
<title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${origin}${home ? views[0].still : "eden.jpg"}"><meta property="og:image:alt" content="${home ? views[0].alt : "The golden ring in EDEN’s flooded forest, captured from the engine"}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="mark.svg"><link rel="stylesheet" href="site.css"></head>
<body class="${file}"><a class="skip" href="#content">Skip to content</a><header><div class="wrap head">${brand}<nav id="navigation" aria-label="Main"><a href="/" ${home ? 'aria-current="page"' : ""}>Overview</a><a href="Studio.html">Studio</a><a href="/#demos">Demos</a><a href="benchmarks.html" ${file === "benchmarks" ? 'aria-current="page"' : ""}>Benchmarks</a><a href="docs.html" ${file === "docs" ? 'aria-current="page"' : ""}>Docs</a></nav>
<div class="actions"><a class="github" aria-label="GitHub" href="${github}">${git} GitHub</a><a href="ag-plus.js" download="ag-plus.js" class="button compact">${download} Get SDK</a><button id="menu" aria-expanded="false" aria-label="Navigation" aria-controls="navigation"><svg width="24" height="24" stroke="currentColor" stroke-width="2"><path d="M2 8h20M2 16h20"/></svg></button></div></div></header>
<main id="content" tabindex="-1">${body}</main>
<footer class="wrap">${brand}<small>AG+ Engine 10.8 · MIT License</small><a href="${github}">GitHub</a><a href="docs.html">Docs</a><a href="benchmarks.html">Benchmarks</a></footer><script src="site.js" defer></script></body></html>`,
  );
}
const views = [
  {
    still: "summit.jpg",
    title: "Summit",
    alt: "The sun breaks over snow peaks above a forest and an alpine lake",
    copy: "Skim the lake and thread six mountain gates. Boost through the valley before the weather turns.",
    href: "Summit.html#fly",
    action: "Fly Summit",
  },
  {
    still: "tide.jpg",
    title: "Tidefall",
    alt: "A ringed moon above the flooded observatory in EDEN Tidefall",
    copy: "Dash through floating lanterns in a flooded observatory. Collect three golden lenses and race back to the altar.",
    href: "Eden.html#tide",
    action: "Play Tidefall",
  },
  {
    still: "eden.jpg",
    title: "The grove",
    alt: "A distant planet framed by a golden ring above the water in EDEN",
    copy: "Follow the compass through a flooded forest. Find three golden seeds to wake the gate.",
    href: "Eden.html",
    action: "Play the grove",
  },
  {
    still: "eden-night.jpg",
    title: "First light",
    alt: "Luminous sky rays emerging from the gate in EDEN",
    copy: "Light the gate in the grove and watch the sky rays take flight. Follow them out to sea.",
    href: "Eden.html",
    action: "Play the grove",
  },
  {
    still: "flight.jpg",
    title: "The sky race",
    alt: "The island flight course seen from above the ocean",
    copy: "Fly through 18 rings between the cliffs. Hit the center of each ring to refill your boost.",
    href: "Eden.html#flight",
    action: "Start flight",
  },
];
page(
  "index",
  "AG+ Engine • Open-source browser game engine",
  `
<section class="hero premiere capture motion-shot" id="premiere" aria-label="Game gallery">
<img class="landscape" fetchpriority="high" src="${views[0].still}" alt="${views[0].alt}">
<video id="heroClip" muted playsinline loop preload="none" disablepictureinpicture aria-hidden="true"></video>
<div class="shade"></div>
<div class="wrap stage">
<div class="pitch">
<div class="engine-mark">AG<span>+</span> Engine <small>Open source &nbsp; / &nbsp; 10.8</small></div>
<h1 id="sceneTitle">${views[0].title}</h1>
<p id="sceneIntro">${views[0].copy}</p>
<div class="buttons"><a class="button hot" id="scenePlay" href="${views[0].href}">${play}<span>${views[0].action}</span></a><a class="button glass" href="AG-Plus-Arcade.html">Arcade <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 14L14 2M3 2h11v11"/></svg></a></div>
</div>
<div class="reel"><div class="film-label"><button id="motion" aria-label="Pause atmosphere"><svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true"><path d="M2 1h3v14H2zM9 1h3v14H9z"/></svg></button><div aria-live="polite" aria-atomic="true"><small id="source">Summit &nbsp;/&nbsp; In-engine capture</small><strong id="sceneIndex">01 <span>/ 05</span></strong></div></div>
<div class="takes" role="group" aria-label="Game views">
${views
  .map(
    ({ still, title, alt, copy, href, action }, i) =>
      `<button aria-label="${title}, in-engine capture" data-name="${title}" data-still="${still}" data-alt="${alt}" data-intro="${copy}" data-href="${href}" data-action="${action}" aria-pressed="${!i}"><img src="${i ? "thumb-" + still : still}" alt=""><span>0${i + 1}</span></button>`,
  )
  .join("")}
</div></div></div>
</section>
<dialog id="screening" aria-label="EDEN film, grove and flight"><div><small>EDEN &nbsp; / &nbsp; Grove and flight</small><button aria-label="Close film" id="closeFilm">×</button></div><video id="show" aria-label="EDEN forest and flight film" aria-describedby="filmDescription" controls playsinline preload="none" poster="eden.jpg" src="eden.mp4"></video><p id="filmDescription">An in-engine tour of the original flooded grove, followed by a flight through the island course. Music accompanies the film.</p><a href="Eden.html">Play the grove ↗</a></dialog>
<section class="wrap block" id="lux" aria-labelledby="vault-title">
<div class="eyebrow">Graphics &nbsp; / &nbsp; 10.8</div>
<h2 id="vault-title">The Sun Vault</h2>
<div class="capture-choice" role="group" aria-label="Choose a graphics comparison">
<button aria-pressed="true" data-pair="light">Lighting</button>
<button aria-pressed="false" data-pair="lux">LUX</button>
<button aria-pressed="false" data-pair="beacon">Beacon</button>
<button aria-pressed="false" data-pair="iris">Iris</button>
</div>
<p id="capture-caption" aria-live="polite">Drag across the floor to reveal the rose window in the marble. Both frames use the same camera in LUX Ultra.</p>
<div class="vault-frame">
<img loading="lazy" width="1440" height="810" src="lux.jpg" alt="Shafts of sunlight through a carved window above three colored lenses">
<img loading="lazy" width="1440" height="810" class="vault-base" src="lux-direct.jpg" alt="Direct lighting in the vault without reflections or shafts of sunlight">
<div class="split-rail" aria-hidden="true"><b>‹ ›</b></div>
<div class="split-labels" aria-hidden="true"><span>Direct</span><span>Full lighting</span></div>
<input type="range" id="reveal" min="0" max="100" value="33" aria-label="Lighting comparison, percentage showing the base image">
</div>
<div class="buttons" id="capture-actions"><a class="button hot" href="Lux.html?quality=ultra">${play}<span>Play LUX Ultra</span></a><a class="button glass" href="Lux.html?renderer=webgpu&amp;quality=ultra">Try WebGPU</a><a class="button glass" href="Lux.html?renderer=cpu">Try CPU mode</a><a class="button glass" href="Lux-offline.html" download="Lux-offline.html">${download}Save offline</a></div>
</section>
<section class="squall" id="storm">
<video muted playsinline loop preload="none" poster="storm.jpg" aria-label="In-engine capture of a flight through the storm"><source src="storm.mp4" type="video/mp4"></video>
<div class="wrap"><div class="eyebrow">EDEN &nbsp; / &nbsp; Storm Run</div><h2>Into the storm.</h2>
<p>Three shields. Seventeen moving hazards. Break through the clouds and chain blue crystals to repair your glider.</p>
<div class="buttons"><a class="button hot" href="Eden.html#storm">${play}Fly Storm Run</a><button id="stormMotion" class="button glass">Play clip</button></div>
<small>In-engine footage &nbsp; / &nbsp; Lightning effects</small></div></section>
<section class="wrap chapters"><div class="eyebrow">Inside EDEN</div><h2>Beyond the gate.</h2>
<div class="chapter-list"><a href="Eden.html#tide"><img loading="lazy" src="tide.jpg" alt="${views[1].alt}"><small>01 &nbsp; / &nbsp; Water race</small><h3>Tidefall</h3><p>Choose your path through the ruins. Pick up a lens or a blue pearl every five seconds to keep your speed bonus.</p></a>
<a href="Eden.html"><img loading="lazy" src="eden-night.jpg" alt="Luminous creatures flying out of the gate"><small>02 &nbsp; / &nbsp; Exploration</small><h3>The flooded grove</h3><p>Follow the compass through the water. Gather three golden seeds to wake the gate and release the sky rays.</p></a>
<a href="Eden.html#flight"><img loading="lazy" src="isles.jpg" alt="The ocean course through the island cliffs"><small>03 &nbsp; / &nbsp; Time trial</small><h3>Flight of the rays</h3><p>Thread 18 rings across 630 meters of open water. Fly through the center to refill your boost. Qualify to race the ghost of your best run.</p></a></div>
<div class="buttons"><a class="button hot" href="Eden.html#tide">${play}Play Tidefall</a><a class="button glass" href="Eden.html">Visit the grove</a><a class="button glass" href="Eden.html#flight">Start flight &nbsp; <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 14L14 2M3 2h11v11"/></svg></a><button class="button glass" id="trailer" aria-haspopup="dialog" aria-label="Watch EDEN film, grove and flight">EDEN film <span><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 14L14 2M3 2h11v11"/></svg></span></button><a class="button glass" href="Eden.html" download>${download} Save offline</a></div></section>
<section class="lumen" id="lumen"><div class="wrap split">
<div><div class="eyebrow">Studio Play &nbsp; / &nbsp; Experimental</div><h2>Lumen</h2>
<p>Guide a moth through a flooded garden. Dodge the sentries and collect every light to open the gate.</p>
<p>Open the same garden in Studio Play. Move a wall, change a patrol and export your version as a single HTML file.</p>
<div class="buttons"><a class="button hot" href="Lumen.html">${play}Play Lumen</a><a class="button glass" href="Play.html">Open Studio Play</a></div>
</div><a href="Lumen.html"><img loading="lazy" decoding="async" width="1440" height="900" src="lumen.jpg" alt="Play Lumen, an overhead view of the moth among stone ruins and lily pads"></a>
</div></section>
<section class="wide beacon" id="beacon"><div class="wrap split"><div><div class="eyebrow">Built with the public SDK</div><h2>Beacon</h2><p>Hop across the archipelago and light all three rings. Watch the rings light up in the water as drones sweep the platforms. Open the source to see the lights, shadows and physics in a single HTML file.</p><div class="buttons"><a href="Beacon.html" class="button hot">${play}Play Beacon</a><a href="${github}/blob/main/examples/Beacon.html" class="button glass">View source</a><a class="button glass" download href="Beacon-offline.html">Save game</a></div></div><a href="Beacon.html"><img loading="lazy" src="beacon.jpg" alt="Play Beacon, a platform game on mechanical islands"></a></div></section>
<section><div class="wrap split"><div><div class="eyebrow">Create with 10.8</div><h2>AG+ Studio</h2><p>Place objects, adjust lights and preview your scene as you work. Take the whole scene with you as a single HTML file.</p><div class="buttons"><a href="Studio.html" class="button hot">Open Studio</a><a href="Workshop.html" class="button glass">GLB Workshop</a></div></div><a href="Studio.html"><img loading="lazy" src="studio.jpg" alt="AG+ Studio scene editor"></a></div></section>
<section class="wrap block" id="demos" tabindex="-1"><div class="eyebrow">Live demos</div><h2>Run it in your browser.</h2>
<p>Take Summit, EDEN, LUX, Beacon and Iris with you in one HTML file. Open it in a browser with WebGL 2 to play all five offline.</p>
<div class="buttons"><a class="button hot" href="AG-Plus-Arcade.html">${play}Open arcade</a><a class="button glass" href="AG-Plus-Arcade.html" download>${download}Save all five</a></div>
<div class="features">
<a href="Lux.html" class="feature"><img loading="lazy" src="lux.jpg" alt="The sun wheel illuminates the interior of a vaulted temple"><small>10.8 · Reflections</small><h3>LUX</h3><p>Align three linked lenses. Switch the lighting on and off as you play.</p></a>
<a href="Summit.html#fly" class="feature"><img loading="lazy" src="summit.jpg" alt="Mountain terrain across a lake"><small>10.8 · Free flight</small><h3>Summit</h3><p>Bank through six gates over a mountain lake. Try the course in heavy rain or take a guided tour.</p></a>
<a href="Manta.html" class="feature"><img loading="lazy" src="manta.jpg" alt="A manta ray gliding through sunbeams"><small>10.5 · Skeletal animation</small><h3>Manta</h3><p>Tap to bank the ray and scatter the shoals. Reveal the 29 joints behind each wingbeat.</p></a>
<a href="mesh-gpu.html" class="feature"><img loading="lazy" src="iris.jpg" alt="Amber and blue blades around a luminous core"><small>10.8 · Interactive physics</small><h3>Iris</h3><p>Send a pulse through a chamber of mirrored spheres. Drag to follow the reflections.</p></a>
<a href="Eden.html#tide" class="feature"><img loading="lazy" src="tide.jpg" alt="Floating lanterns on the water at the observatory"><small>EDEN · Water race</small><h3>EDEN Tidefall</h3><p>Dash past the first pair of lanterns. Watch their reflections move and the ripples spread. Change the sky in Graphics.</p></a>
<a href="Beacon.html" class="feature"><img loading="lazy" src="beacon.jpg" alt="Blue platforms over a violet sea"><small>10.8 · Platformer</small><h3>Beacon</h3><p>Time each jump between drone patrols. Light each beacon to see its glow spill onto the rocks.</p></a>
<a href="Orbit.html" class="feature"><img loading="lazy" src="orbit.jpg" alt="A belt of asteroids in Orbit"><small>WebGPU · Indirect rendering</small><h3>Orbit</h3><p>Dive through 65,536 asteroids. The GPU decides which rocks to draw and how much detail each needs.</p></a>
<a href="Atlas.html" class="feature"><img loading="lazy" src="atlas.jpg" alt="Atlas puzzle board"><small>Blueprint · Playable</small><h3>Atlas</h3><p>Collect stars, slide across ice and push blocks into place. Try three puzzles or request a hint from the solver.</p></a>
<a href="Forge.html" class="feature"><img loading="lazy" src="forge.jpg" alt="Forge source editor and playable preview"><small>Game editor</small><h3>Forge</h3><p>Edit a puzzle, check that it can be solved and export a playable HTML file. All changes stay local.</p></a>
<a href="Solstice.html" class="feature"><img loading="lazy" src="solstice.jpg" alt="An interior lit by bounced sunlight"><small>Progressive path tracing</small><h3>Solstice</h3><p>Change the sun angle and switch indirect light off to see what each bounce adds.</p></a>
<a href="Nova.html" class="feature"><img loading="lazy" src="nova.jpg" alt="Nova star field"><small>WebGPU · WebGL 2 fallback</small><h3>Nova</h3><p>Orbit two galaxies at up to 1,048,576 particles. See which renderer your browser selects.</p></a>
<a href="Meridian.html" class="feature"><img loading="lazy" src="slipstream.jpg" alt="Slipstream flight challenge"><small>WebGL 2 · Playable</small><h3>Meridian</h3><p>Choose Race to fly through 11 gates. Watch your recorded inputs recreate the flight.</p></a>
<a href="Afterlight.html" class="feature"><img loading="lazy" src="city.jpg" alt="A neon waterfront"><small>WebGL 2 · Stress test</small><h3>Afterlight</h3><p>Scale the city to 65,536 buildings. Compare two rendering paths and export your timings.</p></a>
</div></section>
<section class="iris"><div class="wrap"><div class="eyebrow">WebGPU &nbsp; / &nbsp; WebGL 2</div><h2>Inside Iris.</h2><p>Drag to look between spinning rings of metal vanes. Hit Pulse to scatter twelve spheres and watch the light skim across them as they collide.</p><a class="button hot" href="mesh-gpu.html">${play} Launch Iris</a></div></section>
<section class="wide"><div class="wrap split"><div><div class="eyebrow">Developer kit</div><h2>Your first scene.</h2><p>Start with one script and a canvas. Explore the source for an animated field of 512 crystals.</p><div class="buttons"><a class="button hot" href="docs.html">Read the docs</a><a class="button glass" href="crystals.html">Run example</a></div></div><pre><code><em>const</em> draw = AGPlus.createRenderer(canvas)

draw({
  eye: [0, 4, 0],
  yaw: 0, pitch: -0.08,
  fov: 1, time: 0, night: 1,
  instances: [crystals]
})</code></pre></div></section>`,
);
page(
  "benchmarks",
  "Benchmarks • AG+ Engine",
  `
<section class="wrap block intro" id="native-bench"><div class="eyebrow">Native SDK 10.8 / WebGL 2 + WebGPU</div><h1>Benchmarks</h1>
<p>Time 10,000 moving objects in your browser, compare scene updates with Three.js or measure how fast your device can simulate a stack of boxes.</p>
<div class="buttons"><a class="button hot" href="#device-lab">Test this device</a><a class="button glass" href="#physics-test">Test physics</a><a class="button glass" href="#mirror-device">Test reflections</a><a class="button glass" href="#lighting">Lighting</a><a class="button glass" href="#quality">Rendering quality</a><a class="button glass" href="#transforms">Compare engines</a><a class="button glass" href="#skinning">Test skinning</a><a class="button glass" href="#device">Game tests</a></div></section>
<section id="device-lab"></section>
<section class="wide" id="native-device"><div class="wrap split"><div><div class="eyebrow">Your device / 12 seconds</div><h2>One draw call.</h2>
<p>We draw 10,000 boxes at 960 × 540. Each pass animates a different number of boxes, from zero to 100 to all 10,000. Keep the tab visible. WebGL 2 falls back to a CPU-only test when unavailable. WebGPU requires a compatible browser. Results stay on your device.</p>
<div class="buttons"><select id="nativeBackend" aria-label="Renderer"><option value="webgl2">WebGL 2</option><option value="webgpu">WebGPU · experimental</option></select><button class="button hot" id="nativeStart">Run native test</button><a class="button glass" id="nativeSave" download="AG-native-device.json" hidden>Save JSON</a></div>
<p id="nativeInfo" role="status">Each pass has one second of warmup and three seconds of measured frame intervals. Display refresh limits apply.</p></div>
<div><canvas width="960" height="540" id="nativeView" aria-label="Instanced box test"></canvas>
<p class="probe-caption" id="nativeCaption">The engine submits 120,000 triangles per frame. All boxes share geometry and material. Shadows are off.</p></div></div></section>
<script defer src="ag-native.js"></script><script type="module" src="device-lab.js"></script><script defer src="native-device.js"></script>
<section class="wrap block intro" id="skinning"><div class="eyebrow">WebGL 2 / Skeletal animation</div><h2>Move 64 joints.</h2>
<p>The CPU path sends positions and normals for ${skinning.vertices.toLocaleString("en-US")} vertices each time the pose changes. The GPU path uploads joint transforms and deforms the surface in the vertex shader.</p>
<table class="times" aria-label="WebGL 2 skinning uploads per frame"><thead><tr><th>Frame</th><th>CPU</th><th>GPU</th></tr></thead><tbody>${skinRows}</tbody></table>
<div class="explain"><p>The GPU path costs more on the first draw. When all joints moved, GPU skinning reduced uploads by ${(100*(1-animated.gpu.uploadedBytes/animated.cpu.uploadedBytes)).toFixed(2)}%. All four pairs of RGB images matched in Chromium SwiftShader at 256 × 192. Transfer size alone cannot predict frame rate.</p>
<div class="buttons"><a class="button glass" href="native-renderer.json">Frame data</a><a class="button glass" href="${github}/blob/main/benchmarks/native-renderer.py">Verification code</a></div></div>
<h3>Compare on this device</h3>
<p>Run the same mesh at 512 × 288 with WebGL 2. Four passes run in CPU, GPU, GPU, CPU order. Each pass has one second of warmup and two seconds of frame intervals. Display refresh and other activity affect the results. The data stays on your device.</p>
<div class="buttons"><button class="button hot" id="skinStart">Compare skinning</button><a class="button glass" href="#" id="skinSave" download="AG-skinning.json" hidden>Save comparison</a></div>
<p role="status" id="skinInfo"></p><canvas hidden id="skinView" width="512" height="288" aria-label="Animated skinning benchmark"></canvas></section>
<script defer src="native-skin-device.js"></script>
<section class="wrap block intro" id="transforms"><div class="eyebrow">CPU / Scene graph</div><h2>Moving a hierarchy.</h2>
<p>We applied the same edits to ${graph.hierarchy.nodes.toLocaleString("en-US")} nodes in AG+ and Three.js ${graph.versions.three}. We ran five pairs of tests, alternating which AG+ version went first. Each cell shows the median of five run medians in milliseconds. The smaller number is the median of the five 95th percentiles. Lower is faster.</p>
<table class="times native-times" aria-label="CPU update time in milliseconds, median and p95"><thead><tr><th>Edits</th><th>AG+<br>10.5</th><th>AG+<br>10.6</th><th>Three<br>default</th><th>Three<br>selective</th></tr></thead><tbody>${graphRows}</tbody></table>
<div class="explain"><p>AG+ used prebound transforms. Three.js used object references and either updated the entire tree or selected changed branches. Use the selective path to compare updates to a few branches. The data file also includes AG+ lookups by ID.</p>
<p>Node ${graph.versions.node}, ${graph.method.measured} measured frames per workload after ${graph.method.warmup} warmups, rotating test order. We checked every world matrix after each update. AG+ stores float32 transforms. Three.js uses doubles. Rendering and validation of the results are outside the timer.</p>
<div class="buttons"><a class="button glass" href="graph-series.json">All five pairs</a><a class="button glass" href="graph.json">First run samples</a><a class="button glass" href="${github}/blob/main/benchmarks/graph-series.mjs">Run the comparison</a></div></div></section>
<section class="wrap block intro"><div class="eyebrow">Native SDK / WebGL 2 uploads</div><h2>What changes in a frame?</h2>
<p>Of ${native.instances.first.instances.toLocaleString("en-US")} boxes, the camera saw 10,000. AG+ culled the other ${native.instances.first.culled.toLocaleString("en-US")}. One box moved while the camera stayed still.</p>
<table class="times" aria-label="Work submitted per frame"><thead><tr><th>Frame</th><th>Transforms</th><th>Uploads</th><th>Draws</th></tr></thead><tbody>${[
    ["First", "first"],
    ["Unchanged", "idle"],
    ["One edit", "change"],
  ]
    .map(([name, key]) => {
      const row = native.instances[key];
      return `<tr><th scope="row">${name}</th><td>${row.transforms.toLocaleString("en-US")}</td><td>${row.uploadedBytes.toLocaleString("en-US")} B</td><td>${row.drawCalls}</td></tr>`;
    })
    .join("")}</tbody></table>
<div class="explain"><p>Offline Chromium used software WebGL 2. Uploads count mesh and instance payloads. The test checks pixels, forces a context reset and confirms that the restored frame matches. These are work counts. They cannot predict hardware FPS.</p>
<div class="buttons"><a class="button glass" href="native-check.json">Draw counters</a><a class="button glass" href="${github}/blob/main/benchmarks/native-check.py">Verification code</a><a class="button glass" href="eden-mesh.json">Mesh preparation data</a></div></div></section>
<section class="wrap block intro" id="native-gpu"><div class="eyebrow">Experimental WebGPU / Indirect drawing</div><h2>Moving 100 objects.</h2>
<p>We moved 100 scattered boxes outside the camera view. AG+ sent their new transforms to the GPU in a single list. The renderer then checked all ${webgpu.first.gpu.instances.toLocaleString("en-US")} boxes and drew the visible ones in one batch.</p>
<table class="times" aria-label="WebGPU uploads and visible objects"><thead><tr><th>Change</th><th>Uploaded</th><th>Visible</th></tr></thead><tbody>${gpuRows}</tbody></table>
<div class="explain"><p>These are individual frames in a sequence. One box had already moved out of view before the 100 edits. Each visible count matched WebGL 2. WebGPU includes camera and command data in the upload total. The WebGL 2 table excludes uniforms. Both tests use software rendering.</p>
<p>A separate WebGL 2 check used CPU skinning to animate a two-joint GLB with five texture slots. Picking followed the mesh at three poses. Each pose change uploaded ${animation.middle.stats.uploadedBytes} bytes and redrew the shadow. The unchanged pose reused the shadow, and context restoration reproduced the final pixel hash.</p>
<div class="buttons"><a class="button glass" href="native-pipeline.json">WebGPU and animation data</a><a class="button glass" href="${github}/blob/main/benchmarks/native-pipeline.py">Reproduce the checks</a></div></div></section>
<section class="wrap block intro" id="quality"><div class="eyebrow">WebGPU / Geometry</div><h2>How much detail survives?</h2>
<p>We drew 304 spheres from five camera positions at 512 × 288. The GPU picked one of three triangle counts per visible sphere. Across those views submissions fell from ${number(triangles("full"))} to ${number(triangles("lod"))} triangles, a ${savings(triangles("full"),triangles("lod"))} reduction. Both paths selected the same number of objects.</p>
<table class="times native-times" aria-label="Full and adaptive detail triangle counts and RGB error"><thead><tr><th>View</th><th>Full</th><th>Adaptive</th><th>RGB error</th></tr></thead>
<tbody>${detail.captures.map((row,i)=>`<tr><th scope="row">${i+1}</th><td>${number(row.full.triangles)}</td><td>${number(row.lod.triangles)}</td><td>${row.meanRGBError.toFixed(2)}</td></tr>`).join("")}</tbody></table>
<div class="explain"><p>RGB error averages the absolute difference per channel on a 0–255 scale over pixels covered by either image. The farthest view lost the most detail. These Chromium SwiftShader tests measure geometry and pixels. Hardware frame rates remain unmeasured.</p>
<div class="buttons"><a class="button glass" href="native-detail.json">View samples</a><a class="button glass" href="${github}/blob/main/benchmarks/native-detail.py">Reproduce the comparison</a></div></div></section>
<section class="wrap block intro"><div class="eyebrow">WebGL 2 / Image quality</div><h2>Smoother edges.</h2>
<p>Eight frames of temporal antialiasing reduced absolute red-channel error by ${savings(edge("hdrError"),edge("taaError"))} across ${number(edge("n"))} partially covered pixels. We rendered a rectangle at six angles and calculated a separate 256-sample reference per pixel. The baseline was single-sample HDR. This measures still edges. It cannot rule out motion artifacts.</p>
<p>In another check the camera circled terrain split into ${quality.terrain.pages} pages. All ${quality.terrain.path.length} views showed terrain. The streamer reserved at most ${number(quality.terrain.maxBytes)} bytes for decoded meshes out of ${number(quality.terrain.totalBytes)} bytes across all pages. The cap excludes the source files, textures and GPU allocations.</p>
<div class="buttons"><a class="button glass" href="native-quality.json">Frame and page data</a><a class="button glass" href="${github}/blob/main/benchmarks/native-quality.py">Verification code</a></div></section>
<section class="wrap block intro" id="lighting">
<div class="eyebrow">Lighting / LUX</div><h2>What the mirror costs.</h2>
<p>In a paused LUX scene, the camera takes eight samples to smooth the image. Both renderers capture the reflected room once, then reuse it for the other seven samples. The main camera still draws every frame. Move the camera or turn a lens and the mirror updates.</p>
<table class="times native-times" aria-label="Mirror work across eight stationary samples in LUX Ultra"><thead><tr><th>Renderer</th><th>Mirror<br>bytes</th><th>First pass<br>triangles</th><th>Later<br>draws</th><th>Reused</th></tr></thead>
<tbody>${[[vaultGL,"WebGL 2","512 × 288"],[vaultGPU,"WebGPU","328 × 536"]].map(([r,api,res]) => {
const m = r.ultraMirror;
if (m.captures !== 1 || m.reuses !== 7 || !r.ultra.reflectionReused || r.ultra.reflectionDrawCalls) throw Error("Review LUX capture counts");
return `<tr><th scope="row">${api}<br>${res}</th><td>${number(r.ultra.reflectionBytes)}</td><td>${number(m.triangles)}</td><td>${r.ultra.reflectionDrawCalls}</td><td>${m.reuses} / 8</td></tr>`;
}).join("")}</tbody></table>
<p>Ultra uses a full-resolution mirror, 4,096 × 4,096 sun shadows and 32 atmospheric samples per ray. Chromium used software graphics in both runs. The portrait viewport simulates a phone layout.</p>
<h3 id="lux-timing">How much time did reuse save?</h3>
<p>We replayed the same eight samples at standard desktop quality, with reuse off and on. Each number is the median total for four runs at 384 × 240. Every corresponding frame matched pixel for pixel within each renderer.</p>
<table class="times native-times" aria-label="Median time to draw and read back eight LUX frames"><thead><tr><th>Renderer</th><th>Redraw</th><th>Reuse</th><th>Time saved</th></tr></thead><tbody>${reuseRows}</tbody></table>
<p>Chromium used SwiftShader. We timed each draw through the full pixel readback, including the first capture. Page setup, waiting between frames and image hashing are excluded. These timings cover a stationary camera. A moving camera needs fresh reflections.</p>
<div class="buttons"><a class="button glass" href="lux-reuse.json">Timings and hashes</a><a class="button glass" href="${github}/blob/main/benchmarks/lux-reuse.py">Test code</a></div>
<h3>Off-camera objects</h3>
<p>In a separate stress test, most objects sat underwater or outside the mirror’s field of view. The first capture went from ${number(mirrorRuns[0].previous[0].triangles)} reflected triangles in 10.7 to ${number(mirrorRuns[0].current[0].triangles)} in 10.8. The full image matched 10.7 pixel for pixel in all six frames on each backend. This measures submitted geometry. Use the device test below for frame intervals.</p>
<p>LUX builds its indirect lighting grid from ${number(vaultGL.initial.triangles)} triangles. Light spreads through ${number(vaultGL.initial.cells)} cells over ${vaultGL.initial.iterations} iterations. Each change uploads ${number(vaultGL.initial.bytes)} bytes. The CPU fallback draws ${number(vaultCPU.standard.triangles)} triangles with simpler materials and no mirror. All three paths completed the puzzle.</p>
<div class="buttons"><a class="button glass" href="/#lux">Compare captures</a><a class="button glass" href="lux-check.json">Lighting checks</a><a class="button glass" href="reflection-load.json">Pixel hashes</a><a class="button glass" href="${github}/blob/main/test/reflection.test.js">Reflection test</a><a class="button glass" href="${github}/blob/main/test/illumination-render.test.js">Lighting test</a></div></section>
<section class="wide" id="mirror-device"><div class="wrap split"><div>
<div class="eyebrow">Your device / Planar reflections</div><h2>Can the mirror skip a frame?</h2>
<p>Compare redrawing the mirror with reusing its last image. First the scene holds still. Then a moving sphere forces a fresh reflection every frame. Both tests repeat in reverse order.</p>
<div class="buttons"><select id="mirrorBackend" aria-label="Mirror renderer"><option value="webgl2">WebGL 2</option><option value="webgpu">WebGPU</option></select><button class="button hot" id="mirrorStart">Compare mirrors</button><a class="button glass" id="mirrorSave" hidden download="AG-mirror.json">Save JSON</a></div>
<p class="probe-caption" id="mirrorInfo" role="status">Keep this tab visible for 544 frames. Results stay on this device.</p></div>
<div><canvas id="mirrorView" width="640" height="360" style="width:100%;height:auto;border-radius:10px" hidden aria-label="Gold sphere moving above a mirrored floor between blue columns"></canvas>
<p class="probe-caption">Each pass draws at 640 × 360 with a 320 × 180 mirror. We record the first frame separately, warm up for seven more and measure 60 frame intervals. Intervals include display scheduling and do not measure GPU time.</p></div></div>
<div class="wrap" id="mirrorResults" hidden><table class="times native-times" aria-label="Mirror frame intervals in milliseconds and total steady mirror triangles"><thead><tr><th>Scene<br>Cache</th><th>First<br>ms</th><th>Median<br>ms</th><th>p95<br>ms</th><th>Mirror<br>triangles</th></tr></thead><tbody id="mirrorRows"></tbody></table>
<p>First shows both initial frame intervals, after renderer setup. Median, p95 and total mirror triangles cover the 120 measured frames per row. Matching intervals can reflect the display’s refresh limit.</p></div></section>
<script defer src="mirror-device.js"></script>
<section class="wrap block intro" id="picking"><div class="eyebrow">CPU / Picking</div><h2>Find the first hit.</h2>
<p>We fired ${number(picking.batchSize)} rays at each scene. Both versions returned identical hit records, including misses. The first click starts the search index. Both builds expand branches as rays reach them. The picking code is unchanged in this release. The next columns time full batches after warmup.</p>
<table class="times native-times" aria-label="Median CPU time in milliseconds for first pick and warm batches"><thead><tr><th>Scene</th><th>First<br>10.7 / 10.8</th><th>Batch<br>10.7</th><th>Batch<br>10.8</th></tr></thead>
<tbody>${Object.entries(picking.summary).map(([key,{baseline:b,current:c}])=>`<tr><th scope="row">${pickNames[key]}</th><td>${b.firstMs.toFixed(2)} / ${c.firstMs.toFixed(2)}</td><td>${b.batchMs.toFixed(2)}</td><td>${c.batchMs.toFixed(2)}</td></tr>`).join("")}</tbody></table>
<p>Milliseconds in Node ${picking.node}. Five pairs of fresh processes alternated the order. First picks show the median of five timings. Batches show the median of five run medians, each with ${picking.samples} samples after ${picking.warmups} warmups.</p>
<div class="buttons"><a class="button glass" href="pick-series.json">Ray timings and hashes</a><a class="button glass" href="${github}/blob/main/benchmarks/pick-series.mjs">Run the test</a></div></section>
<section class="wrap block intro" id="contacts"><div class="eyebrow">Simulation / Rigid bodies</div><h2>The cost of contact.</h2>
<p>We kept all boxes awake and solved the same five-high stacks in both releases. Each cell shows median CPU milliseconds per physics tick above the 95th percentile. Lower is faster.</p>
<table class="times native-times" aria-label="Active box solver CPU time in milliseconds"><thead><tr><th>Boxes</th><th>10.5</th><th>10.6</th><th>Change</th></tr></thead>
<tbody>${contactSeries.summary.map(({count,prior,current})=>`<tr><th scope="row">${number(count)}</th>${[prior,current].map(r=>`<td>${r.median.toFixed(2)}<br><small>${r.p95.toFixed(2)}</small></td>`).join("")}<td>${(100*(current.median/prior.median-1)).toFixed(1)}%</td></tr>`).join("")}</tbody></table>
<p>Three pairs of fresh Node processes alternated order. Each ran ${contactSeries.samples} measured ticks after ${contactSeries.warmup} warmups. Both versions produced identical final body states and contacts. A separate replay compared ${number(contactSeries.check.steps)} step calls, including ${contactSeries.check.expectedFailures} intentional failures to check rollback.</p>
<div class="buttons"><a class="button glass" href="rigid-series.json">Paired measurements</a><a class="button glass" href="${github}/blob/main/benchmarks/rigid-series.mjs">Run the comparison</a></div>
<h3>Scale to 10,000 boxes</h3>
<p>One Node process simulated boxes separated in space and stacked five high. The table shows median milliseconds per tick. A 120 Hz tick allows 8.33 ms for all work. Large stacks still exceed that budget.</p>
<table class="times native-times" aria-label="Rigid body compute time in milliseconds"><thead><tr><th>Boxes</th><th>Separated</th><th>Stacked</th><th>Ticks</th></tr></thead>
<tbody>${rigid.rows.filter((_,i)=>i%2===0).map((r,i)=>`<tr><th scope="row">${number(r.dynamicBoxes)}</th><td>${r.medianMs.toFixed(2)}</td><td>${rigid.rows[2*i+1].medianMs.toFixed(2)}</td><td>${r.samples}</td></tr>`).join("")}</tbody></table>
<div class="buttons"><a class="button glass" href="rigid-world.json">Simulation measurements</a><a class="button glass" href="${github}/blob/main/benchmarks/rigid-world.mjs">Test code</a></div>
<!-- rigid-device -->
<div id="physics-test">
<h3>Test your device</h3>
<p>Stack boxes five high, wait for them to settle, then push one box upward. The test runs in a background worker on this device. It measures CPU physics time without rendering. Your results stay in the browser.</p>
<div class="buttons"><select id="rigidCount" aria-label="Boxes to simulate"><option value="100">100 boxes</option><option value="1000">1,000 boxes</option></select><button class="button hot" id="rigidStart">Run physics</button><a class="button glass" id="rigidSave" hidden download="AG-physics.json">Save JSON</a></div>
<p id="rigidInfo" role="status">Each phase records 40 ticks. At 120 Hz each tick has an 8.33 ms budget.</p>
<table hidden class="times native-times" id="rigidResult" aria-label="Your device physics test"><thead><tr><th>Phase</th><th>Median</th><th>p95</th><th>Over budget</th></tr></thead><tbody></tbody></table>
</div><script defer src="rigid-device.js"></script>
<!-- rigid-device -->
<h3 id="sleep">Wake one stack.</h3>
<p>What happens once the boxes settle? We ran the same towers with sleep off and on. We then pushed one top box upward. Its five-box stack woke up. Every other stack stayed asleep.</p>
<table class="times native-times" aria-label="Median physics time per tick in milliseconds"><thead><tr><th>Boxes</th><th>Sleep off</th><th>All asleep</th><th>After impact</th></tr></thead>
<tbody>${islands.rows.map(r=>`<tr><th scope="row">${number(r.dynamicBoxes)}</th><td>${r.awake.medianMs.toFixed(2)}</td><td>${r.sleeping.medianMs < .001 ? "&lt;0.001" : r.sleeping.medianMs.toFixed(3)}</td><td>${r.afterHit.medianMs.toFixed(2)}</td></tr>`).join("")}</tbody></table>
<p>Median CPU milliseconds per 120 Hz tick across ${islands.samples} steps after ${islands.warmup} warmup steps in Node ${islands.node}. The idle case skips the solver. The impact column covers the next ${islands.samples} ticks. No rendering is included. Sleep is optional and disabled by default.</p>
<div class="buttons"><a class="button glass" href="rigid-islands.json">All tick timings</a><a class="button glass" href="${github}/blob/main/benchmarks/rigid-islands.mjs">Run the test</a></div></section>
<section class="wrap block intro" id="meridian-current"><div class="eyebrow">Meridian / Three.js ${meridian.threeVersion}</div><h2>Matching every pixel.</h2>
<p>Meridian uses AG+’s landscape renderer, separate from the native material pipeline. We compared it with two Three.js configurations using the same geometry, shaders and camera paths. All ${meridian.rows.length * 2 * meridian.methodology.framesPerScenario} measured frames passed image and geometry checks.</p>
<table class="times native-times" aria-label="Meridian sample time in milliseconds, typical mean and p95"><thead><tr><th>Renderer</th><th>Moving</th><th>Fixed</th></tr></thead><tbody>${renderRows}</tbody></table>
<div class="explain"><p>Milliseconds including a blocking pixel readback at 512 × 288 on Chromium SwiftShader. Each cell shows the median of six trial means above the median of six p95s. Lower is faster. In the moving view AG+ finished ahead of Three.js batches in ${meridian.paired["Three batch"].moving.agWins} of six trials and separate meshes in ${meridian.paired["Three meshes"].moving.agWins} of six. The fixed camera reuses cached work. An <a href="${github}/blob/d4c002db8bc7c488c6252f44cbf54beeb86baa3d/benchmarks/meridian-current.json">earlier run</a> put Three.js ahead in both columns. Differences this small can change between runs. It cannot estimate display FPS or rank the native HDR and WebGPU renderers.</p>
<div class="buttons"><a class="button glass" href="meridian-current.json">Rendering samples</a><a class="button glass" href="${github}/blob/main/benchmarks/compare3d.py">Test code</a><a class="button glass" href="#compare">Archived 2D comparisons</a></div></div></section>
<section class="wide" id="device" tabindex="-1"><div class="wrap split"><div><div class="eyebrow">Current build / EDEN</div><h2>Test your browser.</h2>
<p>Keep this tab visible for three six-second runs at 960 × 540. Each scene warms up for two seconds. We measure browser frame intervals after warmup. Your screen refresh rate can limit FPS. Results stay on your device.</p>
<div class="buttons"><button class="button hot" id="deviceStart">Run on this device</button><a class="button glass" download="EDEN-device.json" hidden id="deviceData">Save JSON</a></div>
<p id="deviceInfo" role="status"></p></div><div id="deviceView"><img loading="lazy" src="flight.jpg" alt="An ocean checkpoint"></div></div></section>
<section class="wrap block intro" id="tidefall"><div class="eyebrow">EDEN / Visibility</div><h2>Fewer triangles. Same image.</h2>
<p>The renderer skips geometry outside the camera and its reflection. All ${visibility.views.length} test views matched the full scene pixel for pixel in Chromium at ${visibility.viewport.join(" × ")}.</p>
<table class="times" aria-label="Triangles submitted across all test views"><thead><tr><th>Scene</th><th>Reference</th><th>Current</th><th>Saved</th></tr></thead><tbody>${counts}</tbody></table>
<div class="explain"><p>Totals include the main and reflection passes. For the grove and flight, we swapped in the visibility code from commit 66ea3b5 and checked two views each. The Tidefall reference draws the entire scene in all nine views. These counts measure work sent to the GPU. Frame time depends on the rest of the renderer too.</p>
<div class="buttons"><a class="button glass" href="tide-cull.json">Counts and pixel hashes</a><a class="button glass" href="tide-check.json">Route tests</a><a class="button glass" href="${github}/blob/main/benchmarks/tide-cull.mjs">Method</a></div></div></section>
<section class="wrap block intro"><div class="eyebrow">EDEN / Balanced</div><h2>Draw time.</h2>
<p>We replayed ${current.pairsPerScene} camera positions per scene in the archived EDEN build and 10.8. The newer build renders a different sky and additional weather effects. This comparison includes those costs. The table shows median draw time including a full pixel readback, using Chromium and SwiftShader software rendering at ${current.viewport.join(" × ")}. Lower times are better.</p>
<table class="times" aria-label="EDEN paired draw time"><thead><tr><th>Scene</th><th>Prior</th><th>Current</th><th>Speedup</th></tr></thead><tbody>${timingTable([current])}</tbody></table>
<div class="explain"><p>Resampling the same camera pairs 10,000 times gave a middle 95% range of ${ranges[0]} for the grove and ${ranges[1]} for flight. A range spanning 1× leaves the direction uncertain. The grove took longer. The direction for flight was uncertain. This single software run excludes simulation, display scheduling and the water race.</p>
<div class="buttons"><a class="button glass" href="tide-balanced.json">Paired samples</a><a href="${github}/tree/${current.baselineCommit}" class="button glass">Prior source</a><a href="${github}/blob/main/benchmarks/eden-speed.py" class="button glass">Method</a><a href="${github}/blob/main/benchmarks/tide-analysis.py" class="button glass">Analysis</a></div></div>
</section>
<section class="wrap block intro"><div class="eyebrow">10.0 archive / EDEN</div><h2>Earlier results.</h2><p>These historical results compare the original 10.0 and 4.5 releases across ${speed.pairsPerScene} identical views per scene. They cover the grove and first half of the classic race. Storm Run and later fixes are excluded. Values below 1× indicate a slowdown. Fast uses each release’s Performance preset.</p>
<div class="buttons"><a class="button hot" href="#device">Test the current build</a><a href="${github}/tree/b9ef045b39d451db8a1cfebeac6ad3bbff166e05" class="button glass">Original 10.0 source</a></div>
<table class="times" aria-label="Historical EDEN draw times"><thead><tr><th>Scene</th><th>4.5</th><th>10.0</th><th>Speedup</th></tr></thead><tbody>${timingTable([normal, speed])}</tbody></table>
<div class="explain"><p>Median draw time with pixel readback at 320 × 180 on Chromium SwiftShader. Performance mode simplifies shading and cloud detail in 10.0. Average color error is ${speed.summary.grove.meanAbsoluteRGB.toFixed(2)} in the grove and ${speed.summary.flight.meanAbsoluteRGB.toFixed(2)} in flight on a 0–255 scale. Timing varies across runs.</p>
<div class="buttons"><a href="eden-balanced10.json" class="button glass">Balanced</a><a href="eden-speed10.json" class="button glass">Fast</a><a href="${github}/blob/b9ef045b39d451db8a1cfebeac6ad3bbff166e05/benchmarks/eden-speed.py" class="button glass">Method</a></div></div>
</section>
<section class="wrap split" id="lumen-test"><div><div class="eyebrow">Device test / Lumen</div><h2>How smooth is the flight?</h2>
<p>Run a 20-second sample or a 20-minute endurance test. Lumen follows a fixed route as your browser records frame intervals and stalls over 50 ms. Keep the tab in focus. Download the raw results locally.</p></div>
<div><p>These intervals include browser and display scheduling. Hardware, power settings, screen size and refresh rate all affect the result.</p>
<p>Our 20-second software-rendered Chromium sample at ${probe.buffer.join(" × ")} was slow. The median interval was ${probe.summary.p50Ms.toFixed(1)} ms, with a 95th percentile of ${probe.summary.p95Ms.toFixed(1)} ms. <a href="lumen-software.json">Inspect the ${probe.summary.intervals} intervals</a>.</p><div class="buttons"><a class="button hot" href="PlayProbe.html">Test this device</a><a class="button glass" href="${github}/blob/main/play/MEASURE.md">View method</a></div></div></section>
<section class="wrap split" id="correctness"><div><div class="eyebrow">Studio Play / Correctness</div><h2>Collision and play tests</h2>
<p>Compare circle movement against an independent calculation in 100,000 single-box cases. Another 100,000 cases exercise game inputs, scenes and saves. The browser tests cover the playable build.</p></div>
<div class="buttons"><a class="button glass" href="contact-review.json">Collision results</a><a class="button glass" href="adventure-stress.json">Simulation results</a><a class="button glass" href="play-check.json">Browser results</a><a class="button glass" href="${github}/blob/main/ENGINE-PLAN.md">Engine plan</a></div></section>
<section class="wide"><div class="wrap split"><div><div class="eyebrow">10.0 archive / Orbit</div><h2>Inside the belt.</h2><p>The GPU kept ${orbit.culled.submitted.toLocaleString("en-US")} of 65,536 asteroids in view. Automatic detail reduced triangle submissions from 3,605,880 to 315,656 in that view. This measures geometry work. Frame time depends on your device.</p><div class="buttons"><a class="button hot" href="Orbit.html">Open Orbit</a><a class="button glass" href="orbit-check.json">Draw counts</a></div></div><img loading="lazy" src="orbit.jpg" alt="Orbit on WebGPU"></div></section>
<section class="wrap split"><div><div class="eyebrow">10.0 archive / Image checks</div><h2>Frame by frame.</h2><p>Six desktop and portrait views of the original race and grove were compared with 4.5 at standard quality. Minimum structural similarity was ${visual.minSSIM.toFixed(4)} out of 1. These checks cover the original lighting only.</p><div class="buttons"><a href="eden-visual.jpg" class="button hot">Compare frames</a><a href="eden-visual.json" class="button glass">Metrics</a></div></div><img loading="lazy" src="eden-night.jpg" alt="Charged gate in EDEN"></section>

<section class="wrap block intro" id="compare"><div class="eyebrow">4.0 archive / 2D</div><h2>Engine comparison</h2><p>Compare AG+, Three.js, Babylon.js and PlayCanvas in three 2D tests. Lower frame times are better. These tests use Chromium with SwiftShader software rendering. Small differences can fall within run-to-run variation.</p>
<div class="toolbar"><label>Workload<select id="scene"></select></label><div class="switch" aria-label="Timing metric"><button id="mean" aria-pressed="true">Mean</button><button id="tail" aria-pressed="false">95th percentile</button></div></div>
<div id="chart" aria-live="polite">Loading measurements…</div>
<div class="explain"><p id="notes"></p><div class="buttons"><a class="button glass" id="raw" download>Raw JSON</a><a class="button glass" id="method">Methodology</a></div></div>
</section>
<section class="wide"><div class="wrap split"><div><div class="eyebrow">10.0 archive / EDEN</div><h2>Flight test.</h2><p>In ${trials.scenarios.toLocaleString("en-US")} paired simulations, the scripted pilot averaged ${trials.steered[0]} rings against ${trials.neutral[0].toFixed(2)} for zero steering with matched boost. Input rates ranged from 30 to 240 Hz.</p><p>In a separate browser run, our scripted pilot crossed all 18 rings in 19.33 seconds and earned 14,067 points. With steering and boost left idle, the same assist system reached 7 rings and earned 2,379 points. Times use the simulation clock. Chromium also checked replay and simultaneous touch input.</p><div class="buttons"><a class="button glass" href="scenarios.json">Simulations</a><a class="button glass" href="eden-check.json">Browser run</a><a class="button glass" href="${github}/blob/main/eden/verify.py">Test script</a></div></div><div><img src="isles.jpg" alt="Island course" loading="lazy"></div></div></section>
<section class="wide"><div class="wrap split"><div><div class="eyebrow">Summit / Terrain streaming</div><h2>Terrain in memory.</h2><p>Summit loaded ${lastStop.loaded} tiles and evicted ${lastStop.evicted} across four stops. The cache held up to ${lastStop.capacity} meshes using ${(lastStop.bufferBytes/1048576).toFixed(2)} MiB, plus a ${(lastStop.textureBytes/1048576).toFixed(2)} MiB texture array. This excludes shared indices, render targets and driver overhead.</p><div class="buttons"><a class="button glass" href="summit10.json">10.0 flight data</a><a class="button glass" href="summit-current.json">10.8 flight data</a><a class="button glass" href="Summit.html#fly">Fly Summit</a></div></div><img loading="lazy" src="aurora.jpg" alt="Moonrise over the mountains"></div></section>
<section class="wrap split"><div><div class="eyebrow">Forge / Solver test</div><h2>From seed to game.</h2><p>Of 20,000 randomly generated boards, ${puzzles.solved.toLocaleString("en-US")} had solutions. We replayed and reversed each solution. The eight longest became Vaults, a playable challenge pack.</p><div class="buttons"><a href="Vaults.html" class="button hot">Play Vaults</a><a href="puzzles.json" class="button glass">Results</a></div></div><img loading="lazy" src="atlas.jpg" alt="Puzzle grid"></section>
<section class="wide"><div class="wrap split"><div><div class="eyebrow">Local test</div><h2>Test your own device.</h2><p>Afterlight checks 12 views for identical pixels before comparing full and paged rendering. Choose Benchmark in the demo and keep the tab active.</p><a href="Afterlight.html" class="button hot">${play} Launch Afterlight</a></div><img src="city.jpg" alt="Afterlight skyline"></div></section>`,
);
page(
  "docs",
  "Getting started • AG+ Engine",
  `
<section class="wrap block intro docsbody" id="native"><div class="eyebrow">Native SDK / JavaScript + TypeScript</div><h1>Getting started</h1>
<p>Save ag-native.js beside an HTML file, paste this example and open it in a WebGL 2 browser. Three objects share one mesh and render in one draw call.</p>
<div class="buttons"><a href="ag-native.js" download class="button hot">${download} Native SDK</a><a href="${github}/blob/main/docs/native.md" class="button glass">Developer guide</a><a href="benchmarks.html#native-device" class="button glass">Test performance</a></div>
<div class="sample"><button id="copy">Copy code</button><pre><code id="snippet">&lt;canvas width="800" height="450"&gt;&lt;/canvas&gt;
&lt;script src="ag-native.js"&gt;&lt;/script&gt;
&lt;script&gt;
const { createEngine, boxGeometry } = AGPlus
const app = createEngine({canvas: document.querySelector("canvas")})
const mesh = boxGeometry()
for (const x of [-1.3, 0, 1.3]) {
  app.scene.add({id: String(x), mesh, position: [x, 0, 0]})
}
console.log(app.draw())
&lt;/script&gt;</code></pre></div>
<h2>Build offline.</h2>
<p>Clone the repository. These commands build the dependency-free native package, validate a scene and export a single HTML file. Use a fresh filename each time you export.</p>
<pre class="play-command"><code>npm ci
npm run build
npm run pack:native
node tools/native.mjs init scene.json
node tools/native.mjs check scene.json
node tools/native.mjs pack scene.json scene.html</code></pre>
<p>Import <code>ag-plus-engine/native</code> from the full package. The smaller local archive exposes <code>ag-plus-native</code>. Both include typed scene editing, fixed-step replay, triangle picking, world streaming and collision.</p>
<h2>Fly over terrain.</h2>
<p>Build a flight controller with <code>createFlightMotor</code>. Pass it your terrain height function to keep a glider above the ground. <code>createWeatherCycle</code> drives clouds and rainfall from simulation time. <code>createFrameGovernor</code> adjusts rendering resolution as frame intervals change.</p>
<div class="buttons"><a class="button hot" href="Summit.html#fly">Fly Summit</a><a class="button glass" href="${github}/blob/main/docs/alpine.md">Read the guide</a><a class="button glass" href="ag-plus-native-10.8.0.tgz" download>${download}Native SDK 10.8</a></div>
<h2>Animate a model.</h2>
<p>When browser graphics APIs are unavailable, the <a href="${github}/blob/main/docs/software-stage.md">optional software renderer</a> draws the same scene into a 2D canvas. <a href="ag-software.js" download>Get the CPU script</a>.</p>
<p>For a mirror or a lake, set <code>hdr: { taa: true, occlusion: 0.8 }</code> and <code>reflection: { height: 0, scale: 0.5, cache: true }</code> on the stage. Use <code>shadowSize</code> to adjust the sun shadow map. <a href="${github}/blob/main/docs/reflections.md">Read the reflection guide</a>.</p>
<p>For shadowed sun shafts, enable <code>shadows</code> and set <code>atmosphere</code> on either stage. To spread light from surfaces, create an irradiance volume, update it with the scene and lights, and pass it to the stage. <a href="${github}/blob/main/docs/illumination.md">See the lighting guide</a> or <a href="Lux.html">play LUX</a>.</p>
<p>Import a self-contained GLB with up to four joint influences per vertex. Blend between clips and pick the deformed surface. WebGL 2 uses GPU skinning by default and supports cutouts and sorted alpha blending. Geometry queries can still read the current pose on the CPU. Animate up to 64 dense morph targets per mesh. Meshes combining morph targets and skinning deform on the CPU.</p>
<div class="buttons"><a href="${github}/blob/main/docs/model.md" class="button glass">GLB support</a><a href="${github}/blob/main/docs/animation.md" class="button glass">Play and blend clips</a><a href="${github}/blob/main/docs/skin.md" class="button glass">Skeletal animation</a></div>
<h2>Light the scene.</h2>
<p>Use up to 16 point, spot or directional lights. Bake a panorama into diffuse lighting and rough reflections. Enable HDR for linear blending, exposure and bloom. Set <code>hdr.taa</code> to true to smooth edges across frames. Call <code>app.resetHistory()</code> after camera cuts.</p>
<pre class="play-command"><code>const model = await AGPlus.loadModel(buffer)
const app = AGPlus.createEngine({
  canvas, scene: model.scene, lights: model.lights,
  camera: AGPlus.fitCamera(model.scene),
  graphics: { shadows: true, hdr: { bloom: 0.12 } }
})
app.draw()</code></pre>
<div class="buttons"><a href="${github}/blob/main/docs/lights.md" class="button glass">Dynamic lights</a><a href="${github}/blob/main/docs/environment.md" class="button glass">Environment maps</a><a href="${github}/blob/main/docs/stage.md" class="button glass">HDR and temporal AA</a></div>
<h2>Choose mesh detail.</h2>
<p>Bake a heightfield into a hierarchy of binary pages. GeometryPages loads the detail the camera needs, keeps coarser geometry visible during refinement and limits decoded bytes. Use a stable collision mesh for gameplay.</p>
<div class="buttons"><a href="${github}/blob/main/docs/page-baker.md" class="button glass">Bake terrain</a><a href="${github}/blob/main/docs/geometry-pages.md" class="button glass">Stream pages</a><a href="benchmarks.html#quality" class="button glass">Quality tests</a></div>
<h2>Simulate contact.</h2>
<p>RigidWorld handles angular motion, friction, impulses and distance joints between spheres and boxes. Enable <code>new AGPlus.RigidWorld({sleep:true})</code> to skip resting groups until disturbed. Check the substep limit for fast-moving objects. The discrete solver can still miss contacts.</p>
<div class="buttons"><a href="${github}/blob/main/docs/rigid-world.md" class="button glass">Rigid body guide</a></div>
<h2>Stream scene chunks.</h2>
<p>Load nearby static models under a memory budget. Move a character capsule up steps and across slopes, or simulate small groups of spheres with gravity, friction and bounce. Refresh the collision mesh when the set of loaded chunks changes.</p>
<div class="buttons"><a href="${github}/blob/main/docs/world-stream.md" class="button glass">World streaming</a><a href="${github}/blob/main/docs/terrain-collision.md" class="button glass">Terrain collision</a><a href="${github}/blob/main/docs/sphere-world.md" class="button glass">Dynamic spheres</a></div>
<h2>Try WebGPU.</h2>
<p>Use <code>await AGPlus.createGPUEngine({canvas, scene})</code> on a fresh canvas for compute culling and indirect drawing. This experimental path supports GPU skinning, up to 16 lights, mipmaps, alpha testing and GPU selection of alternate index lists. Both paths support sun shadows, environment maps, HDR and bloom. Both also support temporally smoothed edges and back-to-front transparency. Overlapping transparent triangles can still sort incorrectly.</p>
<div class="buttons"><a href="${github}/blob/main/docs/gpu-stage.md" class="button glass">WebGPU guide</a><a href="benchmarks.html#native-gpu" class="button glass">Upload measurements</a></div>
<h2>API reference.</h2>
<div class="buttons"><a href="${github}/tree/main/docs" class="button glass">Module guides</a><a href="ag-plus.js" download class="button glass">Full SDK</a><a href="${github}/blob/main/SDK.md" class="button glass">Classic API</a></div>
<h2 id="studio-play">Edit Lumen in Studio Play.</h2>
<p>Open the experimental editor in a desktop browser with WebGL 2. Studio Play and Lumen render through the separate AG+ PlayCanvas adapter. Drag a light to a new spot and choose Play to test the route.</p>
<p>Fly with WASD or the arrow keys and press Space to dash. On a touchscreen, drag to steer and tap Dash. Collect every light, then enter the gate.</p>
<p>Choose Save JSON to keep an editable project. Choose Export game for a standalone HTML file you can play offline.</p>
<div class="buttons"><a class="button hot" href="Play.html">Open Studio Play</a><a class="button glass" href="Lumen.html">Play Lumen</a><a class="button glass" href="${github}/tree/main/play">Project source</a></div>
<h3>Replay the garden from the command line</h3>
<p>From the repository root, install the dependencies with npm ci. This command validates the starter project, replays the recorded inputs and writes a new HTML file. Use an unused output filename.</p>
<pre class="play-command"><code>node tools/adventure.mjs play/lumen.json --replay play/route.json --out garden.html</code></pre>
<h2>Explore a working game.</h2><p>Beacon uses the public SDK for a 3D platformer. Read the game source and compare it with the playable version.</p><div class="buttons"><a class="button hot" href="Beacon.html">Play Beacon</a><a class="button glass" href="${github}/blob/main/examples/Beacon.html">Game source</a></div>
<h2>Load a textured scene.</h2><p>Workshop uses the separate PlayCanvas adapter to load a textured GLB. For raw triangle geometry, Helix demonstrates streaming several levels of detail.</p><div class="buttons"><a class="button hot" href="Workshop.html">Open Workshop</a><a class="button glass" href="Helix.html">Open Helix</a><a class="button glass" href="${github}/tree/main/scene-app">Adapter source</a></div>
<h2>Build a puzzle in Forge.</h2><p>Open the editor, change the map and run the solver. Download a complete game or share the JSON with a coding assistant. Each puzzle must have a solution before export.</p><div class="buttons"><a class="button hot" href="Forge.html">Open Forge</a><a class="button glass" href="vaults.json" download>Vaults JSON</a><a class="button glass" href="${github}/tree/main/blueprints">Format guide</a></div><h2>Start with a playable game.</h2><p>Steer across three lanes and collect five crystals. The starter includes touch controls, a fixed time step and a repeatable input test. Give your coding agent the guide to modify the game.</p><div class="buttons"><a href="game.html" class="button hot">Play Gold Rush</a><a href="llms.txt" class="button glass">Agent guide</a><a href="${github}/blob/main/examples/game.html" class="button glass">Source</a></div><h2>Choose a renderer.</h2><p>The built-in water and sky environment uses WebGL 2. The WebGPU mesh and particle renderers are separate entry points. For WebGPU examples use HTTPS or localhost.</p>
<div class="buttons"><a href="crystals.html" class="button glass">WebGL 2 crystals</a><a href="mesh-gpu.html" class="button glass">WebGPU meshes</a><a href="Nova.html" class="button glass">Nova particles</a></div></section>`,
);
for (const name of ["site.js", "site.css", "mark.svg"])
  copyFileSync("web/" + name, join(dir, name));
