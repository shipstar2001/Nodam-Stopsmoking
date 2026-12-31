# 노담

금연한 시간과 안 쓴 담뱃값을 정원, 저금통, 퀘스트로 보여 주는 금연 기록 앱

<p align="center"><img src="docs/images/screens/intro-wide.png" alt="노담: 이번엔 진짜 담배 끊어 봐요"></p>

<p align="center">
  <a href="docs/features.md">기능 설명</a> ·
  <a href="CHANGELOG.md">변경 기록</a> ·
  <a href="docs/development.md">개발과 배포</a> ·
  <a href="https://github.com/shipstar2001/Nodam-Stopsmoking/commits/main">버전별 커밋</a>
</p>

<p align="center">
  <img src="docs/images/screens/today.png" width="24%" alt="오늘 탭: 정원과 금연 36일">
  <img src="docs/images/screens/snap.png" width="24%" alt="담배 부러뜨리기">
  <img src="docs/images/screens/receipt.png" width="24%" alt="안 산 담배 영수증">
  <img src="docs/images/screens/quest.png" width="24%" alt="퀘스트">
</p>

> 화면은 모두 예시 데이터로 찍었습니다.

## 소개

노담은 담배를 끊는 사람이 하루하루를 기록하고, 피우고 싶은 순간을 넘기도록 돕는 앱입니다. 금연 시작 시각, 하루 흡연량, 한 갑 가격만 넣으면 시작됩니다.

- 홈 화면에 설치해 쓰는 **웹앱(PWA)** 과 **토스 미니앱(앱인토스)** 을 같은 코드에서 만듭니다.
- 금연 기록은 휴대폰에 저장합니다. 회원 가입이 없고, 웹앱은 인터넷이 끊겨도 열립니다.
- 회복 단계에는 WHO, CDC, NCI, NHS 자료와 논문의 출처를 함께 보여 줍니다.

## 주요 기능

| 탭 | 할 수 있는 일 |
| --- | --- |
| **오늘** | 하루 한 번 체크하면 식물이 자랍니다. 안 쓴 담뱃값이 지폐와 동전으로 떨어지고, 누르면 돼지 저금통에 들어갑니다. 하늘은 실제 시각에 맞춰 바뀝니다. |
| **지금 피우고 싶어요** | 담배 그림을 밀어서 부러뜨린 뒤 3분 호흡으로 넘기고, 어떤 상황이었는지 남깁니다. 피우려고 하면 지금까지 키운 식물과 모은 돈을 먼저 보여 줍니다. 적어 둔 끊는 이유와 상황마다 정해 둔 행동이 함께 나옵니다. |
| **보상** | 마지막으로 피운 뒤 아낀 돈의 그래프, 앞으로 모일 돈, 안 산 담배 영수증을 보고, 1주부터 6개월까지 받을 보상을 정합니다. |
| **퀘스트** | 6장 30개 퀘스트와 오늘의 퀘스트 3개로 별과 레벨을 올립니다. 금연 일수 순위와 친구 모임(최대 5명)도 있습니다. |
| **기록** | 주간 리포트, 몸의 회복 17단계, 담배 생각이 잦은 상황과 시간, 달력과 배지를 봅니다. |
| **나** | 처음부터 합친 누적 기록, 끊는 이유, 미래의 나에게 쓰는 편지, 할 일, 알림, 문구 맵기(매운맛·중간맛·순한맛), 초기화를 관리합니다. |

자세한 규칙은 [기능 설명](docs/features.md)에 있습니다.

## 버전

첫 버전부터 최신 버전까지 버전마다 커밋이 하나씩 있습니다. 표의 버전을 누르면 그때의 전체 코드가 열립니다.

| 버전 | 날짜 | 바뀐 점 |
| --- | --- | --- |
| [1.0.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/d45e379b39c847ef0c57aec2252a8fa57575b231) | 2026-12-11 | 첫 버전: 금연 시간, 회복 단계, 3분 버티기, 웹 푸시 |
| [1.3.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/3f52ac30992583950493782e6830b7b1bd60e397) | 2026-12-13 | 보상 사다리, 요일·시간 히트맵, 달력, 배지 |
| [2.0.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/2d9dbffd1f9370018e05f8549514deb81a86d11e) | 2026-12-22 | 다섯 탭으로 개편, 2주 대회, 토스 미니앱 |
| [2.1.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/9782312ee0987432e34c76fc9f234894e94b7b62) | 2026-12-22 | 퀘스트, 별과 레벨 |
| [2.2.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/34c8cf139fc689ff6349531556e7e8394cc01647) | 2026-12-22 | 할 일, 토스 푸시 알림 |
| [2.4.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/8224f3b17502f00c32820cb16c7522e9d31e5ea9) | 2026-12-24 | 친구 모임, 새싹, 저금통, 사용법 |
| [2.5.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/87d078ffe663be729ba9a42e704d5ab42091897d) | 2026-12-27 | 정원, 편지, 주간 리포트 |
| [2.6.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/414deac12dae173233dd03f0332f15ab771b9d21) | 2026-12-27 | 돌아다니는 돼지, 바닥의 돈 줍기, 1000일 식물 |
| [2.7.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/04b1ba0090f06650e677667fbe9470b0ef91ad6d) | 2026-12-27 | 문구의 맛, 날짜와 시각, 레벨 막대 |
| [2.7.1](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/fd4182945d52a89086ccace35a851f2bbbc1b17f) | 2026-12-30 | 금연 일수 순위, 최고 기록, 화면 간소화 |
| [2.7.2](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/812cb98f169d653360bf9cbdc6584ef252a262d8) | 2026-12-30 | 피우기 전 화면, 마지막 흡연부터 세기, 멈춤 오류 수정 |
| [2.7.3](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/e8d1d70f0762f5b13e67da52a01bf56755c14337) | 2026-12-30 | 마지막으로 피운 뒤부터 세는 돈과 횟수, 누적 기록 보기 |
| [2.8.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/128edd083a6a6f0374e128355a1b52544d5f3578) | 2026-12-30 | 요일별 고비 시간 알림, 무시한 알림 줄이기 |
| [2.8.1](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/66d194f096471394c4006e52285b086e64d900fb) | 2026-12-31 | 나 탭의 초기화 버튼 |
| [2.9.0](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/d5300a28cdd91e852777e3b744103b67fcfa96d2) | 2026-12-31 | 담배 부러뜨리기, 새로 쓴 문구 |

