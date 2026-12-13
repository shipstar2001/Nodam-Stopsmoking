// 응원 문구 생성기. 앱 화면(오늘의 응원)과 알림 서버(api/_lib/plan.js)가 같이 씁니다.
// 외부 AI를 부르지 않고, 내 기록(날짜·아낀 돈·회복 단계·다짐)을 틀에 끼워 문구를 만들어요.
import { STAGES, DAY, HOUR, won, savedAt } from './stages.js';
import { BUYS, canBuy, nextBuy, buyLabel } from './buys.js';

export const CHEER_CATS = { money: '아낀 돈', body: '몸의 회복', time: '쌓인 시간', vow: '나의 다짐', cope: '버티는 요령', cheer: '응원' };
export const TONES = { mix: '섞어서', warm: '다정하게', firm: '단호하게', fun: '가볍게' };

const num = n => Math.floor(n).toLocaleString('ko-KR');
// 받침에 따라 조사 고르기: josa('치킨 1마리', '이', '가')
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? a : b); };
const leftText = ms => ms >= 60 * DAY ? Math.round(ms / (30 * DAY)) + '개월' : ms >= DAY ? Math.ceil(ms / DAY) + '일' : Math.max(1, Math.ceil(ms / HOUR)) + '시간';
const DAY_MARKS = [3, 7, 14, 30, 50, 100, 200, 365, 500, 730, 1000];

// 말투가 있는 일반 응원(조건 w: 그때만 씀, 경과 ms 기준)
const GENERIC = [
  ['w1', 'warm', '오늘 하루도 담배 없이 지나가고 있어요. 그거면 충분해요.'],
  ['w2', 'warm', '힘든 날이어도 0개비로 끝내면 그날은 이긴 날이에요.'],
  ['w3', 'warm', '흔들리는 건 실패가 아니에요. 버티고 있다는 뜻이에요.'],
  ['w4', 'warm', '지금 이 순간에도 몸은 조용히 회복하고 있어요.'],
  ['w5', 'warm', '오늘 버틴 만큼 내일은 조금 더 쉬워져요.'],
  ['w6', 'warm', '스스로에게 고맙다고 한 번 말해 줘요. 정말 잘하고 있어요.'],
  ['w7', 'warm', '완벽하지 않아도 괜찮아요. 오늘 한 개비만 안 피우면 돼요.'],
  ['f1', 'firm', '한 개비는 한 개비로 끝나지 않아요. 오늘도 0개비.'],
  ['f2', 'firm', '담배는 스트레스를 풀어 주지 않아요. 금단을 잠깐 멈춰 줄 뿐이에요.'],
  ['f3', 'firm', '"딱 한 대만"은 니코틴이 하는 말이에요. 내 말이 아니에요.'],
  ['f4', 'firm', '피울 이유는 매일 새로 생겨요. 안 피울 이유는 이미 정했어요.'],
  ['f5', 'firm', '갈망은 명령이 아니라 신호예요. 따르지 않아도 돼요.'],
  ['f6', 'firm', '여기서 한 대 피우면 지금까지 버틴 날이 다시 0이 돼요.', 3 * DAY],
  ['u1', 'fun', '라이터 없는 주머니, 생각보다 가볍죠?'],
  ['u2', 'fun', '담배 냄새 대신 섬유유연제 냄새 나는 사람이 되는 중이에요.'],
  ['u3', 'fun', '편의점 계산대에서 "담배 주세요" 안 하는 사람, 바로 나예요.'],
  ['u4', 'fun', '오늘의 미션: 아무것도 안 피우기. 난이도: 할 만함.'],
  ['u5', 'fun', '흡연 구역 앞을 그냥 지나가는 사람, 멋있어요.'],
  ['u6', 'fun', '계단 오를 때 숨이 덜 찬다면 기분 탓이 아니에요.', 14 * DAY]
];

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

