import { fail, json, nowIso, nowSeconds, setting, text } from './http.js';
import { accountRemoval, adminPassCookie, bannedUntil, codeFree, currentUser, hasAdminPass, hasSession, ipHashOf, tokenHashOf, isBanned, requireUser, useCode, warnBans } from './auth.js';

const BOARDS = ['build_notice', 'notice', 'free', 'build', 'qna', 'bug'];
const ADMIN_BOARDS = ['build_notice', 'notice'];
const BUG_STATUS = ['received', 'checking', 'working', 'fixed'];
const SEARCH_COLUMNS = { title: 'p.title', body: 'p.body', who: 'u.nickname' };
const MESSAGE_STATES = ['new', 'waiting', 'done'];
const GONE = '탈퇴한 사용자';
const TAG_OPTIONAL = 'free';
const TAG_REQUIRED = 'qna';
const BUILD_BOARD = 'build';
const CAPTCHA_BOARDS = ['free', 'build', 'qna'];
const CAPTCHA_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const REPORT_REASONS = ['abuse', 'ad', 'spam', 'etc'];
export const BLIND_TEXT = '신고가 누적되어 임시로 가려졌습니다';
const ADMIN_BLIND_TEXT = '운영자가 가렸습니다';

// blind 1은 신고 누적, 3은 운영자가 직접 가린 것이다
export const isHidden = (row) => row.blind === 1 || row.blind === 3;
export const hiddenText = (row) => (row.blind === 3 ? ADMIN_BLIND_TEXT : BLIND_TEXT);

// 가려진 내용은 작성자와 운영자에게만 그대로 보인다
export const shown = (row, value, user) => (isHidden(row) && !owns(user, row) ? hiddenText(row) : value);

export const author = (row) => (row.author_id === null || row.nickname === null
  ? { id: null, nickname: GONE }
  : { id: row.author_id, nickname: row.nickname });

// 화면이 운영자 글·댓글의 신고 버튼을 숨기는 데 쓴다
const authorWithRole = (row) => ({ ...author(row), isAdmin: !!row.is_admin });

const owns = (user, row) => !!user && (!!user.is_admin || row.author_id === user.id);

async function find(env, table, id) {
  const row = await env.DB.prepare(
    `SELECT t.*, u.nickname, u.is_admin FROM ${table} t LEFT JOIN users u ON u.id = t.author_id WHERE t.id = ?`
  ).bind(Number(id)).first();
  if (!row) fail('not_found');
  return row;
}

function pageAt(env, url) {
  const size = setting(env, 'PAGE_SIZE');
  const page = Math.max(1, Math.floor(Number(url.searchParams.get('page'))) || 1);
  return { size, page, offset: (page - 1) * size };
}

const pagesOf = (total, size) => Math.max(1, Math.ceil(total.n / size));

async function paging(env, url, countSql, binds) {
  const at = pageAt(env, url);
  const total = await env.DB.prepare(countSql).bind(...binds).first();
  return { ...at, pageCount: pagesOf(total, at.size) };
}

// 개수와 목록을 동시에 조회한다
async function paged(env, url, countSql, listSql, binds) {
  const at = pageAt(env, url);
  const [total, { results }] = await Promise.all([
    env.DB.prepare(countSql).bind(...binds).first(),
    env.DB.prepare(listSql).bind(...binds, at.size, at.offset).all(),
  ]);
  return { page: at.page, pageCount: pagesOf(total, at.size), results };
}

// 로그인 확인과 조회를 동시에 보내고, 확인이 끝난 뒤에만 결과를 쓴다
async function together(env, request, options, work) {
  if (!hasSession(request)) fail('login_required');
  if (await hasAdminPass(env, request)) return [{ is_admin: 1 }, await work(), {}];
  const ahead = work();
  ahead.catch(() => {});
  const user = await requireUser(env, request, options);
  const headers = user.is_admin ? { 'set-cookie': await adminPassCookie(env, request) } : {};
  return [user, await ahead, headers];
}

// 입력 검사가 끝난 뒤에 코드를 써야 틀린 입력으로 코드가 소모되지 않는다
async function confirmWrite(env, user, code, { always = false } = {}) {
  const interval = setting(env, 'WRITE_INTERVAL_SECONDS');
  if (interval && user.last_write_at + interval > nowSeconds(env)) fail('too_fast');
  const marks = [];
  if (code === undefined || code === '') {
    if (always || !codeFree(env, user)) fail('code_required');
  } else {
    await useCode(env, user, code);
    marks.push(env.DB.prepare('UPDATE sessions SET verified_at = ? WHERE token_hash = ?').bind(nowSeconds(env), user.token_hash));
  }
  marks.push(env.DB.prepare('UPDATE users SET last_write_at = ? WHERE id = ?').bind(nowSeconds(env), user.id));
  await env.DB.batch(marks);
}

