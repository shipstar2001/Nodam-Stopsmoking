# 금연 기록 PWA

아이폰 홈 화면에 설치해 앱처럼 쓰는 금연 앱입니다. 인터넷이 없어도 열리고, Vercel 서버가 알림을 보냅니다.

## 들어 있는 것

```
public/                 화면(정적 파일)
  index.html            화면 구조
  styles.css            디자인
  app.js                기능 전체 (기록은 기기 localStorage에 저장)
  stages.js             회복 단계 17개와 알림 시점 (화면과 서버가 같이 씀)
  rewards.js            앞으로 모일 돈, 살 수 있는 조합, 앱 밖에서 받는 혜택
  quests.js             퀘스트 6장 30개와 오늘의 퀘스트
  icons.js names.js     선 아이콘, 대회 별명 낱말
  platform.js           웹과 토스 미니앱의 차이
  sw.js                 서비스 워커: 오프라인 실행, 푸시 알림 표시
  manifest.webmanifest  앱 이름, 아이콘, 전체 화면 실행 설정
  icons/                앱 아이콘
api/                    Vercel 함수 (알림 서버)
  vapid.js              공개 키 전달
  subscribe.js          알림 등록·갱신
  unsubscribe.js        알림 해제
  test.js               테스트 알림
  league.js             2주 금연 대회 (참가·체크·응원·나가기)
  cron.js               15분마다 실행돼 보낼 알림을 계산하고 보냄
  _lib/                 공용 코드 (plan.js = 알림 계산, 테스트 있음)
scripts/test-notify.mjs 알림 계산 테스트
scripts/test-league.mjs 대회 규칙 테스트
scripts/test-quests.mjs 퀘스트 규칙 테스트
scripts/dev.mjs         내 컴퓨터에서 화면 미리 보기 (node scripts/dev.mjs)
toss/                   앱인토스용 빌드
vercel.json             출력 폴더, 15분 스케줄, 캐시 헤더
```

## 알림 종류

| 알림 | 언제 | 내용 |
| --- | --- | --- |
| 회복 단계·기념일 | 20분, 12시간, 1일, 3일, 1주, 2주 … 20년 | 회복 내용, 아낀 돈과 그 돈으로 살 수 있는 것 |
| 매일 체크인 | 고른 시각 (기본 밤 9시) | 제목에 아낀 돈, 본문은 자동 생성 응원 문구 한 줄 |
| 응원 (v1.2) | 하루 응원 횟수 2~3번이면 낮 12시, 오전 9시에도 | 내 기록(아낀 돈·회복 단계·쌓인 시간·다짐)과 버티는 요령, 말투별 응원으로 만든 문구 중 최근 40개와 겹치지 않고 지난번과 다른 분류에서 무작위로 골라요 |
| 보상 목표 | 절반 왔을 때, 다 모였을 때 | 달성하면 앱에서 '샀어요' → 다음 보상 |
| 흔들리는 시간 | 욕구 기록 3개 이상일 때, 가장 많이 흔들린 4시간대 시작 | 그 상황에 정해 둔 행동 |
| 안부 | 앱을 이틀 넘게 안 열었을 때, 낮 10~21시, 이틀 간격 최대 3번 | 금연 일수·아낀 돈, 남긴 말 |

서버에 저장되는 것: 푸시 구독 주소, 금연 시작 시각, 하루 흡연량, 담뱃값, 알림 설정, 흔들리는 시각, 마지막으로 앱을 연 시각. 설정의 '알림에 내 다짐 넣기'를 켜 두면 끊는 이유(5개까지), 남긴 말, 보상, 서약금, 상황별 행동 하나도 저장돼요. 끄면 서버에서 지워집니다. 흡연 욕구 기록 원문은 기기 밖으로 나가지 않습니다.

---

## 1. 배포하기 (터미널, 약 15분)

준비물: Node.js 18 이상, Vercel 계정(무료 Hobby로 충분), 이메일 주소 하나.

