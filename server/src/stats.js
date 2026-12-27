import { fail, json, nowSeconds, setting } from './http.js';
import { hasAdminPass, hasSession, requireUser } from './auth.js';

const KINDS = ['btn', 'menu'];
const NAME = /^[a-z0-9_.:>-]{1,48}$/i;
const dayOf = (env, back = 0) => new Date((nowSeconds(env) + setting(env, 'STATS_DAY_OFFSET_SECONDS') - back * 86400) * 1000).toISOString().slice(0, 10);
const whole = (value, max) => (Number.isInteger(value) && value >= 0 && value <= max ? value : fail('invalid'));

// 익명 합계만 받는다. 하루에 만들 수 있는 이름 수를 넘으면 새 이름은 버린다
export async function addStats(env, request, body) {
  const events = body.events;
  if (!Array.isArray(events) || !events.length || events.length > setting(env, 'STATS_MAX_EVENTS')) fail('invalid');
  const day = dayOf(env);
  const rows = events.map((event) => {
    if (!KINDS.includes(event?.kind) || typeof event.name !== 'string' || !NAME.test(event.name)) fail('invalid');
    const count = whole(event.count, setting(env, 'STATS_MAX_COUNT'));
    const timed = whole(event.timed ?? 0, count);
    const ms = whole(event.ms ?? 0, timed * setting(env, 'STATS_MAX_MS'));
    return [day, event.kind, event.name, count, timed, ms, whole(event.fails ?? 0, count)];
  });
  const max = setting(env, 'STATS_MAX_NAMES');
  await env.DB.batch(rows.map((row) => env.DB.prepare(
    `INSERT INTO stats (day, kind, name, count, timed, total_ms, fails) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
     WHERE EXISTS (SELECT 1 FROM stats WHERE day = ?1 AND kind = ?2 AND name = ?3)
       OR (SELECT COUNT(*) FROM stats WHERE day = ?1) < ?8
     ON CONFLICT (day, kind, name) DO UPDATE SET count = count + excluded.count, timed = timed + excluded.timed,
       total_ms = total_ms + excluded.total_ms, fails = fails + excluded.fails`
  ).bind(...row, max)));
  return json({ ok: true });
}

// 운영자용: 오늘부터 days일의 합계
export async function listStats(env, request, body, params, url) {
  if (!hasSession(request)) fail('login_required');
  if (!(await hasAdminPass(env, request))) await requireUser(env, request, { admin: true });
  const days = Number(url.searchParams.get('days') ?? 1);
  if (!Number.isInteger(days) || days < 1 || days * 86400 > setting(env, 'STATS_KEEP_SECONDS')) fail('invalid');
  const from = dayOf(env, days - 1);
  const { results } = await env.DB.prepare(
    `SELECT kind, name, SUM(count) AS count, SUM(timed) AS timed, SUM(total_ms) AS ms, SUM(fails) AS fails
     FROM stats WHERE day >= ? GROUP BY kind, name ORDER BY count DESC, name`
  ).bind(from).all();
  return json({
    from, to: dayOf(env),
    items: results.map((r) => ({ kind: r.kind, name: r.name, count: r.count, avgMs: r.timed ? Math.round(r.ms / r.timed) : null, fails: r.fails })),
  });
}

export async function purgeStats(env) {
  await env.DB.prepare('DELETE FROM stats WHERE day < ?').bind(dayOf(env, Math.floor(setting(env, 'STATS_KEEP_SECONDS') / 86400))).run();
}