// 지우기 전에 비공개 백업으로 옮기며, 필터는 자리표시자를 받아 조건식을 돌려준다
function removal(env, value, { posts, comments }) {
  const keep = [nowIso(env), nowSeconds(env) + setting(env, 'DELETED_KEEP_SECONDS'), value];
  const columns = `INSERT INTO deleted_content (kind, original_id, post_id, board, title, body, build_code,
     author_id, login_id, nickname, created_at, deleted_at, expires_at)`;
  const backups = [];
  const deletes = [];
  if (posts) {
    backups.push(env.DB.prepare(
      `${columns} SELECT 'post', t.id, t.id, t.board, t.title, t.body, t.build_code,
         t.author_id, u.login_id, u.nickname, t.created_at, ?1, ?2
       FROM (SELECT * FROM posts WHERE ${posts('?3')}) t LEFT JOIN users u ON u.id = t.author_id`
    ).bind(...keep));
  }
  if (comments) {
    backups.push(env.DB.prepare(
      `${columns} SELECT 'comment', t.id, t.post_id, NULL, NULL, t.body, '',
         t.author_id, u.login_id, u.nickname, t.created_at, ?1, ?2
       FROM (SELECT * FROM comments WHERE ${comments('?3')}) t LEFT JOIN users u ON u.id = t.author_id`
    ).bind(...keep));
    deletes.push(env.DB.prepare(`DELETE FROM comments WHERE ${comments('?1')}`).bind(value));
  }
  if (posts) {
    for (const table of ['likes', 'post_views']) {
      deletes.push(env.DB.prepare(`DELETE FROM ${table} WHERE post_id IN (SELECT id FROM posts WHERE ${posts('?1')})`).bind(value));
    }
    deletes.push(env.DB.prepare(`DELETE FROM posts WHERE ${posts('?1')}`).bind(value));
  }
  return [...backups, ...deletes];
}

// 태그를 안 보내면 지금 값을 두고, 새 태그는 남아 있는 빌드 글만 받는다
async function tagFor(env, boardName, tagId, current) {
  if (tagId === undefined && current !== undefined) return current;
  if (tagId === undefined || tagId === null) {
    if (boardName === TAG_REQUIRED) fail('invalid');
    return null;
  }
  if (![TAG_OPTIONAL, TAG_REQUIRED].includes(boardName) || !Number.isSafeInteger(tagId)) fail('invalid');
  if (tagId === current) return current;
  const target = await env.DB.prepare('SELECT 1 FROM posts WHERE id = ? AND board = ?').bind(tagId, BUILD_BOARD).first();
  if (!target) fail('invalid');
  return tagId;
}

// 태그한 빌드의 코드도 함께 보내 화면이 빌드 글을 따로 부르지 않게 한다
async function tagOf(env, id) {
  return env.DB.prepare(
    `SELECT p.id, p.title, p.blind, p.author_id, p.build_code, u.nickname FROM posts s
     JOIN posts p ON p.id = s.tag_id LEFT JOIN users u ON u.id = p.author_id WHERE s.id = ?`
  ).bind(id).first();
}

