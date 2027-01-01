# Repository Agent Workflow

This is the shared repository entry point for AI agents, including Codex and Claude Code. `CLAUDE.md` is only the Claude Code router and must defer to this file for shared rules.

Use `rtk` before shell commands. Use `rtk gh` for GitHub operations and `rtk git` for local Git operations.

## Scope and authority

`soraoto_dsp_soraoto_drums` builds Soraoto Drums, the bundled drum plugin (`.soraotoplug`) of [Soraoto DSL](https://github.com/puchinya/soraoto_dsl). `soraoto_dsl` uses only the released file, never the sources here.

- Start documentation lookup at [`docs/README.md`](docs/README.md).
- [`docs/specs/`](docs/specs/) owns the product contract (WHAT), [`docs/design/`](docs/design/) the implementation decisions (HOW). Neither can redefine the Soraoto DSL language or the Plugin ABI, which `soraoto_dsl` owns (`docs/specs/soraotoDSL/`).
- [`metadata/descriptor.json`](metadata/descriptor.json) owns parameters, enum values and outputs; [`metadata/presets.json`](metadata/presets.json) owns presets. Do not copy their contents into documents.
- The history before version 0.1.0 is in `soraoto_dsl`, under `wasm/plugins/dsp/drum-machine/`.

## Documents and versions

- Keep only the latest specification and design. Edit them in place; do not add `-v2`, amendment, or review files.
- Put no version number in the filename of a specification, design, source, test, or data file.
- The plugin's version is the workspace `version` in `Cargo.toml` only.
- Before 1.0 the owner does not ask for compatibility: write no compatibility code, legacy shims, or migration steps.
- Write Markdown documents in Japanese. Files for AI agents (`AGENTS.md`, `CLAUDE.md`) and the guide inside the plugin (`metadata/archive/docs/guide.md`) are in English.

## Wording and terms

- Use established DAW terms (Logic Pro official user guide first) in UI strings, messages, and guides.
- Write コンピューター (never PC), デバイス, スマートフォン (never スマホ), and product terms (接続 / 切断 / 使用する, etc.).
- Never promise the exact sound of a real product, and use no brand names for kits or presets.

## Engineering rules

- **Plugin ABI:** the module is `no_std`, position-independent, with `simd128` and shared memory. Nothing is allocated while playing.
- **SIMD is a rule:** write DSP loops with explicit SIMD wherever possible.
- **Same bits:** every function gives the same bits on wasm32 and natively, and the same notes give the same bits after a reset.
- **Small stack:** the engine has a stack of 64 KB. Build large states in place in zeroed memory.
- **Loudness:** after a change to the material of a drum, measure it again as [the design §2](docs/design/soraoto-drums-design.md#2-音量の補正) describes.
- **Approval by ear:** a new or changed sound is done only when the owner has listened and approved it. Tests do not replace this.
- Recordings and other audio are never part of this repository or the plugin.

## Work and verification

- Work follows an Issue and a pull request. Commit, push, merge, tag and publish only when the owner asked for it.
- After any branch switch, run `rtk cargo clean` before building.
- Run what the change touches: `cargo test --workspace`, `python3 tools/build_plugin.py`, `node tests/plugin/sounds.test.ts` (also with `--isolated`), `node tests/plugin/screen.test.ts`. Set `SORAOTO_DSL_DIR` to a built checkout of `soraoto_dsl`.
- `tests/plugin/sounds.json` records every preset. A hash may change only for a sound that was meant to change.
- Report each check as PASS, FAIL, NOT RUN, or BLOCKED with the command and result.
