import { prepareFlight } from "./prepare.js";
const mesh = prepareFlight();
postMessage(mesh, [mesh.indices.buffer, mesh.data.buffer]);