export async function listMyPosts(env, request, body, params, url) {
  const user = await requireUser(env, request);
  const p = await paged(env, url, 'SELECT COUNT(*) AS n FROM posts WHERE author_id = ?',
    'SELECT id, board, title, created_at FROM posts WHERE author_id = ? ORDER BY id DESC LIMIT ? OFFSET ?', [user.id]);
  const items = p.results.map((row) => ({ id: row.id, board: row.board, title: row.title, createdAt: row.created_at }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

// id·board·title은 댓글이 달린 글이고 body는 내 댓글이다
export async function listMyComments(env, request, body, params, url) {
  const user = await requireUser(env, request);
  const from = 'FROM comments c JOIN posts p ON p.id = c.post_id WHERE c.author_id = ?';
  const p = await paged(env, url, `SELECT COUNT(*) AS n ${from}`,
    `SELECT p.id, p.board, p.title, c.body, c.created_at ${from} ORDER BY c.id DESC LIMIT ? OFFSET ?`, [user.id]);
  const items = p.results.map((row) => ({
    id: row.id, board: row.board, title: row.title, body: row.body, createdAt: row.created_at,
  }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

export async function listMyTags(env, request, body, params, url) {
  const user = await requireUser(env, request);
  const from = `FROM posts p JOIN posts b ON b.id = p.tag_id AND b.author_id = ?1
     LEFT JOIN users u ON u.id = p.author_id WHERE p.author_id IS NOT ?1`;
  const p = await paged(env, url, `SELECT COUNT(*) AS n ${from}`,
    `SELECT p.id, p.board, p.title, p.blind, p.author_id, p.created_at, u.nickname, b.id AS build_id, b.title AS build_title
     ${from} ORDER BY p.id DESC LIMIT ?2 OFFSET ?3`, [user.id]);
  const items = p.results.map((row) => ({
    id: row.id, board: row.board, title: shown(row, row.title), author: author(row), createdAt: row.created_at,
    buildId: row.build_id, buildTitle: row.build_title,
  }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

function postFields(env, boardName, body) {
  return {
    title: text(body.title, setting(env, 'TITLE_MAX')),
    body: text(body.body, setting(env, 'BODY_MAX'), { multiline: true }),
    buildCode: boardName === BUILD_BOARD
      ? text(body.buildCode ?? '', setting(env, 'BUILD_CODE_MAX'), { allowEmpty: true, multiline: true })
      : '',
  };
}

const LIKES = '(SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count';

// 가려진 글은 검색으로 내용이 드러나지 않게 제목·본문 검색에서 뺀다
function search(env, url) {
  const raw = (url.searchParams.get('q') || '').trim();
  if (!raw) return { sql: '', binds: [] };
  const by = url.searchParams.get('by') || 'title';
  if (!Object.hasOwn(SEARCH_COLUMNS, by)) fail('invalid');
  const q = text(raw, setting(env, 'TITLE_MAX'));
  const open = by === 'who' ? '' : ' AND p.blind NOT IN (1, 3)';
  return { sql: ` AND instr(lower(${SEARCH_COLUMNS[by]}), lower(?)) > 0${open}`, binds: [q] };
}

// 고정은 공지 게시판에서 운영자만 정하며, 안 보내면 지금 값을 둔다
function pinOf(user, boardName, value, current = 0) {
  if (value === undefined || !ADMIN_BOARDS.includes(boardName)) return current;
  if (typeof value !== 'boolean') fail('invalid');
  if (!user.is_admin) fail('forbidden');
  return value ? 1 : 0;
}

export async function listPosts(env, request, body, params, url) {
  const board = url.searchParams.get('board');
  if (!BOARDS.includes(board)) fail('invalid');
  const status = url.searchParams.get('status');
  if (status !== null && (board !== 'bug' || !BUG_STATUS.includes(status))) fail('invalid');
  const found = search(env, url);
  const where = (status === null ? 'p.board = ?' : 'p.board = ? AND p.status = ?') + found.sql;
  const binds = [...(status === null ? [board] : [board, status]), ...found.binds];
  const from = 'FROM posts p LEFT JOIN users u ON u.id = p.author_id';
  // 글 수와 목록을 동시에 읽어 왕복을 한 번으로 줄인다
  const at = pageAt(env, url);
  const build = board === BUILD_BOARD;
  const tagged = board === TAG_REQUIRED;
  const [total, { results }] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS n ${from} WHERE ${where}`).bind(...binds).first(),
    env.DB.prepare(
    `SELECT p.id, p.no, p.board, p.title, p.blind, p.author_id, p.status, p.views, p.pinned, p.created_at, u.nickname,${build ? ' p.build_code,' : ''}
       ${tagged ? 'p.tag_id, t.id AS t_id, t.title AS t_title, t.blind AS t_blind,' : ''}
       (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count, ${LIKES}
     ${from} ${tagged ? 'LEFT JOIN posts t ON t.id = p.tag_id' : ''} WHERE ${where}
     ORDER BY p.pinned DESC, p.id DESC LIMIT ? OFFSET ?`
    ).bind(...binds, at.size, at.offset).all(),
  ]);
  // 빌드 소개 목록은 카드를 그릴 INFO 줄만 보낸다. 가려진 글은 작성자와 운영자에게만 준다
  const cardInfo = (code) => {
    const head = code.split('\nPOB:', 1)[0];
    const from = head.indexOf('\nINFO:');
    return from < 0 ? '' : head.slice(from);
  };
  const viewer = build && results.some(isHidden) ? await currentUser(env, request) : null;
  const tagItem = (row) => {
    if (row.tag_id === null) return null;
    if (row.t_id === null) return { id: null };
    return { id: row.t_id, title: shown({ blind: row.t_blind }, row.t_title) };
  };
  const items = results.map((row) => ({
    ...(build && { buildCode: isHidden(row) && !owns(viewer, row) ? '' : cardInfo(row.build_code) }),
    ...(tagged && { tag: tagItem(row) }),
    id: row.id, no: row.no, board: row.board, title: shown(row, row.title), author: author(row), createdAt: row.created_at,
    commentCount: row.comment_count, status: row.status, views: row.views, likes: row.like_count, blind: isHidden(row), pinned: !!row.pinned,
  }));
  return json({ items, page: at.page, pageCount: pagesOf(total, at.size) });
}

// 목록 순서(고정 글 먼저, 최신 순)에서 앞뒤 글의 번호를 찾는다. 검색·상태 조건은 목록과 같다
async function nearOf(env, url, id) {
  const status = url.searchParams.get('status');
  if (status !== null && !BUG_STATUS.includes(status)) fail('invalid');
  const found = search(env, url);
  const filter = (status === null ? '' : ' AND p.status = ?') + found.sql;
  const binds = [id, ...(status === null ? [] : [status]), ...found.binds, id, id, id];
  const pinned = '(SELECT pinned FROM posts WHERE id = ?)';
  const one = (than, order) => env.DB.prepare(
    `SELECT p.id FROM posts p LEFT JOIN users u ON u.id = p.author_id
     WHERE p.board = (SELECT board FROM posts WHERE id = ?)${filter}
       AND (p.pinned ${than} ${pinned} OR (p.pinned = ${pinned} AND p.id ${than} ?))
     ORDER BY p.pinned ${order}, p.id ${order} LIMIT 1`
  ).bind(...binds).first();
  const [prev, next] = await Promise.all([one('<', 'DESC'), one('>', 'ASC')]);
  return { prev: prev?.id ?? null, next: next?.id ?? null };
}

// 같은 IP의 조회는 설정한 시간 안에 한 번만 센다. IP는 변환값만 남긴다
async function countView(env, request, id) {
  const now = nowSeconds(env);
  const hash = await ipHashOf(env, request);
  // 조회수를 먼저 올려야 방금 남긴 기록에 막히지 않는다. 두 문장은 한 번에 보낸다
  const [counted] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE posts SET views = views + 1 WHERE id = ?1
       AND NOT EXISTS (SELECT 1 FROM post_views WHERE post_id = ?1 AND ip_hash = ?2 AND expires_at > ?3)`
    ).bind(id, hash, now),
    env.DB.prepare(
      `INSERT INTO post_views (post_id, ip_hash, expires_at) SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM posts WHERE id = ?1)
       ON CONFLICT (post_id, ip_hash) DO UPDATE SET expires_at = excluded.expires_at WHERE post_views.expires_at <= ?4`
    ).bind(id, hash, now + setting(env, 'VIEW_KEEP_SECONDS'), now),
  ]);
  return counted.meta.changes ? 1 : 0;
}

async function likesOf(env, id, user) {
  const row = await env.DB.prepare('SELECT COUNT(*) AS n, COALESCE(MAX(user_id = ?), 0) AS mine FROM likes WHERE post_id = ?')
    .bind(user?.id ?? 0, id).first();
  return { likes: row.n, liked: !!row.mine };
}

// 누를 때마다 켜고 끈다
export async function likePost(env, request, body, [id]) {
  const [user, row] = await Promise.all([requireUser(env, request, { write: true }), find(env, 'posts', id)]);
  const off = await env.DB.prepare('DELETE FROM likes WHERE post_id = ? AND user_id = ?').bind(row.id, user.id).run();
  if (!off.meta.changes) {
    await env.DB.prepare('INSERT OR IGNORE INTO likes (post_id, user_id) VALUES (?, ?)').bind(row.id, user.id).run();
  }
  return json(await likesOf(env, row.id, user));
}

export async function getPost(env, request, body, [rawId], url) {
  // 글을 먼저 읽지 않고 번호만으로 모든 조회를 한 번에 보낸다
  const id = Number(rawId);
  const [row, user, { results }, counted, liked, build, near] = await Promise.all([
    find(env, 'posts', id),
    currentUser(env, request),
    env.DB.prepare(
      'SELECT c.*, u.nickname, u.is_admin FROM comments c LEFT JOIN users u ON u.id = c.author_id WHERE c.post_id = ? ORDER BY c.id'
    ).bind(id).all(),
    countView(env, request, id),
    tokenHashOf(request).then((hash) => env.DB.prepare(
      `SELECT COUNT(*) AS n, COALESCE(MAX(user_id = (SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?)), 0) AS mine
       FROM likes WHERE post_id = ?`
    ).bind(hash, nowSeconds(env), id).first()),
    tagOf(env, id),
    nearOf(env, url, id),
  ]);
  if (url.searchParams.has('status') && row.board !== 'bug') fail('invalid');
  const likes = { likes: liked.n, liked: !!liked.mine };
  const tag = row.tag_id === null ? null : build ? {
    id: build.id, title: shown(build, build.title), author: author(build),
    buildCode: isHidden(build) && !owns(user, build) ? '' : build.build_code,
  } : { id: null };
  const comments = results.map((c) => ({
    id: c.id, author: authorWithRole(c), body: shown(c, c.body, user), createdAt: c.created_at, canDelete: owns(user, c),
    blind: isHidden(c), parentId: c.parent_id,
  }));
  return json({
    post: {
      id: row.id, no: row.no, pinned: !!row.pinned, views: row.views + counted, ...likes, board: row.board, title: shown(row, row.title, user), author: authorWithRole(row), createdAt: row.created_at,
      commentCount: comments.length, status: row.status, body: shown(row, row.body, user),
      buildCode: isHidden(row) && !owns(user, row) ? '' : row.build_code, blind: isHidden(row),
      updatedAt: row.updated_at, canEdit: owns(user, row), tag,
    },
    comments,
    near,
  });
}

// 비밀값을 등록하기 전에는 확인하지 않으며, 토큰이 헛되이 쓰이지 않게 인증번호 확인 뒤에 부른다
async function checkCaptcha(env, request, body) {
  if (!env.TURNSTILE_SECRET) return;
  if (typeof body.captcha !== 'string' || !body.captcha) fail('captcha');
  const response = await (env.FETCH || fetch)(CAPTCHA_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET, response: body.captcha, remoteip: request.headers.get('cf-connecting-ip'),
    }),
  });
  if (!(await response.json()).success) fail('captcha');
}

export async function createPost(env, request, body) {
  const user = await requireUser(env, request, { write: true });
  if (!BOARDS.includes(body.board)) fail('invalid');
  if (ADMIN_BOARDS.includes(body.board) && !user.is_admin) fail('forbidden');
  const f = postFields(env, body.board, body);
  const tag = await tagFor(env, body.board, body.tagId);
  const pinned = pinOf(user, body.board, body.pinned);
  await confirmWrite(env, user, body.code);
  if (CAPTCHA_BOARDS.includes(body.board)) await checkCaptcha(env, request, body);
  const now = nowIso(env);
  // 번호는 게시판마다 따로 세며, 지운 글의 번호는 다시 쓰지 않는다
  const [, done] = await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO board_numbers (board, last_no) VALUES (?, 1) ON CONFLICT (board) DO UPDATE SET last_no = last_no + 1'
    ).bind(body.board),
    env.DB.prepare(
      `INSERT INTO posts (board, author_id, title, body, build_code, status, tag_id, created_at, updated_at, no, pinned)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8, (SELECT last_no FROM board_numbers WHERE board = ?1), ?9)`
    ).bind(body.board, user.id, f.title, f.body, f.buildCode, body.board === 'bug' ? 'received' : null, tag, now, pinned),
  ]);
  return json({ id: done.meta.last_row_id });
}

export async function updatePost(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, 'posts', id);
  if (!owns(user, row)) fail('forbidden');
  const f = postFields(env, row.board, body);
  const tag = await tagFor(env, row.board, body.tagId, row.tag_id);
  const pinned = pinOf(user, row.board, body.pinned, row.pinned);
  await confirmWrite(env, user, body.code);
  await env.DB.prepare('UPDATE posts SET title = ?, body = ?, build_code = ?, tag_id = ?, pinned = ?, updated_at = ? WHERE id = ?')
    .bind(f.title, f.body, f.buildCode, tag, pinned, nowIso(env), row.id).run();
  return json({ id: row.id });
}

