import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.js';
import { base32Encode, totpCode } from '../src/crypto.js';

const config = JSON.parse(readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8')).vars;

function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql, binds = []) => ({
    bind: (...values) => prepare(sql, values),
    first: async () => db.prepare(sql).get(...binds) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...binds) }),
    run: async () => {
      const r = db.prepare(sql).run(...binds);
      return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
    },
  });
  return {
    raw: db,
    prepare,
    batch: async (list) => {
      db.exec('BEGIN');
      try {
        const results = [];
        for (const s of list) results.push(await s.run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

let clock = Date.parse('2026-12-26T09:00:00Z');
const env = { ...config, TURNSTILE_SITE_KEY: '', APP_SECRET: 'test-secret-only-for-local-tests-0123456789', DB: d1(), NOW_MS: () => clock };
const later = (seconds = 30) => { clock += seconds * 1000; };
const codeFor = (secret) => totpCode(secret, Math.floor(clock / 30000));

async function call(method, path, body, { cookie, ip = '1.1.1.1', agent = 'Mozilla/5.0 (Windows NT 10.0)', origin } = {}) {
  const headers = { 'content-type': 'application/json', 'cf-connecting-ip': ip, 'user-agent': agent };
  if (cookie) headers.cookie = cookie;
  if (origin) headers.origin = origin;
  const response = await worker.fetch(
    new Request(`https://exilesherpa.com${path}`, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) }), env);
  const data = await response.json();
  return { status: response.status, data, code: data.error?.code, cookie: response.headers.get('set-cookie')?.split(';')[0], cookies: response.headers.getSetCookie().map((c) => c.split(';')[0]) };
}

const agree = { agreeAge14: true, agreeTerms: true, agreeNotice: true };

async function signup(loginId, nickname, ip) {
  const start = await call('POST', '/api/auth/signup/start', { loginId, nickname, ...agree }, { ip });
  assert.equal(start.status, 200, start.code);
  const done = await call('POST', '/api/auth/signup/verify', { token: start.data.token, code: await codeFor(start.data.secret) }, { ip });
  assert.equal(done.status, 200, done.code);
  later();
  return { secret: start.data.secret, cookie: done.cookie, id: done.data.user.id };
}

test('TOTP matches the RFC 6238 SHA-1 vector', async () => {
  const secret = base32Encode(new TextEncoder().encode('12345678901234567890'));
  assert.equal(await totpCode(secret, Math.floor(59 / 30)), '287082');
  assert.equal(await totpCode(secret, Math.floor(1111111109 / 30)), '081804');
});

test('public config exposes only the sign-up limits', async () => {
  const response = await call('GET', '/api/config');
  assert.deepEqual(response.data, {
    loginIdMin: 4, loginIdMax: 20, nicknameMin: 2, nicknameMax: 15, signupBlockSeconds: 604800, buildTag: true, news: true, mine: true, adminPanel: true, stats: true, report: true, banDays: [1, 3, 7, 30], warnBans: [{ count: 3, days: 3 }, { count: 5, days: 30 }], moderation: true, reauthSeconds: 1800,
  });
});

test('signup rules, login lock, boards, messages and account deletion', async () => {
  const post = { board: 'free', title: '제목', body: '본문\n둘째 줄', buildCode: '' };
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'owner', nickname: '주인', agreeAge14: true, agreeTerms: true })).code, 'invalid');
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'owner', nickname: '주인', ...agree }, { agent: 'iPhone Mobile' })).code, 'pc_only');

  const admin = await signup('owner', '주인', '1.1.1.1');
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const stored = env.DB.raw.prepare('SELECT totp_secret FROM users').get().totp_secret;
  assert.ok(!stored.includes(admin.secret));
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'other', nickname: '다른이', ...agree })).code, 'signup_limited');
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'OWNER', nickname: '새이름', ...agree }, { ip: '2.2.2.2' })).code, 'id_taken');
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'fake', nickname: '운영자', ...agree }, { ip: '2.2.2.2' })).code, 'nickname_taken');
  const start = (nickname) => call('POST', '/api/auth/signup/start', { loginId: 'someone', nickname, ...agree }, { ip: '2.2.2.2' });
  for (const name of ['운영자1', '운영관리자', 'GameAdmin', 'Operator', '어드민', 'GM', 'gm1', 'GM_']) {
    assert.equal((await start(name)).code, 'nickname_taken', name);
  }
  for (const name of ['sigma', 'gmail']) assert.equal((await start(name)).status, 200, name);
  const user = await signup('Tester', '테스터', '2001:db8:1:2::5');
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'again', nickname: '또가입', ...agree }, { ip: '2001:db8:1:2:ffff::1' })).code, 'signup_limited');

  const login = (code) => call('POST', '/api/auth/login', { loginId: 'tester', code });
  const good = await codeFor(user.secret);
  assert.equal((await login(good)).status, 200);
  assert.equal((await login(good)).code, 'code_used');
  later(120);
  const wrong = (await codeFor(user.secret)) === '000000' ? '111111' : '000000';
  for (let i = 0; i < 4; i++) assert.equal((await login(wrong)).code, 'bad_login');
  assert.equal((await login(wrong)).code, 'locked');
  assert.equal((await login(await codeFor(user.secret))).code, 'locked');
  later(601);
  assert.equal((await login(await codeFor(user.secret))).status, 200);
  later();

  assert.equal((await call('POST', '/api/posts', post)).code, 'login_required');
  assert.equal((await call('POST', '/api/posts', { ...post, code: await codeFor(user.secret) }, { cookie: user.cookie, origin: 'https://evil.example' })).code, 'forbidden');
  assert.equal((await call('POST', '/api/posts', { ...post, code: wrong }, { cookie: user.cookie })).code, 'bad_code');
  assert.equal((await call('POST', '/api/posts', { ...post, board: 'notice', code: await codeFor(user.secret) }, { cookie: user.cookie })).code, 'forbidden');
  const made = await call('POST', '/api/posts', { ...post, code: await codeFor(user.secret) }, { cookie: user.cookie });
  assert.equal(made.status, 200, made.code);
  const id = made.data.id;
  assert.equal((await call('POST', `/api/posts/${id}/comments`, { body: '댓글', code: await codeFor(user.secret) }, { cookie: user.cookie })).code, 'code_used');
  later();
  assert.equal((await call('PATCH', `/api/posts/${id}`, { ...post, title: '수정', code: await codeFor(user.secret) }, { cookie: user.cookie })).status, 200);
  later();
  assert.equal((await call('POST', `/api/posts/${id}/comments`, { body: '댓글', code: await codeFor(user.secret) }, { cookie: user.cookie })).status, 200);
  later();
  const view = await call('GET', `/api/posts/${id}`);
  assert.equal(view.data.post.title, '수정');
  assert.equal(view.data.post.canEdit, false);
  assert.equal(view.data.comments.length, 1);

  const message = await call('POST', '/api/messages', { title: '문의', body: '내용', code: await codeFor(user.secret) }, { cookie: user.cookie });
  assert.equal(message.status, 200, message.code);
  later();
  assert.equal((await call('POST', `/api/messages/${message.data.id}/replies`, { body: '답장', code: await codeFor(admin.secret) }, { cookie: admin.cookie })).status, 200);
  later();
  const stranger = await signup('stranger', '낯선이', '3.3.3.3');
  assert.equal((await call('GET', `/api/messages/${message.data.id}`, null, { cookie: stranger.cookie })).code, 'not_found');
  assert.equal((await call('GET', '/api/messages?page=1', null, { cookie: stranger.cookie })).data.items.length, 0);
  assert.equal((await call('DELETE', `/api/posts/${id}`, { code: await codeFor(stranger.secret) }, { cookie: stranger.cookie })).code, 'forbidden');

  assert.equal((await call('POST', `/api/admin/users/${stranger.id}/ban`, { days: 1, code: await codeFor(admin.secret) }, { cookie: admin.cookie })).status, 200);
  assert.equal((await call('POST', '/api/posts', { ...post, code: await codeFor(stranger.secret) }, { cookie: stranger.cookie })).code, 'banned');
  later();

  assert.equal((await call('DELETE', '/api/me', { code: await codeFor(user.secret) }, { cookie: user.cookie })).status, 200);
  assert.equal((await call('GET', '/api/me', null, { cookie: user.cookie })).data.user, null);
  const after = await call('GET', `/api/posts/${id}`);
  assert.deepEqual(after.data.post.author, { id: null, nickname: '탈퇴한 사용자', isAdmin: false });
  assert.equal(after.data.comments[0].author.id, null);
  later(604800);
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'tester', nickname: '새이름', ...agree }, { ip: '4.4.4.4' })).code, 'id_taken');
  assert.equal((await call('POST', '/api/auth/signup/start', { loginId: 'newid', nickname: '테스터', ...agree }, { ip: '4.4.4.4' })).code, 'nickname_taken');
  assert.equal((await call('GET', '/api/nothing')).code, 'not_found');
});

