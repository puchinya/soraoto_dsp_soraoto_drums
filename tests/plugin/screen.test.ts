// The screen fits the plugin and sets every parameter, no word is missing, no description is too long, and every button that plays has a drum of its own.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { dsl, from, root } from "./engine.ts";

const { descriptorOf } = await from("engine/host/engine.ts"), { filesOf } = await from("engine/ui/archive.ts"), { catalogEntry } = await from("engine/compiler/catalog.ts");
const { profileOf } = await from("engine/ui/profile.ts"), { readScreen } = await from("engine/ui/screen.ts");
const module = new WebAssembly.Module(readFileSync(resolve(root, "dist/plugin.wasm"))), files: Map<string, Uint8Array> = await filesOf(module), names = [...files.keys()];
const entry = catalogEntry(descriptorOf(module), "soraoto-drums"), { screen, diagnostics } = readScreen(new TextDecoder().decode(files.get("ui/main.soraotoui")), profileOf(entry, new Set(names.filter((n) => /\.(?:png|webp)$/.test(n)))));
const check = (name: string, wrong: string[]) => { if (wrong.length) process.exitCode = 1; console.log(`${wrong.length ? "FAIL" : "PASS"} ${name}${wrong.length ? `: ${wrong.join(", ")}` : ""}`); };
check(`screen, read by ${dsl}`, diagnostics.map((d: any) => `${d.line}: ${d.message}`));

// Soraoto DSL takes no longer ones, because its answers for an agent have no room for them.
const MOST = 220, texts = (p: any): [string, string][] => [[p.path, p.description ?? ""], ...(p.values ?? []).map((v: string, i: number) => [`${p.path}: ${v}`, p.values_about?.[i] ?? ""])];
check("descriptions", [["the plugin", entry.about.description], ...Object.entries<string>(entry.presets_about), ...entry.parameters.filter((p: any) => !p.hidden).flatMap(texts)].filter(([, t]) => !t.trim() || t.length > MOST).map(([n]) => n));

const targets = new Set<string>(), keys = new Map<string, number>(), wrong: string[] = [];
const visit = (p: any): void => {
  if (p.kind === "when") [...p.then, ...p.else].forEach(visit);
  else if (p.kind === "part") {
    p.targets.forEach((t: string) => targets.add(t)); p.children.forEach(visit);
    const item = p.settings.run?.find((s: any) => s.kind === "show" && s.state === "item"), play = p.settings.run?.find((s: any) => s.kind === "play");
    if (item && play) { if (play.pitch < 35 || play.pitch > 82 || (keys.get(item.value) ?? play.pitch) !== play.pitch) wrong.push(`${item.value} plays ${play.pitch}`); keys.set(item.value, play.pitch); }
  }
};
screen.parts.forEach(visit);
check("every parameter can be set", entry.parameters.filter((p: any) => !p.hidden && !p.readOnly && !targets.has(p.path)).map((p: any) => p.path));
wrong.push(...screen.states.item.filter((i: string) => !keys.has(i)).map((i: string) => `${i} is silent`));
if (new Set(keys.values()).size !== keys.size) wrong.push("two instruments share a key");
check(`${keys.size} drums of the screen`, wrong);