export async function deletePost(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, 'posts', id);
  if (!owns(user, row)) fail('forbidden');
  await confirmWrite(env, user, body.code);
  await env.DB.batch(removal(env, row.id, {
    posts: (v) => `id = ${v}`,
    comments: (v) => `post_id = ${v}`,
  }));
  return json({});
}

export async function createComment(env, request, body, [id]) {
  const [user, post] = await Promise.all([requireUser(env, request, { write: true }), find(env, 'posts', id)]);
  const content = text(body.body, setting(env, 'COMMENT_MAX'), { multiline: true });
  // 대댓글은 한 단계까지만 받는다
  const parent = body.parentId ?? null;
  if (parent !== null) {
    const target = Number.isSafeInteger(parent) && await env.DB.prepare(
      'SELECT 1 FROM comments WHERE id = ? AND post_id = ? AND parent_id IS NULL'
    ).bind(parent, post.id).first();
    if (!target) fail('invalid');
  }
  await confirmWrite(env, user, body.code);
  const done = await env.DB.prepare('INSERT INTO comments (post_id, author_id, body, created_at, parent_id) VALUES (?, ?, ?, ?, ?)')
    .bind(post.id, user.id, content, nowIso(env), parent).run();
  return json({ id: done.meta.last_row_id });
}

