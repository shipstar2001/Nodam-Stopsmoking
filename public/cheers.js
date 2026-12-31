// 응원 문구 생성기. 앱 화면(오늘의 응원)과 알림 서버(api/_lib/plan.js)가 같이 씁니다.
// 외부 AI를 부르지 않고, 내 기록(날짜·아낀 돈·회복 단계·다짐)을 틀에 끼워 문구를 만들어요.
import { STAGES, DAY, HOUR, won, savedAt } from './stages.js';
import { BUYS, canBuy, nextBuy, buyLabel } from './buys.js';
import { rewardProgress } from './ladder.js';
import { toneLines } from './lines.js';

export const CHEER_CATS = { money: '아낀 돈', body: '몸', time: '지금까지', vow: '내가 적은 말', cope: '참는 요령', cheer: '응원' };

const num = n => Math.floor(n).toLocaleString('ko-KR');
const leftText = ms => ms >= 60 * DAY ? Math.round(ms / (30 * DAY)) + '개월' : ms >= DAY ? Math.ceil(ms / DAY) + '일' : Math.max(1, Math.ceil(ms / HOUR)) + '시간';
const DAY_MARKS = [3, 7, 14, 30, 50, 100, 200, 365, 500, 730, 1000];

// 갈망을 넘기는 방법(NCI·NHS 안내 내용을 짧게)
const COPE = [
  ['c1', '피우고 싶으면 물 한 컵 천천히 마셔요. 보통 몇 분이면 가라앉아요.'],
  ['c2', '담배 생각은 왔다가 금방 가요. 빨간 버튼 누르고 3분만 버텨요.'],
  ['c3', '4초 들이쉬고 6초 내쉬기, 다섯 번만 해 봐요. 좀 가라앉아요.'],
  ['c4', '밥 먹었으면 바로 일어나서 양치해요. 앉아 있으면 담배 생각나요.'],
  ['c5', '10분만 걷고 와요. 잠깐 움직이면 담배가 덜 당긴다는 연구가 있어요.'],
  ['c6', '손이 허전하면 펜이나 빨대라도 쥐고 있어요. 껌도 괜찮아요.'],
  ['c7', '처음 몇 주는 술자리가 제일 위험해요. 누가 권하면 "끊었어요" 하고 끝내요.'],
  ['c8', '금연약이나 니코틴 패치를 쓰면 성공률이 올라가요. 보건소 금연클리닉은 무료예요.'],
  ['c9', '첫 2주에 한 모금이라도 피우면 도로 피우기 쉬워요. 지금은 한 모금도 안 돼요.', 0, 14 * DAY]
];