// ctx: { e(경과 ms), perDay, price, perPack, vows, tone, resisted, logged, now }
// 반환: [{ id, cat, text, tone }]  (tone '' = 말투 없는 사실 문구)
export function cheerPool(ctx) {
  const e = Math.max(0, Number(ctx.e) || 0), now = Number(ctx.now) || Date.now();
  const tone = TONES[ctx.tone] ? ctx.tone : 'mix';
  const { n, money } = savedAt(e, ctx.perDay, ctx.price, ctx.perPack);
  const ds = (Number(ctx.perDay) || 0) * (Number(ctx.price) || 0) / (Number(ctx.perPack) || 20);
  const day = Math.floor(e / DAY) + 1, pack = Number(ctx.perPack) || 20;
  const out = [];
  const add = (id, cat, text, t = '') => out.push({ id, cat, text, tone: t });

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
    add('time-day', 'time', day >= 2 ? `금연 ${day}일째예요. 하루하루가 기록이에요.` : `담배 없이 ${Math.floor(e / HOUR)}시간을 버텼어요.`);
    if (n > 0) {
      add('time-cigs', 'time', n >= pack ? `${num(n)}개비를 안 피웠어요. ${(n / pack).toFixed(1).replace(/\.0$/, '')}갑 분량이에요.` : `${num(n)}개비를 안 피웠어요. 한 개비씩 쌓이는 중이에요.`);
      if (n >= 12) add('time-mins', 'time', `한 개비 피우는 데 5분씩 잡으면, ${num(n * 5 / 60)}시간을 담배 대신 다른 데 썼어요.`);
    }
    const mk = DAY_MARKS.find(d => d > e / DAY);
    if (mk) add('time-mark-' + mk, 'time', `${mk}일까지 ${Math.ceil(mk - e / DAY)}일 남았어요. 다음 기념일이 가까워요.`);
  }
  if (ctx.logged > 0) add('time-resist', 'time', `피우고 싶었던 ${ctx.logged}번 중 ${ctx.resisted}번을 참았어요. 그 힘이 진짜 실력이에요.`);

  // 몸의 회복
  const ongoing = STAGES.filter(s => s.end && s.at <= e && e < s.end).pop();
  const reached = STAGES.filter(s => (s.end || s.at) <= e).pop();
  const nx = STAGES.find(s => s.at > e);
  if (ongoing) add('body-now-' + ongoing.id, 'body', `지금 몸에서는: ${ongoing.title}.${ongoing.tip ? ' ' + ongoing.tip : ''}`);
  if (reached) add('body-done-' + reached.id, 'body', reached.cat === 'withdrawal' || reached.cat === 'key'
    ? `금연 ${reached.label} 고비를 넘겼어요. 힘든 구간 하나가 끝났어요.`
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
  const rw = v.reward;
  if (rw && Number(rw.price) > 0) {
    const got = Math.max(0, money - (Number(rw.base) || 0)), name = rw.name || '보상';
    if (got >= rw.price) add('vow-reward', 'vow', `${name} 살 돈이 다 모였어요. 약속대로 나한테 선물해요.`);
    else add('vow-reward', 'vow', `${name}까지 ${Math.floor(got / rw.price * 100)}%예요.${ds > 0 ? ` 약 ${Math.ceil((rw.price - got) / ds)}일 남았어요.` : ''}`);
  }
  const p = v.pledge;
  if (p && p.amount > 0 && !p.broken && p.until > now) add('vow-pledge', 'vow', `서약금 ${won(p.amount)}을 지키는 중이에요. ${Math.ceil((p.until - now) / DAY)}일만 더.`);
  if (v.riskPlan) add('vow-plan', 'vow', `흔들리는 순간엔 정해 둔 대로: ${v.riskPlan}`);

  // 버티는 요령
  for (const [id, text, from = 0, until = Infinity] of COPE) if (e >= from && e < until) add('cope-' + id, 'cope', text);

  // 말투 있는 응원
  for (const [id, t, text, from = 0] of GENERIC) if (e >= from && (tone === 'mix' || tone === t)) add('cheer-' + id, 'cheer', text, t);

  return out;
}

const seedOf = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
// 시드로 섞되 같은 분류가 연달아 나오지 않게 번갈아 늘어놓기
export function cheerOrder(pool, seed) {
  const groups = {};
  for (const c of pool) (groups[c.cat] = groups[c.cat] || []).push(c);
  const shuf = (arr, s) => arr.map((x, i) => [seedOf(s + ':' + x.id + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const cats = shuf(Object.keys(groups).map(k => ({ id: k })), seed).map(x => x.id);
  const lists = cats.map(k => shuf(groups[k], seed + k));
  const out = [];
  for (let i = 0; out.length < pool.length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

// 알림 한 개 고르기: 최근에 보낸 것은 빼고, 지난번과 다른 분류 먼저
export function pickCheer(pool, recent = [], seed = 0, lastCat = '') {
  if (!pool.length) return null;
  const fresh = pool.filter(c => !recent.includes(c.id));
  let cand = fresh.length ? fresh : pool;
  const cats = [...new Set(cand.map(c => c.cat))].filter(c => c !== lastCat);
  const cat = cats.length ? cats[Math.abs(seed) % cats.length] : cand[0].cat;
  cand = cand.filter(c => c.cat === cat);
  return cand[Math.abs(seedOf(String(seed))) % cand.length];
}

export const cheerTitle = (c, day) => ({ money: '아낀 돈', body: '몸이 회복 중이에요', time: `금연 ${day}일째`, vow: '나와의 약속', cope: '버티는 요령', cheer: `금연 ${day}일째` }[c.cat] || '금연');
