import fs from "node:fs";
import { loadSculta } from "sculta-3d";

const source = fs.readFileSync("app.js", "utf8");
const start = source.indexOf("  function modelScript() {");
const end = source.indexOf("  // Procedural server-room ambience.", start);
if (start < 0 || end < 0) throw new Error("modelScript() boundaries not found in app.js");

const pipe = new Function(source.slice(start, end) + "\nreturn modelScript();")();
console.log("[model-check] Generated Sculta-Pipe:", pipe.split("\n").length, "lines");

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
} catch (error) {
  console.error("[model-check] Sculta model failed:", error?.stack || error);
  process.exitCode = 1;
} finally {
  session.free();
}
