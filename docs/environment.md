# Image-based lighting in WebGL 2

Use a single distant panorama to light all surfaces. This example makes a cool sky, warm ground and one bright window. Look for a sharp reflection on polished metal and broad illumination on matte surfaces.

```js
import { bakeEnvironment, createStage, Scene, sphereGeometry } from "../src/native.js";

const width = 64, height = 32;
const data = new Float32Array(width * height * 3);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const windowLight = x >= 44 && x < 51 && y >= 7 && y < 14;
    const sky = y < height / 2;
    const rgb = windowLight ? [14, 12, 9] : sky ? [0.4, 0.7, 1.1] : [0.2, 0.1, 0.05];
    data.set(rgb, 3 * (y * width + x));
  }
}
const environment = bakeEnvironment({ width, height, data });
const stage = createStage(document.querySelector("canvas"), { environment, ambient: 1 });
const scene = new Scene();
const mesh = sphereGeometry();
for (const [i, roughness] of [0.08, 0.4, 0.95].entries()) {
  scene.add({
    id: String(i), mesh, position: [(i - 1) * 2.1, 0, 0],
    material: { color: [0.8, 0.7, 0.55], metallic: 1, roughness },
  });
}
stage.draw(scene, { eye: [0, 0, 8] });
```

The stage replaces its analytic ambient term with the baked lighting. Material occlusion and `ambient` scale this contribution. Direct light, emission and the visible background remain independent. The panorama has no local parallax or scene visibility.

## Source and cost

Provide a decoded equirectangular image with positive integer dimensions and exactly `width * height * 3` linear RGB channels in a `Float32Array`. Each channel must be finite and in [0, 65504]. Decode files and convert sRGB to linear before baking. Row zero faces north (+Y). From left to right the horizon passes through −X, −Z, +X, +Z and returns to −X.

| Option | Default | Range | Effect |
| --- | ---: | --- | --- |
| `size` | 32 | Powers of two from 8 to 256 | Each layer is twice this wide and this tall. |
| `levels` | 6 | Integers 2–16 | More layers smooth the transition between roughness values. |
| `samples` | 128 | Integers 16–2048 | More samples reduce noise around small, bright lights. |

Baking runs synchronously on the CPU. For mobile, try `{ size: 16, levels: 5, samples: 64 }` or bake offline in Node. Doubling size quadruples the texel count. The default bake occupies 168 KiB in JavaScript and requests 84 KiB of RGB16F texture data. Drivers may use additional storage.

See [WebGPU environment lighting](gpu-environment.md) for texture formats, memory use and an example.

## Reuse a bake

Keep the returned `{ size, levels, data }` together. A worker can transfer `data.buffer` to the main thread. For offline assets, store the two integers alongside the raw Float32 bytes and restore the array using matching byte order. Pass the restored object directly as `environment`. Treat the data as immutable for the stage lifetime, including context restoration.

The array contains `levels + 1` contiguous RGB layers. Layer zero is the resampled panorama. Intermediate layers use GGX importance sampling at roughness `layer / (levels - 1)`. The final reflection layer also supplies diffuse irradiance divided by π because the normalized GGX prefilter at unit roughness has a cosine kernel. The extra layer stores the scale and bias for the split-sum specular approximation, integrated with correlated Smith visibility. Grazing reflections use the same filtered panorama as head-on views, so very elongated highlights are approximate.