26개 버전 전체와 버전마다의 화면은 [변경 기록](CHANGELOG.md)에 있습니다.

## 만든 방식

| 부분 | 사용한 것 |
| --- | --- |
| 화면 | 프레임워크 없이 HTML, CSS, JavaScript 모듈. 그래프와 정원은 SVG로 직접 그림 |
| 저장 | 휴대폰의 `localStorage`. 백업은 JSON으로 내보내기 |
| 오프라인, 웹 알림 | 서비스 워커, Web Push(VAPID) |
| 서버 | Vercel Functions, 15분마다 실행되는 알림 계산, Upstash Redis |
| 토스 미니앱 | `@apps-in-toss/web-framework`. `toss/build.mjs`가 웹앱을 미니앱용으로 변환 |
| 토스 푸시 | mTLS 인증서로 앱인토스 서버 호출 |
| 테스트 | Node.js 내장 `assert`로 규칙을 점검하는 스크립트 14개 |

```
public/     화면과 계산 규칙 (웹앱 그대로 배포됨)
api/        Vercel 함수: 웹 푸시, 토스 푸시, 순위, 친구 모임, 대회
scripts/    로컬 미리보기와 테스트
toss/       앱인토스용 빌드
docs/       기능 설명, 배포 안내, 버전 기록, 화면, 아이콘 원본
research/   흡연 위험 예측 분석 (앱에는 넣지 않음)
```

## 실행하기

화면만 볼 때는 설치가 필요 없습니다. Node.js 18 이상이면 됩니다.

```bash
git clone https://github.com/shipstar2001/Nodam-Stopsmoking.git nodam
cd nodam
node scripts/dev.mjs        # http://localhost:4173
```

테스트는 이렇게 실행합니다. 하늘 테스트가 서울의 해 뜨는 시각을 쓰므로 시간대를 맞춥니다.

```bash
for f in scripts/test-*.mjs; do TZ=Asia/Seoul node "$f" || break; done
```

알림까지 쓰려면 Vercel, Upstash Redis, VAPID 키가 필요합니다. 순서는 [개발과 배포 안내](docs/development.md)에 있습니다. 키와 인증서는 환경 변수로만 넣으며 저장소에는 들어 있지 않습니다.

## 서버에 저장되는 것

기록은 기본으로 휴대폰에만 있고, 아래 기능을 직접 켠 사람의 정보만 서버에 저장됩니다.

| 기능 | 서버에 저장하는 것 |
| --- | --- |
| 웹 푸시 | 푸시 주소, 금연 시작 시각, 하루 흡연량, 담뱃값, 알림 설정, 자주 흔들리는 시각, 앱을 연 시각, 마지막으로 체크한 날, 편지가 열리는 시각, 알림을 켠 할 일. "내 다짐 넣기"를 켜 두면 끊는 이유, 남긴 말, 보상, 서약금, 행동 하나도 포함 |
| 토스 푸시 | 토스 식별키, 금연 시작 시각, 요일별 고비 시각과 상황, 앱 버전, 마지막 기록 시각, 앱을 연 시각, 다음 보상, 편지가 열리는 시각, 알림을 켠 할 일, 보낸 알림 기록 |
| 순위 | 별명, 금연 시작 시각, 마지막으로 앱을 연 때 |
| 친구 모임, 대회(2.7.1까지) | 별명, 날짜별 체크, 피웠다고 기록한 날, 받은 응원 (친구 모임은 퀘스트 별 수 포함) |

편지의 글과 흡연 욕구 기록 원문은 서버로 보내지 않습니다.

## 흡연 위험 예측 분석

"욕구를 기록한 직후 도움의 강도를 바꿀 때, 예측 모델이 간단한 규칙보다 나은가?"를 공개 데이터(13,718명, 77,228건)로 확인했습니다. 위험도가 높은 상위 20%에서 잡아낸 흡연은 규칙 53%, 로지스틱 회귀 71%였습니다. 방법과 한계는 [research/lapse-model](research/lapse-model/README.md)에 있으며, 이 모델은 아직 앱에 넣지 않았습니다.

## 알아 둘 점

- 이 앱은 의료기기가 아니며 진단이나 치료를 대신하지 않습니다. 회복 단계의 달성률은 지난 시간으로 계산한 값이고, 몸을 잰 값이 아닙니다.
- 금연 상담은 금연상담전화 1544-9030에서 받을 수 있습니다.
- 라이선스는 아직 정하지 않았습니다.
