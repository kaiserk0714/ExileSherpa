import { fail, json, nowIso, nowSeconds, setting, text } from './http.js';
import { ipHash, matchStep, newSecret, open, passMac, randomToken, seal, sha256 } from './crypto.js';

const COOKIE = '__Host-session';
const PASS = '__Host-admin';

const nameKey = (value) => value.normalize('NFKC').toLowerCase();

function publicUser(user) {
  return { id: user.id, nickname: user.nickname, isAdmin: !!user.is_admin, createdAt: user.created_at };
}

// 마지막 인증 뒤 설정한 시간까지는 작성에 인증번호를 묻지 않는다
export const codeFree = (env, user) => user.verified_at + setting(env, 'REAUTH_SECONDS') > nowSeconds(env);

const signedIn = (env, user) => ({
  ...publicUser(user),
  banned: isBanned(env, user),
  bannedUntil: bannedUntil(env, user),
  codeFreeUntil: codeFree(env, user)
    ? new Date((user.verified_at + setting(env, 'REAUTH_SECONDS')) * 1000).toISOString()
    : null,
});

const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

function sessionToken(request) {
  const match = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]+)`));
  return match ? match[1] : null;
}

export const ipHashOf = (env, request) => ipHash(env, ipGroup(request.headers.get('cf-connecting-ip') || 'unknown'));

export async function currentUser(env, request) {
  const token = sessionToken(request);
  if (!token) return null;
  return env.DB.prepare(
    'SELECT u.*, s.verified_at, s.token_hash FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?'
  ).bind(await sha256(token), nowSeconds(env)).first();
}

export const hasSession = (request) => !!sessionToken(request);

export async function tokenHashOf(request) {
  const token = sessionToken(request);
  return token ? sha256(token) : '';
}

// 운영자 출입증: 세션에 묶인 서명이라 DB 없이 확인하며, 재인증과 같은 시간만 쓴다
export const adminPassCookie = (env, request) => passFor(env, sessionToken(request));

async function passFor(env, token) {
  const life = setting(env, 'REAUTH_SECONDS');
  const until = nowSeconds(env) + life;
  const mac = await passMac(env, `${token}|${until}`);
  return `${PASS}=${until}.${mac}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${life}`;
}

export async function hasAdminPass(env, request) {
  const token = sessionToken(request);
  const match = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${PASS}=(\\d+)\\.([0-9a-f]{64})`));
  if (!token || !match || Number(match[1]) <= nowSeconds(env)) return false;
  const mac = await passMac(env, `${token}|${match[1]}`);
  let diff = 0;
  for (let i = 0; i < mac.length; i++) diff |= mac.charCodeAt(i) ^ match[2].charCodeAt(i);
  return diff === 0;
}

// 끝나는 시각이 지나면 정지가 풀린 것으로 본다
export const isBanned = (env, user) => !!user.banned && (!user.banned_until || user.banned_until > nowSeconds(env));
export const bannedUntil = (env, user) => (isBanned(env, user) && user.banned_until
  ? new Date(user.banned_until * 1000).toISOString()
  : null);

export async function requireUser(env, request, { write = false, admin = false } = {}) {
  const user = await currentUser(env, request);
  if (!user) fail('login_required');
  if (write && isBanned(env, user)) fail('banned');
  if (admin && !user.is_admin) fail('forbidden');
  return user;
}

async function startSession(env, user) {
  const token = randomToken();
  const lifetime = setting(env, 'SESSION_SECONDS');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(nowSeconds(env)),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, verified_at) VALUES (?, ?, ?, ?)')
      .bind(await sha256(token), user.id, nowSeconds(env) + lifetime, nowSeconds(env)),
  ]);
  const response = json({ user: signedIn(env, { ...user, verified_at: nowSeconds(env) }) }, 200, { 'set-cookie': cookie(token, lifetime) });
  // 운영자는 로그인 인증 때 출입증도 함께 받는다
  if (user.is_admin) response.headers.append('set-cookie', await passFor(env, token));
  return response;
}

