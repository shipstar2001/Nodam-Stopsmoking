// 오늘 탭 맨 위의 정원: 지금 시각에 맞춘 하늘과 해와 달, 물뿌리개, 날마다 다른 손님. 값만 받아 그림(SVG 글자)으로 돌려줘요.

// 해 뜨는 시각과 지는 시각(시). 날짜로 계산해서 여름에는 해가 길고 겨울에는 짧아요. 한국 시간이면 서울(북위 37.5도, 동경 127도) 기준이에요.
const RAD = Math.PI / 180;
export function sunTimes(d) {
  const tz = -d.getTimezoneOffset() / 60, n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
  const dec = 23.44 * Math.sin(2 * Math.PI * (284 + n) / 365) * RAD, b = 2 * Math.PI * (n - 81) / 364, eq = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const half = Math.acos((Math.sin(-.833 * RAD) - Math.sin(37.5 * RAD) * Math.sin(dec)) / (Math.cos(37.5 * RAD) * Math.cos(dec))) / RAD / 15, noon = 12 + (tz * 15 - (tz === 9 ? 127 : tz * 15)) / 15 - eq / 60;
  return { rise: noon - half, set: noon + half };
}
// 하늘빛: [위, 가운데, 아래, 뒤 언덕, 앞 언덕, 구름, 새싹 줄기, 구름 진하기, 별 밝기]. 해가 뜨고 지는 때에 맞춰 놓고 그 사이는 섞어요.
const DEEP = ['#0d1638', '#1d2f60', '#36507f', '#2f6a5e', '#22554a', '#7f93c4', '#27a877', .26, 1], NIGHT = ['#16224a', '#2c4478', '#4a689a', '#3b7a6b', '#2b6355', '#8fa6d3', '#27a877', .32, .95];
const SKIES = {
  dawn: ['#3b4a8c', '#8f83bd', '#f0b3a0', '#5d9482', '#437b69', '#c3b6dc', '#1c9565', .6, .4],
  rise: ['#93b3ea', '#ffd3b5', '#ffecc9', '#8fcb99', '#63b57e', '#fff1e4', '#0a7a4f', .85, 0],
  morning: ['#86caf3', '#c4e8f9', '#f6f6e6', '#9ad9a0', '#6cc486', '#ffffff', '#0a7a4f', .85, 0],
  noon: ['#62bbf0', '#aadef8', '#e4f6f6', '#94d99b', '#62c17e', '#ffffff', '#0a7a4f', .92, 0],
  late: ['#86c6ef', '#cfe8f0', '#ffefcf', '#9fd796', '#70c080', '#ffffff', '#0a7a4f', .85, 0],
  gold: ['#a9a9ea', '#ffc39c', '#ffdf9e', '#8fc48c', '#61ab74', '#ffe3cf', '#0a7a4f', .85, 0],
  set: ['#7f78c4', '#f79f92', '#ffc78e', '#74ab81', '#4f9470', '#f4bcb8', '#0d7f54', .8, 0],
  dusk: ['#353a7c', '#8265a8', '#d98d92', '#4f8674', '#386f60', '#a98fc0', '#1f9a6b', .55, .5]
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, p) => typeof a === 'number' ? +(a + (b - a) * p).toFixed(3) : '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * p).toString(16).padStart(2, '0')).join('');
const lum = h => rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
// 해와 달이 지나는 길: 왼쪽 언덕에서 떠서 한가운데가 가장 높고 오른쪽 언덕으로 져요. high는 가장 높이 뜰 때의 높이예요.
const path = (p, high) => ({ x: +(30 + 300 * p).toFixed(1), y: +(p < 0 || p > 1 ? 216 + 420 * Math.max(-p, p - 1) : 216 - high * Math.sin(Math.PI * p) ** 1.5).toFixed(1) });
// 지금 시각의 하늘. t는 0~24시, sun과 moon은 떠 있을 때만 자리가 있어요.
export function skyAt(d, high = 160) {
  const t = d.getHours() + d.getMinutes() / 60, { rise: r, set: s } = sunTimes(d), K = SKIES;
  const keys = [[0, DEEP], [r - 2.4, DEEP], [r - 1.4, NIGHT], [r - .55, K.dawn], [r + .1, K.rise], [r + 1.3, K.morning], [(r + s) / 2, K.noon], [s - 2, K.late], [s - .7, K.gold], [s - .05, K.set], [s + .5, K.dusk], [s + 1.2, NIGHT], [Math.min(23.5, s + 4), DEEP], [24, DEEP]];
  const i = Math.max(0, keys.findIndex((k, n) => n && t <= k[0]) - 1), [a, A] = keys[i], [b, B] = keys[i + 1], c = A.map((v, n) => mix(v, B[n], (t - a) / (b - a)));
  const up = mix(c[0], c[1], .3), day = (t - r) / (s - r), nt = t > 12 ? t : t + 24, dark = (nt - s - .3) / (24 - (s - r) - .6);
  return {
    top: c[0], mid: c[1], low: c[2], h1: c[3], h2: c[4], cloud: c[5], stem: c[6], cloudO: c[7], stars: c[8], up,
    ink: contrast('#ffffff', up) > contrast('#06251f', up) ? '#ffffff' : '#06251f',
    sun: t > r - .5 && t < s + .5 ? { ...path(day, high), low: +Math.max(0, 1 - Math.sin(Math.PI * Math.min(1, Math.max(0, day))) * 2).toFixed(2) } : null,
    moon: dark > 0 && dark < 1 ? path(dark, high) : null
  };
}
const cloud = (x, y, s, c) => '<g class="cl ' + c + '"><path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M14 30a12 12 0 0 1 1-24 17 17 0 0 1 32-2 13 13 0 0 1 17 13 7 7 0 0 1-2 13Z"/></g>';
const STARS = [[24, 96, 1.2], [58, 128, 1], [96, 88, 1.5], [128, 118, 1], [172, 96, 1.1], [214, 132, 1.3], [262, 104, 1], [302, 130, 1.5], [336, 100, 1.1], [286, 84, .9]];
// 초원의 풀포기와 들꽃: [가로, 세로, 크기]
const TUFTS = [[34, 268, .8], [150, 262, .7], [214, 270, .8], [326, 262, .8], [24, 312, 1], [176, 306, 1], [262, 292, .9], [344, 304, 1], [84, 344, 1.1], [150, 336, 1.1], [218, 338, 1.1], [300, 344, 1.1]], DAISY = [[196, 288], [240, 312], [312, 286], [338, 330], [128, 318], [16, 336], [270, 336], [58, 330]];
export const backdrop = () => '<svg class="bgd" viewBox="0 0 360 350" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
  '<g class="stars">' + STARS.map(([x, y, r], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + +(r * 1.35).toFixed(2) + '" style="animation-delay:-' + (i * .7).toFixed(1) + 's"/>').join('') + '</g>' +
  '<g class="g-sun"><circle class="halo" r="33"/><circle class="sun" r="19"/></g>' +
  '<g class="g-moon"><circle class="glow" r="36"/><circle class="glow" r="26"/><path class="moon" transform="scale(1.3)" d="M8 -15A16 16 0 1 0 15 8 13 13 0 0 1 8 -15Z"/></g>' +
  cloud(30, 92, .8, 'a') + cloud(232, 118, .62, 'b') +
  '<path class="h1" d="M0 226C56 196 118 200 176 216S300 232 360 202V350H0Z"/><path class="h2" d="M0 256C70 236 140 238 204 248S318 252 360 240V350H0Z"/><g class="turf">' + TUFTS.map(([x, y, z]) => '<path transform="translate(' + x + ' ' + y + ') scale(' + z + ')" d="M-5 0Q-5-5-8-8M-1.500 0Q-1-7-2-11M2 0Q3-5 6-8"/>').join('') + '</g>' +
  DAISY.map(([x, y]) => '<g class="daisy" transform="translate(' + x + ' ' + y + ')"><circle cx="-2.200" r="1.900"/><circle cx="2.200" r="1.900"/><circle cy="-2.200" r="1.900"/><circle cy="2.200" r="1.900"/><circle r="1.500" class="eye0"/></g>').join('') + '</svg>';
// 그림은 그대로 두고 색과 해·달의 자리만 바꿔요. 구름과 별의 움직임이 끊기지 않아요.
// text는 날짜 숫자예요. 숫자가 길어 가운데까지 오면 해와 달이 그 아래로 지나가요.
export function paintSky(o, d, text) {
  const A = o.getBoundingClientRect(), z = Math.max(A.width / 360, A.height / 350) || 1, end = text ? (text.getBoundingClientRect().right - A.left - A.width / 2) / z + 180 : 0;
  const k = skyAt(d, end > 128 ? 104 : 160), V = { '--s1': k.top, '--s2': k.mid, '--s3': k.low, '--h1': k.h1, '--h2': k.h2, '--cl': k.cloud, '--co': k.cloudO, '--so': k.stars, '--st': k.ink, '--g': k.stem, '--sun': k.sun ? mix('#ffd84f', '#ff9f4a', k.sun.low) : '#ffd84f' };
  for (const n in V) o.style.setProperty(n, V[n]);
  for (const [c, a] of [['.g-sun', k.sun], ['.g-moon', k.moon]]) { const g = o.querySelector(c); g.style.display = a ? '' : 'none'; if (a) g.setAttribute('transform', 'translate(' + a.x + ' ' + a.y + ')'); }
  return k;
}

export const can = '<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M44 14q15-3 14 9t-14 12" fill="none" stroke="#2f7fc4" stroke-width="4.5" stroke-linecap="round"/><path d="M22 30 6 14" stroke="#4a9fe0" stroke-width="6" stroke-linecap="round"/><path d="M1.5 17.5 10.5 8.5" stroke="#2f7fc4" stroke-width="5" stroke-linecap="round"/><path d="M20 12h26l3 28q0 4-4 4H21q-4 0-4-4Z" fill="#5fb2f0"/><path d="M19 12h28" stroke="#2f7fc4" stroke-width="4.5" stroke-linecap="round"/><path d="M25 20l-1 16" stroke="#fff" stroke-opacity=".55" stroke-width="3.4" stroke-linecap="round"/></svg>';
export const drop = '<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M6 .8C8.5 4.6 11 7.4 11 10.200a5 5 0 0 1-10 0C1 7.4 3.5 4.6 6 .8Z" fill="#4aa8ee"/><path d="M3.6 10.200a2.4 2.4 0 0 0 1.8 2.5" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round"/></svg>';
export const spark = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.9 6 3.1 9 10 10-6.9 1-9.1 4-10 10-.9-6-3.1-9-10-10C6.9 9 9.1 6 10 0Z" fill="currentColor"/></svg>';

// 오늘 체크하면 찾아오는 손님. 날짜로 정해서 하루 동안은 같은 손님이에요.
const GUESTS = {
  butterfly: '<svg viewBox="0 0 32 26" aria-hidden="true"><g class="wl"><path d="M16 13C11-1 0 0 2 9c1 4 7 5 14 4Z" fill="#ffb347"/><path d="M16 13c-7 0-12 3-10 8 2 4 8 1 10-8Z" fill="#ff9248"/></g><g class="wr"><path d="M16 13C21-1 32 0 30 9c-1 4-7 5-14 4Z" fill="#ffb347"/><path d="M16 13c7 0 12 3 10 8-2 4-8 1-10-8Z" fill="#ff9248"/></g><path d="M16 7v13" stroke="#5b3a24" stroke-width="2.2" stroke-linecap="round"/></svg>',
  bird: '<svg viewBox="0 0 38 30" aria-hidden="true"><path d="M17 23v6M22 23v6" stroke="#d98b1f" stroke-width="1.8" stroke-linecap="round"/><path d="M26 13 37 7l-2 11-8 3Z" fill="#2f7fc4"/><ellipse cx="20" cy="17" rx="12" ry="8.5" fill="#5bb0ea"/><circle cx="12" cy="10.5" r="7.5" fill="#5bb0ea"/><path d="M18 15q8-3 12 2-6 7-12-2Z" fill="#2f7fc4"/><circle cx="10.5" cy="9" r="1.6" fill="#12324a"/><path d="M5.5 8.5 0 11l5.5 2.200Z" fill="#f2a93b"/></svg>',
  ladybug: '<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M6 18v-3M13 19v-3M20 18v-3" stroke="#2a2a2e" stroke-width="1.8" stroke-linecap="round"/><circle cx="5.5" cy="12" r="4.5" fill="#2a2a2e"/><path d="M5 16C5 6 10 2 16 2s11 5 11 14Z" fill="#ff7a59"/><path d="M15 2.500V16" stroke="#2a2a2e" stroke-width="1.3"/><g fill="#2a2a2e"><circle cx="11" cy="8" r="1.8"/><circle cx="20" cy="7.5" r="1.8"/><circle cx="10.5" cy="13" r="1.5"/><circle cx="21.5" cy="12.5" r="1.7"/></g></svg>',
  snail: '<svg viewBox="0 0 36 24" aria-hidden="true"><path d="M2 21q0-7 5-7 3 0 4 3h15q8 0 9 5Z" fill="#e9c79b"/><path d="M5 15 3 8M8.5 14.5 9 8" stroke="#e9c79b" stroke-width="2" stroke-linecap="round"/><circle cx="3" cy="7.5" r="1.6" fill="#5b3a24"/><circle cx="9" cy="7.5" r="1.6" fill="#5b3a24"/><circle cx="21" cy="11" r="9.5" fill="#b57edc"/><path d="M21 11q0-3.5 3.2-3t2.8 4-5.5 4.5-7-5 5-8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/></svg>'
};
const ORDER = ['butterfly', 'ladybug', 'bird', 'snail'];
export const guestOf = dayNo => ORDER[((dayNo * 7 + Math.floor(dayNo / 4)) % 4 + 4) % 4];
export const guestSvg = id => GUESTS[id];