export async function deleteComment(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, 'comments', id);
  if (!owns(user, row)) fail('forbidden');
  await confirmWrite(env, user, body.code);
  await env.DB.batch(removal(env, row.id, { comments: (v) => `id = ${v}` }));
  return json({});
}

export async function setStatus(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true, admin: true });
  const row = await find(env, 'posts', id);
  if (row.board !== 'bug' || !BUG_STATUS.includes(body.status)) fail('invalid');
  await confirmWrite(env, user, body.code);
  await env.DB.prepare('UPDATE posts SET status = ? WHERE id = ?').bind(body.status, row.id).run();
  return json({});
}

export async function createMessage(env, request, body) {
  const user = await requireUser(env, request);
  const title = text(body.title, setting(env, 'TITLE_MAX'));
  const content = text(body.body, setting(env, 'BODY_MAX'), { multiline: true });
  await confirmWrite(env, user, body.code);
  const done = await env.DB.prepare('INSERT INTO messages (author_id, title, body, created_at) VALUES (?, ?, ?, ?)')
    .bind(user.id, title, content, nowIso(env)).run();
  return json({ id: done.meta.last_row_id });
}

// 마지막 답장이 운영자 것이면 답한 문의로 본다
const ANSWERED = `COALESCE((SELECT ru.is_admin FROM replies r LEFT JOIN users ru ON ru.id = r.author_id
  WHERE r.message_id = m.id ORDER BY r.id DESC LIMIT 1), 0)`;
const STATE = `CASE WHEN ${ANSWERED} = 1 THEN 'done' WHEN m.admin_read = 1 THEN 'waiting' ELSE 'new' END`;