// 시도 횟수를 먼저 차감해 동시 요청으로 잠금을 피하지 못하게 한다
export async function useCode(env, user, code, wrong = 'bad_code') {
  const now = nowSeconds(env);
  const max = setting(env, 'LOGIN_MAX_FAILS');
  const next = '(CASE WHEN locked_until > 0 THEN 1 ELSE fail_count + 1 END)';
  const slot = await env.DB.prepare(
    `UPDATE users SET fail_count = ${next}, locked_until = CASE WHEN ${next} >= ?1 THEN ?2 ELSE 0 END
     WHERE id = ?3 AND locked_until <= ?4 RETURNING locked_until`
  ).bind(max, now + setting(env, 'LOGIN_LOCK_SECONDS'), user.id, now).first();
  if (!slot) fail('locked');

  const secret = await open(env, 'totp', user.totp_secret);
  const step = await matchStep(secret, code, now, setting(env, 'TOTP_WINDOW_STEPS'));
  if (step === null) fail(slot.locked_until ? 'locked' : wrong);

  const used = await env.DB.prepare(
    'UPDATE users SET last_step = ?1, fail_count = 0, locked_until = 0 WHERE id = ?2 AND last_step < ?1'
  ).bind(step, user.id).run();
  if (!used.meta.changes) {
    await env.DB.prepare('UPDATE users SET fail_count = MAX(fail_count - 1, 0), locked_until = 0 WHERE id = ?')
      .bind(user.id).run();
    fail('code_used');
  }
}

// IPv6는 주소가 자주 바뀌므로 앞 64비트만 같은 곳으로 본다
function ipGroup(ip) {
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const full = tail === undefined ? left : [...left, ...Array(Math.max(8 - left.length - right.length, 0)).fill('0'), ...right];
  return full.slice(0, 4).map((part) => parseInt(part, 16).toString(16)).join(':');
}

async function signupGate(env, request) {
  const agent = request.headers.get('user-agent') || '';
  if (request.headers.get('sec-ch-ua-mobile') === '?1' || /Mobi|Android|iPhone|iPad|iPod/i.test(agent)) fail('pc_only');
  const hash = await ipHash(env, ipGroup(request.headers.get('cf-connecting-ip') || 'unknown'));
  await env.DB.prepare('DELETE FROM signup_ips WHERE expires_at <= ?').bind(nowSeconds(env)).run();
  if (await env.DB.prepare('SELECT 1 FROM signup_ips WHERE ip_hash = ?').bind(hash).first()) fail('signup_limited');
  return hash;
}

// 영문·숫자 같은 ASCII는 1, 그 밖의 글자는 설정한 폭으로 센다
function nicknameWidth(env, nickname) {
  const wide = setting(env, 'NICKNAME_WIDE_WEIGHT');
  return [...nickname].reduce((sum, c) => sum + (c.codePointAt(0) < 128 ? 1 : wide), 0);
}

// PARTS는 들어가기만 해도, NAMES는 숫자와 _를 뺀 이름이 같을 때 예약된 것으로 본다
function isReserved(env, nickname) {
  const list = (value) => String(value || '').split(',').map((n) => nameKey(n.trim())).filter(Boolean);
  const key = nameKey(nickname);
  return list(env.RESERVED_NICKNAME_PARTS).some((part) => key.includes(part))
    || list(env.RESERVED_NICKNAMES).includes(key.replace(/[\p{N}_]/gu, ''));
}

async function ensureFree(env, loginId, nickname) {
  const taken = (kind, column, key) => env.DB.prepare(
    `SELECT 1 FROM users WHERE ${column} = ?1 UNION ALL SELECT 1 FROM withdrawn WHERE kind = ?2 AND value_key = ?1`
  ).bind(key, kind).first();
  if (await taken('id', 'login_id_key', nameKey(loginId))) fail('id_taken');
  if (isReserved(env, nickname)) {
    const owner = await env.DB.prepare('SELECT COUNT(*) AS n FROM users WHERE is_admin = 1').first();
    if (owner.n > 0) fail('nickname_taken');
  }
  if (await taken('nickname', 'nickname_key', nameKey(nickname))) fail('nickname_taken');
}

export async function signupStart(env, request, body) {
  await signupGate(env, request);
  if (body.agreeAge14 !== true || body.agreeTerms !== true || body.agreeNotice !== true) fail('invalid');
  const loginId = text(body.loginId, setting(env, 'LOGIN_ID_MAX'));
  const nickname = text(body.nickname, setting(env, 'BODY_MAX')).normalize('NFC');
  if (!/^[A-Za-z0-9_]+$/.test(loginId) || loginId.length < setting(env, 'LOGIN_ID_MIN')) fail('invalid');
  if (!/^[\p{L}\p{N}_]+$/u.test(nickname) || [...nickname].length < setting(env, 'NICKNAME_MIN')) fail('invalid');
  if (nicknameWidth(env, nickname) > setting(env, 'NICKNAME_MAX')) fail('invalid');
  await ensureFree(env, loginId, nickname);

  const secret = newSecret();
  const expires = nowSeconds(env) + setting(env, 'SIGNUP_TOKEN_SECONDS');
  const token = await seal(env, 'signup', { loginId, nickname, secret, expires });
  const label = encodeURIComponent(`ExileSherpa:${loginId}`);
  return json({ token, secret, otpauthUri: `otpauth://totp/${label}?secret=${secret}&issuer=ExileSherpa` });
}

