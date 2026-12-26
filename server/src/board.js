import { fail, json, nowIso, nowSeconds, setting, text } from './http.js';
import { accountRemoval, codeFree, currentUser, requireUser, useCode } from './auth.js';

const BOARDS = ['build_notice', 'notice', 'free', 'build', 'qna', 'bug'];
const ADMIN_BOARDS = ['build_notice', 'notice'];
const BUG_STATUS = ['received', 'checking', 'fixed'];
const GONE = '탈퇴한 사용자';
const TAG_OPTIONAL = 'free';
const TAG_REQUIRED = 'qna';
const BUILD_BOARD = 'build';

export const author = (row) => (row.author_id === null || row.nickname === null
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
async function confirmWrite(env, user, code, { always = false } = {}) {
  const interval = setting(env, 'WRITE_INTERVAL_SECONDS');
  if (interval && user.last_write_at + interval > nowSeconds(env)) fail('too_fast');
  if (code === undefined || code === '') {
    if (always || !codeFree(env, user)) fail('code_required');
  } else {
    await useCode(env, user, code);
    await env.DB.prepare('UPDATE sessions SET verified_at = ? WHERE token_hash = ?').bind(nowSeconds(env), user.token_hash).run();
  }
  await env.DB.prepare('UPDATE users SET last_write_at = ? WHERE id = ?').bind(nowSeconds(env), user.id).run();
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
  if (posts) deletes.push(env.DB.prepare(`DELETE FROM posts WHERE ${posts('?1')}`).bind(value));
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

async function tagOf(env, row) {
  if (row.tag_id === null) return null;
  const build = await env.DB.prepare(
    'SELECT p.id, p.title, p.author_id, u.nickname FROM posts p LEFT JOIN users u ON u.id = p.author_id WHERE p.id = ?'
  ).bind(row.tag_id).first();
  return build ? { id: build.id, title: build.title, author: author(build) } : { id: null };
}

export async function listMyPosts(env, request, body, params, url) {
  const user = await requireUser(env, request);
  const p = await paging(env, url, 'SELECT COUNT(*) AS n FROM posts WHERE author_id = ?', [user.id]);
  const { results } = await env.DB.prepare(
    'SELECT id, board, title, created_at FROM posts WHERE author_id = ? ORDER BY id DESC LIMIT ? OFFSET ?'
  ).bind(user.id, p.size, p.offset).all();
  const items = results.map((row) => ({ id: row.id, board: row.board, title: row.title, createdAt: row.created_at }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

// id·board·title은 댓글이 달린 글이고 body는 내 댓글이다
export async function listMyComments(env, request, body, params, url) {
  const user = await requireUser(env, request);
  const from = 'FROM comments c JOIN posts p ON p.id = c.post_id WHERE c.author_id = ?';
  const p = await paging(env, url, `SELECT COUNT(*) AS n ${from}`, [user.id]);
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.board, p.title, c.body, c.created_at ${from} ORDER BY c.id DESC LIMIT ? OFFSET ?`
  ).bind(user.id, p.size, p.offset).all();
  const items = results.map((row) => ({
    id: row.id, board: row.board, title: row.title, body: row.body, createdAt: row.created_at,
  }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

export async function listMyTags(env, request, body, params, url) {
  const user = await requireUser(env, request);
  const from = `FROM posts p JOIN posts b ON b.id = p.tag_id AND b.author_id = ?1
     LEFT JOIN users u ON u.id = p.author_id WHERE p.author_id IS NOT ?1`;
  const p = await paging(env, url, `SELECT COUNT(*) AS n ${from}`, [user.id]);
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.board, p.title, p.author_id, p.created_at, u.nickname, b.id AS build_id, b.title AS build_title
     ${from} ORDER BY p.id DESC LIMIT ?2 OFFSET ?3`
  ).bind(user.id, p.size, p.offset).all();
  const items = results.map((row) => ({
    id: row.id, board: row.board, title: row.title, author: author(row), createdAt: row.created_at,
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
      updatedAt: row.updated_at, canEdit: owns(user, row), tag: await tagOf(env, row),
    },
    comments,
  });
}

export async function createPost(env, request, body) {
  const user = await requireUser(env, request, { write: true });
  if (!BOARDS.includes(body.board)) fail('invalid');
  if (ADMIN_BOARDS.includes(body.board) && !user.is_admin) fail('forbidden');
  const f = postFields(env, body.board, body);
  const tag = await tagFor(env, body.board, body.tagId);
  await confirmWrite(env, user, body.code);
  const now = nowIso(env);
  const done = await env.DB.prepare(
    `INSERT INTO posts (board, author_id, title, body, build_code, status, tag_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(body.board, user.id, f.title, f.body, f.buildCode, body.board === 'bug' ? 'received' : null, tag, now, now).run();
  return json({ id: done.meta.last_row_id });
}

export async function updatePost(env, request, body, [id]) {
  const user = await requireUser(env, request, { write: true });
  const row = await find(env, 'posts', id);
  if (!owns(user, row)) fail('forbidden');
  const f = postFields(env, row.board, body);
  const tag = await tagFor(env, row.board, body.tagId, row.tag_id);
  await confirmWrite(env, user, body.code);
  await env.DB.prepare('UPDATE posts SET title = ?, body = ?, build_code = ?, tag_id = ?, updated_at = ? WHERE id = ?')
    .bind(f.title, f.body, f.buildCode, tag, nowIso(env), row.id).run();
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
       (SELECT MAX(r.created_at) FROM replies r WHERE r.message_id = m.id) AS last_reply_at,
       COALESCE((SELECT ru.is_admin FROM replies r LEFT JOIN users ru ON ru.id = r.author_id
         WHERE r.message_id = m.id ORDER BY r.id DESC LIMIT 1), 0) AS answered
     FROM messages m LEFT JOIN users u ON u.id = m.author_id ${where}
     ORDER BY ${user.is_admin ? 'answered, ' : ''}m.id DESC LIMIT ? OFFSET ?`
  ).bind(...binds, p.size, p.offset).all();
  const items = results.map((row) => ({
    id: row.id, title: row.title, author: author(row), createdAt: row.created_at,
    replyCount: row.reply_count, lastReplyAt: row.last_reply_at, answered: !!row.answered,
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

// 마지막 답장이 운영자 것이면 답한 문의로 보며, 회원 목록은 운영자만 본다
export async function listUsers(env, request, body, params, url) {
  await requireUser(env, request, { admin: true });
  const p = await paging(env, url, 'SELECT COUNT(*) AS n FROM users', []);
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.login_id, u.nickname, u.is_admin, u.banned, u.created_at,
       (SELECT COUNT(*) FROM posts p WHERE p.author_id = u.id) AS post_count,
       (SELECT COUNT(*) FROM comments c WHERE c.author_id = u.id) AS comment_count
     FROM users u ORDER BY u.id DESC LIMIT ? OFFSET ?`
  ).bind(p.size, p.offset).all();
  const items = results.map((row) => ({
    id: row.id, loginId: row.login_id, nickname: row.nickname, isAdmin: !!row.is_admin, banned: !!row.banned,
    createdAt: row.created_at, postCount: row.post_count, commentCount: row.comment_count,
  }));
  return json({ items, page: p.page, pageCount: p.pageCount });
}

async function setBan(env, request, body, id, banned) {
  const user = await requireUser(env, request, { write: true, admin: true });
  const target = await env.DB.prepare('SELECT id, is_admin FROM users WHERE id = ?').bind(Number(id)).first();
  if (!target) fail('not_found');
  if (target.is_admin) fail('forbidden');
  await confirmWrite(env, user, body.code, { always: true });
  await env.DB.prepare('UPDATE users SET banned = ? WHERE id = ?').bind(banned, target.id).run();
  return json({});
}

export const ban = (env, request, body, [id]) => setBan(env, request, body, id, 1);
export const unban = (env, request, body, [id]) => setBan(env, request, body, id, 0);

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