const VOW_FORMS = [
  r => `이것 때문에 끊는 거잖아요. ${r}`,
  r => `왜 끊었는지 기억나죠? ${r}`,
  r => `피우고 싶으면 이거 생각해요. ${r}`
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
      b => `지금까지 아낀 돈이면 ${buyLabel(b)} 값은 나와요.`,
      b => `담배 안 샀더니 ${buyLabel(b)} 값이 생겼네요.`,
      b => `오늘 ${b.name} 어때요? 안 쓴 담뱃값으로요.`
    ];
    buys.forEach((b, i) => add('money-' + b.id, 'money', forms[i % forms.length](b)));
    if (!buys.length) add('money-sum', 'money', `벌써 ${won(money)} 모였어요. 조금만 더 모으면 간식값이에요.`);
  }
  const nb = nextBuy(money);
  if (nb && ds > 0) add('money-next-' + nb.id, 'money', `${nb.name}까지 ${won(nb.price - money)} 남았어요. ${Math.max(1, Math.ceil((nb.price - money) / ds))}일쯤만 더 참으면 돼요.`);
  if (ds > 0) {
    add('money-day', 'money', `담배 안 사니까 하루에 ${won(ds)}씩 모여요.`);
    const yr = ds * 365, yb = canBuy(yr, 1)[0];
    add('money-year', 'money', `이대로 1년이면 ${won(yr)}${yb ? `, ${buyLabel(yb)} 값` : ''}이에요.`);
    const big = BUYS.filter(b => b.price >= 100000 && b.price > money).slice(0, 2);
    big.forEach(b => add('money-goal-' + b.id, 'money', `담뱃값만 모아도 ${leftText((b.price - money) / ds * DAY)}쯤 뒤면 ${b.name} 값(${won(b.price)})이 돼요.`));
  }

  // 쌓인 시간
  if (e >= HOUR) {
    add('time-day', 'time', day >= 2 ? `오늘로 금연 ${day}일째예요.` : `벌써 ${Math.floor(e / HOUR)}시간 안 피웠어요.`);
    if (n > 0) {
      add('time-cigs', 'time', n >= pack ? `${num(n)}개비를 안 피웠어요. ${(n / pack).toFixed(1).replace(/\.0$/, '')}갑이에요.` : `${num(n)}개비를 안 피웠어요. 이제 시작이에요.`);
      if (n >= 12) add('time-mins', 'time', `한 개비에 5분씩 치면 ${num(n * 5 / 60)}시간을 아꼈어요.`);
    }
    const mk = DAY_MARKS.find(d => d > e / DAY);
    if (mk) add('time-mark-' + mk, 'time', `${mk}일까지 ${Math.ceil(mk - e / DAY)}일 남았어요.`);
  }
  if (ctx.cravDrop && ctx.cravDrop.pct > 0) add('time-crav', 'time', `첫 주보다 담배 생각이 ${ctx.cravDrop.pct}% 줄었어요. 확실히 편해졌죠?`);
  if (ctx.checkStreak >= 2) add('time-check', 'time', `${ctx.checkStreak}일 연속으로 체크했어요.`);
  if (ctx.logged > 0) add('time-resist', 'time', `${ctx.logged}번 피우고 싶었고, 그중 ${ctx.resisted}번 참았어요.`);

  // 몸의 회복
  const ongoing = STAGES.filter(s => s.end && s.at <= e && e < s.end).pop();
  const reached = STAGES.filter(s => (s.end || s.at) <= e).pop();
  const nx = STAGES.find(s => s.at > e);
  if (ongoing) add('body-now-' + ongoing.id, 'body', `지금 내 몸: ${ongoing.title}.${ongoing.tip ? ' ' + ongoing.tip : ''}`);
  if (reached) add('body-done-' + reached.id, 'body', reached.cat === 'withdrawal' || reached.cat === 'key'
    ? `${reached.label} 고비를 넘겼어요. 고생했어요.`
    : `최근에 달라진 것: ${reached.title}.`);
  if (nx) add('body-next-' + nx.id, 'body', `${leftText(nx.at - e)}만 더 참으면 ${nx.title}.`);
  const done = STAGES.filter(s => (s.end || s.at) <= e).length;
  if (done > 0) add('body-count', 'body', `회복 단계 ${STAGES.length}개 중 ${done}개를 지났어요.`);
  if (e >= DAY) add('body-nic0', 'body', '담배로 들어온 니코틴은 다 빠졌어요. 다시 채우지 마요.');
  else add('body-nic', 'body', '니코틴이 빠져나가는 중이에요. 하루만 참으면 핏속에서는 다 빠져요.');

  // 나의 다짐
  const v = ctx.vows || {};
  (v.reasons || []).slice(0, 5).forEach((r, i) => add('vow-r' + i, 'vow', VOW_FORMS[(i + day) % VOW_FORMS.length](r)));
  if (v.note) add('vow-note', 'vow', `전에 이렇게 써 뒀어요. '${v.note}'`);
  const g = rewardProgress(v.reward, money, e, ds);
  if (g) {
    if (g.ready) add('vow-reward', 'vow', `${g.name} 살 돈이 다 모였어요. 이제 사도 돼요.`);
    else add('vow-reward', 'vow', `${g.name} 살 돈이 ${g.pct}% 모였어요.${g.daysLeft > 0 ? ` ${g.daysLeft}일쯤 남았어요.` : ''}`);
  }
  const p = v.pledge;
  if (p && p.amount > 0 && !p.broken && p.until > now) add('vow-pledge', 'vow', `서약금 ${won(p.amount)} 걸려 있는 거 알죠? ${Math.ceil((p.until - now) / DAY)}일 남았어요.`);
  if (v.riskPlan) add('vow-plan', 'vow', `피우고 싶을 땐 정해 둔 대로 해요. ${v.riskPlan}`);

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

export const cheerTitle = (c, day) => ({ money: '아낀 돈', body: '몸이 좋아지고 있어요', time: `금연 ${day}일째`, vow: '잊지 않았죠?', cope: '이렇게 해 봐요', cheer: `금연 ${day}일째` }[c.cat] || '금연');
