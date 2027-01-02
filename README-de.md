# dsh-invoice-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Nur lokale Dateien, kein Netzwerk, keine Modellaufrufe

![dsh-invoice-ledger Tool-Ergebniskarte](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## Überblick

`dsh-invoice-ledger` ist ein lokales Rechnungsbuch-Prüf-Plugin für DeepSeek Harness. Es liest `.xlsx`-, `.xlsm`- oder `.csv`-Rechnungsbücher über `dsh-table-ingest`, führt 12 deterministische lokale Regeln aus (Doppelterstattung, Netto + Steuer = Brutto, Käufer-/Verkäuferköpfe, Datumsfenster und Platzhalter-Scan), weist 14 nicht ausgeführte Regeln mit externer Steuerprüfpflicht explizit aus (`nicht ausgeführt != bestanden`) und liefert einen Markdown-Bericht sowie eine Excel-Arbeitsmappe mit 3 Blättern.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# z. B.: dsh plugin --profile web add dsh-invoice-ledger
```

### Nach der Installation zuerst testen

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/invoices.csv`)*

2. Minimalkonfiguration (`cordis.patch.yml`, Standardwerte funktionieren direkt):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. Mit dem mitgelieferten Beispiel prüfen:

```sh
node samples/quickstart/run.mjs --check
```

Deinstallieren mit `dsh plugin --profile web remove dsh-invoice-ledger`.

## Kernfunktionen

- **8 deterministische Prüfer**: Deckt `invoiceKey` (20-stellige E-Rechnungsnummern als Text erhalten), `moneyEquation` (Netto + Steuer = Brutto innerhalb `0.02` Toleranz), `uniqueInvoice`, `duplicateAcross` (Batch-Modus), `dateWindow`, `partyMatch`, `partyCompare` und `placeholderScan` ab.
- **Explizite Offenlegung nicht ausgeführter Regeln**: Von 26 Regeln laufen 12 lokal; 14 Regeln mit externer Steuer- oder Originalbelegprüfung werden explizit gelistet, damit Ungeprüftes nie als bestanden gilt.
- **Doppeltes Ausgabeformat**: Erzeugt einen strukturierten Markdown-Bericht und eine 3-Blatt-Excel-Mappe (`汇总`, `异常清单`, `未执行规则`) mit automatischem Fallback auf `workbookBase64` bei schreibgeschütztem Zielpfad.
- **Offline & schreibgeschützte Eingabe**: Hängt nur von `dsh-table-ingest` ab, macht keine Netzwerk- oder LLM-Aufrufe und verändert die Quelldatei nicht.

## Funktionsweise

![dsh-invoice-ledger Ablaufdiagramm](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` liest die Tabelle via `dsh-table-ingest` mit Text-Erhalt für 20-stellige Rechnungsnummern, führt die 12 aktiven Regeln aus `rules/invoice-ledger.yaml` über 8 Prüfer aus, sammelt die 14 nicht ausgeführten Regeln und gibt Markdown-Bericht sowie 3-Blatt-Arbeitsmappe aus.

![dsh-invoice-ledger Quickstart-Terminalausgabe](docs/assets/quickstart.png)

## Befehle, Tools & UI

Reines Host-Tool-Plugin ohne Slash-Befehle, Web-Routen oder Client-UI-Slots. Registriert 1 Tool:

| Tool | Risikostufe | Beschreibung |
|---|---|---|
| `invoice_ledger` | R1 lokaler Schreibzugriff | Prüft `.xlsx`/`.xlsm`/`.csv`-Rechnungsbücher und exportiert eine 3-Blatt-Anomalienmappe |

Alle Parameter und das Mappenschema finden Sie in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Konfigurieren Sie `rulePackFile` (Standard `rules/invoice-ledger.yaml`), `timeoutMs` (Standard `120000`) und `workbook` (Standard `invoice-anomalies.xlsx`) über `cordis.yml` oder `cordis.patch.yml`. Vollständige Referenz und Aufruf-Overrides in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Daten- & Netzwerkgrenze**: Vollständig lokal ohne Netzwerk- oder Modellaufrufe; Quelldateien bleiben schreibgeschützt, geschrieben wird nur an den konfigurierten Mappenpfad.
- **Prüfungsumfang**: Keine Anbindung an Steuer-APIs oder ERP-Systeme; die 14 externen Regeln bleiben unausgeführt und explizit dokumentiert. Dient der manuellen Prüfung und ersetzt kein Steuer- oder Prüfungsurteil.
- **Formathinweise**: 20-stellige E-Rechnungsnummern müssen Text bleiben; `duplicateAcross` greift nur im Batch-Modus.

## Kompatibilität

| Dimension | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Laufzeitabhängigkeiten | `dsh-table-ingest ^0.2.1` |
| Plattform | Jede DSH-fähige Umgebung (Pure ESM) |

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Regelpakete**: Kopieren Sie `rules/invoice-ledger.yaml`, passen Sie `usccNamePattern` (Standard `[\u4e00-\u9fff]`) oder Datumsfenster an und verweisen Sie per `rulePackFile` darauf.
- **Aufruf-Overrides**: Übergeben Sie `today`, `rulePackFile` und `outFile` an `invoice_ledger` für rückwirkende Periodenprüfungen ohne Profiländerung.

## FAQ

**Bedeuten die 14 nicht ausgeführten Regeln, dass sie bestanden wurden?**  
Nein. Regeln mit externer Steuer- oder Originalbelegprüfung werden im Markdown-Bericht und im Blatt `未执行规则` ausdrücklich als nicht ausgeführt ausgewiesen.

**Warum bleiben 20-stellige E-Rechnungsnummern Text?**  
Numerisches Parsen in Tabellenkalkulationen verliert Präzision bei 20-stelligen Ganzzahlen und erzeugt falsche Duplikate; Text erhält die exakte Deduplizierung.

**Was passiert bei schreibgeschütztem Ausgabepfad?**  
Das Tool liefert die Arbeitsmappe automatisch als `workbookBase64` zurück, sodass kein Ergebnis verloren geht.

## Ökosystem & Interoperabilität

- Baut auf `dsh-table-ingest` auf und ergänzt `dsh-einvoice`, `dsh-ap-three-way` sowie `dsh-finclose-workbench`.
- Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` führt `typecheck`, `vitest`, Zitationsprüfung, README-Sync, Self-Contained- und Lockfile-Prüfung aus. Lizenziert unter [Apache License 2.0](LICENSE); Community-Plugin ohne Verbindung zu DeepSeek.
