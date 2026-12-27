import { ApiError, fail, json, nowSeconds } from './http.js';
import * as auth from './auth.js';
import * as board from './board.js';
import * as news from './news.js';
import * as stats from './stats.js';

const ROUTES = [
  ['POST', 'auth/signup/start', auth.signupStart],
  ['POST', 'auth/signup/verify', auth.signupVerify],
  ['POST', 'auth/login', auth.login],
  ['POST', 'logout', auth.logout],
  ['GET', 'config', auth.publicConfig],
  ['POST', 'stats', stats.addStats],
  ['GET', 'admin/stats', stats.listStats],
  ['GET', 'me', auth.me],
  ['GET', 'me/tags', board.listMyTags],
  ['GET', 'me/posts', board.listMyPosts],
  ['GET', 'me/comments', board.listMyComments],
  ['GET', 'me/news', news.listNews],
  ['POST', 'me/news/read', news.readNews],
  ['DELETE', 'me', auth.withdraw],
  ['GET', 'posts', board.listPosts],
  ['POST', 'posts', board.createPost],
  ['GET', 'posts/:id', board.getPost],
  ['PATCH', 'posts/:id', board.updatePost],
  ['DELETE', 'posts/:id', board.deletePost],
  ['POST', 'posts/:id/comments', board.createComment],
  ['POST', 'posts/:id/like', board.likePost],
  ['PATCH', 'posts/:id/status', board.setStatus],
  ['DELETE', 'comments/:id', board.deleteComment],
  ['GET', 'messages', board.listMessages],
  ['POST', 'messages', board.createMessage],
  ['GET', 'messages/:id', board.getMessage],
  ['POST', 'messages/:id/replies', board.createReply],
  ['POST', 'posts/:id/report', board.reportPost],
  ['POST', 'comments/:id/report', board.reportComment],
  ['GET', 'admin/reports', board.listReports],
  ['GET', 'admin/deleted', board.listDeleted],
  ['POST', 'admin/posts/:id/restore', board.restorePost],
  ['POST', 'admin/comments/:id/restore', board.restoreComment],
  ['GET', 'admin/summary', board.adminSummary],
  ['POST', 'admin/posts/:id/blind', board.blindPost],
  ['POST', 'admin/comments/:id/blind', board.blindComment],
  ['POST', 'admin/users/:id/warn', board.warnUser],
  ['GET', 'admin/users', board.listUsers],
  ['DELETE', 'admin/users/:id', board.removeUser],
  ['POST', 'admin/users/:id/ban', board.ban],
  ['DELETE', 'admin/users/:id/ban', board.unban],
].map(([method, path, handler]) => [method, new RegExp(`^/api/${path.replace(':id', '(\\d{1,15})')}$`), handler]);

// 다른 사이트가 보낸 쓰기 요청은 받지 않는다
async function readBody(env, request, url) {
  if (request.method === 'GET') return {};
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) fail('forbidden');
  if (!(request.headers.get('content-type') || '').startsWith('application/json')) fail('invalid');
  const limit = (Number(env.BODY_MAX) + Number(env.BUILD_CODE_MAX)) * 4;
  const raw = await request.text();
  if (raw.length > limit) fail('invalid');
  try {
    const body = raw ? JSON.parse(raw) : {};
    if (!body || typeof body !== 'object' || Array.isArray(body)) fail('invalid');
    return body;
  } catch {
    return fail('invalid');
  }
}

// 요청이 없어도 만료된 가입 IP 값, 로그인 기록, 삭제 백업을 지운다
async function purgeExpired(env) {
  await env.DB.batch(['signup_ips', 'sessions', 'deleted_content', 'post_views'].map(
    (table) => env.DB.prepare(`DELETE FROM ${table} WHERE expires_at <= ?`).bind(nowSeconds(env))
  ));
}

export default {
  async scheduled(controller, env) {
    await purgeExpired(env);
    await stats.purgeStats(env);
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      for (const [method, pattern, handler] of ROUTES) {
        const match = request.method === method && url.pathname.match(pattern);
        if (match) return await handler(env, request, await readBody(env, request, url), match.slice(1), url);
      }
      return fail('not_found');
    } catch (error) {
      if (error instanceof ApiError) return json({ error: { code: error.code } }, error.status);
      console.error(error.stack || String(error));
      return json({ error: { code: 'server_error' } }, 500);
    }
  },
};
