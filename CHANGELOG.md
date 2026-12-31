# 변경 기록

첫 버전부터 최신 버전까지 26개 버전의 기록입니다. 날짜는 그 버전의 파일을 만든 날(한국 시각)입니다. **코드**를 누르면 그 버전의 전체 코드가, **바뀐 부분**을 누르면 바로 앞 버전과의 차이가 열립니다.

화면은 모두 예시 데이터로 찍었습니다. 저장 방식과 서버 규칙까지 적은 기록은 [버전별 상세 기록](docs/release-notes.md)에 있습니다.

## 2.9.0 · 담배 부러뜨리기, 새로 쓴 문구

2026-12-31 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/d5300a28cdd91e852777e3b744103b67fcfa96d2) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/66d194f096471394c4006e52285b086e64d900fb...d5300a28cdd91e852777e3b744103b67fcfa96d2) · [상세 기록](docs/release-notes.md#v290에서-바뀐-것)

- 처음 시작할 때와 **지금 피우고 싶어요**를 누를 때 담배를 밀어서 부러뜨립니다. 부러뜨리면 3분 호흡으로 이어집니다.
- 건너뛸 수 있고, 피우고 싶을 때 나오는 화면은 **나** 탭의 설정에서 끌 수 있습니다.
- 담배는 연기와 불씨가 없는 그림으로 그렸습니다. 휴대폰의 동작 줄이기를 켜 두면 날아가는 움직임 없이 갈라진 모습만 나옵니다.
- 앱에 나오는 문구를 사람이 실제로 하는 말로 모두 새로 썼습니다. 매운맛은 더 세졌지만 욕설, 외모 비하, 근거 없는 건강 협박은 쓰지 않습니다.
- 이름을 쉬운 말로 바꿨습니다. 지킨 돈은 아낀 돈, 흡연 욕구는 담배 생각, 문구의 맛은 문구 맵기, 상황별 행동은 이럴 땐 이렇게, 나에게 주는 보상은 내 보상이 되었습니다.

![2.9.0 담배 부러뜨리기](docs/images/versions/v2.9.0.png)

![2.9.0 매운맛 문구](docs/images/versions/v2.9.0-hot.png)

## 2.8.1 · 나 탭의 초기화 버튼

2026-12-31 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/66d194f096471394c4006e52285b086e64d900fb) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/128edd083a6a6f0374e128355a1b52544d5f3578...66d194f096471394c4006e52285b086e64d900fb) · [상세 기록](docs/release-notes.md#v281에서-바뀐-것)

- **나** 탭 맨 아래에 초기화 버튼을 두었습니다. 금연 정보 안에 있던 **모두 지우기**를 옮긴 것입니다.
- 지워지는 기록을 먼저 보여 주고, 백업하거나 금연 시간만 다시 시작하는 방법도 함께 보여 줍니다.
- 서버의 친구 모임, 순위, 알림 기록을 먼저 지웁니다. 하나라도 지우지 못하면 멈추고 휴대폰의 기록을 그대로 둡니다.

![2.8.1 화면](docs/images/versions/v2.8.1.png)

## 2.8.0 · 요일별 고비 시간, 무시한 알림 줄이기

2026-12-30 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/128edd083a6a6f0374e128355a1b52544d5f3578) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/e8d1d70f0762f5b13e67da52a01bf56755c14337...128edd083a6a6f0374e128355a1b52544d5f3578) · [상세 기록](docs/release-notes.md#v280에서-바뀐-것)

- 토스 푸시 알림만 바뀌었습니다. 서버 코드가 바뀌어서 웹을 먼저 배포한 뒤 토스에 올립니다.
- 고비 시간 알림을 요일마다 담배가 가장 자주 당긴 시각에 맞춰 15분 전에 보냅니다.
- 고비 시간과 오늘 기록 알림을 3번 이어서 열어 보지 않으면 이틀에 한 번으로 줄입니다.
- 3분 호흡을 처음 마쳤을 때와 보상을 정했을 때 맞는 알림을 한 번씩만 권합니다.
- 시험 알림이 실패하면 토스가 알려 준 이유를 화면에 보여 줍니다.
- 새 기능 알림을 만들었습니다. 콘솔 승인 전이라 꺼 두었습니다.

![2.8.0 화면](docs/images/versions/v2.8.0.png)

## 2.7.3 · 마지막으로 피운 뒤부터 세는 돈과 횟수, 누적 기록 보기

2026-12-30 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/e8d1d70f0762f5b13e67da52a01bf56755c14337) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/812cb98f169d653360bf9cbdc6584ef252a262d8...e8d1d70f0762f5b13e67da52a01bf56755c14337) · [상세 기록](docs/release-notes.md#v273에서-바뀐-것)

- 오늘, 보상, 기록 탭의 지킨 돈, 영수증, 안 피운 개비, 참은 횟수를 마지막으로 피운 뒤부터 셉니다.
- 처음부터 모두 합친 기록은 **나 → 누적 기록 보기**에 모았습니다. 도전마다 이어 온 날도 여기로 옮겼습니다.
- 보상에 쓸 돈도 다시 피우면 처음부터 모읍니다.
- 별, 레벨, 배지, 퀘스트의 진행은 이어집니다.

![2.7.3 화면](docs/images/versions/v2.7.3.png)

## 2.7.2 · 피우기 전 화면, 마지막 흡연부터 세기, 멈춤 오류 수정

2026-12-30 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/812cb98f169d653360bf9cbdc6584ef252a262d8) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/fd4182945d52a89086ccace35a851f2bbbc1b17f...812cb98f169d653360bf9cbdc6584ef252a262d8) · [상세 기록](docs/release-notes.md#v272에서-바뀐-것)

- 친구 모임에 들어가 있으면 순위와 친구 화면이 "불러오는 중…"에 멈추던 문제를 고쳤습니다.
- **피웠어요**를 누르면 지금까지 키운 식물과 모은 돈을 보여 주고 정말 피울지 묻습니다.
- **안 피울래요**를 누르면 3분 호흡 동안 칭찬하는 문구가 나옵니다.
- 금연 일수, 식물, 저금통을 모두 마지막으로 피운 때부터 셉니다. 업데이트 전에 피운 기록에도 적용합니다.
- 2주 대회를 참가 중인 사람에게도 보이지 않게 했습니다.

![2.7.2 화면](docs/images/versions/v2.7.2.png)

## 2.7.1 · 금연 일수 순위, 최고 기록, 화면 간소화

2026-12-30 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/fd4182945d52a89086ccace35a851f2bbbc1b17f) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/04b1ba0090f06650e677667fbe9470b0ef91ad6d...fd4182945d52a89086ccace35a851f2bbbc1b17f) · [상세 기록](docs/release-notes.md#v271에서-바뀐-것)

- 모든 이용자와 비교하는 금연 일수 순위를 넣고, 2주 대회는 새로 참가할 수 없게 했습니다.
- 담배를 피우면 금연 일수와 함께 식물과 저금통도 처음으로 돌아갑니다. 최고 기록은 남고, 넘으면 알려 줍니다.
- 안 산 담배 영수증이 실제 영수증처럼 출력됩니다.
- 회복 단계마다 달성률을 보여 줍니다.
- 중간맛과 매운맛 문구를 더 세게 새로 썼습니다.
- 어려운 기능 옆에 ? 도움말을 두고, 업데이트한 뒤 처음 열면 바뀐 내용을 보여 줍니다.
- 긴 목록을 접어 화면을 줄였습니다. [이전 버전과 비교한 화면](docs/images/versions/v2.7.1-before-after.png)

![2.7.1 화면](docs/images/versions/v2.7.1.png)

## 2.7.0 · 문구의 맛, 날짜와 시각, 레벨 막대

2026-12-27 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/04b1ba0090f06650e677667fbe9470b0ef91ad6d) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/414deac12dae173233dd03f0332f15ab771b9d21...04b1ba0090f06650e677667fbe9470b0ef91ad6d) · [상세 기록](docs/release-notes.md#v27에서-바뀐-것)

- 동기부여 문구를 매운맛, 중간맛, 순한맛으로 나누고 맛마다 120개 넘게 넣었습니다.
- 오늘 탭 맨 위에 날짜와 현재 시각을 크게 보여 줍니다.
- 정원 아래에 레벨과 다음 레벨까지의 별을 보여 줍니다.
- 휴대폰의 동작 줄이기와 별개로 정원 움직임을 켜고 끌 수 있습니다.
- 사용법을 열두 단계로 다시 만들었습니다.

![2.7.0 화면](docs/images/versions/v2.7.0.png)

## 2.6.0 · 돌아다니는 돼지, 바닥의 돈 줍기, 1000일 식물

2026-12-27 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/414deac12dae173233dd03f0332f15ab771b9d21) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/b0bf36a57b17db9cecdc7628ba6d9ff54d740258...414deac12dae173233dd03f0332f15ab771b9d21) · [상세 기록](docs/release-notes.md#v26에서-바뀐-것)

- 돼지 저금통이 초원을 돌아다닙니다.
- 바닥의 지폐와 동전을 누르면 저금통으로 들어갑니다.
- 식물이 100일 뒤에도 1000일의 숲까지 자랍니다.

![2.6.0 화면](docs/images/versions/v2.6.0.png)

## 2.5.2 · 지폐와 동전 저금통

2026-12-27 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/b0bf36a57b17db9cecdc7628ba6d9ff54d740258) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/13a5dc3aabda9311f301569cdf13b2581f61d870...b0bf36a57b17db9cecdc7628ba6d9ff54d740258) · [상세 기록](docs/release-notes.md#v252에서-바뀐-것)

- 금색 동전 대신 안 쓴 담뱃값을 실제 단위의 지폐와 동전으로 보여 줍니다. 한국은행 도안은 쓰지 않고 새로 그렸습니다.

![2.5.2 화면](docs/images/versions/v2.5.2.png)

## 2.5.1 · 시각에 맞춰 바뀌는 하늘

2026-12-27 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/13a5dc3aabda9311f301569cdf13b2581f61d870) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/87d078ffe663be729ba9a42e704d5ab42091897d...13a5dc3aabda9311f301569cdf13b2581f61d870) · [상세 기록](docs/release-notes.md#v251에서-바뀐-것)

- 날짜별 일출과 일몰에 맞춰 하늘색, 해, 달이 이어서 움직입니다.
- 다음 목표까지의 진행 원을 키웠습니다.

![2.5.1 화면](docs/images/versions/v2.5.1.png)

## 2.5.0 · 정원, 편지, 주간 리포트

2026-12-27 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/87d078ffe663be729ba9a42e704d5ab42091897d) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/8224f3b17502f00c32820cb16c7522e9d31e5ea9...87d078ffe663be729ba9a42e704d5ab42091897d) · [상세 기록](docs/release-notes.md#v25에서-바뀐-것)

- 오늘 탭을 새싹과 저금통이 있는 정원으로 바꿨습니다.
- 넣은 돈에 따라 저금통 꾸미기가 바뀝니다.
- 7일, 14일, 30일 뒤에 열리는 편지를 쓸 수 있습니다.
- 지난주와 비교하는 주간 리포트를 넣었습니다.
- 앱을 오래 열지 않으면 알림을 줄이도록 했습니다.

![2.5.0 화면](docs/images/versions/v2.5.0.png)

## 2.4.0 · 친구 모임, 새싹, 저금통, 총 기록, 사용법

2026-12-24 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/8224f3b17502f00c32820cb16c7522e9d31e5ea9) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/e13e9fec2a3c155f57b6aa4519058c1ca0dec892...8224f3b17502f00c32820cb16c7522e9d31e5ea9) · [상세 기록](docs/release-notes.md#v24에서-바뀐-것)

- 초대 코드로 최대 다섯 명이 모이는 친구 모임을 넣었습니다.
- 체크할 때마다 자라는 새싹과, 안 피운 담배만큼 동전이 쌓이는 저금통을 넣었습니다.
- 다시 시작해도 총 금연일과 지킨 돈이 남습니다.
- 처음 쓰는 사람에게 화면을 짚어 주는 사용법을 넣었습니다.
- 토스 미니앱에 이벤트 기록과 리뷰 요청을 넣었습니다.

![2.4.0 화면](docs/images/versions/v2.4.0.png)

## 2.3.0 · 그래프 개편, 토스 알림 네 가지 켜기

2026-12-22 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/e13e9fec2a3c155f57b6aa4519058c1ca0dec892) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/dbbd6f5c7b22b6815e3a029f79ac3877526eed01...e13e9fec2a3c155f57b6aa4519058c1ca0dec892) · [상세 기록](docs/release-notes.md#v23에서-바뀐-것)

- 지킨 돈을 선 그래프로, 흡연 욕구를 14일과 12주 막대그래프로 보여 줍니다.
- 퀘스트 여정과 대회 순위에서 현재 위치를 보여 줍니다.
- 승인받은 토스 푸시 알림 네 가지를 켰습니다.
- 100명이 넘는 대회에서 순위가 100위 밖이면 화면이 멈추던 문제를 고쳤습니다.

![2.3.0 화면](docs/images/versions/v2.3.0.png)

## 2.2.2 · 담배에서 난 새싹 아이콘

2026-12-22 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/dbbd6f5c7b22b6815e3a029f79ac3877526eed01) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/675e53136950003b72c7c2eeabdb0e9717bed606...dbbd6f5c7b22b6815e3a029f79ac3877526eed01)

