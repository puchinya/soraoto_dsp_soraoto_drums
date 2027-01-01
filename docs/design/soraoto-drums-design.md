# Soraoto Drums 設計

- 製品仕様: [`soraoto-drums-spec.md`](../specs/soraoto-drums-spec.md)
- 実装: `crates/soraoto-drums/src/`

| ファイル | 役割 |
|---|---|
| `lib.rs` | 発音の割り当て、パラメータ、混ぜ合わせ |
| `sounds.rs` | 鍵ごとの音の材料、止め合う鍵、音量の補正 |
| `kits.rs` | キットごとの大きさ、長さ、歪み |
| `voice.rs` | 1打の計算 |
| `resonator.rs` | 雑音を帯域に分ける共振器 |
| `room.rs` | 部屋の響き |

## 1. 音の作り方

1打は、3種類の材料の和とする。`sounds::strike`が打った時点で材料を決め、あとは同じ計算で鳴らす。

```text
1打 = 皮(音程の下がる部分音8本) + 金属(減衰する部分音、最大48本) + 雑音(帯域4つ × 2組)
```

- **皮:** 部分音は円い膜の比率に置き、高いものほど早く消す。音程は、速い下降と遅い下降の和で終わりの高さへ落ちる。
- **金属:** 部分音は回転する2つの数で計算し、三角関数は打った時点だけで使う。ハイハットとシンバルは、決まった種から作った不規則な周波数の並びを持つので、同じ楽器はいつも同じ金属に聞こえる。
- **雑音:** 帯域ごとに立ち上がりと減衰を持つ。シンバルは高い帯域を遅れて立ち上げる。スネアは打撃と響き線、クラップとギロとタンバリンは打ち直しで作る。2組を左右に開く。
- **強さ:** ベロシティ0.8を基準に、高い材料の量と音程の落ち幅を変える。
- **`analog`:** キックとタムは純音、スネアは2つの純音と雑音、ハイハットは6つの矩形波の高い倍音で作る。

計算は4つの部分音か4つの帯域を1回のSIMDで行い、64サンプルごとにまとめて足す。小さくなった部分音は0にして、計算を省く。

## 2. 音量の補正

`sounds::LEVELS`は鍵ごと、`Kit::levels`はキットの組ごとの補正である。各音を0.8のベロシティで鳴らし、K特性を掛けた100 msの最大が目標の大きさになるように決めた。音の材料を変えたら測り直す。

## 3. 出力

発音を足した後に、部屋の響きと歪みを掛ける。響きは、11から29 msの4本の遅延を損失のない行列でつなぎ、高い成分を抑えながら0.42秒で60 dB減らす。最後に`x / (1 + 0.42|x|)`で滑らかに抑える。`drive`は、この曲線の傾きを強める。

出力を分けた組は、組ごとの部屋を持つ。部屋の響きは入力に対して線形なので、和は1つの部屋と同じになる。使わない組の部屋はメモリも確保しない。発音は、組の番号で足す先の出力だけを変え、鳴らし方と乱数は変えない。

## 4. 乱数

乱数の列は1つとし、打つたびに進めて、その値を1打の雑音の種にする。resetで種を最初に戻すため、先頭からの再生は毎回同じ音になる。

## 5. 休止と負荷

すべての音が終わり、最後の音から1.26秒たつと、響きを0にして休む。

負荷は、開発機のNodeで128フレームごとに、1秒に16打のビートで41 µs、シンバル48音の同時発音で722 µs。実時間の上限は2,667 µsである。

## 6. 画面

`metadata/archive/ui/main.soraotoui`に、画面の言語だけで書く。

- 絵(`kit.webp`、1720×860)は`layer`の背景とし、`aspect: 2`で幅に合わせる。楽器の位置は、幅と高さに対する割合で書いた`look: spot`のボタンにする。画面の幅で配置を分けずに済む。
- ボタンは`$item`(選んだ楽器)と`$family`(その組)を変え、`play`で鳴らす。下の枠は`$family`で選ぶ。
- 絵は、`metadata/art/kit.rs`が3次元の形から光の経路を計算して描いたもので、写真も外の素材も使わない。描き直すときは次のとおり(1画素200本で数分)。

```bash
mkdir -p build && rustc -O -o build/kit metadata/art/kit.rs && build/kit build/kit.ppm 1720 860 200
cwebp -q 86 build/kit.ppm -o metadata/archive/ui/kit.webp
```

楽器を動かしたら、ボタンの割合も合わせる。つまみの画像`knob.webp`は`metadata/art/knob.py`で描く。Soraoto Synthと同じ画像である。

## 7. データの担当と配布物

| データ | 担当 |
|---|---|
| パラメータの構成、`kit`の列挙値、出力、Pluginの識別と機能 | `metadata/descriptor.json` |
| factory preset | `metadata/presets.json` |
| メタデータの生成 | `soraoto-plugin-build`(ビルドスクリプトから呼ぶ) |
| 専用画面と案内 | `metadata/archive/` |
| 実行時のdescriptor | 埋め込んだ`soraoto.plugin.v1` |

`soraoto-dsp`、`soraoto-plugin-sdk`、`soraoto-plugin-build`は、soraoto_dslのcommitを`Cargo.toml`で固定して使う。版は、workspaceの`version`だけで管理する。

`tools/build_plugin.py`は、`plugin.wasm`を入れた`dist/soraoto-drums.soraotoplug`を作る。画面と案内は、`plugin.wasm`の中のアーカイブにある。プラグインの中の記述子はプリセットの名前だけを持つため、値は同じ場所の`soraoto-drums.presets.json`で渡す。リリースには両方を付け、Soraoto DSLは同じ版の組を、SHA-256を固定して使う。

生成物は`dist/`、`build/`とcargoの出力に置き、バイナリをコミットしない。

## 8. 検証

| 確かめること | 証拠 |
|---|---|
| 仕様の適合の、発音、組、出力、resetの各項目 | crateの単体試験 |
| 音の退行とメモリの種類による一致 | `tests/plugin/sounds.test.ts`と`--isolated`: 全プリセットで35番から82番までを鳴らし、記録と比べる |
| 専用画面 | `tests/plugin/screen.test.ts`: 文言、全パラメータ、押せる楽器と鍵の対応、説明の長さ |
| 識別とメタデータ | soraoto_dslの`tools/soraoto-abi/soraoto-abi-check.ts` |
| 曲の中での音量と音割れ | soraoto_dslの`web-player/tests/songs-sound.test.ts` |

実行方法は[README](../../README.md#テスト)を見る。これらの検査は、試聴の代わりにはならない。
