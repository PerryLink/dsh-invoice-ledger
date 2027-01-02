# dsh-invoice-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apenas arquivos locais, sem rede, sem chamadas a modelos

![Captura do cartão de resultado do dsh-invoice-ledger](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## Visão geral

`dsh-invoice-ledger` é um plugin local de auditoria de livros de faturas para DeepSeek Harness. Lê planilhas `.xlsx`, `.xlsm` ou `.csv` via `dsh-table-ingest`, executa 12 regras determinísticas locais (reembolso duplicado, conciliação subtotal + imposto = total, cabeçalhos comprador/vendedor, janelas de data e varredura de marcadores de modelo), divulga explicitamente 14 regras não executadas que exigem verificação fiscal externa (`não executado != aprovado`) e gera um relatório Markdown mais uma pasta Excel de anomalias com 3 abas.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# ex.: dsh plugin --profile web add dsh-invoice-ledger
```

### Experimente primeiro após instalar

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/invoices.csv`)*

2. Configuração mínima (`cordis.patch.yml`, padrões prontos para uso):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. Verifique com a amostra incluída:

```sh
node samples/quickstart/run.mjs --check
```

Desinstale com `dsh plugin --profile web remove dsh-invoice-ledger`.

## Recursos principais

- **8 verificadores determinísticos**: Cobre `invoiceKey` (números de fatura eletrônica de 20 dígitos preservados como texto), `moneyEquation` (subtotal + imposto = total com tolerância `0.02`), `uniqueInvoice`, `duplicateAcross` (modo lote), `dateWindow`, `partyMatch`, `partyCompare` e `placeholderScan`.
- **Divulgação explícita de regras não executadas**: Das 26 regras do pacote, 12 rodam localmente e 14 que dependem de verificação fiscal ou documentos físicos são listadas explicitamente para nunca parecerem aprovadas.
- **Formato de saída duplo**: Retorna um relatório Markdown estruturado e uma pasta Excel de 3 abas (`汇总`, `异常清单`, `未执行规则`), com fallback automático para `workbookBase64` se o caminho não permitir escrita.
- **Offline e entrada somente leitura**: Depende apenas de `dsh-table-ingest`, sem chamadas de rede ou LLM, preservando o arquivo original intacto.

## Como funciona

![Diagrama de fluxo do dsh-invoice-ledger](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` lê a planilha via `dsh-table-ingest` preservando os números de 20 dígitos como texto, executa as 12 regras ativas de `rules/invoice-ledger.yaml` em 8 verificadores, reúne as 14 regras não executadas e gera o resumo Markdown junto da pasta Excel de 3 abas.

![Saída de terminal quickstart do dsh-invoice-ledger](docs/assets/quickstart.png)

## Comandos, ferramentas e UI

Plugin de ferramenta somente no host sem comandos slash, rotas web ou painéis UI. Registra 1 ferramenta:

| Ferramenta | Nível de risco | Descrição |
|---|---|---|
| `invoice_ledger` | R1 escrita local | Audita livros de faturas `.xlsx`/`.xlsm`/`.csv` e exporta uma pasta de anomalias com 3 abas |

Veja [docs/configuration.md](docs/configuration.md) para parâmetros completos e esquema da pasta.

## Configuração

Configure `rulePackFile` (padrão `rules/invoice-ledger.yaml`), `timeoutMs` (padrão `120000`) e `workbook` (padrão `invoice-anomalies.xlsx`) em `cordis.yml` ou `cordis.patch.yml`. Consulte [docs/configuration.md](docs/configuration.md) para referência completa e substituições por chamada.

## Limites de segurança, permissões e limitações conhecidas

- **Fronteira de dados e rede**: Execução totalmente local sem rede nem modelos; os arquivos de origem permanecem somente leitura e a escrita limita-se ao caminho configurado da pasta.
- **Escopo de auditoria**: Não se conecta a APIs fiscais ou ERPs; as 14 regras externas ficam não executadas e relatadas explicitamente. O resultado apoia revisão humana e não constitui parecer fiscal ou de auditoria.
- **Notas de formato**: Números de fatura eletrônica de 20 dígitos devem permanecer como texto; `duplicateAcross` roda apenas em modo lote.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Dependências de execução | `dsh-table-ingest ^0.2.1` |
| Plataforma | Qualquer ambiente executando DSH (ESM puro) |

## Extensões e uso avançado

- **Pacotes de regras personalizados**: Copie `rules/invoice-ledger.yaml` para ajustar `usccNamePattern` (padrão `[\u4e00-\u9fff]`) ou janelas de data e aponte `rulePackFile` para seu YAML.
- **Substituições por chamada**: Passe `today`, `rulePackFile` e `outFile` ao `invoice_ledger` para auditar períodos históricos sem alterar os padrões do perfil.

## FAQ

**As 14 regras não executadas significam que foram aprovadas?**  
Não. Regras que exigem verificação fiscal externa ou documentos físicos aparecem explicitamente como não executadas no relatório Markdown e na aba `未执行规则`.

**Por que números de fatura de 20 dígitos são mantidos como texto?**  
A conversão numérica de planilhas perde precisão em inteiros de 20 dígitos, causando falsos duplicados; mantê-los como texto garante deduplicação exata.

**O que acontece se o caminho de saída for somente leitura?**  
A ferramenta retorna automaticamente a pasta em `workbookBase64` para evitar perda de resultados.

## Ecossistema e interoperabilidade

- Baseia-se em `dsh-table-ingest` e integra-se a `dsh-einvoice`, `dsh-ap-three-way` e `dsh-finclose-workbench`.
- Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` executa `typecheck`, `vitest`, verificação de citações, sincronização de README, verificação autocontida e lockfile. Licenciado sob [Apache License 2.0](LICENSE); plugin comunitário não afiliado à DeepSeek.
