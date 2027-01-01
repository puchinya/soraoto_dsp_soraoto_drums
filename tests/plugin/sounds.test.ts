// Every preset gives the samples recorded in sounds.json. After an intended change of a sound: --update.
// With --isolated the plugin runs in its own memory, which must not change a sample.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { from, type Note, play, start } from "./engine.ts";

const file = new URL("sounds.json", import.meta.url), memory = process.argv.includes("--isolated") ? "isolated" : "shared";
const { descriptorOf } = await from("engine/host/engine.ts");
const host = await start(), presets: string[] = descriptorOf(host.drums).factory_presets.map((p: any) => p.meta.name);
// Every key that has a drum, from 35 to 82.
const notes = Array.from({ length: 48 }, (_, i): Note => [i / 8, 0.1, 35 + i, 0.7, 0xffff, 0, []]);

const found: Record<string, string> = {}, wrong: string[] = [];
for (const name of presets) {
  const out = await play(host, name, notes, 7, memory), hash = createHash("sha256");
  for (const x of out) hash.update(new Uint8Array(x.buffer));
  found[name] = hash.digest("hex").slice(0, 16);
  const peak = out.reduce((most, x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), most), 0);
  if (!(peak > 0.01 && peak < 1) || out.some((x) => x.some((v) => !Number.isFinite(v)))) wrong.push(`${name} ${peak}`);
}

const check = (name: string, bad: string[]) => { if (bad.length) process.exitCode = 1; console.log(`${bad.length ? "FAIL" : "PASS"} ${name}${bad.length ? `: ${bad.join(", ")}` : ""}`); };
if (process.argv.includes("--update") && memory === "shared") writeFileSync(file, `${JSON.stringify(Object.fromEntries(Object.entries(found).sort()), null, 1)}\n`);
const kept = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
check(`${presets.length} presets sound as recorded, ${memory}`, [...new Set([...Object.keys(kept), ...presets])].filter((n) => kept[n] !== found[n]));
check("no preset is silent, clips or gives a number that is none", wrong);