test('scheduled run removes only expired rows', async () => {
  const count = (table) => env.DB.raw.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
  env.DB.raw.exec('DELETE FROM signup_ips; DELETE FROM sessions');
  const now = Math.floor(clock / 1000);
  env.DB.raw.exec(`INSERT INTO signup_ips VALUES ('old', ${now}), ('new', ${now + 60})`);
  env.DB.raw.exec(`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('old', 1, ${now - 1}), ('new', 1, ${now + 60})`);
  await worker.scheduled({}, env);
  assert.equal(count('signup_ips'), 1);
  assert.equal(count('sessions'), 1);
});

test('deleted content is backed up, and an admin can remove an account', async () => {
  env.DB = d1();
  const rows = (sql) => env.DB.raw.prepare(sql).all();
  const admin = await signup('boss', '대장', '10.0.0.1');
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const user = await signup('writer', '글쓴이', '10.0.0.2');
  const write = async (who, method, path, extra = {}) => {
    later();
    const result = await call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
    assert.equal(result.status, 200, `${path} ${result.code}`);
    return result.data.id;
  };
  const post = { board: 'free', title: '제목', body: '본문', buildCode: 'abc' };

  const first = await write(user, 'POST', '/api/posts', post);
  const comment = await write(admin, 'POST', `/api/posts/${first}/comments`, { body: '댓글1' });
  await write(admin, 'POST', `/api/posts/${first}/comments`, { body: '댓글2' });
  await write(admin, 'DELETE', `/api/comments/${comment}`);
  await write(user, 'DELETE', `/api/posts/${first}`);
  assert.deepEqual(rows('SELECT kind, body, login_id FROM deleted_content ORDER BY id').map((r) => [r.kind, r.body, r.login_id]),
    [['comment', '댓글1', 'boss'], ['post', '본문', 'writer'], ['comment', '댓글2', 'boss']]);
  assert.equal(rows('SELECT * FROM posts').length + rows('SELECT * FROM comments').length, 0);

  const mine = await write(user, 'POST', '/api/posts', post);
  const other = await write(admin, 'POST', '/api/posts', post);
  await write(admin, 'POST', `/api/posts/${mine}/comments`, { body: '남의 댓글' });
  await write(user, 'POST', `/api/posts/${other}/comments`, { body: '내 댓글' });
  later();
  assert.equal((await call('DELETE', `/api/admin/users/${admin.id}`, { deleteContent: true, code: await codeFor(user.secret) }, { cookie: user.cookie })).code, 'forbidden');
  assert.equal((await call('DELETE', `/api/admin/users/${admin.id}`, { deleteContent: true, code: await codeFor(admin.secret) }, { cookie: admin.cookie })).code, 'forbidden');
  await write(admin, 'DELETE', `/api/admin/users/${user.id}`, { deleteContent: true });
  assert.deepEqual(rows('SELECT id FROM posts').map((r) => r.id), [other]);
  assert.equal(rows('SELECT * FROM comments').length, 0);
  assert.equal(rows(`SELECT * FROM users WHERE id = ${user.id}`).length, 0);
  assert.equal(rows('SELECT * FROM deleted_content').length, 6);
  assert.equal(rows("SELECT * FROM withdrawn WHERE value_key = 'writer'").length, 1);

  const third = await signup('third', '셋째', '10.0.0.3');
  const kept = await write(third, 'POST', '/api/posts', post);
  await write(admin, 'DELETE', `/api/admin/users/${third.id}`, { deleteContent: false });
  assert.equal(rows(`SELECT author_id FROM posts WHERE id = ${kept}`)[0].author_id, null);

  later(Number(config.DELETED_KEEP_SECONDS));
  await worker.scheduled({}, env);
  assert.equal(rows('SELECT * FROM deleted_content').length, 0);
});

