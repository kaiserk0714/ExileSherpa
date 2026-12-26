import { json, nowIso, setting } from './http.js';
import { requireUser } from './auth.js';
import { BLIND_TEXT, author } from './board.js';

// 내 앞으로 온 소식을 모으며, ?1은 내 번호이고 운영자에게는 새 메시지와 이용자 답장이 더해진다
function newsSql(isAdmin) {
  const parts = [
    `SELECT 'tag' AS type, p.id, p.board, p.title, p.author_id, p.created_at, b.title AS build_title, p.blind
       FROM posts p JOIN posts b ON b.id = p.tag_id WHERE b.author_id = ?1 AND p.author_id IS NOT ?1`,
    `SELECT 'comment', p.id, p.board, p.title, c.author_id, c.created_at, NULL, p.blind
       FROM comments c JOIN posts p ON p.id = c.post_id WHERE p.author_id = ?1 AND c.author_id IS NOT ?1`,
    `SELECT 'reply', m.id, 'msg', m.title, r.author_id, r.created_at, NULL, 0
       FROM replies r JOIN messages m ON m.id = r.message_id
       WHERE r.author_id IS NOT ?1${isAdmin ? '' : ' AND m.author_id = ?1'}`,
  ];
  if (isAdmin) {
    parts.push(`SELECT 'message', id, 'msg', title, author_id, created_at, NULL, 0 FROM messages WHERE author_id IS NOT ?1`);
  }
  return parts.join(' UNION ALL ');
}

export async function listNews(env, request) {
  const user = await requireUser(env, request);
  const all = `WITH news AS (${newsSql(!!user.is_admin)})`;
  const seen = user.news_read_at || '';
  const count = await env.DB.prepare(`${all} SELECT COUNT(*) AS n FROM news WHERE created_at > ?2`)
    .bind(user.id, seen).first();
  const { results } = await env.DB.prepare(
    `${all} SELECT n.*, u.nickname FROM news n LEFT JOIN users u ON u.id = n.author_id ORDER BY n.created_at DESC LIMIT ?2`
  ).bind(user.id, setting(env, 'PAGE_SIZE')).all();
  const items = results.map((row) => ({
    type: row.type, id: row.id, board: row.board, title: row.blind === 1 && row.type === 'tag' ? BLIND_TEXT : row.title, author: author(row),
    createdAt: row.created_at, new: row.created_at > seen,
    ...(row.type === 'tag' ? { buildTitle: row.build_title } : {}),
  }));
  return json({ unread: count.n, items });
}

export async function readNews(env, request) {
  const user = await requireUser(env, request);
  await env.DB.prepare('UPDATE users SET news_read_at = ? WHERE id = ?').bind(nowIso(env), user.id).run();
  return json({});
}
