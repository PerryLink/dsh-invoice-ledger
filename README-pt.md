# dsh-invoice-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Apenas arquivos locais, sem chamadas de rede nem chamadas de modelo
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,672** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-invoice-ledger); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

![dsh-invoice-ledger tool result card screenshot](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## Visão geral

`dsh-invoice-ledger` é um plugin local de auditoria de livros de notas fiscais para DeepSeek Harness. Ele lê planilhas `.xlsx`, `.xlsm` ou `.csv` via `dsh-table-ingest`, executa 12 regras locais determinísticas (reembolso duplicado, conciliação de valor e imposto, validação de cabeçalhos comprador/vendedor, janelas de data e varredura de marcadores de modelo), divulga explicitamente 14 regras não executadas que exigem verificação fiscal externa (`não executado ≠ aprovado`) e gera um relatório Markdown junto com uma pasta de trabalho Excel de anomalias com 3 abas.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# ex.: dsh plugin --profile web add dsh-invoice-ledger
```

2. Configuração mínima (`cordis.patch.yml`, os padrões funcionam prontamente):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. Verifique com o exemplo incluído:

```sh
node samples/quickstart/run.mjs --check
```

Desinstalação: `dsh plugin --profile web remove dsh-invoice-ledger`.

## Principais recursos

- **8 verificadores determinísticos**: cobre `invoiceKey` (números de nota fiscal eletrônica de 20 dígitos preservados como strings), `moneyEquation` (subtotal + imposto = total com tolerância de `0.02`), `uniqueInvoice`, `duplicateAcross` (modo em lote), `dateWindow`, `partyMatch`, `partyCompare` e `placeholderScan`.
- **Divulgação explícita de regras não executadas**: das 26 regras do pacote, 12 rodam localmente de forma determinística e as 14 que dependem de verificação fiscal externa ou comprovantes físicos são listadas explicitamente para nunca aparecerem como aprovadas.
- **Formato de saída duplo**: retorna um relatório Markdown estruturado e uma pasta de trabalho Excel com 3 abas (`汇总`, `异常清单`, `未执行规则`), recorrendo automaticamente a `workbookBase64` se o caminho de saída não for gravável.
- **Offline e entrada somente leitura**: depende apenas de `dsh-table-ingest`, sem chamadas de rede ou LLM, e nunca altera a planilha original.

## Como funciona

![dsh-invoice-ledger workflow diagram](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` ingere a planilha via `dsh-table-ingest` mantendo os números de 20 dígitos como texto, executa as 12 regras ativas de `rules/invoice-ledger.yaml` em 8 tipos de verificadores, reúne as 14 regras não executadas e gera o resumo Markdown e a pasta de trabalho de anomalias com 3 abas.

![dsh-invoice-ledger quickstart terminal output](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

Plugin de ferramenta somente Host, sem comandos slash, rotas web ou painéis de UI cliente. Registra 1 ferramenta:

| Ferramenta | Nível de risco | Descrição |
|---|---|---|
| `invoice_ledger` | R1 escrita local | Audita livros fiscais `.xlsx`/`.xlsm`/`.csv` e exporta uma pasta de trabalho de anomalias com 3 abas |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros completos e esquema da pasta de trabalho.

## Configuração

Configure `rulePackFile` (padrão `rules/invoice-ledger.yaml`), `timeoutMs` (padrão `120000`) e `workbook` (padrão `invoice-anomalies.xlsx`) via `cordis.yml` ou `cordis.patch.yml`. Veja [docs/configuration.md](docs/configuration.md) para a referência completa e substituições por chamada.

## Limites de segurança, permissões e limitações conhecidas

- **Limite de dados e rede**: execução totalmente local sem acesso à rede nem chamadas de modelo; arquivos de origem permanecem somente leitura e gravações ocorrem apenas no caminho configurado da pasta de trabalho.
- **Escopo de auditoria**: não se conecta a APIs fiscais nem sistemas ERP; as 14 regras dependentes de verificação externa permanecem não executadas e são relatadas explicitamente. O resultado apoia a revisão humana e não constitui parecer fiscal ou de auditoria formal.
- **Notas de formato**: números de nota fiscal eletrônica de 20 dígitos devem permanecer como texto; `duplicateAcross` atua apenas no modo em lote.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Dependências de execução | `dsh-table-ingest ^0.2.1` |
| Plataforma | Qualquer ambiente que execute DSH (ESM puro) |

## Extensões e uso avançado

- **Pacotes de regras personalizados**: copie `rules/invoice-ledger.yaml` para ajustar `usccNamePattern` (padrão `[\u4e00-\u9fff]`) ou limites de janela de data e aponte `rulePackFile` para seu YAML personalizado.
- **Substituições por chamada**: passe `today`, `rulePackFile` e `outFile` para `invoice_ledger` ao auditar períodos históricos sem alterar os padrões do perfil.

## FAQ

**As 14 regras não executadas significam que essas verificações passaram?**  
Não. Regras que exigem verificação fiscal externa ou conferência de documentos originais são marcadas explicitamente como não executadas no relatório Markdown e na aba `未执行规则`.

**Por que números de nota fiscal eletrônica de 20 dígitos são mantidos como strings?**  
O parsing numérico padrão de planilhas perde precisão em inteiros de 20 dígitos, podendo causar falsos duplicados. Preservá-los como texto garante deduplicação exata.

**O que acontece se o caminho de saída da pasta de trabalho for somente leitura?**  
A ferramenta retorna automaticamente a pasta de trabalho em `workbookBase64` para que nenhum resultado seja perdido.

## Ecossistema e interoperabilidade

- Baseado em [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) e compatível com [dsh-einvoice](https://github.com/PerryLink/dsh-einvoice), [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way) e [dsh-finclose-workbench](https://github.com/PerryLink/dsh-finclose-workbench).
- Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins PerryLink DSH.

## Desenvolvimento e licença

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` executa `typecheck`, `vitest`, verificação de citações, sincronização de README, verificação autocontida e validação de lockfile. Licenciado sob [Apache License 2.0](LICENSE). Plugin comunitário, sem afiliação oficial com a DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
