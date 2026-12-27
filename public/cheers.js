// 응원 문구 생성기. 앱 화면(오늘의 응원)과 알림 서버(api/_lib/plan.js)가 같이 씁니다.
// 외부 AI를 부르지 않고, 내 기록(날짜·아낀 돈·회복 단계·다짐)을 틀에 끼워 문구를 만들어요.
import { STAGES, DAY, HOUR, won, savedAt } from './stages.js';
import { BUYS, canBuy, nextBuy, buyLabel } from './buys.js';
import { rewardProgress } from './ladder.js';
import { toneLines } from './lines.js';

export const CHEER_CATS = { money: '아낀 돈', body: '몸의 회복', time: '쌓인 시간', vow: '나의 다짐', cope: '버티는 요령', cheer: '응원' };

const num = n => Math.floor(n).toLocaleString('ko-KR');
// 받침에 따라 조사 고르기: josa('치킨 1마리', '이', '가')
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? a : b); };
const leftText = ms => ms >= 60 * DAY ? Math.round(ms / (30 * DAY)) + '개월' : ms >= DAY ? Math.ceil(ms / DAY) + '일' : Math.max(1, Math.ceil(ms / HOUR)) + '시간';
const DAY_MARKS = [3, 7, 14, 30, 50, 100, 200, 365, 500, 730, 1000];

// 갈망을 넘기는 방법(NCI·NHS 안내 내용을 짧게)
const COPE = [
  ['c1', '피우고 싶으면 물 한 컵을 천천히 마셔요. 갈망은 보통 몇 분이면 꺾여요.'],
  ['c2', '갈망은 파도처럼 왔다 가요. 앱의 빨간 버튼으로 3분만 같이 버텨요.'],
  ['c3', '4초 들이쉬고 6초 내쉬기를 다섯 번. 그사이 갈망이 내려가요.'],
  ['c4', '밥을 먹으면 바로 일어나서 양치해요. 담배 생각할 틈을 주지 않는 게 핵심이에요.'],
  ['c5', '10분만 걸어요. 짧은 운동이 갈망을 줄인다는 연구가 있어요.'],
  ['c6', '손이 심심하면 껌, 빨대, 펜을 쥐어요. 손이 기억하는 습관부터 바꿔요.'],
  ['c7', '술자리는 처음 몇 주가 가장 위험해요. 약속이 있으면 "끊었어요" 한마디를 미리 정해 둬요.'],
  ['c8', '금연약이나 니코틴 패치를 같이 쓰면 성공률이 올라가요. 보건소 금연클리닉은 무료예요.'],
  ['c9', '첫 2주에 한 모금이라도 피우면 다시 피우게 될 가능성이 크게 올라가요. 지금은 한 모금도 금지예요.', 0, 14 * DAY]
];

const VOW_FORMS = [
  r => `'${r}' 이걸 위해 오늘도 0개비.`,
  r => `왜 끊었는지 기억해요: ${r}`,
  r => `흔들릴 땐 이걸 떠올려요. ${r}`
];

// 고른 맛의 문구들(lines.js)에 내 기록을 끼워요. 앱의 오늘 탭은 이것만 써요.
export function flavorPool(ctx) {
  const e = Number(ctx.e) || 0, D = e < 0 ? -1 : Math.floor(e / DAY), cur = savedAt(Math.max(0, e), ctx.perDay, ctx.price, ctx.perPack), v = ctx.vows || {}, why = (v.reasons || []).filter(Boolean);
  const n = cur.n + (Number(ctx.pastN) || 0), money = cur.money + (Number(ctx.pastWon) || 0), ds = (Number(ctx.perDay) || 0) * (Number(ctx.price) || 0) / (Number(ctx.perPack) || 20), mk = DAY_MARKS.find(d => d > e / DAY), b = canBuy(money, 1)[0];
  return toneLines(ctx.tone, {
    D, day: D + 1, M: money >= 1000 ? won(money) : '', day1: ds > 0 ? won(ds) : '', yr: ds > 0 ? won(ds * 365) : '', pack: Number(ctx.price) > 0 ? won(ctx.price) : '', N: n >= 5 ? num(n) : '', buy: b ? buyLabel(b) : '',
    mk: D >= 0 && mk || 0, mkLeft: mk ? Math.ceil(mk - e / DAY) : 0, logged: ctx.logged > 1 && ctx.resisted > 1 ? num(ctx.logged) : '', resisted: ctx.resisted > 1 ? num(ctx.resisted) : '', coins: !!ctx.coins, why: why.length ? why[Math.max(0, D) % why.length] : '', note: v.note || ''
  }, ctx.hour, ctx.wd);
}