export async function signupVerify(env, request, body) {
  const hash = await signupGate(env, request);
  const data = await open(env, 'signup', body.token).catch(() => fail('invalid'));
  const now = nowSeconds(env);
  if (data.expires <= now) fail('invalid');
  const step = await matchStep(data.secret, body.code, now, setting(env, 'TOTP_WINDOW_STEPS'));
  if (step === null) fail('bad_code');
  await ensureFree(env, data.loginId, data.nickname);

  const sealed = await seal(env, 'totp', data.secret);
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO signup_ips (ip_hash, expires_at) VALUES (?, ?)')
        .bind(hash, now + setting(env, 'SIGNUP_IP_BLOCK_SECONDS')),
      env.DB.prepare(
        `INSERT INTO users (login_id, login_id_key, nickname, nickname_key, totp_secret, created_at, last_step)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(data.loginId, nameKey(data.loginId), data.nickname, nameKey(data.nickname), sealed, nowIso(env), step),
    ]);
  } catch (error) {
    if (!/UNIQUE/i.test(String(error))) throw error;
    await signupGate(env, request);
    await ensureFree(env, data.loginId, data.nickname);
    fail('invalid');
  }
  const user = await env.DB.prepare('SELECT * FROM users WHERE login_id_key = ?').bind(nameKey(data.loginId)).first();
  return startSession(env, user);
}

export async function login(env, request, body) {
  if (typeof body.loginId !== 'string') fail('invalid');
  const user = await env.DB.prepare('SELECT * FROM users WHERE login_id_key = ?').bind(nameKey(body.loginId.trim())).first();
  if (!user) fail('bad_login');
  await useCode(env, user, body.code, 'bad_login');
  return startSession(env, user);
}

// "횟수:일수"를 쉼표로 이은 설정값을 횟수 순으로 읽는다
export const warnBans = (env) => String(env.WARN_BANS).split(',').map((rule) => {
  const [count, days] = rule.split(':').map(Number);
  if (!(count > 0 && days > 0)) throw new Error('missing setting WARN_BANS');
  return { count, days };
}).sort((a, b) => a.count - b.count);

// 화면이 안내에 쓰는 값만 골라서 내보낸다
export async function publicConfig(env) {
  return json({
    loginIdMin: setting(env, 'LOGIN_ID_MIN'),
    loginIdMax: setting(env, 'LOGIN_ID_MAX'),
    nicknameMin: setting(env, 'NICKNAME_MIN'),
    nicknameMax: setting(env, 'NICKNAME_MAX'),
    signupBlockSeconds: setting(env, 'SIGNUP_IP_BLOCK_SECONDS'),
    buildTag: true,
    news: true,
    mine: true,
    adminPanel: true,
    stats: true,
    report: true,
    banDays: String(env.BAN_DAYS).split(',').map(Number),
    warnBans: warnBans(env),
    moderation: true,
    ...(env.TURNSTILE_SITE_KEY ? { captchaSiteKey: env.TURNSTILE_SITE_KEY } : {}),
    reauthSeconds: setting(env, 'REAUTH_SECONDS'),
  });
}

export async function me(env, request) {
  const user = await currentUser(env, request);
  return json({ user: user ? signedIn(env, user) : null });
}

export async function logout(env, request) {
  const token = sessionToken(request);
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return json({}, 200, { 'set-cookie': cookie('', 0) });
}

export async function withdraw(env, request, body) {
  const user = await requireUser(env, request);
  await useCode(env, user, body.code);
  await env.DB.batch(accountRemoval(env, user));
  return json({}, 200, { 'set-cookie': cookie('', 0) });
}

// 계정을 지우고 아이디·닉네임은 탈퇴자 목록에, 남는 글은 작성자 없이 둔다
export function accountRemoval(env, user) {
  const unlink = (table) => env.DB.prepare(`UPDATE ${table} SET author_id = NULL WHERE author_id = ?`).bind(user.id);
  const keep = (kind, key) => env.DB.prepare('INSERT OR IGNORE INTO withdrawn (kind, value_key) VALUES (?, ?)').bind(kind, key);
  return [
    keep('id', user.login_id_key),
    keep('nickname', user.nickname_key),
    unlink('posts'), unlink('comments'), unlink('messages'), unlink('replies'),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM reports WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM likes WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM notices WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
  ];
}
