# Soraoto Drums

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Rust](https://img.shields.io/badge/Rust-no__std-orange?logo=rust)
![WebAssembly](https://img.shields.io/badge/WebAssembly-simd128-654FF0?logo=webassembly&logoColor=white)

[Soraoto DSL](https://github.com/puchinya/soraoto_dsl) 向けのドラム音源プラグインです。キック、スネア、ハイハット、タム、シンバル、パーカッションを1つにまとめています。

録音サンプルは使わず、すべての音を計算で合成します。

![専用画面のドラムセット](metadata/archive/ui/kit.webp)

## 特徴

- **7つのキット:** プリセットを選ぶだけで、曲調に合う音になります。
- **General MIDIの配置:** 35番から82番までの鍵で鳴ります。曲の中では`Kick`や`Snare`などの名前で書けます。
- **強弱で変わる音色:** 強く打つほど、音量だけでなく明るさも増します。
- **組ごとの音作り:** キック、スネア、ハイハット、タム、シンバル、パーカッションの音程、長さ、音量を別々に変えられます。
- **組ごとの出力:** キックだけを別のバスに送るなど、組ごとにミックスできます。
- **専用画面:** ドラムセットの絵を押すと、その楽器が鳴り、つまみが切り替わります。日本語と英語に対応しています。
- **軽い処理:** WebAssembly SIMDを使い、演奏中にメモリを確保しません。同じ曲は、いつも同じ音になります。

### キット

| プリセット | 音 |
| --- | --- |
| `studio` | 癖がなく、多くの曲に合う |
| `pop` | 明るく、締まっている |
| `rock` | 低く、長く、打音が強い |
| `edm` | 硬く、明るく、短い |
| `lofi` | こもって柔らかく、打ち方にばらつきがある |
| `jazz` | 小さめのキットで、よく響く |
| `analog` | 初期のドラムマシンのような電子回路の音 |

## インストール

Soraoto DSLに同梱されているので、入れる必要はありません。Soraoto DSLは、[Releases](https://github.com/puchinya/soraoto_dsp_soraoto_drums/releases)のファイルを使います。

自分で作るときは、[ビルド](#ビルド)を見てください。

## クイックスタート

`import`を書かずに、`SoraotoDrums`の名前で使います。

```soraoto
title: "Beat"
tempo: 120
meter: 4/4
track Drums { sound: SoraotoDrums.pop { punch: 0.8 } }
section Verse 1 {
  Drums { @16 Kick: x...x...x...x... |  Snare: ....x.......x... |  Hat: x.x.x.x.x.x.x.x. | }
}
arrangement { Verse }
```

楽器の名前とパラメータの選び方は、プラグインに入っている[ガイド](metadata/archive/docs/guide.md)にあります。

## ビルド

[Rust](https://www.rust-lang.org/tools/install)とPython 3が必要です。Rustの版は`rust-toolchain.toml`で決まり、自動で入ります。

```bash
python3 tools/build_plugin.py
```

`dist/`に次のファイルができます。

| ファイル | 内容 |
| --- | --- |
| `soraoto-drums.soraotoplug` | プラグイン |
| `soraoto-drums.soraotoplug.sha256` | チェックサム |
| `soraoto-drums.presets.json` | プリセットの値。Soraoto DSLが音源の一覧を作るときに使う |
| `THIRD_PARTY_LICENSES.txt` | 使っているもののライセンス |
| `plugin.wasm` | 試験用のモジュール |

## テスト

```bash
cargo test --workspace
```

次の試験は、ビルドしたプラグインを本物のエンジンで鳴らします。[Node.js](https://nodejs.org/) 24以降と、`node engine/build.ts`を済ませた[soraoto_dsl](https://github.com/puchinya/soraoto_dsl)が必要です。場所は`SORAOTO_DSL_DIR`で指定します。省くと、隣の`../soraoto_dsl`を使います。

```bash
# 全プリセットの音（意図して音を変えたら --update を付ける）
node tests/plugin/sounds.test.ts

# 専用画面
node tests/plugin/screen.test.ts
```

## ディレクトリ構成

```text
crates/
  soraoto-drums/     プラグイン本体（発音、音の材料、キット、部屋の響き、出力）
metadata/            パラメータ、プリセット、専用画面、ガイド、画面の絵を描くプログラム
tests/plugin/        ビルドしたプラグインの試験
tools/               ビルドの道具
docs/                仕様書、設計書
```

## ドキュメント

- [ドキュメント目次](docs/README.md)
- [製品仕様](docs/specs/soraoto-drums-spec.md)
- [設計](docs/design/soraoto-drums-design.md)

## コントリビューション

不具合の報告や提案はIssuesへ、修正はPull Requestでお送りください。

## ライセンス

[MIT License](LICENSE)
