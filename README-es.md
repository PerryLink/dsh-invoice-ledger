# dsh-invoice-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Solo archivos locales, sin red, sin llamadas a modelos

![Captura de la tarjeta de resultado de dsh-invoice-ledger](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## Descripción general

`dsh-invoice-ledger` es un complemento local de auditoría de libros de facturas para DeepSeek Harness. Lee libros `.xlsx`, `.xlsm` o `.csv` mediante `dsh-table-ingest`, ejecuta 12 reglas deterministas locales (reembolsos duplicados, cuadre subtotal + impuesto = total, encabezados comprador/vendedor, ventanas de fecha y detección de marcadores de plantilla), divulga explícitamente 14 reglas no ejecutadas que requieren verificación fiscal externa (`no ejecutado != aprobado`) y genera un informe Markdown junto con un libro Excel de anomalías de 3 hojas.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# ej.: dsh plugin --profile web add dsh-invoice-ledger
```

### Prueba esto primero tras instalar

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/invoices.csv`)*

2. Configuración mínima (`cordis.patch.yml`, los valores por defecto funcionan de inmediato):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. Verifica con la muestra incluida:

```sh
node samples/quickstart/run.mjs --check
```

Desinstala con `dsh plugin --profile web remove dsh-invoice-ledger`.

## Capacidades principales

- **8 verificadores deterministas**: Cubre `invoiceKey` (números de factura electrónica de 20 dígitos preservados como texto), `moneyEquation` (subtotal + impuesto = total con tolerancia `0.02`), `uniqueInvoice`, `duplicateAcross` (modo lote), `dateWindow`, `partyMatch`, `partyCompare` y `placeholderScan`.
- **Divulgación explícita de reglas no ejecutadas**: De 26 reglas del paquete, 12 se ejecutan localmente y las 14 que requieren verificación tributaria o documentos físicos se listan explícitamente para no tratarlas nunca como aprobadas.
- **Doble formato de salida**: Devuelve un informe Markdown estructurado y un libro Excel de 3 hojas (`汇总`, `异常清单`, `未执行规则`), con respaldo automático en `workbookBase64` si la ruta no admite escritura.
- **Sin conexión y entrada de solo lectura**: Depende únicamente de `dsh-table-ingest`, no realiza llamadas de red ni LLM y nunca modifica el archivo fuente.

## Cómo funciona

![Diagrama de flujo de dsh-invoice-ledger](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` lee la hoja mediante `dsh-table-ingest` preservando los números de factura de 20 dígitos como cadenas, aplica las 12 reglas activas de `rules/invoice-ledger.yaml` en 8 verificadores, recopila las 14 reglas no ejecutadas y emite el resumen Markdown más el libro Excel de 3 hojas.

![Salida de terminal de inicio rápido de dsh-invoice-ledger](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

Complemento de herramientas solo en host sin comandos slash, rutas web ni paneles UI. Registra 1 herramienta:

| Herramienta | Nivel de riesgo | Descripción |
|---|---|---|
| `invoice_ledger` | R1 escritura local | Audita libros de facturas `.xlsx`/`.xlsm`/`.csv` y exporta un libro de anomalías de 3 hojas |

Consulta [docs/configuration.md](docs/configuration.md) para ver todos los parámetros y el esquema del libro.

## Configuración

Configura `rulePackFile` (por defecto `rules/invoice-ledger.yaml`), `timeoutMs` (por defecto `120000`) y `workbook` (por defecto `invoice-anomalies.xlsx`) en `cordis.yml` o `cordis.patch.yml`. Consulta [docs/configuration.md](docs/configuration.md) para la referencia completa y anulaciones por llamada.

## Límites de seguridad, permisos y limitaciones conocidas

- **Límites de datos y red**: Ejecución 100 % local sin red ni modelos; los archivos origen permanecen en solo lectura y solo se escribe en la ruta configurada del libro.
- **Alcance de auditoría**: No se conecta a APIs tributarias ni ERPs; las 14 reglas externas permanecen sin ejecutar y se reportan explícitamente. El resultado apoya la revisión humana y no es una opinión fiscal ni de auditoría.
- **Notas de formato**: Los números de factura electrónica de 20 dígitos deben permanecer como texto; `duplicateAcross` solo opera en modo lote.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Dependencias de ejecución | `dsh-table-ingest ^0.2.1` |
| Plataforma | Cualquier entorno que ejecute DSH (ESM puro) |

## Extensiones y uso avanzado

- **Paquetes de reglas personalizados**: Copia `rules/invoice-ledger.yaml` para ajustar `usccNamePattern` (por defecto `[\u4e00-\u9fff]`) o las ventanas de fecha y apunta `rulePackFile` a tu YAML.
- **Anulaciones por llamada**: Pasa `today`, `rulePackFile` y `outFile` a `invoice_ledger` para auditar periodos históricos sin alterar el perfil.

## FAQ

**¿Las 14 reglas no ejecutadas significan que aprobaron?**  
No. Las reglas que requieren verificación fiscal externa o documentos físicos se marcan explícitamente como no ejecutadas tanto en el informe Markdown como en la hoja `未执行规则`.

**¿Por qué se conservan como texto los números de factura de 20 dígitos?**  
El análisis numérico de hojas de cálculo pierde precisión en enteros de 20 dígitos y provoca falsos duplicados; mantenerlos como texto garantiza deduplicación exacta.

**¿Qué ocurre si la ruta de salida del libro es de solo lectura?**  
La herramienta devuelve automáticamente el libro en `workbookBase64` para no perder resultados.

## Ecosistema e interoperabilidad

- Se apoya en `dsh-table-ingest` y combina con `dsh-einvoice`, `dsh-ap-three-way` y `dsh-finclose-workbench`.
- Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` ejecuta `typecheck`, `vitest`, validación de citas, sincronización de README, verificación autocontenida y verificación del lockfile. Licencia [Apache License 2.0](LICENSE); complemento comunitario no afiliado a DeepSeek.