**1) 프로젝트 폴더로 이동하고 설치**

```bash
cd quit-pwa
npm install
npm test          # "ok: 17 stages ..." 가 나오면 정상
```

**2) 알림용 키(VAPID) 만들기**

```bash
npm run vapid
```

`Public Key`와 `Private Key`가 나옵니다. 둘 다 메모해 두세요. Private Key는 남에게 보여 주면 안 됩니다.

**3) Vercel에 로그인하고 첫 배포**

```bash
npx vercel login
npx vercel
```

질문에는 이렇게 답하면 됩니다.

- Set up and deploy? → `Y`
- Link to existing project? → `N`
- Project name → `quit-pwa` (원하는 이름)
- In which directory is your code located? → `./`
- Want to modify these settings? → `N`

**4) Redis 연결 (알림 등록 정보 저장용)**

1. [vercel.com](https://vercel.com) → 방금 만든 프로젝트 → **Storage** 탭
2. **Create Database** → **Upstash** (Redis) 선택 → 무료 플랜 → 지역은 서울과 가까운 곳(예: 도쿄)
3. 프로젝트에 연결(Connect)할 때 Production, Preview, Development를 모두 체크

연결하면 `KV_REST_API_URL`, `KV_REST_API_TOKEN` 환경 변수가 자동으로 들어갑니다. 화면 이름은 조금 다를 수 있어요. 직접 찾으려면 [Upstash 마켓플레이스 페이지](https://vercel.com/marketplace/upstash)에서 시작해도 됩니다.

**5) 환경 변수 넣기**

```bash
npx vercel env add VAPID_PUBLIC_KEY production     # 2)의 Public Key 붙여넣기
npx vercel env add VAPID_PRIVATE_KEY production    # 2)의 Private Key 붙여넣기
npx vercel env add VAPID_SUBJECT production        # mailto:내이메일@example.com
npx vercel env add CRON_SECRET production          # 아래 명령으로 만든 무작위 문자열
```

`CRON_SECRET` 값 만들기:

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```

대시보드에서 넣어도 됩니다: 프로젝트 → **Settings** → **Environment Variables**.

**6) 실제 주소로 배포**

```bash
npx vercel --prod
```

끝에 나오는 `https://quit-pwa-….vercel.app` 주소가 앱 주소입니다.

**7) 확인**

- 브라우저로 `https://앱주소/api/vapid` 를 열어 `{"key":"..."}` 가 보이면 키 설정 완료
- 프로젝트 → **Logs** 에서 `/api/cron` 요청이 15분쯤마다 보이면 알림 스케줄 정상

### 터미널 없이 배포하려면

1. 이 폴더를 GitHub 저장소로 올립니다 (`.env` 파일은 올리지 마세요).
2. Vercel 대시보드 → **Add New… → Project** → 저장소 **Import** → Framework Preset은 **Other** → **Deploy**
3. 위 4), 5)를 대시보드에서 하고, **Deployments** 에서 마지막 배포를 **Redeploy** 합니다.
4. VAPID 키 만들기만은 터미널 한 줄이 필요해요: `npx web-push@3.6.7 generate-vapid-keys`

### 배포가 `schedules` 때문에 실패하면

`schedules`(15분 실행)는 Vercel의 베타 기능입니다. 배포가 이 부분에서 실패하면 `vercel.json`의 `"schedules": {…}` 블록을 아래로 바꾸세요. 하루 한 번(한국 시각 밤 9시대) 실행되는 기존 Cron Jobs 방식입니다.

```json
"crons": [{ "path": "/api/cron", "schedule": "0 12 * * *" }]
```

이 경우 매일 체크인은 **밤 9시**로 두고, 회복 단계 알림은 하루 한 번 그날 것 중 최신 하나만 옵니다.

---

## 2. 아이폰에 설치하기 (iOS 16.4 이상)

