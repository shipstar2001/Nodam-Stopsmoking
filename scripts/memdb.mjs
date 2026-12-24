// 테스트와 로컬 실행용 메모리 저장소(Upstash Redis 중 대회와 토스 알림에서 쓰는 명령만)
export function memdb() {
  const m = new Map(), get = k => m.get(k) || m.set(k, {}).get(k);
  return {
    keys: () => [...m.keys()],
    async hgetall(k) { const h = m.get(k); return h && Object.keys(h).length ? { ...h } : null; },
    async hset(k, o) { Object.assign(get(k), o); return 1; },
    async hsetnx(k, f, v) { const h = get(k); if (f in h) return 0; h[f] = v; return 1; },
    async hincrby(k, f, n) { const h = get(k); return h[f] = (Number(h[f]) || 0) + n; },
    async hdel(k, ...f) { const h = get(k); f.forEach(x => delete h[x]); return f.length; },
    async expire() { return 1; },
    async del(k) { return m.delete(k) ? 1 : 0; },
    async zadd(k, at, id) { get(k)[id] = at; return 1; },
    async zrem(k, id) { delete get(k)[id]; return 1; },
    async zcard(k) { return Object.keys(get(k)).length; },
    async zdue(k, now, n) { return Object.entries(get(k)).filter(x => x[1] <= now).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]); }
  };
}
