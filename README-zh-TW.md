# dsh-invoice-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 僅本地檔案、零網路請求、零模型呼叫

![dsh-invoice-ledger 工具結果卡片截圖](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## 簡介

`dsh-invoice-ledger` 是面向 DeepSeek Harness 的本地發票台帳核對外掛。它透過 `dsh-table-ingest` 直接讀取 `.xlsx`、`.xlsm` 或 `.csv` 發票台帳，執行 12 條可於本機確定性運行的規則（覆蓋重複報銷、價稅勾稽、抬頭與稅號格式、開票日期視窗與範本佔位符掃描），同時將需要外部稅務查驗的 14 條規則明確列為未執行項（`未執行 ≠ 通過`），並輸出 Markdown 核對報告與 3 工作表異常活頁簿。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# 例如：dsh plugin --profile web add dsh-invoice-ledger
```

### 裝完後第一句試試

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(隨包樣例：`samples/quickstart/input/invoices.csv`)*

2. 最小配置（`cordis.patch.yml`，預設參數開箱即用）：

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. 執行隨包樣例驗證：

```sh
node samples/quickstart/run.mjs --check
```

解除安裝：`dsh plugin --profile web remove dsh-invoice-ledger`。

## 核心能力

- **8 類確定性檢查器**：覆蓋 `invoiceKey`（20 位全電發票號按字串保真）、`moneyEquation`（金額 + 稅額 = 價稅合計，容差 `0.02` 元）、`uniqueInvoice`、`duplicateAcross`（跨批次）、`dateWindow`、`partyMatch`、`partyCompare` 與 `placeholderScan`。
- **未執行項顯式揭露**：規則包共 26 條規則，本機執行 12 條，其餘 14 條需要外部稅務查驗或原件比對的規則均在報告與活頁簿中逐條列出，絕不將未核驗呈現為通過。
- **雙格式輸出**：回傳結構化 Markdown 核對報告並匯出 3 工作表 Excel 活頁簿（`汇总`、`异常清单`、`未执行规则`）；輸出路徑不可寫時自動回退為 `workbookBase64`。
- **純本地零外聯**：僅相依 `dsh-table-ingest`，無網路與 LLM 呼叫，絕不修改原始發票台帳。

## 工作原理

![dsh-invoice-ledger 核對流程圖](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` 經 `dsh-table-ingest` 讀取台帳並保持 20 位全電發票號為字串，按 `rules/invoice-ledger.yaml` 中的 8 類檢查器執行 12 條本機規則，彙整 14 條未執行規則，最後輸出 Markdown 摘要與 3 工作表異常活頁簿。

![dsh-invoice-ledger quickstart 終端輸出](docs/assets/quickstart.png)

## 命令、工具與介面

本外掛為純 Host 工具外掛，不註冊斜線命令、Web 路由或用戶端 UI 面板，僅註冊 1 個工具：

| 工具 | 風險等級 | 說明 |
|---|---|---|
| `invoice_ledger` | R1 本地寫入 | 核對 `.xlsx`/`.xlsm`/`.csv` 發票台帳並匯出 3 工作表異常活頁簿 |

完整參數與活頁簿結構見 [docs/configuration.md](docs/configuration.md)。

## 配置

透過 `cordis.yml` 或 `cordis.patch.yml` 配置 `rulePackFile`（預設 `rules/invoice-ledger.yaml`）、`timeoutMs`（預設 `120000`）與 `workbook`（預設 `invoice-anomalies.xlsx`）。完整參考與單次覆蓋參數見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **資料與網路邊界**：純本地執行，無網路或模型呼叫；原始台帳唯讀，僅寫入指定活頁簿路徑。
- **核對範圍**：不連線稅務查驗 API 或 ERP 系統；14 條需外部查驗的規則保持未執行並明確列出，結果僅供人工複核，不構成正式稅務或審計意見。
- **格式約定**：20 位全電發票號須保持文字形態；`duplicateAcross` 僅於批次模式生效。

## 相容性

| 維度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 執行期相依套件 | `dsh-table-ingest ^0.2.1` |
| 平台 | 任何可執行 DSH 的環境（純 ESM） |

## 擴充與進階

- **自訂規則包**：複製 `rules/invoice-ledger.yaml`，調整 `usccNamePattern`（預設 `[\u4e00-\u9fff]`）或日期視窗門檻，並以 `rulePackFile` 指定路徑。
- **單次呼叫覆蓋**：呼叫 `invoice_ledger` 時傳入 `today`、`rulePackFile` 與 `outFile`，可在不改動設定檔的情況下回溯歷史期間。

## FAQ

**未執行的 14 條規則代表通過嗎？**  
不代表。需外部稅務查驗或原件比對的規則均在 Markdown 報告與 `未执行规则` 工作表中標記為未執行。

**為何 20 位全電發票號須保存為字串？**  
試算表數值解析會截斷 20 位整數精度並造成誤判重複；保存為字串可確保精確查重。

**輸出路徑為唯讀時怎麼辦？**  
工具會自動在回傳結果中附帶 `workbookBase64`，避免遺失稽核輸出。

## 生態與互通

- 建構於 `dsh-table-ingest` 之上，可與 `dsh-einvoice`、`dsh-ap-three-way` 與 `dsh-finclose-workbench` 搭配使用。
- 完整外掛目錄請見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依序執行 `typecheck`、`vitest`、引文檢查、README 同步檢查、自包含檢查與鎖檔檢查。採用 [Apache License 2.0](LICENSE) 授權；社群維護，與 DeepSeek 官方無關。