test('build tags: required on qna, optional on free, listed for the build author', async () => {
  env.DB = d1();
  const maker = await signup('maker', '제작자', '10.1.0.1');
  const asker = await signup('asker', '질문자', '10.1.0.2');
  const send = async (who, method, path, extra) => {
    later();
    return call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
  };
  const post = (board, more = {}) => ({ board, title: '제목', body: '본문', buildCode: 'abc', ...more });
  const build = (await send(maker, 'POST', '/api/posts', post('build'))).data.id;
  const talk = (await send(asker, 'POST', '/api/posts', post('free'))).data.id;
  const view = async (id) => (await call('GET', `/api/posts/${id}`)).data.post;

  assert.equal((await view(build)).buildCode, 'abc');
  const listed = async (board) => (await call('GET', `/api/posts?board=${board}`)).data.items;
  assert.equal((await listed('build'))[0].buildCode, ''); // INFO 줄이 없으면 비어 있다
  assert.ok((await listed('free')).every((item) => !('buildCode' in item)));
  assert.equal((await view(talk)).buildCode, '');
  assert.equal((await view(talk)).tag, null);
  assert.equal((await send(asker, 'POST', '/api/posts', post('qna'))).code, 'invalid');
  assert.equal((await send(asker, 'POST', '/api/posts', post('qna', { tagId: talk }))).code, 'invalid');
  assert.equal((await send(asker, 'POST', '/api/posts', post('build', { tagId: build }))).code, 'invalid');
  const question = (await send(asker, 'POST', '/api/posts', post('qna', { tagId: build }))).data.id;
  await send(maker, 'POST', '/api/posts', post('free', { tagId: build }));
  assert.deepEqual((await view(question)).tag, { id: build, title: '제목', author: { id: maker.id, nickname: '제작자' }, buildCode: 'abc' });

  const tags = await call('GET', '/api/me/tags?page=1', null, { cookie: maker.cookie });
  assert.deepEqual(tags.data.items.map((i) => [i.id, i.buildId]), [[question, build]]);
  assert.equal((await call('GET', '/api/me/tags')).code, 'login_required');

  assert.equal((await send(asker, 'PATCH', `/api/posts/${question}`, post('qna', { tagId: null }))).code, 'invalid');
  await send(maker, 'DELETE', `/api/posts/${build}`);
  assert.deepEqual((await view(question)).tag, { id: null });
  assert.equal((await send(asker, 'PATCH', `/api/posts/${question}`, post('qna'))).status, 200);
  assert.deepEqual((await view(question)).tag, { id: null });
});

test('nickname width: 10 Korean or 15 ASCII characters', async () => {
  env.DB = d1();
  const start = (nickname) => call('POST', '/api/auth/signup/start', { loginId: 'width', nickname, ...agree }, { ip: '10.2.0.1' });
  const ok = ['가'.repeat(10), 'a'.repeat(15), '가'.repeat(8) + 'abc', '가'.repeat(10).normalize('NFD'), 'ab'];
  for (const name of ok) assert.equal((await start(name)).status, 200, name);
  for (const name of ['가'.repeat(11), 'a'.repeat(16), '가'.repeat(9) + 'ab', 'a']) assert.equal((await start(name)).code, 'invalid', name);
});

test('news: comments, tags, replies and admin messages, cleared by reading', async () => {
  env.DB = d1();
  const admin = await signup('chief', '대장', '10.3.0.1');
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const maker = await signup('maker', '제작자', '10.3.0.2');
  const other = await signup('other', '다른이', '10.3.0.3');
  const write = async (who, method, path, extra) => {
    later();
    const result = await call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
    assert.equal(result.status, 200, `${path} ${result.code}`);
    return result.data.id;
  };
  const news = async (who) => (await call('GET', '/api/me/news', null, { cookie: who.cookie })).data;
  const read = (who, extra = {}) => call('POST', '/api/me/news/read', {}, { cookie: who.cookie, ...extra });
  const post = (board, more = {}) => ({ board, title: '제목', body: '본문', buildCode: '', ...more });

  const build = await write(maker, 'POST', '/api/posts', post('build'));
  await write(maker, 'POST', `/api/posts/${build}/comments`, { body: '내 댓글' });
  await write(other, 'POST', `/api/posts/${build}/comments`, { body: '댓글' });
  const question = await write(other, 'POST', '/api/posts', post('qna', { tagId: build }));
  const message = await write(maker, 'POST', '/api/messages', { title: '문의', body: '내용' });
  await write(admin, 'POST', `/api/messages/${message}/replies`, { body: '답장' });

  const first = await news(maker);
  assert.equal(first.unread, 3);
  assert.deepEqual(first.items.map((i) => [i.type, i.board, i.id, i.new]),
    [['reply', 'msg', message, true], ['tag', 'qna', question, true], ['comment', 'build', build, true]]);
  assert.deepEqual((await news(admin)).items.map((i) => i.type), ['message']);
  assert.equal((await read(maker, { origin: 'https://evil.example' })).code, 'forbidden');
  later();
  assert.equal((await read(maker)).status, 200);
  assert.equal((await news(maker)).unread, 0);
  assert.equal((await news(maker)).items.every((i) => !i.new), true);

  await write(maker, 'POST', `/api/messages/${message}/replies`, { body: '다시 문의' });
  assert.deepEqual((await news(admin)).items.map((i) => i.type), ['reply', 'message']);
  await write(other, 'DELETE', `/api/posts/${question}`, {});
  assert.deepEqual((await news(maker)).items.map((i) => i.type), ['reply', 'comment']);
  assert.equal((await call('GET', '/api/me/news')).code, 'login_required');
});