1. 아이폰 **Safari**로 앱 주소를 엽니다.
2. 아래쪽 **공유** 버튼(네모에 위쪽 화살표) → **홈 화면에 추가**
3. 이름을 `금연`으로 두고 **추가**. ("웹 앱으로 열기" 같은 선택지가 보이면 켠 채로 두세요.)
4. 홈 화면의 초록 아이콘으로 엽니다. 이제 주소창 없이 앱처럼 열립니다.
5. 처음 화면에서 **시작하기**, 또는 예전 기록이 있으면 **예전 기록 가져오기**에 백업 내용을 붙여 넣습니다.

> 홈 화면 앱과 Safari는 저장 공간이 따로일 수 있어요. 기록은 꼭 **홈 화면 아이콘으로 연 앱**에서 시작하세요.

### 알림 켜기

1. 홈 화면 아이콘으로 연 앱에서 **설정** → **알림 켜기** → **허용**
2. **테스트 알림 보내기** → 몇 초 안에 알림이 오면 완료
3. 매일 체크인 시각, 회복 단계 알림, 흔들리는 시간 알림을 고릅니다.

알림이 안 오면: 아이폰 **설정 → 알림 → 금연**에서 허용돼 있는지, 집중 모드가 막고 있지 않은지 확인하세요.

### 오프라인 확인

한 번 연 뒤에는 비행기 모드에서도 열립니다. 기록도 저장됩니다. 알림 설정 변경은 인터넷이 다시 연결되면 서버에 반영됩니다.

---

## 알아 둘 점

- **기록은 아이폰 안에만** 있습니다. 앱(홈 화면 아이콘)을 지우면 기록도 지워지니 가끔 **설정 → 백업 → 내보내기**를 해 두세요.
- 알림은 서버가 15분마다 확인하고, Vercel이 최대 15분까지 늦게 실행할 수 있어 **회복 단계 알림은 최대 30분쯤 늦을 수 있습니다.**
- Hobby 플랜의 스케줄 실행 한도는 월 5,000회입니다. 15분마다면 한 달 약 3,000회라 여유가 있습니다.
- 앱 파일을 고쳐 다시 배포할 때는 `public/sw.js`의 `VERSION`을 올리세요. 그래야 아이폰이 새 파일을 받습니다.
- 다른 사람이 주소를 알아도 각자 기기에 따로 저장되고, 서버에는 최대 10대까지만 등록됩니다.

## 근거

