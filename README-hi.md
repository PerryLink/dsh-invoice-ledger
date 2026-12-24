# dsh-invoice-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · केवल स्थानीय फ़ाइलें, कोई नेटवर्क कॉल नहीं, कोई मॉडल कॉल नहीं
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,672** (2026-10-23 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-invoice-ledger); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

![dsh-invoice-ledger tool result card screenshot](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## परिचय

`dsh-invoice-ledger` DeepSeek Harness के लिए एक स्थानीय इनवॉइस लेज़र ऑडिटिंग प्लगइन है। यह `dsh-table-ingest` के माध्यम से `.xlsx`, `.xlsm`, या `.csv` इनवॉइस लेज़र पढ़ता है, 12 नियतात्मक स्थानीय नियम निष्पादित करता है (डुप्लिकेट प्रतिपूर्ति, राशि-कर मिलान, क्रेता/विक्रेता शीर्षक जाँच, दिनांक विंडो और टेम्पलेट प्लेसहोल्डर स्कैन), बाहरी कर सत्यापन की आवश्यकता वाले 14 अनिष्पादित नियमों को स्पष्ट रूप से प्रकट करता है (`unexecuted != pass`), और एक Markdown रिपोर्ट तथा 3-शीट Excel विसंगति वर्कबुक बनाता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# उदा.: dsh plugin --profile web add dsh-invoice-ledger
```

2. न्यूनतम कॉन्फ़िगरेशन (`cordis.patch.yml`, डिफ़ॉल्ट तुरंत काम करते हैं):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. बंडल किए गए नमूने से सत्यापित करें:

```sh
node samples/quickstart/run.mjs --check
```

अनइंस्टॉल करें: `dsh plugin --profile web remove dsh-invoice-ledger`।

## मुख्य क्षमताएँ

- **8 नियतात्मक चेकर**: `invoiceKey` (20-अंकीय ई-इनवॉइस संख्याएँ स्ट्रिंग के रूप में सुरक्षित), `moneyEquation` (उपयोग + कर = कुल, सहिष्णुता `0.02`), `uniqueInvoice`, `duplicateAcross` (बैच मोड), `dateWindow`, `partyMatch`, `partyCompare`, और `placeholderScan` को कवर करता है।
- **अनिष्पादित नियमों का स्पष्ट प्रकटीकरण**: पैक के 26 नियमों में से 12 स्थानीय रूप से नियतात्मक चलते हैं और बाहरी कर सत्यापन या मूल दस्तावेज़ों की आवश्यकता वाले 14 नियमों को स्पष्ट रूप से सूचीबद्ध किया जाता है ताकि उन्हें कभी उत्तीर्ण न माना जाए।
- **दोहरा आउटपुट प्रारूप**: संरचित Markdown ऑडिट रिपोर्ट के साथ 3-शीट Excel वर्कबुक (`汇总`, `异常清单`, `未执行规则`) देता है; आउटपुट पथ लिखने योग्य न होने पर स्वतः `workbookBase64` पर फ़ॉलबैक करता है।
- **ऑफ़लाइन और केवल-पठन इनपुट**: केवल `dsh-table-ingest` पर निर्भर है, कोई नेटवर्क या LLM कॉल नहीं करता और स्रोत लेज़र को कभी नहीं बदलता।

## यह कैसे काम करता है

![dsh-invoice-ledger workflow diagram](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` `dsh-table-ingest` के माध्यम से 20-अंकीय ई-इनवॉइस संख्याओं को स्ट्रिंग के रूप में सुरक्षित रखते हुए स्प्रेडशीट पढ़ता है, 8 चेकर प्रकारों में `rules/invoice-ledger.yaml` के 12 सक्रिय नियम चलाता है, 14 अनिष्पादित नियम एकत्र करता है, और Markdown सारांश व 3-शीट विसंगति वर्कबुक जारी करता है।

![dsh-invoice-ledger quickstart terminal output](docs/assets/quickstart.png)

## कमांड, टूल्स और UI

यह केवल-होस्ट टूल प्लगइन है जिसमें कोई स्लैश कमांड, वेब रूट या क्लाइंट UI स्लॉट नहीं है। यह 1 टूल पंजीकृत करता है:

| टूल | जोखिम स्तर | विवरण |
|---|---|---|
| `invoice_ledger` | R1 स्थानीय लेखन | `.xlsx`/`.xlsm`/`.csv` इनवॉइस लेज़र का ऑडिट करता है और 3-शीट विसंगति वर्कबुक एक्सपोर्ट करता है |

पूर्ण पैरामीटर और वर्कबुक स्कीमा के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

`cordis.yml` या `cordis.patch.yml` के माध्यम से `rulePackFile` (डिफ़ॉल्ट `rules/invoice-ledger.yaml`), `timeoutMs` (डिफ़ॉल्ट `120000`), और `workbook` (डिफ़ॉल्ट `invoice-anomalies.xlsx`) कॉन्फ़िगर करें। संपूर्ण संदर्भ और प्रति-कॉल ओवरराइड के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **डेटा और नेटवर्क सीमा**: बिना नेटवर्क या मॉडल कॉल के पूर्णतः स्थानीय निष्पादन; स्रोत फ़ाइलें केवल-पठन रहती हैं और लेखन केवल कॉन्फ़िगर किए गए वर्कबुक पथ पर होता है।
- **ऑडिट दायरा**: कर सत्यापन API या ERP सिस्टम से नहीं जुड़ता; बाहरी जाँच वाले 14 नियम अनिष्पादित रहते हैं और स्पष्ट रूप से रिपोर्ट किए जाते हैं। परिणाम मानवीय समीक्षा के लिए हैं और औपचारिक कर या ऑडिट राय नहीं हैं।
- **प्रारूप नोट्स**: 20-अंकीय ई-इनवॉइस संख्याएँ स्ट्रिंग रहनी चाहिए; `duplicateAcross` केवल बैच मोड में चलता है।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| रनटाइम निर्भरताएँ | `dsh-table-ingest ^0.2.1` |
| प्लेटफ़ॉर्म | DSH चलाने वाला कोई भी वातावरण (शुद्ध ESM) |

## एक्सटेंशन और उन्नत उपयोग

- **कस्टम नियम पैक**: `usccNamePattern` (डिफ़ॉल्ट `[\u4e00-\u9fff]`) या दिनांक-विंडो सीमाएँ समायोजित करने के लिए `rules/invoice-ledger.yaml` की प्रति बनाएँ और `rulePackFile` को अपने कस्टम YAML पर इंगित करें।
- **प्रति-कॉल ओवरराइड**: प्रोफ़ाइल डिफ़ॉल्ट बदले बिना ऐतिहासिक अवधि की जांच के लिए `invoice_ledger` में `today`, `rulePackFile`, और `outFile` पास करें।

## FAQ

**क्या 14 अनिष्पादित नियमों का अर्थ है कि वे जाँचें उत्तीर्ण हो गईं?**  
नहीं। बाहरी कर सत्यापन या मूल दस्तावेज़ तुलना की आवश्यकता वाले नियमों को Markdown रिपोर्ट और `未执行规则` शीट दोनों में स्पष्ट रूप से अनिष्पादित चिह्नित किया जाता है।

**20-अंकीय ई-इनवॉइस संख्याओं को स्ट्रिंग के रूप में क्यों रखा जाता है?**  
मानक स्प्रेडशीट संख्यात्मक पार्सिंग 20-अंकीय पूर्णांकों पर सटीकता खो देती है, जिससे गलत डुप्लिकेट मिलान हो सकते हैं। उन्हें स्ट्रिंग रखने से सटीक डिडुप्लिकेशन सुनिश्चित होता है।

**यदि वर्कबुक आउटपुट पथ केवल-पठन हो तो क्या होता है?**  
टूल स्वतः `workbookBase64` में वर्कबुक लौटाता है ताकि कोई ऑडिट आउटपुट न खोए।

## इकोसिस्टम और इंटरऑपरेबिलिटी

- [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) पर आधारित है और [dsh-einvoice](https://github.com/PerryLink/dsh-einvoice), [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way), तथा [dsh-finclose-workbench](https://github.com/PerryLink/dsh-finclose-workbench) के साथ सहजता से जुड़ता है।
- पूरे 99-प्लगइन PerryLink DSH कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` `typecheck`, `vitest`, उद्धरण जाँच, README सिंक जाँच, स्व-निहित सत्यापन और लॉकफ़ाइल जाँच चलाता है। [Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
<!-- /automd:footer -->
