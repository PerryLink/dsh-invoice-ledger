# dsh-invoice-ledger 市场详情页

面向 DeepSeek Harness 的本地发票台账核对插件：通过 `dsh-table-ingest` 读取 `.xlsx`、`.xlsm` 或 `.csv` 发票台账，执行 12 条确定性本机规则（重复报销、价税勾稽、抬头与税号格式、开票日期窗口与模板占位符扫描），显式披露 14 条需外部税务查验的未执行规则（`未执行 ≠ 通过`），并输出 Markdown 核对报告与 3 工作表异常工作簿。

## 核心亮点

- **8 类确定性检查器**：覆盖 `invoiceKey`（20 位全电发票号文本保真）、`moneyEquation`（金额 + 税额 = 价税合计，容差 `0.02` 元）、`uniqueInvoice`、`duplicateAcross`（跨批次）、`dateWindow`、`partyMatch`、`partyCompare` 与 `placeholderScan`。
- **未执行项显式披露**：26 条规则中本机执行 12 条，其余 14 条依赖税务接口或原件核实的规则在报告与 `未执行规则` 表中逐条列出。
- **双格式输出与只读回退**：同时返回 Markdown 摘要与包含 `汇总`、`异常清单`、`未执行规则` 3 个工作表的 Excel 文件；输出路径不可写时自动回退为 `workbookBase64`。
- **纯本地零外联**：仅依赖 `dsh-table-ingest`，不联网、不调用外部模型、不改写原始台账。

## 工具清单

| 工具 | 风险级别 | 说明 |
|---|---|---|
| `invoice_ledger` | R1 本地写 | 核对 `.xlsx`/`.xlsm`/`.csv` 发票台账并导出 3 工作表异常工作簿 |

## 快速体验

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
```

示例提示词（基于 `samples/quickstart/input/invoices.csv`）：

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

## 安全与边界

- 纯本地执行，无网络请求与模型调用；原始发票台账只读，仅向指定输出路径写入异常工作簿。
- 不连接税务总局查验接口或 ERP；核对结果供财务人工复核，不构成正式税务或审计结论。