test('my account: my posts, my comments, join date and tagged build title', async () => {
  env.DB = d1();
  const maker = await signup('maker', '제작자', '10.4.0.1');
  const other = await signup('other', '다른이', '10.4.0.2');
  const write = async (who, method, path, extra) => {
    later();
    const result = await call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
    assert.equal(result.status, 200, `${path} ${result.code}`);
    return result.data.id;
  };
  const mine = async (who, path) => (await call('GET', path, null, { cookie: who.cookie })).data;
  const post = (board, more = {}) => ({ board, title: '빌드', body: '본문', buildCode: '', ...more });

  const build = await write(maker, 'POST', '/api/posts', post('build'));
  const talk = await write(other, 'POST', '/api/posts', post('free', { title: '잡담' }));
  const comment = await write(maker, 'POST', `/api/posts/${talk}/comments`, { body: '내 댓글' });
  await write(other, 'POST', '/api/posts', post('qna', { title: '질문', tagId: build }));

  assert.deepEqual((await mine(maker, '/api/me/posts?page=1')).items.map((i) => [i.id, i.board, i.title]), [[build, 'build', '빌드']]);
  assert.deepEqual((await mine(maker, '/api/me/comments?page=1')).items.map((i) => [i.id, i.board, i.title, i.body]), [[talk, 'free', '잡담', '내 댓글']]);
  assert.equal((await mine(maker, '/api/me/news')).items[0].buildTitle, '빌드');
  assert.match((await mine(maker, '/api/me')).user.createdAt, /^\d{4}-\d{2}-\d{2}T/);
  await write(maker, 'DELETE', `/api/comments/${comment}`, {});
  assert.equal((await mine(maker, '/api/me/comments')).items.length, 0);
  assert.equal((await call('GET', '/api/me/posts')).code, 'login_required');
  assert.equal((await call('GET', '/api/me/comments')).code, 'login_required');
});

test('admin panel: member list is admin only, unanswered messages come first', async () => {
  env.DB = d1();
  const admin = await signup('keeper', '지기', '10.5.0.1');
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const user = await signup('member', '회원', '10.5.0.2');
  const write = async (who, method, path, extra) => {
    later();
    const result = await call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
    assert.equal(result.status, 200, `${path} ${result.code}`);
    return result.data.id;
  };
  const get = (who, path) => call('GET', path, null, { cookie: who.cookie });

  await write(user, 'POST', '/api/posts', { board: 'free', title: '제목', body: '본문', buildCode: '' });
  const older = await write(user, 'POST', '/api/messages', { title: '첫 문의', body: '내용' });
  const newer = await write(user, 'POST', '/api/messages', { title: '둘째 문의', body: '내용' });
  await write(admin, 'POST', `/api/messages/${newer}/replies`, { body: '답장' });
  const list = (await get(admin, '/api/messages')).data.items;
  assert.deepEqual(list.map((i) => [i.id, i.answered]), [[older, false], [newer, true]]);
  await write(user, 'POST', `/api/messages/${newer}/replies`, { body: '다시' });
  assert.deepEqual((await get(admin, '/api/messages')).data.items.map((i) => i.answered), [false, false]);

  await write(admin, 'POST', `/api/admin/users/${user.id}/ban`, { days: 7 });
  const users = (await get(admin, '/api/admin/users?page=1')).data.items;
  assert.deepEqual(users.map((u) => [u.loginId, u.banned, u.isAdmin, u.postCount, u.commentCount]),
    [['member', true, false, 1, 0], ['keeper', false, true, 0, 0]]);
  assert.ok(!JSON.stringify(users).includes('totp'));
  assert.equal((await get(user, '/api/admin/users')).code, 'forbidden');
  assert.equal((await call('GET', '/api/admin/users')).code, 'login_required');
});

test('re-authentication: no code within the window, required after it and for account actions', async () => {
  env.DB = d1();
  const admin = await signup('warden', '감시', '10.6.0.1');
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const user = await signup('writer2', '작가', '10.6.0.2');
  const post = { board: 'free', title: '제목', body: '본문', buildCode: '' };
  const as = (who, method, path, body = {}) => call(method, path, body, { cookie: who.cookie });
  const me = async () => (await call('GET', '/api/me', null, { cookie: user.cookie })).data.user;

  assert.notEqual((await me()).codeFreeUntil, null);
  const made = await as(user, 'POST', '/api/posts', post);
  assert.equal(made.status, 200, made.code);
  assert.equal((await as(user, 'POST', `/api/posts/${made.data.id}/comments`, { body: '댓글' })).status, 200);
  later(Number(config.REAUTH_SECONDS));
  assert.equal((await me()).codeFreeUntil, null);
  assert.equal((await as(user, 'POST', '/api/posts', post)).code, 'code_required');
  assert.equal((await as(user, 'POST', '/api/posts', { ...post, code: await codeFor(user.secret) })).status, 200);
  assert.equal((await as(user, 'DELETE', `/api/posts/${made.data.id}`)).status, 200);

  later();
  assert.equal((await as(admin, 'POST', '/api/messages', { title: '가', body: '나', code: await codeFor(admin.secret) })).status, 200);
  assert.equal((await as(admin, 'POST', `/api/admin/users/${user.id}/ban`, { days: 1 })).code, 'code_required');
  assert.equal((await as(admin, 'DELETE', `/api/admin/users/${user.id}`, { deleteContent: true })).code, 'code_required');
  assert.notEqual((await as(user, 'DELETE', '/api/me')).status, 200);
});

