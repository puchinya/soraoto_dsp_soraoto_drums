# Soraoto Drums 製品仕様

- 製品: Soraoto Drums
- Plugin ABI: 1.0
- 位置づけ: 規範となる製品仕様
- 設計: [Soraoto Drums 設計](../design/soraoto-drums-design.md)

## 1. 範囲と権限

録音を使わずに合成する、ステレオのドラム音源の動作を定める。Pluginの識別、ライフサイクル、ABIの一般的な動作は、共通のSoraoto DSLのPlugin仕様([`03-plugin-model.md`](https://github.com/puchinya/soraoto_dsl/blob/main/docs/specs/soraotoDSL/spec/03-plugin-model.md)、[`04-realtime-abi.md`](https://github.com/puchinya/soraoto_dsl/blob/main/docs/specs/soraotoDSL/spec/04-realtime-abi.md))が定める。

共通のPlugin仕様と食い違うときは、共通の仕様が優先する。該当する変更を止めて要件か設計の段階へ戻り、公開のABIに関わる食い違いを実装で解決しない。

## 2. 識別

- Plugin IDは`soraoto.dsp.soraoto-drums`、提供元は`Soraoto`、表示名は`Soraoto Drums`とする。IDと表示名に版番号を含めない。
- `compatible_plugin_ids`は空とする。
- 曲の中での名前は`SoraotoDrums`とする。
- 曲の設定は、共通のDSLの`PluginConfigurationV1`で保存する。独自の保存形式と、Pluginが持つ永続的な状態はない。

## 3. 公開する契約の正となるデータ

| データ | 定めるもの |
|---|---|
| [`descriptor.json`](../../metadata/descriptor.json) | パラメータの宣言、`kit`の列挙値、出力、Pluginのメタデータ |
| [`presets.json`](../../metadata/presets.json) | factory presetの値、識別、[音楽的な属性](https://github.com/puchinya/soraoto_dsl/blob/main/docs/specs/soraotoDSL/spec/05-plugin-services.md#309-programの一覧) |

配布の形は`soraoto-drums.soraotoplug`とする。Soraoto DSLは、このリポジトリのソースではなく、公開した配布物を使う。実行時のdescriptorは、この2つと一致する。この仕様に、すべてのパラメータの宣言やプリセットの値を写さない。

## 4. 鍵の割り当て

General MIDIの打楽器の番号に従う。楽器は6つの組に分かれ、組ごとのパラメータが効く。

| 組 | MIDI番号と音 |
|---|---|
| キック | 35 低いキック、36 キック |
| スネア | 37 リム、38 スネア、39 クラップ、40 高いスネア |
| ハイハット | 42 クローズド、44 ペダル、46 オープン |
| タム | 41、43、45、47、48、50(低い順) |
| シンバル | 49、57 クラッシュ、51、59 ライド、52 チャイナ、53 ライドベル、55 スプラッシュ |
| パーカッション | 54 タンバリン、56 カウベル、58 ビブラスラップ、60、61 ボンゴ、62 ミュートしたコンガ、63、64 コンガ、65、66 ティンバレス、67、68 アゴゴ、69 カバサ、70 マラカス、71、72 ホイッスル、73、74 ギロ、75 クラベス、76、77 ウッドブロック、78、79 クイーカ、80、81 トライアングル、82 シェイカー |

上のどれでもない番号は、クローズドハイハットとする。半端な音高は、最も近い番号として扱う。

## 5. パラメータ

| パラメータ | 動作 |
|---|---|
| `kit` | `studio`、`pop`、`rock`、`edm`、`lofi`、`jazz`、`analog`。音程、長さ、明るさ、歪みが変わる。`analog`は皮と金属の代わりに電子回路の音になる。オートメーションはできない |
| `tone` | スネアの響き線の量と、金物の明るさ |
| `punch` | キックの音程の落ち方と締まり、全体の打音の強さ |
| `room` | 小さな部屋の響きの量 |
| `humanize` | 1打ごとの音程、長さ、強さ、左右の位置のばらつき。0ならばらつかない。皮や金属の雑音は、0でも1打ごとに違う |
| `output_gain` | 出力の音量 |
| `drive` | 出力ごとの歪みと圧縮 |
| `kick_click` | キックのビーターの音の量 |
| `snare_wires` | スネアの響き線の量 |
| `〈組〉_tune` | 組の音程。半音単位で上下1オクターブ |
| `〈組〉_decay` | 組の響きの長さの倍率。0.25から4 |
| `〈組〉_level` | 組の音量。最小値で無音 |

〈組〉は`kick`、`snare`、`hat`、`tom`、`cymbal`、`perc`とする。

プリセットは、キットと同じ名前の7つとする。系統、役割、音色、ジャンル、同時発音数を[属性](https://github.com/puchinya/soraoto_dsl/blob/main/docs/specs/soraotoDSL/spec/05-plugin-services.md#309-programの一覧)に書く。

## 6. 発音

- 音の大きさはベロシティに比例する。強く打つほど、音は明るくなる。
- 打った音は最後まで鳴る。離鍵と、音符の長さは音を変えない。
- 次の音は、鳴っている音を短い時間で止める。
  - クローズドとペダルのハイハットは、オープンハイハットを止める。
  - キック、オープンハイハット、コンガの高い方、ホイッスル、クイーカ、トライアングルは、同じ楽器の前の音を止める。
- 音符の音量の表情は、その音に効く。ほかの表情は効かない。
- 同時に48音まで鳴る。超えたら、最も古い音を置き換える。
- `room`、`drive`、`output_gain`、`〈組〉_level`と、`punch`による音の強さは、鳴っている音にも効く。ほかは次の打音から効く。
- 左右の位置は客席から見た並びとし、ハイハットと高いタムを右、低いタムを左に置く。
- 大きな音は、出力ごとに滑らかに抑える。
- resetの後は、ばらつきも含めて、毎回同じ音になる。

### 出力

mainのほかに、組ごとの出力`kick`、`snare`、`hat`、`tom`、`cymbal`、`perc`を持つ。曲が行き先を書いた組([共通仕様](https://github.com/puchinya/soraoto_dsl/blob/main/docs/specs/soraotoDSL/spec/06-project-audio.md)の§46.2)は、mainから除き、その出力だけで鳴らす。

- `room`の響き、`drive`、`output_gain`、音の抑え方は、出力ごとに掛ける。そのため、大きな音では、分けた出力の和と、分けないときの音が少し違う。
- 音の止め合い、同時に鳴る数、ばらつきは、出力を分けても変わらない。

## 7. 画面

- 客席から見たドラムセットの絵を示す。絵の太鼓とシンバルを押すと、その楽器を選び、1打鳴らす。左右の並びは、鳴る音の左右と同じにする。
- 絵にない楽器は、絵の下の面(パッド)で選んで鳴らす。はじめは7つを示し、「その他」で残りを開く。
- 選んだ楽器の組の音程、長さ、音量と、キックは`kick_click`、スネアは`snare_wires`を示す。選んだ楽器はユーザー設定で、曲を変えない。
- キット全体の`kit` `tone` `punch` `drive` `room` `humanize` `output_gain`は、いつも示す。
- 狭い画面でも、絵の中の押せる場所は絵と一緒に縮む。

## 8. 適合

- 既定の長さで、全キットの35番から82番までの音が左右から鳴り、18秒以内に正確な0になって休む。
- キック、スネア、クローズドハイハット、タム、クラッシュ、ライドは、強く打つほど3 kHzより上の割合が増える。
- クローズドとペダルのハイハットの後、オープンハイハットの音が消える。スネアの後では消えない。
- 組ごとの音程、長さ、音量は、ほかの組の音を変えない。
- 同じ演奏は、resetの後に同じ出力になる。
- 抑えが効かない小さな音では、分けた出力の和が、分けないときの音と一致する。
- 画面は、`hidden`でないすべてのパラメータをどこかで示し、鳴らす鍵は35から82までに入る。
- Pluginは[ABIの適合要件](https://github.com/puchinya/soraoto_dsl/blob/main/docs/specs/soraotoDSL/spec/09-conformance.md)を満たす。
- 識別、列挙値、プリセットが、`descriptor.json`と`presets.json`に一致する。
- エンジンの中で、メモリの種類によらず同じ出力になる。

適合は、再現できる試験で示す。試験の結果と手動の試聴は分けて報告する。

## 9. 変更の管理

Pluginの識別、ABI、パラメータ、列挙値、プリセットの識別、鍵の割り当て、出力を変えるときは、実装の前に、要件と設計のレビューを行い、この仕様を更新する。
