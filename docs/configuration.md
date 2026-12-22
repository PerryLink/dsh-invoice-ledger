# `dsh-invoice-ledger` 配置与参考手册

本文档汇总 `dsh-invoice-ledger` 的 Schemastery 配置键、`invoice_ledger` 工具参数、规则执行矩阵与工作簿输出结构。

## 1. Schemastery 插件配置（`src/config.ts`）

在 `cordis.patch.yml` 或 `cordis.yml` 中配置；按 `id` 覆盖时会替换整个配置对象，请保留所需字段。

| 配置键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulePackFile` | `string` | `rules/invoice-ledger.yaml` | 发票台账核对规则包路径（相对包根或绝对路径） |
| `timeoutMs` | `number` | `120000` | 单次 `invoice_ledger` 工具调用超时预算（毫秒） |
| `workbook` | `string` | `invoice-anomalies.xlsx` | 异常清单 Excel 工作簿默认输出文件名 |

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
      config:
        rulePackFile: rules/invoice-ledger.yaml
        timeoutMs: 120000
        workbook: invoice-anomalies.xlsx
```

## 2. 工具参数（`invoice_ledger`）

| 参数 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `file` | 是 | — | 待核对发票台账路径（`.xlsx` / `.xlsm` / `.csv`，经 `dsh-table-ingest` 读取） |
| `today` | 否 | 当前日期 | 用于日期窗口核对（未来日期、超期报销等）的基准日（`YYYY-MM-DD`） |
| `rulePackFile` | 否 | 插件配置 `rulePackFile` | 单次调用覆盖默认规则包路径 |
| `outFile` | 否 | 插件配置 `workbook` | 输出 3-sheet Excel 工作簿的路径；不可写时自动回退为 `workbookBase64` |

## 3. 规则种类与执行边界（12 / 26 条已执行）

规则包共收录 26 条发票核对规则，其中 12 条在本机确定性执行（覆盖 8 种检查器），其余 14 条因需要税务查验接口或外部凭证而明确标为未执行（`未执行 ≠ 通过`）：

| 检查器类型 | 职责 | 关键参数 / 细节 |
|---|---|---|
| `invoiceKey` | 发票号码与代码格式校验 | 20 位全电发票号全程按字符串保留，防止科学计数法精度丢失 |
| `moneyEquation` | 价税勾稽（金额 + 税额 = 价税合计） | 默认容差 `0.02` 元 |
| `uniqueInvoice` | 单表内重复报销识别 | 按规范化发票键查重 |
| `duplicateAcross` | 跨批次重复识别 | 仅批量模式启用 |
| `dateWindow` | 开票日期合理性校验 | 基于 `today` 检查未来日期与超期窗 |
| `partyMatch` | 购方 / 销方抬头与税号格式 | `usccNamePattern` 默认 `[\u4e00-\u9fff]` |
| `partyCompare` | 购销双方一致性比对 | 识别抬头错填或自开异常 |
| `placeholderScan` | 模板占位符残留扫描 | 锚定匹配常见模板占位词（如 `TBD`、`待填` 等） |

## 4. 输出工作簿结构

导出的 `.xlsx` 文件包含 3 个工作表：

- **`汇总`**：核对总行数、已执行规则数、未执行规则数、按严重度汇总的异常计数。
- **`异常清单`**：逐条列出命中的行号、发票号、规则 ID、严重度、说明与建议动作。
- **`未执行规则`**：逐条列出 14 条未执行规则及其原因，避免将未查验误读为通过。