- 앱 아이콘을 지금의 아이콘으로 바꿨습니다. 후보와 원본은 [docs/icon](docs/icon/README.md)에 있습니다.

## 2.2.1 · 아이콘 후보 A (쓰지 않은 버전)

2026-12-22 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/675e53136950003b72c7c2eeabdb0e9717bed606) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/34c8cf139fc689ff6349531556e7e8394cc01647...675e53136950003b72c7c2eeabdb0e9717bed606)

- 아이콘 후보 A를 넣어 본 버전입니다. 바로 다음 2.2.2에서 지금의 아이콘으로 바꿨습니다.

## 2.2.0 · 할 일, 토스 푸시 알림

2026-12-22 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/34c8cf139fc689ff6349531556e7e8394cc01647) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/9782312ee0987432e34c76fc9f234894e94b7b62...34c8cf139fc689ff6349531556e7e8394cc01647) · [상세 기록](docs/release-notes.md#v22에서-바뀐-것)

- 할 일에 세부 항목, 날짜, 시각, 반복, 메모를 넣을 수 있습니다.
- 토스 푸시 알림과 발송 서버를 만들었습니다.

![2.2.0 화면](docs/images/versions/v2.2.0.png)

## 2.1.0 · 퀘스트, 별과 레벨

2026-12-22 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/9782312ee0987432e34c76fc9f234894e94b7b62) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/2d9dbffd1f9370018e05f8549514deb81a86d11e...9782312ee0987432e34c76fc9f234894e94b7b62) · [상세 기록](docs/release-notes.md#v21에서-바뀐-것)

- 6장 30개 퀘스트와 오늘의 퀘스트 3개를 넣었습니다.
- 대회 순위가 같을 때 오늘의 퀘스트로 받은 별로 가립니다.

![2.1.0 화면](docs/images/versions/v2.1.0.png)

## 2.0.0 · 다섯 탭으로 개편, 2주 대회, 토스 미니앱

2026-12-22 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/2d9dbffd1f9370018e05f8549514deb81a86d11e) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/3f52ac30992583950493782e6830b7b1bd60e397...2d9dbffd1f9370018e05f8549514deb81a86d11e) · [상세 기록](docs/release-notes.md#v20에서-바뀐-것)

- 화면을 오늘, 보상, 대회, 기록, 나 다섯 탭으로 다시 만들었습니다.
- 앞으로 모일 돈, 안 산 담배 영수증, 앱 밖에서 받는 혜택을 넣었습니다.
- 참가비 없는 2주 금연 대회를 넣었습니다.
- 토스 미니앱으로 빌드할 수 있게 했습니다.

![2.0.0 화면](docs/images/versions/v2.0.0.png)

## 1.3.0 · 보상 사다리, 히트맵, 달력, 배지

2026-12-13 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/3f52ac30992583950493782e6830b7b1bd60e397) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/6e68ed49403de69faa45a36283d12646c7ec6205...3f52ac30992583950493782e6830b7b1bd60e397) · [상세 기록](docs/release-notes.md#v13에서-바뀐-것)

- 하루 한 번 "오늘도 나는 비흡연자"를 체크합니다.
- 1주부터 6개월까지의 보상 사다리를 넣었습니다.
- 요일과 시간별 히트맵, 달력, 배지 13개를 넣었습니다.
- 응원 알림을 오전 11시, 오후 5시, 밤 11시로 고정했습니다.

![1.3.0 화면](docs/images/versions/v1.3.0.png)

## 1.2.1 · 다음 음식 목표 그래프, 무작위 응원

2026-12-13 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/6e68ed49403de69faa45a36283d12646c7ec6205) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/8ec9b3ce4f42a6d8e7a893d7d622c044482b29cb...6e68ed49403de69faa45a36283d12646c7ec6205) · [상세 기록](docs/release-notes.md#v12에서-바뀐-것)

- 아낀 돈 그래프에 최근에 모은 음식과 다음 음식만 보여 줍니다.
- 응원 문구가 최근에 본 것과 겹치지 않게 무작위로 나옵니다.

## 1.2.0 · 금액별로 살 수 있는 것, 응원 문구

2026-12-13 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/8ec9b3ce4f42a6d8e7a893d7d622c044482b29cb) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/55d7575600509637593c8f93c6efde29436f62a0...8ec9b3ce4f42a6d8e7a893d7d622c044482b29cb) · [상세 기록](docs/release-notes.md#v12에서-바뀐-것)

- 아낀 돈으로 살 수 있는 것을 금액별로 보여 줍니다.
- 내 기록으로 응원 문구를 만들고, 하루 응원 횟수를 고를 수 있습니다.

## 1.1.1 · 홈 카드 순서 변경

2026-12-12 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/55d7575600509637593c8f93c6efde29436f62a0) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/b244292ac9e6a4526f25030cabc54e2b5471bf02...55d7575600509637593c8f93c6efde29436f62a0)