test('reports: three reporters blind a post, admin restores, timed ban lets messages through', async () => {
  env.DB = d1();
  const admin = await signup('judge', '판정', '10.7.0.1');
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const writer = await signup('poster', '글쓴', '10.7.0.2');
  const reporters = [];
  for (let i = 0; i < 4; i++) reporters.push(await signup(`rep${i}xx`, `신고${i}`, `10.7.1.${i}`));
  const as = (who, method, path, body = {}) => call(method, path, body, { cookie: who.cookie });
  const get = (who, path) => call('GET', path, null, { cookie: who?.cookie });

  const id = (await as(writer, 'POST', '/api/posts', { board: 'free', title: '문제글', body: '본문', buildCode: '' })).data.id;
  const notice = (await as(admin, 'POST', '/api/posts', { board: 'notice', title: '공지', body: '본문', buildCode: '' })).data.id;
  const send = (who, path = `/api/posts/${id}/report`) => as(who, 'POST', path, { reason: 'spam' });
  assert.equal((await send(writer)).code, 'forbidden');
  assert.equal((await send(reporters[0], `/api/posts/${notice}/report`)).code, 'forbidden');
  assert.equal((await send(reporters[0])).status, 200);
  assert.equal((await send(reporters[0])).code, 'already_reported');
  assert.equal((await send(reporters[1])).status, 200);
  assert.equal((await get(null, `/api/posts/${id}`)).data.post.blind, false);
  assert.equal((await send(reporters[2])).status, 200);
  const hidden = (await get(null, `/api/posts/${id}`)).data.post;
  assert.equal(hidden.blind, true);
  assert.notEqual(hidden.body, '본문');
  assert.equal((await get(writer, `/api/posts/${id}`)).data.post.body, '본문');
  assert.equal((await get(admin, `/api/posts/${id}`)).data.post.title, '문제글');
  assert.notEqual((await get(null, '/api/posts?board=free')).data.items[0].title, '문제글');

  const list = (await get(admin, '/api/admin/reports')).data.items;
  assert.deepEqual([list.length, list[0].count, list[0].title, list[0].reporters.length], [1, 3, '문제글', 3]);
  assert.equal((await get(writer, '/api/admin/reports')).code, 'forbidden');
  assert.equal((await as(admin, 'POST', `/api/admin/posts/${id}/restore`)).status, 200);
  assert.equal((await send(reporters[3])).status, 200);
  assert.equal((await get(null, `/api/posts/${id}`)).data.post.blind, false);

  const bad = reporters[0];
  later();
  const ban = async (days) => {
    later();
    return as(admin, 'POST', `/api/admin/users/${bad.id}/ban`, { days, code: await codeFor(admin.secret) });
  };
  assert.equal((await ban(2)).code, 'invalid');
  assert.equal((await ban(3)).status, 200);
  assert.equal((await get(bad, '/api/me')).data.user.banned, true);
  later(1);
  const post = { board: 'free', title: '가', body: '나', buildCode: '', code: await codeFor(bad.secret) };
  later();
  post.code = await codeFor(bad.secret);
  assert.equal((await as(bad, 'POST', '/api/posts', post)).code, 'banned');
  assert.equal((await as(bad, 'POST', '/api/messages', { title: '이의', body: '내용', code: post.code })).status, 200);
  later(3 * 86400);
  assert.equal((await get(bad, '/api/me')).data.user.banned, false);
  assert.equal((await ban(undefined)).code, 'invalid');
  assert.equal((await ban(0)).status, 200);
  assert.equal((await get(bad, '/api/me')).data.user, null);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM withdrawn WHERE value_key = 'rep0xx'").get().n, 1);
  assert.equal(env.DB.raw.prepare(`SELECT COUNT(*) AS n FROM reports WHERE user_id = ${bad.id}`).get().n, 0);
});

test('warnings, notes, manual blind, message and bug states', async () => {
  env.DB = d1();
  const admin = await signup('chief', '대장', '10.9.0.1');
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const user = await signup('member', '회원', '10.9.0.2');
  const send = async (who, method, path, extra = {}) => {
    later();
    return call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
  };
  const get = async (who, path) => (await call('GET', path, null, { cookie: who.cookie })).data;

  const warn = () => send(admin, 'POST', `/api/admin/users/${user.id}/warn`, { note: '주의' });
  const days = [];
  for (let i = 1; i <= 6; i++) {
    const r = await warn();
    assert.equal(r.status, 200, r.code);
    assert.equal(r.data.warnings, i);
    days.push(r.data.bannedUntil ? Math.round((Date.parse(r.data.bannedUntil) - clock) / 86400000) : 0);
  }
  assert.deepEqual(days, [0, 0, 3, 0, 30, 30]);
  assert.equal((await send(user, 'POST', '/api/posts', { board: 'free', title: 't', body: 'b' })).code, 'banned');
  const news = await get(user, '/api/me/news');
  assert.equal(news.items.filter((i) => i.type === 'notice').length, 6);
  assert.equal(news.items[0].note, '주의');
  assert.equal((await get(admin, '/api/admin/users')).items.find((u) => u.id === user.id).warnings, 6);
  assert.equal((await send(user, 'POST', `/api/admin/users/${admin.id}/warn`, { note: 'x' })).code, 'banned');
  await send(admin, 'DELETE', `/api/admin/users/${user.id}/ban`);

  const bug = (await send(user, 'POST', '/api/posts', { board: 'bug', title: '버그', body: '본문' })).data.id;
  assert.equal((await send(admin, 'PATCH', `/api/posts/${bug}/status`, { status: 'working' })).status, 200);
  assert.equal((await get(admin, '/api/posts?board=bug&status=working')).items.length, 1);
  assert.equal((await get(admin, '/api/posts?board=bug&status=received')).items.length, 0);

  assert.equal((await send(admin, 'POST', `/api/admin/posts/${bug}/blind`)).status, 200);
  assert.equal((await get({}, `/api/posts/${bug}`)).post.title, '운영자가 가렸습니다');
  assert.equal((await get(user, `/api/posts/${bug}`)).post.title, '버그');
  await send(admin, 'POST', `/api/admin/posts/${bug}/restore`);
  assert.equal((await get({}, `/api/posts/${bug}`)).post.title, '버그');

  const id = (await send(user, 'POST', '/api/messages', { title: '문의', body: '내용' })).data.id;
  const state = async () => (await get(admin, '/api/messages')).items[0].state;
  assert.equal(await state(), 'new');
  await get(admin, `/api/messages/${id}`);
  assert.equal(await state(), 'waiting');
  await send(admin, 'POST', `/api/messages/${id}/replies`, { body: '답' });
  assert.equal(await state(), 'done');
  await send(user, 'POST', `/api/messages/${id}/replies`, { body: '다시' });
  assert.equal(await state(), 'new');
  assert.equal((await get(admin, '/api/messages?state=new')).items.length, 1);
  assert.equal((await get(admin, '/api/messages?state=done')).items.length, 0);

  const summary = await get(admin, '/api/admin/summary');
  assert.deepEqual([summary.newMessages, summary.unanswered, summary.bugWorking, summary.reportPosts], [1, 1, 1, 0]);
});

