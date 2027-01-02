# dsh-invoice-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,672**（2026-10-23 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-invoice-ledger)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

![dsh-invoice-ledger 工具结果卡片截图](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## 简介

`dsh-invoice-ledger` 是面向 DeepSeek Harness 的本地发票台账核对插件。它通过 `dsh-table-ingest` 直接读取 `.xlsx`、`.xlsm` 或 `.csv` 发票台账，执行 12 条可在本机确定性运行的规则（覆盖重复报销、价税勾稽、抬头与税号格式、开票日期窗口及模板占位符扫描），同时把需要外部税务查验的 14 条规则显式列为未执行项（`未执行 ≠ 通过`），并输出 Markdown 核对报告与 3 工作表异常工作簿。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# 例如：dsh plugin --profile web add dsh-invoice-ledger
```

### 装完后第一句试试

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/invoices.csv`，零准备直接可测)*


2. 最小配置（`cordis.patch.yml`，默认参数开箱可用）：

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. 运行随包样例验证：

```sh
node samples/quickstart/run.mjs --check
```

卸载命令：`dsh plugin --profile web remove dsh-invoice-ledger`。

**首跑对话示例**：*「用 `dsh-invoice-ledger` 核验我的发票台账 CSV，检查 20 位全电发票号格式、价税合计勾稽与重复开票记录。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **8 类确定性检查器**：覆盖 `invoiceKey`（20 位全电发票号按字符串保真）、`moneyEquation`（金额 + 税额 = 价税合计，容差 `0.02` 元）、`uniqueInvoice`（单表查重）、`duplicateAcross`（跨批次查重）、`dateWindow`（开票日期窗口）、`partyMatch`、`partyCompare` 与 `placeholderScan`。
- **未执行项显式披露**：规则包共 26 条规则，本机执行 12 条，其余 14 条需要税务查验接口或外部凭证的规则在报告与工作簿中逐条列出，不将未核验呈现为通过。
- **双格式输出**：返回结构化 Markdown 报告，并生成包含 `汇总`、`异常清单`、`未执行规则` 3 个工作表的 Excel 工作簿（目录不可写时自动回退为 `workbookBase64`）。
- **纯本地零外联**：仅依赖 `dsh-table-ingest` 读表，不发起网络请求、不调用外部模型、不改写原始发票台账。

## 工作原理

![dsh-invoice-ledger 核对流程图](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` 读取输入台账后，先由 `dsh-table-ingest` 完成字段解析与 20 位全电发票号字符串保真，再按 `rules/invoice-ledger.yaml` 中的 8 类检查器逐行执行 12 条本机规则，汇总差异与 14 条未执行规则，最终渲染 Markdown 报告并写出 3 工作表 Excel 文件。

![dsh-invoice-ledger quickstart 终端输出](docs/assets/quickstart.png)

## 命令、工具与界面

本插件为纯 Host 工具插件，不注册斜杠命令、Web 路由或客户端 UI 面板，仅向宿主注册 1 个工具：

| 工具 | 风险级别 | 说明 |
|---|---|---|
| `invoice_ledger` | R1 本地写 | 读取 `.xlsx`/`.xlsm`/`.csv` 发票台账，执行规则核对并导出 3 工作表异常工作簿 |

完整参数与工作簿结构见 [docs/configuration.md](docs/configuration.md)。

## 配置

支持通过 `cordis.yml` / `cordis.patch.yml` 配置 `rulePackFile`（默认 `rules/invoice-ledger.yaml`）、`timeoutMs`（默认 `120000`）与 `workbook`（默认 `invoice-anomalies.xlsx`）。完整配置表与单次调用覆盖参数见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **数据与网络边界**：纯本地执行，无网络访问、无模型调用；原始发票台账只读，仅在显式输出路径写出异常工作簿。
- **核对范围限制**：不连接税务总局查验接口或 ERP 系统，14 条依赖外部查验/原件核实的规则默认不执行并明确标注；核对结果供财务人工复核，不构成税务或审计合规结论。
- **格式约定**：20 位全电发票号需保留文本形态；跨批次查重（`duplicateAcross`）仅在批量模式下生效。

## 兼容性

| 维度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 运行时依赖 | `dsh-table-ingest ^0.2.1` |
| 平台 | 所有支持 DSH 的桌面与服务器环境（纯 ESM） |

## 扩展与进阶

- **自定义规则包**：复制 `rules/invoice-ledger.yaml`，按企业抬头规范调整 `usccNamePattern`（默认 `[\u4e00-\u9fff]`）或日期窗口阈值，通过 `rulePackFile` 注入。
- **单次调用覆盖**：调用 `invoice_ledger` 时可传入 `today`（基准日）、`rulePackFile` 与 `outFile` 覆盖默认配置，适合历史月份回溯核对。

## FAQ

**未执行的 14 条规则代表通过吗？**  
不代表。规则包将需要外部税务查验或原件比对的规则标为未执行，并在报告与工作簿的 `未执行规则` 表中完整列出，提示人工补充核验。

**为什么 20 位全电发票号在 Excel 里容易变形？**  
电子表格默认会把超长纯数字转为浮点数并截断末位。本插件通过 `dsh-table-ingest` 按字符串读取并保持文本格式，避免重复报销漏判。

**输出路径不可写时怎么办？**  
当目标路径无写权限或处于只读环境时，工具不会丢失结果，而是自动在返回值中附带 `workbookBase64`。

## 生态与互操作

- 依赖 [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) 读取多格式表格，可与 [dsh-einvoice](https://github.com/PerryLink/dsh-einvoice)、[dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way)、[dsh-finclose-workbench](https://github.com/PerryLink/dsh-finclose-workbench) 组合用于月结与报销审核流程。
- 完整 99 个 PerryLink DSH 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依次执行 `typecheck`、`vitest`、引文校验、README 同步检查、自包含校验与锁文件校验。本项目采用 [Apache License 2.0](LICENSE) 开源，社区维护，与 DeepSeek 官方无关。

<!-- automd:footer -->
<!-- /automd:footer -->
