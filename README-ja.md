# dsh-invoice-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · ローカルファイル専用・ネットワーク通信なし・モデル呼び出しなし

![dsh-invoice-ledger ツール結果カード画面](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## 概要

`dsh-invoice-ledger` は DeepSeek Harness 向けのローカル請求書台帳監査プラグインです。`dsh-table-ingest` 経由で `.xlsx`・`.xlsm`・`.csv` 台帳を読み込み、12 の決定的ローカルルール（重複精算、金額・税額整合、宛名・税番号形式、発行日ウィンドウ、テンプレートプレースホルダー検出）を実行します。外部税務照合が必要な 14 ルールは未実行として明示し（`未実行 ≠ 合格`）、Markdown レポートと 3 シートの異常ワークブックを出力します。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# 例：dsh plugin --profile web add dsh-invoice-ledger
```

### インストール後の最初のプロンプト例

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(同梱サンプル：`samples/quickstart/input/invoices.csv`)*

2. 最小設定（`cordis.patch.yml`、既定値でそのまま動作）：

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. 同梱サンプルで検証します：

```sh
node samples/quickstart/run.mjs --check
```

アンインストール：`dsh plugin --profile web remove dsh-invoice-ledger`。

## 主な機能

- **8 種類の決定的チェッカー**：`invoiceKey`（20 桁電子請求書番号を文字列保持）、`moneyEquation`（小計 + 税額 = 合計、許容差 `0.02`）、`uniqueInvoice`、`duplicateAcross`（バッチモード）、`dateWindow`、`partyMatch`、`partyCompare`、`placeholderScan` をカバーします。
- **未実行ルールの明示**：全 26 ルールのうち 12 件をローカル実行し、外部税務照合や原本確認が必要な 14 件をレポートとワークブックに明示するため、未検査項目が合格扱いされません。
- **2 形式の出力**：構造化 Markdown レポートと 3 シート Excel ワークブック（`汇总`、`异常清单`、`未执行规则`）を出力し、出力先が書き込み不可の場合は `workbookBase64` にフォールバックします。
- **完全オフライン＆入力読み取り専用**：`dsh-table-ingest` のみに依存し、ネットワーク・LLM 呼び出しや元台帳の変更は行いません。

## 仕組み

![dsh-invoice-ledger ワークフロー図](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` が `dsh-table-ingest` で 20 桁請求書番号を文字列として読み込み、`rules/invoice-ledger.yaml` の 8 種チェッカーで 12 件のローカルルールを実行し、14 件の未実行ルールと合わせて Markdown 要約および 3 シートの異常ワークブックを生成します。

![dsh-invoice-ledger quickstart ターミナル出力](docs/assets/quickstart.png)

## コマンド・ツール・UI

本プラグインは Host 専用ツールプラグインであり、スラッシュコマンド・Web ルート・UI スロットは登録せず、1 つのツールのみ提供します：

| ツール | リスクレベル | 説明 |
|---|---|---|
| `invoice_ledger` | R1 ローカル書き込み | `.xlsx`/`.xlsm`/`.csv` 請求書台帳を監査し、3 シートの異常ワークブックを出力 |

全パラメータとワークブック構造は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

`cordis.yml` または `cordis.patch.yml` で `rulePackFile`（既定 `rules/invoice-ledger.yaml`）、`timeoutMs`（既定 `120000`）、`workbook`（既定 `invoice-anomalies.xlsx`）を設定できます。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **データとネットワーク境界**：完全ローカル実行でネットワーク・モデル呼び出しはありません。元台帳は読み取り専用で、書き込みは設定済みワークブック出力先に限定されます。
- **監査範囲**：税務照合 API や ERP には接続しません。外部確認が必要な 14 ルールは未実行として明示され、出力は人手レビュー補助用であり正式な税務・監査意見ではありません。
- **形式上の注意**：20 桁電子請求書番号は文字列のまま保持する必要があります。`duplicateAcross` はバッチモード時のみ動作します。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| ランタイム依存 | `dsh-table-ingest ^0.2.1` |
| プラットフォーム | DSH が動作する全環境（Pure ESM） |

## 拡張と高度な使い方

- **カスタムルールパック**：`rules/invoice-ledger.yaml` を複製して `usccNamePattern`（既定 `[\u4e00-\u9fff]`）や日付ウィンドウを調整し、`rulePackFile` で指定します。
- **呼び出し単位の上書き**：`invoice_ledger` に `today`・`rulePackFile`・`outFile` を渡せば、プロファイル設定を変えずに過去期間を遡及監査できます。

## FAQ

**未実行の 14 ルールは合格を意味しますか？**  
いいえ。外部税務照合や原本照合が必要なルールは Markdown レポートと `未执行规则` シートに未実行として明示されます。

**なぜ 20 桁の電子請求書番号を文字列として保持するのですか？**  
表計算の数値変換では 20 桁整数の下位桁が失われ、誤った重複判定につながるためです。

**出力先が読み取り専用の場合はどうなりますか？**  
監査結果を失わないよう、自動的に `workbookBase64` として返却します。

## エコシステムと相互運用

- `dsh-table-ingest` を基盤とし、`dsh-einvoice`、`dsh-ap-three-way`、`dsh-finclose-workbench` と連携できます。
- 全カタログは [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` は `typecheck`、`vitest`、引文検証、README 同期検証、自己完結検証、ロックファイル検証を実行します。[Apache License 2.0](LICENSE) ライセンスのコミュニティプラグインです。