- 한눈에, 아낀 돈, 흡연 욕구 카드를 오늘의 다짐 위로 옮겼습니다.

## 1.1.0 · 아낀 돈 그래프, 진행 원, 보상 목표

2026-12-12 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/b244292ac9e6a4526f25030cabc54e2b5471bf02) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/cb5eaab025ce05288ddf2f493c9c0e9599e3c9e9...b244292ac9e6a4526f25030cabc54e2b5471bf02)

- 홈에 아낀 돈 그래프, 최근 14일 흡연 욕구, 진행 원 세 개를 넣었습니다.
- 보상 목표를 채우면 알려 주고 다음 보상을 정할 수 있습니다.
- 알림에 끊는 이유, 보상 진행, 응원 문구가 나옵니다.
- 앱을 이틀 넘게 열지 않으면 안부 알림을 보냅니다.

## 1.0.2 · 아이콘 주소에 버전 표시

2026-12-12 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/cb5eaab025ce05288ddf2f493c9c0e9599e3c9e9) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/0cbc0bb87f6e49f2233228f39219ec15fd567805...cb5eaab025ce05288ddf2f493c9c0e9599e3c9e9)

- 휴대폰에 남아 있는 예전 아이콘 대신 새 아이콘을 받도록 했습니다.

## 1.0.1 · 민트 잎 아이콘

2026-12-12 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/0cbc0bb87f6e49f2233228f39219ec15fd567805) · [바뀐 부분](https://github.com/shipstar2001/Nodam-Stopsmoking/compare/d45e379b39c847ef0c57aec2252a8fa57575b231...0cbc0bb87f6e49f2233228f39219ec15fd567805)

- 앱 아이콘을 민트 잎으로 바꿨습니다.

## 1.0.0 · 첫 버전

2026-12-11 · [코드](https://github.com/shipstar2001/Nodam-Stopsmoking/tree/d45e379b39c847ef0c57aec2252a8fa57575b231)

- 금연한 시간, 안 피운 개비, 아낀 돈, 30일 목표를 보여 줍니다.
- 회복 17단계를 출처와 함께 보여 줍니다.
- 피우고 싶을 때 3분을 버티고 상황을 기록합니다.
- 끊는 이유, 보상, 서약금, 상황별 행동을 적어 둡니다.
- 홈 화면에 설치할 수 있고, 인터넷 없이 열리며, 웹 푸시 알림을 보냅니다.

![1.0.0 화면](docs/images/versions/v1.0.0.png)
