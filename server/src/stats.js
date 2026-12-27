import { fail, json, nowSeconds, setting } from './http.js';
import { hasAdminPass, hasSession, requireUser } from './auth.js';

const KINDS = ['btn', 'menu'];
const NAME = /^[a-z0-9_.:>-]{1,48}$/i;
const minuteNow = (env) => Math.floor(nowSeconds(env) / 60);
const dateOf = (env, seconds) => new Date((seconds + setting(env, 'STATS_DAY_OFFSET_SECONDS')) * 1000).toISOString().slice(0, 10);
// 한국 날짜로 back일 전 0시
const dayStart = (env, back) => {
  const offset = setting(env, 'STATS_DAY_OFFSET_SECONDS');
  return (Math.floor((nowSeconds(env) + offset) / 86400) - back) * 86400 - offset;
};
const whole = (value, max) => (Number.isInteger(value) && value >= 0 && value <= max ? value : fail('invalid'));

// 익명 합계만 받는다. 한 분에 만들 수 있는 이름 수를 넘으면 새 이름은 버린다
export async function addStats(env, request, body) {
  const events = body.events;
  if (!Array.isArray(events) || !events.length || events.length > setting(env, 'STATS_MAX_EVENTS')) fail('invalid');
  const minute = minuteNow(env);
  const rows = events.map((event) => {
    if (!KINDS.includes(event?.kind) || typeof event.name !== 'string' || !NAME.test(event.name)) fail('invalid');
    const count = whole(event.count, setting(env, 'STATS_MAX_COUNT'));
    const timed = whole(event.timed ?? 0, count);
    const ms = whole(event.ms ?? 0, timed * setting(env, 'STATS_MAX_MS'));
    return [minute, event.kind, event.name, count, timed, ms, whole(event.fails ?? 0, count)];
  });
  const max = setting(env, 'STATS_MAX_NAMES');
  await env.DB.batch(rows.map((row) => env.DB.prepare(
    `INSERT INTO stats_min (minute, kind, name, count, timed, total_ms, fails) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
     WHERE EXISTS (SELECT 1 FROM stats_min WHERE minute = ?1 AND kind = ?2 AND name = ?3)
       OR (SELECT COUNT(*) FROM stats_min WHERE minute = ?1) < ?8
     ON CONFLICT (minute, kind, name) DO UPDATE SET count = count + excluded.count, timed = timed + excluded.timed,
       total_ms = total_ms + excluded.total_ms, fails = fails + excluded.fails`
  ).bind(...row, max)));
  return json({ ok: true });
}

// 운영자용: 최근 minutes분, 또는 오늘부터 days일의 합계
export async function listStats(env, request, body, params, url) {
  if (!hasSession(request)) fail('login_required');
  if (!(await hasAdminPass(env, request))) await requireUser(env, request, { admin: true });
  const byMinute = url.searchParams.has('minutes');
  const span = Number(url.searchParams.get(byMinute ? 'minutes' : 'days') ?? 1);
  if (!Number.isInteger(span) || span < 1 || span * (byMinute ? 60 : 86400) > setting(env, 'STATS_KEEP_SECONDS')) fail('invalid');
  const from = byMinute ? (minuteNow(env) - span + 1) * 60 : dayStart(env, span - 1);
  const { results } = await env.DB.prepare(
    `SELECT kind, name, SUM(count) AS count, SUM(timed) AS timed, SUM(total_ms) AS ms, SUM(fails) AS fails
     FROM stats_min WHERE minute >= ? GROUP BY kind, name ORDER BY count DESC, name`
  ).bind(from / 60).all();
  const stamp = (seconds) => (byMinute ? new Date(seconds * 1000).toISOString() : dateOf(env, seconds));
  return json({
    from: stamp(from), to: stamp(nowSeconds(env)),
    items: results.map((r) => ({ kind: r.kind, name: r.name, count: r.count, avgMs: r.timed ? Math.round(r.ms / r.timed) : null, fails: r.fails })),
  });
}

export async function purgeStats(env) {
  await env.DB.prepare('DELETE FROM stats_min WHERE minute < ?').bind(minuteNow(env) - Math.floor(setting(env, 'STATS_KEEP_SECONDS') / 60)).run();
}
