import fs from "node:fs";
import { loadSculta } from "sculta-3d";

const source = fs.readFileSync("app.js", "utf8");
const start = source.indexOf("  function modelScript() {");
const end = source.indexOf("  // Procedural server-room ambience.", start);
if (start < 0 || end < 0) throw new Error("modelScript() boundaries not found in app.js");

const pipe = new Function(source.slice(start, end) + "\nreturn modelScript();")();
const required = [
  "foot_fl", "foot_fr", "foot_rl", "foot_rr",
  "rack_rail_left_1", "rack_rail_right_7",
  "server1_pcb", "server2_gpu_card_0", "server3_storage_platter_0",
  "server4_nic_board", "server5_storage_platter_0",
  "server6_gpu_card_0", "server7_compute_ram_0",
  "server4_top_cover", "server4_top_vent_0",
  "bottom_silver_module_0", "bottom_dark_rib_3"
];
const missing = required.filter(name => !pipe.includes(name));
if (missing.length) throw new Error("Model inventory is incomplete: " + missing.join(", "));
if (!/const serverZ\s*=\s*\[370,600,830,1060,1290,1520,1750\]/.test(source)) {
  throw new Error("Seven server elevations changed unexpectedly; review rack spacing.");
}
if (!/foot_pad_fl = white\(58,58,8,-330,-270,4\)/.test(pipe)) {
  throw new Error("Front-left foot pad is no longer aligned to the floor datum.");
}
if (/side_vent_slit_[^' ]*-1/.test(pipe)) throw new Error("Invalid negative identifier in model.");
if (pipe.includes("server4_raised_cover")) throw new Error("Legacy raised cover can reappear above the closed chassis.");
if ((pipe.match(/server[1-7]_top_cover =/g) || []).length !== 7) throw new Error("Each chassis must have one seated top cover.");
console.log("[model-check] Source inventory OK:", required.length, "critical features present");
console.log("[model-check] Seven chassis elevations and floor datum OK");

const engine = await loadSculta();
const session = engine.createSession();
try {
  const observation = session.eval(pipe, { strict: true });
  const partCount = Object.keys(observation?.parts ?? {}).length;
  console.log("[model-check] Strict eval OK:", observation?.ok, "| parts:", partCount, "| time:", observation?.elapsed_ms, "ms");
  const glb = session.exportSceneBytes();
  const byteLength = glb?.byteLength ?? glb?.length ?? 0;
  console.log("[model-check] GLB bytes:", byteLength);
  if (!byteLength) throw new Error("Sculta exported an empty scene");
  if (partCount < 250) throw new Error("Unexpectedly low model part count: " + partCount);
} catch (error) {
  console.error("[model-check] Sculta model failed:", error?.stack || error);
  process.exitCode = 1;
} finally {
  session.free();
}
