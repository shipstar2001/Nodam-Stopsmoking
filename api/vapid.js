import { json } from './_lib/push.js';

// 브라우저가 구독할 때 쓰는 공개 키를 돌려줘요(공개해도 되는 값).
export function GET() {
  const key = process.env.VAPID_PUBLIC_KEY;
  if (!key) return json({ error: 'VAPID_PUBLIC_KEY 환경 변수를 넣어 주세요' }, 500);
  return json({ key });
}
