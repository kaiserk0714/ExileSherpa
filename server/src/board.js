import { fail, json, nowIso, nowSeconds, setting, text } from './http.js';
import { currentUser, requireUser, useCode } from './auth.js';

const BOARDS = ['build_notice', 'notice', 'free', 'build', 'qna', 'bug'];
const ADMIN_BOARDS = ['build_notice', 'notice'];
const BUG_STATUS = ['received', 'checking', 'fixed'];
const GONE = '탈퇴한 사용자';

const author = (row) => (row.author_id === null || row.nickname === null
  ? { id: null, nickname: GONE }
  : { id: row.author_id, nickname: row.nickname });

const owns = (user, row) => !!user && (!!user.is_admin || row.author_id === user.id);

async function find(env, table, id) {
  const row = await env.DB.prepare(
    `SELECT t.*, u.nickname, u.is_admin FROM ${table} t LEFT JOIN users u ON u.id = t.author_id WHERE t.id = ?`
  ).bind(Number(id)).first();
  if (!row) fail('not_found');
  return row;
}

async function paging(env, url, countSql, binds) {
  const size = setting(env, 'PAGE_SIZE');
  const total = await env.DB.prepare(countSql).bind(...binds).first();
  const page = Math.max(1, Math.floor(Number(url.searchParams.get('page'))) || 1);
  return { size, offset: (page - 1) * size, page, pageCount: Math.max(1, Math.ceil(total.n / size)) };
}

// 입력 검사가 끝난 뒤에 코드를 써야 틀린 입력으로 코드가 소모되지 않는다
async function confirmWrite(env, user, code) {
  const interval = setting(env, 'WRITE_INTERVAL_SECONDS');
  if (interval && user.last_write_at + interval > nowSeconds(env)) fail('too_fast');
  await useCode(env, user, code);
  await env.DB.prepare('UPDATE users SET last_write_at = ? WHERE id = ?').bind(nowSeconds(env), user.id).run();
}

function postFields(env, body) {
  return {
    title: text(body.title, setting(env, 'TITLE_MAX')),
    body: text(body.body, setting(env, 'BODY_MAX'), { multiline: true }),
    buildCode: text(body.buildCode ?? '', setting(env, 'BUILD_CODE_MAX'), { allowEmpty: true, multiline: true }),
  };
}

export async function listPosts(env, request, body, params, url) {
  const board = url.searchParams.get('board');
  if (!BOARDS.includes(board)) fail('invalid');
  const p = await paging(env, url, 'SELECT COUNT(*) AS n FROM posts WHERE board = ?', [board]);
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.board, p.title, p.author_id, p.status, p.created_at, u.nickname,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
     FROM posts p LEFT JOIN users u ON u.id = p.author_id WHERE p.board = ? ORDER BY p.id DESC LIMIT ? OFFSET ?`
  ).bind(board, p.size, p.offset).all();
  const items = results.map((row) => ({
    id: row.id, board: row.board, title: row.title, author: author(row), createdAt: row.created_at,
    commentCount: row.comment_count, status: row.status,
  }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

export async function getPost(env, request, body, [id]) {
  const row = await find(env, 'posts', id);
  const user = await currentUser(env, request);
  const { results } = await env.DB.prepare(
    'SELECT c.*, u.nickname FROM comments c LEFT JOIN users u ON u.id = c.author_id WHERE c.post_id = ? ORDER BY c.id'
  ).bind(row.id).all();
  const comments = results.map((c) => ({
    id: c.id, author: author(c), body: c.body, createdAt: c.created_at, canDelete: owns(user, c),
  }));
  return json({
    post: {
      id: row.id, board: row.board, title: row.title, author: author(row), createdAt: row.created_at,
      commentCount: comments.length, status: row.status, body: row.body, buildCode: row.build_code,
      updatedAt: row.updated_at, canEdit: owns(user, row),
    },
    comments,
  });
}

export async function createPost(env, request, body) {
  const user = await requireUser(env, request, { write: true });
  if (!BOARDS.includes(body.board)) fail('invalid');
  if (ADMIN_BOARDS.includes(body.board) && !user.is_admin) fail('forbidden');
  const f = postFields(env, body);
  await confirmWrite(env, user, body.code);
  const now = nowIso(env);
  const done = await env.DB.prepare(
    `INSERT INTO posts (board, author_id, title, body, build_code, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(body.board, user.id, f.title, f.body, f.buildCode, body.board === 'bug' ? 'received' : null, now, now).run();
  return json({ id: done.meta.last_row_id });
}

export async function updatePost(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, 'posts', id);
  if (!owns(user, row)) fail('forbidden');
  const f = postFields(env, body);
  await confirmWrite(env, user, body.code);
  await env.DB.prepare('UPDATE posts SET title = ?, body = ?, build_code = ?, updated_at = ? WHERE id = ?')
    .bind(f.title, f.body, f.buildCode, nowIso(env), row.id).run();
  return json({ id: row.id });
}