회복 단계: [WHO](https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation), [CDC](https://www.cdc.gov/tobacco/about/benefits-of-quitting.html), [NCI 금단 증상](https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet), [NHS](https://www.nhs.uk/better-health/quit-smoking/why-quit-smoking/benefits-of-quitting-smoking/), [Kenford 1994](https://doi.org/10.1001/jama.271.8.589).
웹 푸시 조건: [WebKit, Web Push for Web Apps on iOS and iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).
Vercel 스케줄 한도: [Schedules Limits](https://vercel.com/docs/schedules/limits).

## v1.2에서 바뀐 것

- 홈의 아낀 돈 카드: 지금 살 수 있는 것 3개, 다음 목표까지 남은 돈과 날짜, '금액별로 살 수 있는 것 보기' 목록(1만 원 이하 ~ 20만 원 이상, 내 보상 포함)
- 가격 기준: 음식은 한국소비자원 참가격 2026년 서울 평균을 반올림(일부 근사), 나머지는 대략적인 시세 (`public/buys.js`에서 고칠 수 있어요)
- 오늘의 응원: '다른 말'로 넘겨 보기, '모아 보기'에서 전체 문구와 받은 알림(최근 60개) 보기, 말투 고르기
- 아낀 돈 그래프(v1.2.1): 가장 최근에 모은 음식(✓ 점)과 다음 음식(점선)만 보여 주고, 돈이 쌓이면 다음 음식으로 바뀌어요. 새 음식 값이 모이면 화면에 알려 줘요. 음식이 끝나면 다른 물건이 다음 목표가 돼요.
- 응원 문구(v1.2.1)는 무작위로 나와요. 앱에서는 최근에 본 15개, 알림은 최근 보낸 40개와 겹치지 않고 바로 전과 다른 분류에서 골라요.
- 응원 문구는 외부 AI 없이 `public/cheers.js`가 내 기록으로 만들어요. 앱 화면과 알림 서버가 같은 생성기를 써요.

## v1.3에서 바뀐 것

- 홈: '비흡연자 N일째' 표시, 하루 한 번 '오늘도 나는 비흡연자' 체크(연속 일수)
- 다짐: 보상 사다리(1주·2주·1개월·3개월·6개월). 아낀 돈의 30·50·70·100%가 보상 통장에 쌓이고, 날짜가 지나고 통장에 돈이 있으면 받을 수 있어요. 예전 보상 하나는 가격이 가장 가까운 단계로 옮겨져요. `public/ladder.js`
- 기록: 첫 주 대비 흡연 욕구 감소율, 자주 흔들리는 상황 Top 3(참은 비율·대처), 요일×시간 히트맵, 달력(담배 없는 날·피운 날·체크한 날), 배지 13개
- 알림: 응원 알림은 오전 11시·오후 5시·밤 11시로 고정. 밤 11시 알림이 하루 요약이고, 그날 체크를 안 했으면 알려 줘요.
- 화면의 불필요한 안내 문구 정리

## v2.1에서 바뀐 것

- 퀘스트: 가운데 탭이 퀘스트로 바뀌고 대회는 그 안으로 들어갔어요. 준비, 첫 3일, 2주의 고비, 한 달, 100일, 1년까지 6장이고, 장마다 퀘스트 4개와 보스 1개가 있어요. 내용은 `public/quests.js`에서 고칠 수 있어요.
- 별과 레벨: 퀘스트는 별 1개, 보스는 별 3개예요. 별 10개마다 레벨이 하나 올라요. 담배를 피웠다고 기록해도 받은 별은 없어지지 않아요.
- 오늘의 퀘스트: 하루 3개예요. 하나는 가장 자주 흔들린 상황에 정해 둔 행동으로 만들어요.
- 예전 기록으로 이미 이룬 퀘스트는 업데이트하고 처음 열 때 자동으로 채워져요.
- 대회 순위: 금연한 날 수로 정하고, 같으면 대회 기간에 오늘의 퀘스트로 받은 별 수(하루 최대 2개)로 정해요. 둘 다 같으면 같은 순위예요. 별 수는 새 동의 문구로 참가한 사람 것만 저장해요.

## v2.0에서 바뀐 것

- 화면: 오늘·보상·대회·기록·나 다섯 탭. 예전 기록은 그대로 이어져요.
- 보상: 지금·한 달 뒤·6개월 뒤·1년 뒤에 모일 돈과 살 수 있는 것, 안 산 담배 영수증, 저축 계좌로 옮긴 돈 기록, 앱 밖에서 받는 혜택(`public/rewards.js`에 출처가 있어요)
- 대회: 2주마다 월요일에 새로 시작하고, 3일째까지 참가할 수 있어요. 참가비와 상금은 없고, 날짜는 서버 시각으로만 판단해요. 한 대회에 300명까지 참가할 수 있어요(`api/_lib/league.js`의 `MAX`).
- 대회 서버에 저장되는 것: 별명, 날짜별 체크, 피웠다고 기록한 날, 받은 응원. 대회가 끝나고 60일 뒤에 지워지고, 나가면 바로 지워져요. 알림에 쓰던 Upstash Redis를 같이 쓰므로 새로 설정할 것은 없어요.

### 앱인토스 파일 만들기

```bash
cd toss
npm install
npm run build                                          # 대회 없이
LEAGUE_API=https://내주소.vercel.app npm run build      # 대회까지
```

`toss/nodaam.ait`가 만들어져요. 대회 서버는 `nodaam` 미니앱 주소에서 오는 요청만 허용해요(`api/league.js`의 `ORIGINS`).
