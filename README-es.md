# dsh-invoice-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Solo archivos locales, sin llamadas de red ni llamadas a modelos
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,672** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-invoice-ledger); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

![dsh-invoice-ledger tool result card screenshot](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## Descripción general

`dsh-invoice-ledger` es un plugin local de auditoría de libros de facturas para DeepSeek Harness. Lee libros de facturas `.xlsx`, `.xlsm` o `.csv` mediante `dsh-table-ingest`, ejecuta 12 reglas deterministas locales (reembolsos duplicados, conciliación de importe e impuestos, validación de encabezados comprador/vendedor, ventanas de fecha y escaneo de marcadores de plantilla), informa explícitamente las 14 reglas no ejecutadas que requieren verificación fiscal externa (`no ejecutado ≠ aprobado`) y genera un informe Markdown junto con un libro de Excel de anomalías de 3 hojas.

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# ej.: dsh plugin --profile web add dsh-invoice-ledger
```

2. Configuración mínima (`cordis.patch.yml`, los valores predeterminados funcionan de inmediato):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. Verifica con el ejemplo incluido:

```sh
node samples/quickstart/run.mjs --check
```

Desinstalación: `dsh plugin --profile web remove dsh-invoice-ledger`.

## Capacidades principales

- **8 verificadores deterministas**: cubre `invoiceKey` (números de factura electrónica de 20 dígitos preservados como cadenas), `moneyEquation` (subtotal + impuesto = total con tolerancia de `0.02`), `uniqueInvoice`, `duplicateAcross` (modo por lotes), `dateWindow`, `partyMatch`, `partyCompare` y `placeholderScan`.
- **Divulgación explícita de reglas no ejecutadas**: de las 26 reglas del paquete, 12 se ejecutan localmente de forma determinista y las 14 que requieren verificación tributaria externa o comprobantes físicos se enumeran explícitamente para que nunca se presenten como aprobadas.
- **Formato de salida dual**: devuelve un informe de auditoría Markdown estructurado y un libro Excel de 3 hojas (`汇总`, `异常清单`, `未执行规则`), recurriendo automáticamente a `workbookBase64` si la ruta de salida no tiene permisos de escritura.
- **Sin conexión y lectura de solo lectura**: depende únicamente de `dsh-table-ingest`, no realiza llamadas de red ni de LLM y nunca modifica el libro de facturas original.

## Cómo funciona

![dsh-invoice-ledger workflow diagram](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` ingiere la hoja de cálculo mediante `dsh-table-ingest` conservando los números de factura electrónica de 20 dígitos como cadenas, ejecuta las 12 reglas activas de `rules/invoice-ledger.yaml` en 8 tipos de verificadores, recopila las 14 reglas no ejecutadas y genera un resumen Markdown más un libro de anomalías de 3 hojas.

![dsh-invoice-ledger quickstart terminal output](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

Es un plugin de herramientas solo para Host, sin comandos de barra, rutas web ni paneles de interfaz de cliente. Registra 1 herramienta:

| Herramienta | Nivel de riesgo | Descripción |
|---|---|---|
| `invoice_ledger` | R1 escritura local | Audita libros de facturas `.xlsx`/`.xlsm`/`.csv` y exporta un libro de anomalías de 3 hojas |

Consulta [docs/configuration.md](docs/configuration.md) para ver los parámetros completos y el esquema del libro.

## Configuración

Configura `rulePackFile` (predeterminado `rules/invoice-ledger.yaml`), `timeoutMs` (predeterminado `120000`) y `workbook` (predeterminado `invoice-anomalies.xlsx`) mediante `cordis.yml` o `cordis.patch.yml`. Consulta [docs/configuration.md](docs/configuration.md) para la referencia completa y las anulaciones por llamada.

## Límites de seguridad, permisos y limitaciones conocidas

- **Límites de datos y red**: ejecución totalmente local sin acceso a red ni llamadas a modelos; los archivos fuente permanecen en solo lectura y las escrituras se limitan a la ruta configurada del libro.
- **Alcance de auditoría**: no se conecta a APIs tributarias ni sistemas ERP; las 14 reglas que requieren verificación externa permanecen sin ejecutar y se informan explícitamente. Los resultados apoyan la revisión humana y no constituyen un dictamen fiscal ni contable formal.
- **Notas de formato**: los números de factura electrónica de 20 dígitos deben conservarse como texto; `duplicateAcross` solo actúa en modo por lotes.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Dependencias de ejecución | `dsh-table-ingest ^0.2.1` |
| Plataforma | Cualquier entorno compatible con DSH (ESM puro) |

## Extensiones y uso avanzado

- **Paquetes de reglas personalizados**: copia `rules/invoice-ledger.yaml` para ajustar `usccNamePattern` (predeterminado `[\u4e00-\u9fff]`) o los umbrales de ventana de fecha y apunta `rulePackFile` a tu archivo YAML personalizado.
- **Anulaciones por llamada**: pasa `today`, `rulePackFile` y `outFile` a `invoice_ledger` para auditar periodos históricos sin cambiar la configuración predeterminada del perfil.

## FAQ

**¿Las 14 reglas no ejecutadas significan que esas comprobaciones aprobaron?**  
No. Las reglas que requieren verificación fiscal externa o cotejo con documentos originales se marcan explícitamente como no ejecutadas tanto en el informe Markdown como en la hoja `未执行规则`.

**¿Por qué se conservan como texto los números de factura electrónica de 20 dígitos?**  
El análisis numérico estándar de hojas de cálculo pierde precisión en enteros de 20 dígitos, lo que puede provocar falsos duplicados. Conservarlos como cadenas garantiza una deduplicación exacta.

**¿Qué pasa si la ruta de salida del libro es de solo lectura?**  
La herramienta recurre automáticamente a devolver el libro en `workbookBase64` para que no se pierda ningún resultado.

## Ecosistema e interoperabilidad

- Se basa en [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) y se combina con [dsh-einvoice](https://github.com/PerryLink/dsh-einvoice), [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way) y [dsh-finclose-workbench](https://github.com/PerryLink/dsh-finclose-workbench).
- Consulta [docs/family.md](docs/family.md) para el catálogo completo de 99 plugins PerryLink DSH.

## Desarrollo y licencia

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` ejecuta `typecheck`, `vitest`, validación de citas, comprobación de sincronización de README, verificación autocontenida y comprobación de lockfile. Licencia [Apache License 2.0](LICENSE). Plugin comunitario, sin afiliación oficial con DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