export async function listMessages(env, request, body, params, url) {
  const state = url.searchParams.get('state');
  const known = MESSAGE_STATES.includes(state);
  const load = (admin, where, binds) => paged(env, url, `SELECT COUNT(*) AS n FROM messages m ${where}`,
    `SELECT m.id, m.title, m.author_id, m.created_at, u.nickname,
       (SELECT COUNT(*) FROM replies r WHERE r.message_id = m.id) AS reply_count,
       (SELECT MAX(r.created_at) FROM replies r WHERE r.message_id = m.id) AS last_reply_at,
       ${ANSWERED} AS answered, ${STATE} AS state
     FROM messages m LEFT JOIN users u ON u.id = m.author_id ${where}
     ORDER BY ${admin ? 'answered, ' : ''}m.id DESC LIMIT ? OFFSET ?`, binds);
  const all = () => load(true, known ? `WHERE ${STATE} = ?` : '', known ? [state] : []);
  // 분류를 고른 요청은 운영자 화면이므로 로그인 확인과 동시에 조회한다
  const [user, early, pass = {}] = known
    ? await together(env, request, {}, all)
    : [await requireUser(env, request), null];
  if (user.is_admin && state !== null && !known) fail('invalid');
  const p = user.is_admin ? early ?? await all() : await load(false, 'WHERE m.author_id = ?', [user.id]);
  const items = p.results.map((row) => ({
    id: row.id, title: row.title, author: author(row), createdAt: row.created_at,
    replyCount: row.reply_count, lastReplyAt: row.last_reply_at, answered: !!row.answered,
    ...(user.is_admin ? { state: row.state } : {}),
  }));
  return json({ items, page: p.page, pageCount: p.pageCount }, 200, pass);
}

// 남의 메시지는 있는지조차 알리지 않는다
async function ownMessage(env, user, id) {
  const row = await find(env, 'messages', id);
  if (!owns(user, row)) fail('not_found');
  return row;
}

export async function getMessage(env, request, body, [id]) {
  const [user, [row, { results }], pass] = await together(env, request, {}, () => Promise.all([
    find(env, 'messages', id),
    env.DB.prepare(
      `SELECT r.*, u.nickname, u.is_admin FROM replies r LEFT JOIN users u ON u.id = r.author_id
       WHERE r.message_id = ? ORDER BY r.id`
    ).bind(Number(id)).all(),
  ]));
  // 남의 메시지는 있는지조차 알리지 않는다
  if (!owns(user, row)) fail('not_found');
  if (user.is_admin && !row.admin_read) {
    await env.DB.prepare('UPDATE messages SET admin_read = 1 WHERE id = ?').bind(row.id).run();
  }
  return json({
    message: { id: row.id, title: row.title, body: row.body, author: author(row), createdAt: row.created_at },
    replies: results.map((r) => ({
      id: r.id, author: authorWithRole(r), body: r.body, createdAt: r.created_at,
    })),
  }, 200, pass);
}

export async function createReply(env, request, body, [id]) {
  const user = await requireUser(env, request);
  const row = await ownMessage(env, user, id);
  const content = text(body.body, setting(env, 'BODY_MAX'), { multiline: true });
  await confirmWrite(env, user, body.code);
  const done = await env.DB.prepare('INSERT INTO replies (message_id, author_id, body, created_at) VALUES (?, ?, ?, ?)')
    .bind(row.id, user.id, content, nowIso(env)).run();
  await env.DB.prepare('UPDATE messages SET admin_read = ? WHERE id = ?').bind(user.is_admin ? 1 : 0, row.id).run();
  return json({ id: done.meta.last_row_id });
}

// 회원 목록은 운영자만 본다
export async function listUsers(env, request, body, params, url) {
  const [, p, pass] = await together(env, request, { admin: true }, () => paged(env, url, 'SELECT COUNT(*) AS n FROM users',
    `SELECT u.id, u.login_id, u.nickname, u.is_admin, u.banned, u.banned_until, u.warnings, u.created_at,
       (SELECT COUNT(*) FROM posts p WHERE p.author_id = u.id) AS post_count,
       (SELECT COUNT(*) FROM comments c WHERE c.author_id = u.id) AS comment_count
     FROM users u ORDER BY u.id DESC LIMIT ? OFFSET ?`, []));
  const items = p.results.map((row) => ({
    id: row.id, loginId: row.login_id, nickname: row.nickname, isAdmin: !!row.is_admin, banned: isBanned(env, row),
    bannedUntil: bannedUntil(env, row), warnings: row.warnings,
    createdAt: row.created_at, postCount: row.post_count, commentCount: row.comment_count,
  }));
  return json({ items, page: p.page, pageCount: p.pageCount }, 200, pass);
}

const note = (env, value) => text(value, setting(env, 'COMMENT_MAX'), { multiline: true });

const addNotice = (env, userId, content, until) => env.DB.prepare(
  'INSERT INTO notices (user_id, note, banned_until, created_at) VALUES (?, ?, ?, ?)'
).bind(userId, content, until ? new Date(until * 1000).toISOString() : null, nowIso(env));

async function setBan(env, request, body, id, banned) {
  const user = await requireUser(env, request, { write: true, admin: true });
  const target = await env.DB.prepare('SELECT id, is_admin FROM users WHERE id = ?').bind(Number(id)).first();
  if (!target) fail('not_found');
  if (target.is_admin) fail('forbidden');
  // 0일은 영구정지로, 아이디·닉네임을 탈퇴자 목록에 올리고 계정을 지운다
  if (banned && body.days !== 0 && !String(env.BAN_DAYS).split(',').map(Number).includes(body.days)) fail('invalid');
  const message = banned && body.days && body.note ? note(env, body.note) : '';
  await confirmWrite(env, user, body.code, { always: true });
  if (banned && body.days === 0) {
    await env.DB.batch(accountRemoval(env, await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(target.id).first()));
  } else {
    const until = banned ? nowSeconds(env) + body.days * 86400 : 0;
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET banned = ?, banned_until = ? WHERE id = ?').bind(banned, until, target.id),
      ...(banned ? [addNotice(env, target.id, message, until)] : []),
    ]);
  }
  return json({});
}

