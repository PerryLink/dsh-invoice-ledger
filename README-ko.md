# dsh-invoice-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 로컬 파일 전용 · 네트워크 호출 없음 · 모델 호출 없음

![dsh-invoice-ledger 도구 결과 카드 스크린샷](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## 개요

`dsh-invoice-ledger`는 DeepSeek Harness용 로컬 송장 원장 감사 플러그인입니다. `dsh-table-ingest`를 통해 `.xlsx`, `.xlsm`, `.csv` 송장 원장을 읽고 12개 결정적 로컬 규칙(중복 정산, 공급가·세액 검증, 매입/매출처 헤더 검증, 발행일 기간, 템플릿 자리표시자 스캔)을 실행합니다. 외부 세무 조회가 필요한 14개 규칙은 미실행 항목으로 명시하며(`미실행 ≠ 통과`), Markdown 보고서와 3시트 이상 내역 통합 문서를 출력합니다.

## 빠른 시작

1. 플러그인을 설치합니다:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# 예: dsh plugin --profile web add dsh-invoice-ledger
```

### 설치 후 첫 프롬프트 예시

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/invoices.csv`)*

2. 최소 설정(`cordis.patch.yml`, 기본값으로 바로 사용 가능):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. 내장 샘플로 검증합니다:

```sh
node samples/quickstart/run.mjs --check
```

제거: `dsh plugin --profile web remove dsh-invoice-ledger`.

## 핵심 기능

- **8종 결정적 검사기**: `invoiceKey`(20자리 전자송장 번호 문자열 보존), `moneyEquation`(공급가 + 세액 = 합계, 허용 오차 `0.02`), `uniqueInvoice`, `duplicateAcross`(배치 모드), `dateWindow`, `partyMatch`, `partyCompare`, `placeholderScan`을 지원합니다.
- **미실행 규칙 명시**: 전체 26개 규칙 중 12개는 오프라인에서 실행하고 외부 세무 검증이나 원본 확인이 필요한 14개는 보고서와 시트에 명시해 미검사 항목이 통과로 오인되지 않게 합니다.
- **이중 출력 형식**: 구조화된 Markdown 보고서와 3시트 Excel 통합 문서(`汇总`, `异常清单`, `未执行规则`)를 생성하며, 출력 경로가 쓰기 불가인 경우 `workbookBase64`로 자동 폴백합니다.
- **오프라인 및 읽기 전용 입력**: `dsh-table-ingest`에만 의존하며 네트워크·LLM 호출이나 원본 원장 수정을 수행하지 않습니다.

## 동작 방식

![dsh-invoice-ledger 워크플로 다이어그램](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger`가 `dsh-table-ingest`로 20자리 전자송장 번호를 문자열로 유지한 채 시트를 읽고, `rules/invoice-ledger.yaml`의 8종 검사기로 12개 로컬 규칙을 실행한 뒤 14개 미실행 규칙과 함께 Markdown 요약 및 3시트 이상 통합 문서를 출력합니다.

![dsh-invoice-ledger quickstart 터미널 출력](docs/assets/quickstart.png)

## 명령, 도구 및 UI

슬래시 명령, 웹 라우트, 클라이언트 UI 슬롯이 없는 호스트 전용 도구 플러그인으로 1개 도구를 등록합니다:

| 도구 | 위험 등급 | 설명 |
|---|---|---|
| `invoice_ledger` | R1 로컬 쓰기 | `.xlsx`/`.xlsm`/`.csv` 송장 원장을 감사하고 3시트 이상 통합 문서를 내보냄 |

전체 매개변수와 통합 문서 스키마는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

`cordis.yml` 또는 `cordis.patch.yml`에서 `rulePackFile`(기본 `rules/invoice-ledger.yaml`), `timeoutMs`(기본 `120000`), `workbook`(기본 `invoice-anomalies.xlsx`)을 설정할 수 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **데이터 및 네트워크 경계**: 완전 로컬 실행으로 네트워크·모델 호출이 없으며, 원본 파일은 읽기 전용이고 지정된 통합 문서 경로에만 씁니다.
- **감사 범위**: 세무 조회 API나 ERP에 연결하지 않습니다. 외부 확인이 필요한 14개 규칙은 미실행으로 보고되며 출력은 사람 검토 보조용으로 공식 세무·감사 의견이 아닙니다.
- **형식 참고**: 20자리 전자송장 번호는 문자열로 유지해야 하며 `duplicateAcross`는 배치 모드에서만 실행됩니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 런타임 의존성 | `dsh-table-ingest ^0.2.1` |
| 플랫폼 | DSH를 실행하는 모든 환경(Pure ESM) |

## 확장 및 고급 사용법

- **사용자 지정 규칙 팩**: `rules/invoice-ledger.yaml`을 복사해 `usccNamePattern`(기본 `[\u4e00-\u9fff]`)이나 날짜 범위 임계값을 조정하고 `rulePackFile`에 지정하세요.
- **호출별 재정의**: `invoice_ledger` 호출 시 `today`, `rulePackFile`, `outFile`을 전달하면 프로필 기본값을 변경하지 않고 과거 기간을 소급 검증할 수 있습니다.

## FAQ

**미실행 14개 규칙은 통과했다는 뜻인가요?**  
아니요. 외부 세무 검증이나 원본 대조가 필요한 규칙은 Markdown 보고서와 `未执行规则` 시트에 미실행으로 명시됩니다.

**20자리 전자송장 번호를 왜 문자열로 유지하나요?**  
일반 스프레드시트 숫자 파싱은 20자리 정수의 정밀도를 손실해 중복 오탐을 유발할 수 있으므로 문자열 보존이 필수입니다.

**통합 문서 출력 경로가 읽기 전용이면 어떻게 되나요?**  
감사 결과가 유실되지 않도록 자동으로 `workbookBase64`로 반환합니다.

## 생태계 및 상호운용성

- `dsh-table-ingest` 기반이며 `dsh-einvoice`, `dsh-ap-three-way`, `dsh-finclose-workbench`와 함께 활용할 수 있습니다.
- 전체 카탈로그는 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check`는 `typecheck`, `vitest`, 인용 검증, README 동기화 검증, 자체 포함 검증, 락파일 검증을 실행합니다. [Apache License 2.0](LICENSE) 라이선스의 커뮤니티 플러그인입니다.
