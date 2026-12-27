// 오늘 탭 맨 위의 정원: 시간에 따라 바뀌는 하늘, 물뿌리개, 날마다 다른 손님. 값만 받아 그림(SVG 글자)으로 돌려줘요.

// 하늘은 네 가지: 새벽, 낮, 해 질 녘, 밤
export const skyOf = h => h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
// 해와 달은 그 시간대 안에서 왼쪽에서 오른쪽으로 옮겨 가요
export function sunAt(h, m = 0) {
  const sky = skyOf(h), t = h + m / 60, [a, b] = { dawn: [5, 8], day: [8, 17], dusk: [17, 20], night: [20, 29] }[sky], p = ((t < a ? t + 24 : t) - a) / (b - a);
  return { x: Math.round(150 + 90 * p), y: Math.round(sky === 'dawn' ? 150 - 50 * p : sky === 'dusk' ? 100 + 50 * p : 84 - 22 * Math.sin(Math.PI * p)) };
}
const cloud = (x, y, s, c) => '<g class="cl ' + c + '"><path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M14 30a12 12 0 0 1 1-24 17 17 0 0 1 32-2 13 13 0 0 1 17 13 7 7 0 0 1-2 13Z"/></g>';
const STARS = [[24, 96, 1.2], [58, 128, 1], [96, 88, 1.5], [128, 118, 1], [172, 96, 1.1], [214, 132, 1.3], [262, 104, 1], [302, 130, 1.5], [336, 100, 1.1], [286, 84, .9]];
export function backdrop(sky, sun) {
  const night = sky === 'night';
  return '<svg class="bgd" viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    (night ? '<g class="stars">' + STARS.map(([x, y, r], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" style="animation-delay:-' + (i * .7).toFixed(1) + 's"/>').join('') + '</g>' : '') +
    '<g transform="translate(' + sun.x + ' ' + sun.y + ')">' + (night ? '<path class="moon" d="M8 -15A16 16 0 1 0 15 8 13 13 0 0 1 8 -15Z"/>' : '<circle class="halo" r="30"/><circle class="sun" r="17"/>') + '</g>' +
    cloud(30, 92, .8, 'a') + cloud(232, 118, .62, 'b') +
    '<path class="h1" d="M0 226C56 196 118 200 176 216S300 232 360 202V300H0Z"/><path class="h2" d="M0 256C70 236 140 238 204 248S318 252 360 240V300H0Z"/></svg>';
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