export const ban = (env, request, body, [id]) => setBan(env, request, body, id, 1);
export const unban = (env, request, body, [id]) => setBan(env, request, body, id, 0);

// 설정한 횟수에 닿으면 정지하고, 마지막 횟수를 넘으면 받을 때마다 마지막 정지를 건다
export async function warnUser(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true, admin: true });
  const target = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(Number(id)).first();
  if (!target) fail('not_found');
  if (target.is_admin) fail('forbidden');
  const message = note(env, body.note);
  const rules = warnBans(env);
  const count = target.warnings + 1;
  const last = rules[rules.length - 1];
  const rule = rules.find((r) => r.count === count) || (last && count > last.count ? last : null);
  await confirmWrite(env, user, body.code, { always: !!rule });
  const until = rule ? Math.max(nowSeconds(env) + rule.days * 86400, isBanned(env, target) ? target.banned_until : 0) : 0;
  // 기간 없이 정지된 계정은 그대로 둔다
  const permanent = isBanned(env, target) && !target.banned_until;
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET warnings = ? WHERE id = ?').bind(count, target.id),
    ...(rule && !permanent
      ? [env.DB.prepare('UPDATE users SET banned = 1, banned_until = ? WHERE id = ?').bind(until, target.id)]
      : []),
    addNotice(env, target.id, message, permanent ? 0 : until),
  ]);
  return json({ warnings: count, bannedUntil: until && !permanent ? new Date(until * 1000).toISOString() : null });
}

export async function removeUser(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true, admin: true });
  const target = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(Number(id)).first();
  if (!target) fail('not_found');
  if (target.is_admin) fail('forbidden');
  if (typeof body.deleteContent !== 'boolean') fail('invalid');
  await confirmWrite(env, user, body.code, { always: true });
  const content = body.deleteContent ? removal(env, target.id, {
    posts: (v) => `author_id = ${v}`,
    comments: (v) => `author_id = ${v} OR post_id IN (SELECT id FROM posts WHERE author_id = ${v})`,
  }) : [];
  await env.DB.batch([...content, ...accountRemoval(env, target)]);
  return json({});
}

// 서로 다른 회원의 신고가 설정한 수에 닿으면 가리며, 운영자가 복구한 것은 다시 가리지 않는다
async function report(env, request, body, id, kind, table) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, table, id);
  if (row.is_admin || row.author_id === user.id) fail('forbidden');
  if (!REPORT_REASONS.includes(body.reason)) fail('invalid');
  const done = await env.DB.prepare('SELECT 1 FROM reports WHERE kind = ? AND target_id = ? AND user_id = ?')
    .bind(kind, row.id, user.id).first();
  if (done) fail('already_reported');
  await confirmWrite(env, user, body.code);
  await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO reports (kind, target_id, user_id, reason, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(kind, row.id, user.id, body.reason, nowIso(env)),
    env.DB.prepare(
      `UPDATE ${table} SET blind = 1 WHERE id = ?1 AND blind = 0
         AND (SELECT COUNT(*) FROM reports WHERE kind = ?2 AND target_id = ?1 AND dismissed = 0) >= ?3`
    ).bind(row.id, kind, setting(env, 'REPORT_BLIND_COUNT')),
  ]);
  return json({});
}

export const reportPost = (env, request, body, [id]) => report(env, request, body, id, 'post', 'posts');
export const reportComment = (env, request, body, [id]) => report(env, request, body, id, 'comment', 'comments');

// 삭제한 글·댓글 백업. 운영자만 보며 보관 기한이 지난 것은 보이지 않는다
export async function listDeleted(env, request, body, params, url) {
  const kind = url.searchParams.get('kind');
  if (kind !== null && !['post', 'comment'].includes(kind)) fail('invalid');
  const where = `WHERE d.expires_at > ?${kind === null ? '' : ' AND d.kind = ?'}`;
  const binds = [nowSeconds(env), ...(kind === null ? [] : [kind])];
  const [, p, pass] = await together(env, request, { admin: true }, () => paged(env, url, `SELECT COUNT(*) AS n FROM deleted_content d ${where}`,
    `SELECT d.*, COALESCE(p.title, (SELECT x.title FROM deleted_content x WHERE d.kind = 'comment' AND x.kind = 'post' AND x.original_id = d.post_id LIMIT 1)) AS post_title,
       COALESCE(d.board, p.board, (SELECT x.board FROM deleted_content x WHERE d.kind = 'comment' AND x.kind = 'post' AND x.original_id = d.post_id LIMIT 1)) AS on_board
     FROM deleted_content d LEFT JOIN posts p ON d.kind = 'comment' AND p.id = d.post_id
     ${where} ORDER BY d.id DESC LIMIT ? OFFSET ?`, binds));
  const items = p.results.map((row) => ({
    id: row.id, kind: row.kind, postId: row.post_id, board: row.on_board, title: row.title ?? row.post_title,
    body: row.body, buildCode: row.build_code, author: { id: row.author_id, loginId: row.login_id, nickname: row.nickname },
    createdAt: row.created_at, deletedAt: row.deleted_at, expiresAt: new Date(row.expires_at * 1000).toISOString(),
  }));
  return json({ items, page: p.page, pageCount: p.pageCount }, 200, pass);
}