// ctx: { e(경과 ms), perDay, price, perPack, pastN, pastWon, vows, tone, resisted, logged, now, hour, wd }
// 반환: [{ id, cat, text, tone }]  (tone '' = 맛이 없는 사실 문구)
export function cheerPool(ctx) {
  const e = Math.max(0, Number(ctx.e) || 0), now = Number(ctx.now) || Date.now();
  // 지난 도전에서 안 피운 개비와 지킨 돈(pastN, pastWon)도 합쳐요
  const cur = savedAt(e, ctx.perDay, ctx.price, ctx.perPack), n = cur.n + (Number(ctx.pastN) || 0), money = cur.money + (Number(ctx.pastWon) || 0);
  const ds = (Number(ctx.perDay) || 0) * (Number(ctx.price) || 0) / (Number(ctx.perPack) || 20);
  const day = Math.floor(e / DAY) + 1, pack = Number(ctx.perPack) || 20;
  const out = [];
  const add = (id, cat, text) => out.push({ id, cat, text, tone: '' });

  // 아낀 돈: 지금 살 수 있는 것, 다음 목표, 1년 뒤
  if (money > 0) {
    const buys = canBuy(money, 4);
    const forms = [
      b => `${won(money)} 아꼈어요. ${buyLabel(b)} 값이에요.`,
      b => `담배 대신 ${buyLabel(b)}. 지금까지 아낀 돈으로 가능해요.`,
      b => `피우지 않은 담배가 ${josa(buyLabel(b), '이', '가')} 됐어요.`,
      b => `오늘 ${b.name} 하나쯤은 나한테 사 줘도 돼요. 담뱃값으로요.`
    ];
    buys.forEach((b, i) => add('money-' + b.id, 'money', forms[i % forms.length](b)));
    if (!buys.length) add('money-sum', 'money', `벌써 ${won(money)}을 지켰어요. 금방 첫 간식값이 돼요.`);
  }
  const nb = nextBuy(money);
  if (nb && ds > 0) add('money-next-' + nb.id, 'money', `${nb.name}까지 ${won(nb.price - money)} 남았어요. 약 ${Math.max(1, Math.ceil((nb.price - money) / ds))}일만 더 버티면 돼요.`);
  if (ds > 0) {
    add('money-day', 'money', `담배를 안 피워서 하루에 ${won(ds)}씩 쌓이고 있어요.`);
    const yr = ds * 365, yb = canBuy(yr, 1)[0];
    add('money-year', 'money', `이대로 1년이면 ${won(yr)}이에요.${yb ? ` ${buyLabel(yb)}도 살 수 있어요.` : ''}`);
    const big = BUYS.filter(b => b.price >= 100000 && b.price > money).slice(0, 2);
    big.forEach(b => add('money-goal-' + b.id, 'money', `${b.name}(${won(b.price)})도 담뱃값만으로 약 ${leftText((b.price - money) / ds * DAY)} 뒤면 모여요.`));
  }

  // 쌓인 시간
  if (e >= HOUR) {
    add('time-day', 'time', day >= 2 ? `비흡연자 ${day}일째예요. 하루하루가 기록이에요.` : `담배 없이 ${Math.floor(e / HOUR)}시간을 버텼어요.`);
    if (n > 0) {
      add('time-cigs', 'time', n >= pack ? `${num(n)}개비를 안 피웠어요. ${(n / pack).toFixed(1).replace(/\.0$/, '')}갑 분량이에요.` : `${num(n)}개비를 안 피웠어요. 한 개비씩 쌓이는 중이에요.`);
      if (n >= 12) add('time-mins', 'time', `한 개비 피우는 데 5분씩 잡으면, ${num(n * 5 / 60)}시간을 담배 대신 다른 데 썼어요.`);
    }
    const mk = DAY_MARKS.find(d => d > e / DAY);
    if (mk) add('time-mark-' + mk, 'time', `${mk}일까지 ${Math.ceil(mk - e / DAY)}일 남았어요. 다음 기념일이 가까워요.`);
  }
  if (ctx.cravDrop && ctx.cravDrop.pct > 0) add('time-crav', 'time', `첫 주보다 흡연 욕구가 ${ctx.cravDrop.pct}% 줄었어요. 점점 쉬워지고 있어요.`);
  if (ctx.checkStreak >= 2) add('time-check', 'time', `'오늘도 나는 비흡연자' ${ctx.checkStreak}일 연속이에요.`);
  if (ctx.logged > 0) add('time-resist', 'time', `피우고 싶었던 ${ctx.logged}번 중 ${ctx.resisted}번을 참았어요. 그 힘이 진짜 실력이에요.`);

  // 몸의 회복
  const ongoing = STAGES.filter(s => s.end && s.at <= e && e < s.end).pop();
  const reached = STAGES.filter(s => (s.end || s.at) <= e).pop();
  const nx = STAGES.find(s => s.at > e);
  if (ongoing) add('body-now-' + ongoing.id, 'body', `지금 몸에서는: ${ongoing.title}.${ongoing.tip ? ' ' + ongoing.tip : ''}`);
  if (reached) add('body-done-' + reached.id, 'body', reached.cat === 'withdrawal' || reached.cat === 'key'
    ? `${reached.label} 고비를 넘겼어요. 힘든 구간 하나가 끝났어요.`
    : `가장 최근에 이룬 회복: ${reached.title}.`);
  if (nx) add('body-next-' + nx.id, 'body', `${leftText(nx.at - e)}만 더 가면 ${nx.title}.`);
  const done = STAGES.filter(s => (s.end || s.at) <= e).length;
  if (done > 0) add('body-count', 'body', `회복 단계 ${STAGES.length}개 중 ${done}개를 지났어요.`);
  if (e >= DAY) add('body-nic0', 'body', '혈중 니코틴은 이미 0이에요. 지금 느끼는 갈망은 습관이 남긴 메아리예요.');
  else add('body-nic', 'body', '니코틴이 몸에서 빠져나가는 중이에요. 하루면 혈중 니코틴이 0이 돼요.');

  // 나의 다짐
  const v = ctx.vows || {};
  (v.reasons || []).slice(0, 5).forEach((r, i) => add('vow-r' + i, 'vow', VOW_FORMS[(i + day) % VOW_FORMS.length](r)));
  if (v.note) add('vow-note', 'vow', `예전의 내가 남긴 말: '${v.note}'`);
  const g = rewardProgress(v.reward, money, e, ds);
  if (g) {
    if (g.ready) add('vow-reward', 'vow', `${g.name} 받을 때가 됐어요. 약속대로 나한테 선물해요.`);
    else add('vow-reward', 'vow', `보상 통장이 ${g.name}까지 ${g.pct}% 찼어요.${g.daysLeft > 0 ? ` 약 ${g.daysLeft}일 남았어요.` : ''}`);
  }
  const p = v.pledge;
  if (p && p.amount > 0 && !p.broken && p.until > now) add('vow-pledge', 'vow', `서약금 ${won(p.amount)}을 지키는 중이에요. ${Math.ceil((p.until - now) / DAY)}일만 더.`);
  if (v.riskPlan) add('vow-plan', 'vow', `흔들리는 순간엔 정해 둔 대로: ${v.riskPlan}`);

  // 버티는 요령
  for (const [id, text, from = 0, until = Infinity] of COPE) if (e >= from && e < until) add('cope-' + id, 'cope', text);

  // 고른 맛의 문구
  out.push(...flavorPool(ctx));

  return out;
}

// 무작위로 하나 고르기: 최근에 보낸(본) 것은 빼고, 지난번과 다른 분류에서
export function pickCheer(pool, recent = [], lastCat = '', rand = Math.random) {
  if (!pool.length) return null;
  const fresh = pool.filter(c => !recent.includes(c.id));
  let cand = fresh.length ? fresh : pool;
  const cats = [...new Set(cand.map(c => c.cat))];
  const others = cats.filter(c => c !== lastCat);
  // 응원은 문구가 가장 많아서 절반쯤 골라요. 다른 분류에서도 고른 맛의 문구를 더 자주 골라요.
  const cat = others.includes('cheer') && rand() < .5 ? 'cheer' : (others.length ? others : cats)[Math.floor(rand() * (others.length || cats.length))];
  cand = cand.filter(c => c.cat === cat);
  const own = cand.filter(c => c.tone); if (own.length && rand() < .6) cand = own;
  return cand[Math.floor(rand() * cand.length)];
}

export const cheerTitle = (c, day) => ({ money: '아낀 돈', body: '몸이 회복 중이에요', time: `비흡연자 ${day}일째`, vow: '나와의 약속', cope: '버티는 요령', cheer: `비흡연자 ${day}일째` }[c.cat] || '비흡연자');
