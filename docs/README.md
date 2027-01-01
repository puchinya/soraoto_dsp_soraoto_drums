# Soraoto Drums ドキュメント目次

| 文書 | 内容 |
| --- | --- |
| [製品仕様](specs/soraoto-drums-spec.md) | 識別、鍵の割り当て、パラメータ、発音、出力、専用画面、合格条件 |
| [設計](design/soraoto-drums-design.md) | 音の作り方、音量の補正、画面の絵、配布物、検証 |

## 正となるデータ

| データ | パス |
| --- | --- |
| パラメータ、列挙値、出力、識別 | [metadata/descriptor.json](../metadata/descriptor.json) |
| プリセット | [metadata/presets.json](../metadata/presets.json) |
| 専用画面 | [metadata/archive/ui/main.soraotoui](../metadata/archive/ui/main.soraotoui) |
| プラグインに入れるガイド（英語） | [metadata/archive/docs/guide.md](../metadata/archive/docs/guide.md) |
| 全プリセットの音の記録 | [tests/plugin/sounds.json](../tests/plugin/sounds.json) |

言語とPlugin ABIは[soraoto_dsl](https://github.com/puchinya/soraoto_dsl/tree/main/docs/specs/soraotoDSL)が定める。