export async function listReports(env, request, body, params, url) {
  const from = `FROM reports r
     LEFT JOIN posts p ON r.kind = 'post' AND p.id = r.target_id
     LEFT JOIN comments c ON r.kind = 'comment' AND c.id = r.target_id
     LEFT JOIN posts cp ON cp.id = c.post_id
     LEFT JOIN users a ON a.id = COALESCE(p.author_id, c.author_id)
     LEFT JOIN users u ON u.id = r.user_id
     WHERE r.dismissed = 0 AND COALESCE(p.id, c.id) IS NOT NULL`;
  const kind = url.searchParams.get('kind');
  if (kind !== null && !['post', 'comment'].includes(kind)) fail('invalid');
  const where = kind === null ? from : `${from} AND r.kind = ?`;
  const binds = kind === null ? [] : [kind];
  const [, p, pass] = await together(env, request, { admin: true }, () => paged(env, url, `SELECT COUNT(*) AS n FROM (SELECT 1 ${where} GROUP BY r.kind, r.target_id)`,
    `SELECT r.kind, r.target_id, COALESCE(p.id, cp.id) AS post_id, COALESCE(p.board, cp.board) AS board,
       COALESCE(p.title, cp.title) AS title, COALESCE(p.body, c.body) AS body, COALESCE(p.blind, c.blind) AS blind,
       COALESCE(p.author_id, c.author_id) AS author_id, a.nickname, a.warnings, COUNT(*) AS n, MAX(r.created_at) AS last_at,
       json_group_array(json_object('id', r.user_id, 'nickname', u.nickname, 'warnings', u.warnings, 'reason', r.reason, 'createdAt', r.created_at)) AS reporters
     ${where} GROUP BY r.kind, r.target_id ORDER BY last_at DESC, MAX(r.id) DESC LIMIT ? OFFSET ?`, binds));
  const items = p.results.map((row) => ({
    kind: row.kind, id: row.target_id, postId: row.post_id, board: row.board, title: row.title, body: row.body,
    author: { ...author(row), warnings: row.warnings ?? 0 }, blind: isHidden(row), count: row.n, lastAt: row.last_at,
    reporters: JSON.parse(row.reporters),
  }));
  return json({ items, page: p.page, pageCount: p.pageCount }, 200, pass);
}

async function setBlind(env, request, body, id, kind, table, value) {
  const user = await requireUser(env, request, { write: true, admin: true });
  const row = await find(env, table, id);
  await confirmWrite(env, user, body.code);
  await env.DB.batch([
    env.DB.prepare(`UPDATE ${table} SET blind = ? WHERE id = ?`).bind(value, row.id),
    env.DB.prepare('UPDATE reports SET dismissed = 1 WHERE kind = ? AND target_id = ?').bind(kind, row.id),
  ]);
  return json({});
}

export const restorePost = (env, request, body, [id]) => setBlind(env, request, body, id, 'post', 'posts', 2);
export const restoreComment = (env, request, body, [id]) => setBlind(env, request, body, id, 'comment', 'comments', 2);
export const blindPost = (env, request, body, [id]) => setBlind(env, request, body, id, 'post', 'posts', 3);
export const blindComment = (env, request, body, [id]) => setBlind(env, request, body, id, 'comment', 'comments', 3);

export async function adminSummary(env, request) {
  const [, { results }, pass] = await together(env, request, { admin: true }, () => env.DB.prepare(
    `SELECT 'message' AS g, ${STATE} AS k, COUNT(*) AS n FROM messages m GROUP BY k
     UNION ALL SELECT 'report', r.kind, COUNT(DISTINCT r.target_id) FROM reports r
       LEFT JOIN posts p ON r.kind = 'post' AND p.id = r.target_id
       LEFT JOIN comments c ON r.kind = 'comment' AND c.id = r.target_id
       WHERE r.dismissed = 0 AND COALESCE(p.id, c.id) IS NOT NULL GROUP BY r.kind
     UNION ALL SELECT 'bug', status, COUNT(*) FROM posts WHERE board = 'bug' GROUP BY status`
  ).all());
  const group = (name) => results.filter((row) => row.g === name);
  const [messages, reports, bugs] = [group('message'), group('report'), group('bug')];
  const of = (rows, key) => rows.find((row) => row.k === key)?.n ?? 0;
  return json({
    newMessages: of(messages, 'new'), waiting: of(messages, 'waiting'), done: of(messages, 'done'),
    unanswered: of(messages, 'new') + of(messages, 'waiting'),
    reportPosts: of(reports, 'post'), reportComments: of(reports, 'comment'),
    bugReceived: of(bugs, 'received'), bugChecking: of(bugs, 'checking'),
    bugWorking: of(bugs, 'working'), bugFixed: of(bugs, 'fixed'),
  }, 200, pass);
}