test('captcha is checked only when the secret is set, and only on member boards', async () => {
  env.DB = d1();
  const user = await signup('human', '사람', '10.11.0.1');
  const send = async (extra) => {
    later();
    return call('POST', '/api/posts', { board: 'free', title: 't', body: 'b', ...extra, code: await codeFor(user.secret) }, { cookie: user.cookie });
  };
  assert.equal((await send({})).status, 200);
  env.TURNSTILE_SECRET = 'test-turnstile';
  env.TURNSTILE_SITE_KEY = 'site';
  let checks = 0;
  env.FETCH = async (url, init) => { checks++; return Response.json({ success: JSON.parse(init.body).response === 'ok' }); };
  assert.equal((await call('POST', '/api/posts', { board: 'free', title: 't', body: 'b', captcha: 'ok', code: 'abc' }, { cookie: user.cookie })).code, 'bad_code');
  assert.equal(checks, 0);
  assert.equal((await send({})).code, 'captcha');
  assert.equal((await send({ captcha: 'no' })).code, 'captcha');
  assert.equal((await send({ captcha: 'ok' })).status, 200);
  assert.equal((await send({ board: 'bug' })).status, 200);
  assert.equal((await call('GET', '/api/config')).data.captchaSiteKey, 'site');
  delete env.TURNSTILE_SECRET;
  delete env.FETCH;
  env.TURNSTILE_SITE_KEY = '';
});