export async function deletePost(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, 'posts', id);
  if (!owns(user, row)) fail('forbidden');
  await confirmWrite(env, user, body.code);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM comments WHERE post_id = ?').bind(row.id),
    env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(row.id),
  ]);
  return json({});
}

export async function createComment(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const post = await find(env, 'posts', id);
  const content = text(body.body, setting(env, 'COMMENT_MAX'), { multiline: true });
  await confirmWrite(env, user, body.code);
  const done = await env.DB.prepare('INSERT INTO comments (post_id, author_id, body, created_at) VALUES (?, ?, ?, ?)')
    .bind(post.id, user.id, content, nowIso(env)).run();
  return json({ id: done.meta.last_row_id });
}

export async function deleteComment(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, 'comments', id);
  if (!owns(user, row)) fail('forbidden');
  await confirmWrite(env, user, body.code);
  await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(row.id).run();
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
  const user = await requireUser(env, request, { write: true });
  const title = text(body.title, setting(env, 'TITLE_MAX'));
  const content = text(body.body, setting(env, 'BODY_MAX'), { multiline: true });
  await confirmWrite(env, user, body.code);
  const done = await env.DB.prepare('INSERT INTO messages (author_id, title, body, created_at) VALUES (?, ?, ?, ?)')
    .bind(user.id, title, content, nowIso(env)).run();
  return json({ id: done.meta.last_row_id });
}

export async function listMessages(env, request, body, params, url) {
  const user = await requireUser(env, request);
  const where = user.is_admin ? '' : 'WHERE m.author_id = ?';
  const binds = user.is_admin ? [] : [user.id];
  const p = await paging(env, url, `SELECT COUNT(*) AS n FROM messages m ${where}`, binds);
  const { results } = await env.DB.prepare(
    `SELECT m.id, m.title, m.author_id, m.created_at, u.nickname,
       (SELECT COUNT(*) FROM replies r WHERE r.message_id = m.id) AS reply_count,
       (SELECT MAX(r.created_at) FROM replies r WHERE r.message_id = m.id) AS last_reply_at
     FROM messages m LEFT JOIN users u ON u.id = m.author_id ${where} ORDER BY m.id DESC LIMIT ? OFFSET ?`
  ).bind(...binds, p.size, p.offset).all();
  const items = results.map((row) => ({
    id: row.id, title: row.title, author: author(row), createdAt: row.created_at,
    replyCount: row.reply_count, lastReplyAt: row.last_reply_at,
  }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

// 남의 메시지는 있는지조차 알리지 않는다
async function ownMessage(env, user, id) {
  const row = await find(env, 'messages', id);
  if (!owns(user, row)) fail('not_found');
  return row;
}

export async function getMessage(env, request, body, [id]) {
  const user = await requireUser(env, request);
  const row = await ownMessage(env, user, id);
  const { results } = await env.DB.prepare(
    `SELECT r.*, u.nickname, u.is_admin FROM replies r LEFT JOIN users u ON u.id = r.author_id
     WHERE r.message_id = ? ORDER BY r.id`
  ).bind(row.id).all();
  return json({
    message: { id: row.id, title: row.title, body: row.body, author: author(row), createdAt: row.created_at },
    replies: results.map((r) => ({
      id: r.id, author: { ...author(r), isAdmin: !!r.is_admin }, body: r.body, createdAt: r.created_at,
    })),
  });
}

export async function createReply(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await ownMessage(env, user, id);
  const content = text(body.body, setting(env, 'BODY_MAX'), { multiline: true });
  await confirmWrite(env, user, body.code);
  const done = await env.DB.prepare('INSERT INTO replies (message_id, author_id, body, created_at) VALUES (?, ?, ?, ?)')
    .bind(row.id, user.id, content, nowIso(env)).run();
  return json({ id: done.meta.last_row_id });
}

async function setBan(env, request, body, id, banned) {
  const user = await requireUser(env, request, { write: true, admin: true });
  const target = await env.DB.prepare('SELECT id, is_admin FROM users WHERE id = ?').bind(Number(id)).first();
  if (!target) fail('not_found');
  if (target.is_admin) fail('forbidden');
  await confirmWrite(env, user, body.code);
  await env.DB.prepare('UPDATE users SET banned = ? WHERE id = ?').bind(banned, target.id).run();
  return json({});
}

export const ban = (env, request, body, [id]) => setBan(env, request, body, id, 1);
export const unban = (env, request, body, [id]) => setBan(env, request, body, id, 0);
