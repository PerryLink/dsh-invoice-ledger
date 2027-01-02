# dsh-invoice-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Fichiers locaux uniquement, sans réseau ni appel de modèle

![Capture de la carte de résultat dsh-invoice-ledger](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## Présentation

`dsh-invoice-ledger` est un plugin local d'audit de registres de factures pour DeepSeek Harness. Il lit les fichiers `.xlsx`, `.xlsm` ou `.csv` via `dsh-table-ingest`, exécute 12 règles locales déterministes (doublons de remboursement, cohérence HT + TVA = TTC, en-têtes acheteur/vendeur, fenêtres de dates et détection de marqueurs de modèle), signale explicitement 14 règles non exécutées nécessitant une vérification fiscale externe (`non exécuté != validé`) et génère un rapport Markdown ainsi qu'un classeur Excel d'anomalies à 3 onglets.

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# ex. : dsh plugin --profile web add dsh-invoice-ledger
```

### Premier essai après installation

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(Échantillon fourni : `samples/quickstart/input/invoices.csv`)*

2. Configuration minimale (`cordis.patch.yml`, les valeurs par défaut fonctionnent immédiatement) :

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. Vérifier avec l'échantillon fourni :

```sh
node samples/quickstart/run.mjs --check
```

Désinstallation : `dsh plugin --profile web remove dsh-invoice-ledger`.

## Capacités principales

- **8 vérificateurs déterministes** : Couvre `invoiceKey` (numéros de facture électronique à 20 chiffres conservés en texte), `moneyEquation` (HT + TVA = TTC avec tolérance `0.02`), `uniqueInvoice`, `duplicateAcross` (mode lot), `dateWindow`, `partyMatch`, `partyCompare` et `placeholderScan`.
- **Divulgation explicite des règles non exécutées** : Sur 26 règles du pack, 12 s'exécutent hors ligne et 14 exigeant un contrôle fiscal externe ou des justificatifs originaux sont listées explicitement.
- **Double format de sortie** : Renvoie un rapport Markdown structuré et un classeur Excel à 3 onglets (`汇总`, `异常清单`, `未执行规则`), avec repli automatique en `workbookBase64` si le chemin n'est pas inscriptible.
- **Hors ligne et entrée en lecture seule** : Dépend uniquement de `dsh-table-ingest`, sans appel réseau ni LLM, et ne modifie jamais le fichier source.

## Fonctionnement

![Diagramme de flux dsh-invoice-ledger](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` charge le tableau via `dsh-table-ingest` en conservant les numéros de 20 chiffres en chaînes, applique les 12 règles actives de `rules/invoice-ledger.yaml` via 8 vérificateurs, rassemble les 14 règles non exécutées et produit le résumé Markdown plus le classeur Excel à 3 onglets.

![Sortie terminal quickstart de dsh-invoice-ledger](docs/assets/quickstart.png)

## Commandes, outils et interface

Plugin d'outil côté hôte uniquement, sans commande slash, route web ni panneau UI. Il enregistre 1 outil :

| Outil | Niveau de risque | Description |
|---|---|---|
| `invoice_ledger` | R1 écriture locale | Audite les registres `.xlsx`/`.xlsm`/`.csv` et exporte un classeur d'anomalies à 3 onglets |

Consultez [docs/configuration.md](docs/configuration.md) pour tous les paramètres et le schéma du classeur.

## Configuration

Configurez `rulePackFile` (par défaut `rules/invoice-ledger.yaml`), `timeoutMs` (par défaut `120000`) et `workbook` (par défaut `invoice-anomalies.xlsx`) via `cordis.yml` ou `cordis.patch.yml`. Voir [docs/configuration.md](docs/configuration.md) pour la référence complète et les surcharges par appel.

## Limites de sécurité, permissions et restrictions connues

- **Frontière données et réseau** : Exécution purement locale sans réseau ni modèle ; les fichiers sources restent en lecture seule et seule la cible du classeur est écrite.
- **Portée d'audit** : Ne se connecte ni aux API fiscales ni aux ERP ; les 14 règles externes restent non exécutées et listées explicitement. La sortie assiste la revue humaine et ne constitue pas un avis fiscal ou d'audit.
- **Notes de format** : Les numéros de facture électronique à 20 chiffres doivent rester en texte ; `duplicateAcross` fonctionne uniquement en mode lot.

## Compatibilité

| Dimension | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Dépendances d'exécution | `dsh-table-ingest ^0.2.1` |
| Plateforme | Tout environnement exécutant DSH (ESM pur) |

## Extensions et utilisation avancée

- **Packs de règles personnalisés** : Copiez `rules/invoice-ledger.yaml` pour adapter `usccNamePattern` (par défaut `[\u4e00-\u9fff]`) ou les fenêtres de dates, puis pointez `rulePackFile` vers votre YAML.
- **Surcharges par appel** : Passez `today`, `rulePackFile` et `outFile` à `invoice_ledger` pour contrôler des périodes passées sans modifier le profil.

## FAQ

**Les 14 règles non exécutées signifient-elles que les contrôles sont réussis ?**  
Non. Les règles nécessitant une vérification fiscale externe ou des pièces originales sont explicitement marquées non exécutées dans le rapport Markdown et l'onglet `未执行规则`.

**Pourquoi conserver les numéros de 20 chiffres en chaînes de caractères ?**  
L'analyse numérique des tableurs perd de la précision sur les entiers à 20 chiffres, causant de faux doublons ; la conservation en texte assure une déduplication exacte.

**Que se passe-t-il si le chemin de sortie est en lecture seule ?**  
L'outil renvoie automatiquement le classeur dans `workbookBase64` afin qu'aucun résultat ne soit perdu.

## Écosystème et interopérabilité

- S'appuie sur `dsh-table-ingest` et se combine avec `dsh-einvoice`, `dsh-ap-three-way` et `dsh-finclose-workbench`.
- Consultez le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` exécute `typecheck`, `vitest`, la vérification des citations, la synchronisation README, la vérification autonome et le contrôle du lockfile. Sous licence [Apache License 2.0](LICENSE) ; plugin communautaire non affilié à DeepSeek.