test('board numbers, views, likes, replies, tag column and search', async () => {
  env.DB = d1();
  const maker = await signup('writerone', '작성자', '10.9.0.1');
  const other = await signup('writertwo', '다른이', '10.9.0.2');
  const send = async (who, method, path, extra = {}) => {
    later();
    return call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
  };
  const add = async (board, title, more = {}) =>
    (await send(maker, 'POST', '/api/posts', { board, title, body: '본문 ' + title, buildCode: '', ...more })).data.id;
  const list = async (query) => (await call('GET', `/api/posts?${query}`)).data.items;

  const first = await add('free', '첫 글');
  const build = await add('build', 'Bow Build');
  const second = await add('free', '둘째 글');
  assert.deepEqual((await list('board=free')).map((p) => p.no), [2, 1]);
  assert.equal((await list('board=build'))[0].no, 1);
  await send(maker, 'DELETE', `/api/posts/${second}`);
  await add('free', '셋째 글');
  assert.deepEqual((await list('board=free')).map((p) => p.no), [3, 1]);

  const view = async (ip, cookie) => (await call('GET', `/api/posts/${first}`, null, { ip, cookie })).data.post;
  assert.equal((await view('2.2.2.2')).views, 1);
  assert.equal((await view('2.2.2.2')).views, 1);
  assert.equal((await view('3.3.3.3')).views, 2);
  later(Number(config.VIEW_KEEP_SECONDS));
  assert.equal((await view('2.2.2.2')).views, 3);

  const like = () => call('POST', `/api/posts/${first}/like`, {}, { cookie: other.cookie });
  assert.equal((await call('POST', `/api/posts/${first}/like`, {})).code, 'login_required');
  assert.deepEqual((await like()).data, { likes: 1, liked: true });
  assert.equal((await view('2.2.2.2', other.cookie)).liked, true);
  assert.equal((await view('2.2.2.2', maker.cookie)).liked, false);
  assert.equal((await list('board=free'))[1].likes, 1);
  assert.deepEqual((await like()).data, { likes: 0, liked: false });
  await like();

  const comment = (parentId, post = first) => send(other, 'POST', `/api/posts/${post}/comments`, { body: '댓글', parentId });
  const top = (await comment(undefined)).data.id;
  const reply = (await comment(top)).data.id;
  assert.equal((await comment(reply)).code, 'invalid');
  assert.equal((await comment(top, build)).code, 'invalid');
  const comments = (await call('GET', `/api/posts/${first}`)).data.comments;
  assert.deepEqual(comments.map((c) => c.parentId), [null, top]);

  const question = await add('qna', '질문', { tagId: build });
  assert.deepEqual((await list('board=qna'))[0].tag, { id: build, title: 'Bow Build' });
  await send(maker, 'DELETE', `/api/posts/${build}`);
  assert.deepEqual((await list('board=qna'))[0].tag, { id: null });
  assert.ok(question);

  assert.equal((await list('board=free&q=첫')).length, 1);
  assert.equal((await list(`board=free&q=${encodeURIComponent('본문 셋')}&by=body`)).length, 1);
  assert.equal((await list(`board=free&q=${encodeURIComponent('작성')}&by=who`)).length, 2);
  assert.equal((await list('board=free&q=%25')).length, 0);
  assert.equal((await call('GET', '/api/posts?board=free&q=a&by=x')).code, 'invalid');
  env.DB.raw.exec(`UPDATE posts SET blind = 3 WHERE id = ${first}`);
  assert.equal((await list(`board=free&q=${encodeURIComponent('본문 첫')}&by=body`)).length, 0);

  await send(maker, 'DELETE', `/api/posts/${first}`);
  for (const table of ['likes', 'post_views']) {
    assert.equal(env.DB.raw.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE post_id = ${first}`).get().n, 0);
  }
});

test('pinned notices come first and only an admin can pin', async () => {
  env.DB = d1();
  const admin = await signup('pinboss', '대장', '10.8.0.1');
  env.DB.raw.exec(`UPDATE users SET is_admin = 1 WHERE id = ${admin.id}`);
  const member = await signup('pinuser', '회원', '10.8.0.2');
  const send = async (who, method, path, extra) => {
    later();
    return call(method, path, { ...extra, code: await codeFor(who.secret) }, { cookie: who.cookie });
  };
  const post = (board, more = {}) => ({ board, title: '제목', body: '본문', buildCode: '', ...more });
  const old = (await send(admin, 'POST', '/api/posts', post('notice', { pinned: true }))).data.id;
  const fresh = (await send(admin, 'POST', '/api/posts', post('notice'))).data.id;
  const list = async () => (await call('GET', '/api/posts?board=notice')).data.items.map((p) => [p.id, p.pinned]);
  assert.deepEqual(await list(), [[old, true], [fresh, false]]);
  await send(admin, 'PATCH', `/api/posts/${old}`, post('notice'));
  assert.equal((await call('GET', `/api/posts/${old}`)).data.post.pinned, true);
  await send(admin, 'PATCH', `/api/posts/${old}`, post('notice', { pinned: false }));
  assert.deepEqual(await list(), [[fresh, false], [old, false]]);
  const free = (await send(member, 'POST', '/api/posts', post('free', { pinned: true }))).data.id;
  assert.equal((await call('GET', `/api/posts/${free}`)).data.post.pinned, false);
});

test('a post tells whether the writers of the post and its comments are admins', async () => {
  env.DB = d1();
  const admin = await signup('roleboss', '대장', '10.6.0.1');
  env.DB.raw.exec(`UPDATE users SET is_admin = 1 WHERE id = ${admin.id}`);
  const member = await signup('roleuser', '회원', '10.6.0.2');
  const send = async (who, path, body) => {
    later();
    const done = await call('POST', path, { ...body, code: await codeFor(who.secret) }, { cookie: who.cookie });
    assert.equal(done.status, 200, done.code);
    return done.data.id;
  };
  const post = { board: 'free', title: '제목', body: '본문', buildCode: '' };
  const byAdmin = await send(admin, '/api/posts', post);
  const byMember = await send(member, '/api/posts', post);
  await send(admin, `/api/posts/${byMember}/comments`, { body: '운영자 댓글' });
  await send(member, `/api/posts/${byMember}/comments`, { body: '회원 댓글' });
  assert.equal((await call('GET', `/api/posts/${byAdmin}`)).data.post.author.isAdmin, true);
  const { data } = await call('GET', `/api/posts/${byMember}`);
  assert.equal(data.post.author.isAdmin, false);
  assert.deepEqual(data.comments.map((c) => c.author.isAdmin), [true, false]);
});

test('a post carries its neighbours in list order and the tagged build code', async () => {
  env.DB = d1();
  const admin = await signup('nearboss', '대장', '10.7.0.1');
  env.DB.raw.exec(`UPDATE users SET is_admin = 1 WHERE id = ${admin.id}`);
  const send = async (path, extra) => {
    later();
    return (await call('POST', path, { ...extra, code: await codeFor(admin.secret) }, { cookie: admin.cookie })).data.id;
  };
  const add = (title, more = {}) => send('/api/posts', { board: 'notice', title, body: '본문', buildCode: '', ...more });
  const pinned = await add('고정 사과', { pinned: true });
  const a = await add('사과');
  const b = await add('배');
  const c = await add('사과 둘');
  const near = async (id, query = '') => (await call('GET', `/api/posts/${id}${query}`)).data.near;
  assert.deepEqual(await near(pinned), { prev: c, next: null });
  assert.deepEqual(await near(c), { prev: b, next: pinned });
  assert.deepEqual(await near(a), { prev: null, next: b });
  assert.deepEqual(await near(a, `?q=${encodeURIComponent('사과')}`), { prev: null, next: c });
  const build = await send('/api/posts', { board: 'build', title: '빌드', body: '본문', buildCode: 'xyz' });
  const question = await send('/api/posts', { board: 'qna', title: '질문', body: '본문', buildCode: '', tagId: build });
  assert.equal((await call('GET', `/api/posts/${question}`)).data.post.tag.buildCode, 'xyz');
});

test('only an admin can read deleted posts and comments', async () => {
  env.DB = d1();
  const admin = await signup('delboss', '청소', '10.8.0.1');
  env.DB.raw.exec(`UPDATE users SET is_admin = 1 WHERE id = ${admin.id}`);
  const send = async (method, path, extra = {}) => {
    later();
    return (await call(method, path, { ...extra, code: await codeFor(admin.secret) }, { cookie: admin.cookie })).data;
  };
  const read = (query = '', who = admin) => call('GET', `/api/admin/deleted${query}`, undefined, { cookie: who.cookie });
  const post = (await send('POST', '/api/posts', { board: 'notice', title: '지울 글', body: '본문', buildCode: '' })).id;
  const comment = (await send('POST', `/api/posts/${post}/comments`, { body: '지울 댓글' })).id;
  await send('DELETE', `/api/comments/${comment}`);
  const first = (await read()).data.items;
  assert.deepEqual([first[0].kind, first[0].title, first[0].board, first[0].body], ['comment', '지울 글', 'notice', '지울 댓글']);
  await send('DELETE', `/api/posts/${post}`);
  const posts = (await read('?kind=post')).data.items;
  assert.deepEqual(posts.map((x) => [x.title, x.author.nickname]), [['지울 글', '청소']]);
  const orphan = (await read('?kind=comment')).data.items[0];
  assert.deepEqual([orphan.title, orphan.board], ['지울 글', 'notice']);
  const other = await signup('delguest', '손님', '10.8.0.2');
  assert.equal((await read('', other)).status, 403);
});

test('the build list carries only the card info, the post carries the whole code', async () => {
  env.DB = d1();
  const user = await signup('cardmaker', '카드', '10.9.0.1');
  const full = 'ESG2-abc\nINFO:{"d":10}\nPOB:' + 'x'.repeat(200);
  later();
  const id = (await call('POST', '/api/posts', { board: 'build', title: '빌드', body: '본문', buildCode: full, code: await codeFor(user.secret) }, { cookie: user.cookie })).data.id;
  assert.equal((await call('GET', '/api/posts?board=build')).data.items[0].buildCode, '\nINFO:{"d":10}');
  assert.equal((await call('GET', `/api/posts/${id}`)).data.post.buildCode, full);
});

test('admin reads stay closed to others although the queries run together', async () => {
  env.DB = d1();
  const admin = await signup('oneboss', '한번', '10.10.0.1');
  env.DB.raw.exec(`UPDATE users SET is_admin = 1 WHERE id = ${admin.id}`);
  const guest = await signup('oneguest', '구경', '10.10.0.2');
  later();
  const id = (await call('POST', '/api/messages', { title: '문의', body: '내용', code: await codeFor(admin.secret) }, { cookie: admin.cookie })).data.id;
  const get = (path, cookie) => call('GET', path, undefined, { cookie });
  for (const path of ['summary', 'users', 'reports', 'deleted']) {
    assert.equal((await get(`/api/admin/${path}`, guest.cookie)).status, 403);
    assert.equal((await get(`/api/admin/${path}`, '__Host-session=nope')).code, 'login_required');
    assert.equal((await get(`/api/admin/${path}`, admin.cookie)).status, 200);
  }
  assert.equal((await get('/api/messages?state=new', guest.cookie)).data.items.length, 0);
  assert.equal((await get(`/api/messages/${id}`, guest.cookie)).status, 404);
  assert.equal((await get('/api/admin/summary', admin.cookie)).data.newMessages, 1);
  assert.equal((await get('/api/messages?state=new', admin.cookie)).data.items.length, 1);
  assert.equal((await get(`/api/messages/${id}`, admin.cookie)).data.message.title, '문의');
  assert.equal((await get('/api/admin/summary', admin.cookie)).data.waiting, 1);
});

test('the admin pass skips the session lookup only for the same session and for a limited time', async () => {
  env.DB = d1();
  const admin = await signup('passboss', '출입', '10.11.0.1');
  env.DB.raw.exec(`UPDATE users SET is_admin = 1 WHERE id = ${admin.id}`);
  const guest = await signup('passguest', '구경꾼', '10.11.0.2');
  const get = (cookie) => call('GET', '/api/admin/users', undefined, { cookie });
  const pass = (await get(admin.cookie)).cookie;
  assert.match(pass, /^__Host-admin=/);
  env.DB.raw.exec('UPDATE users SET is_admin = 0');
  assert.equal((await get(`${admin.cookie}; ${pass}`)).status, 200);
  assert.equal((await get(admin.cookie)).status, 403);
  assert.equal((await get(`${guest.cookie}; ${pass}`)).status, 403);
  assert.equal((await get(pass)).code, 'login_required');
  assert.equal((await get(`${admin.cookie}; ${pass.slice(0, -1)}${pass.endsWith('0') ? '1' : '0'}`)).status, 403);
  for (let i = 0; i < 61; i++) later();
  assert.equal((await get(`${admin.cookie}; ${pass}`)).status, 403);
});

test('an admin receives the pass at login, others do not', async () => {
  env.DB = d1();
  const admin = await signup('loginboss', '입장', '10.12.0.1');
  const login = async () => {
    later();
    return call('POST', '/api/auth/login', { loginId: 'loginboss', code: await codeFor(admin.secret) });
  };
  assert.equal((await login()).cookies.length, 1);
  env.DB.raw.exec('UPDATE users SET is_admin = 1');
  const cookies = (await login()).cookies;
  assert.match(cookies[1], /^__Host-admin=/);
  env.DB.raw.exec('UPDATE users SET is_admin = 0');
  assert.equal((await call('GET', '/api/admin/users', undefined, { cookie: cookies.join('; ') })).status, 200);
});

test('opening a post in one wave keeps the old answers for missing posts and filters', async () => {
  env.DB = d1();
  const admin = await signup('waveboss', '파도', '10.13.0.1');
  env.DB.raw.exec(`UPDATE users SET is_admin = 1 WHERE id = ${admin.id}`);
  later();
  const id = (await call('POST', '/api/posts', { board: 'notice', title: '글', body: '본문', buildCode: '', code: await codeFor(admin.secret) }, { cookie: admin.cookie })).data.id;
  assert.equal((await call('GET', '/api/posts/999')).status, 404);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) AS n FROM post_views').get().n, 0);
  assert.equal((await call('GET', `/api/posts/${id}?status=received`)).code, 'invalid');
  assert.equal((await call('GET', `/api/posts/${id}`)).data.post.views, 1);
  assert.equal((await call('GET', `/api/posts/${id}`)).data.post.views, 1);
});

test('anonymous usage totals are summed per name and only the admin can read them', async () => {
  const send = (events, options) => call('POST', '/api/stats', { events }, options);
  const event = { kind: 'btn', name: 'import.build', count: 2, timed: 2, ms: 1000, fails: 1 };
  assert.equal((await send([event, { kind: 'menu', name: 'build>free', count: 1 }])).status, 200);
  assert.equal((await send([event])).status, 200);
  assert.equal((await send([{ kind: 'btn', name: '한글 이름', count: 1 }])).status, 400);
  assert.equal((await send([{ ...event, timed: 3 }])).status, 400);
  assert.equal((await send([event], { origin: 'https://evil.example' })).status, 403);
  assert.equal((await call('GET', '/api/admin/stats')).code, 'login_required');
  const admin = await signup('statsboss', '통계', '10.9.9.9');
  assert.equal((await call('GET', '/api/admin/stats', null, { cookie: admin.cookie })).status, 403);
  env.DB.raw.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').run(admin.id);
  const { data } = await call('GET', '/api/admin/stats?days=7', null, { cookie: admin.cookie });
  assert.deepEqual(data.items, [
    { kind: 'btn', name: 'import.build', count: 4, avgMs: 500, fails: 2 },
    { kind: 'menu', name: 'build>free', count: 1, avgMs: null, fails: 0 },
  ]);
  const read = async (query) => (await call('GET', `/api/admin/stats?${query}`, null, { cookie: admin.cookie })).data;
  later(120);
  await send([{ kind: 'btn', name: 'late', count: 1 }]);
  assert.deepEqual((await read('minutes=1')).items.map((i) => i.name), ['late']);
  assert.equal((await read('minutes=10')).items.length, 3);
  assert.equal((await call('GET', '/api/admin/stats?minutes=0', null, { cookie: admin.cookie })).status, 400);
  env.STATS_MAX_NAMES = '2';
  await send([{ kind: 'btn', name: 'extra', count: 1 }, event]);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) AS n FROM stats_min').get().n, 4);
  later(Number(config.STATS_KEEP_SECONDS) + 172800);
  await worker.scheduled({}, env);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) AS n FROM stats_min').get().n, 0);
});
