export class ApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

const STATUS = {
  invalid: 400, captcha: 400, login_required: 401, bad_login: 401, bad_code: 401, code_required: 401, forbidden: 403, banned: 403, pc_only: 403,
  not_found: 404, id_taken: 409, nickname_taken: 409, already_reported: 409, code_used: 409, too_fast: 429, locked: 429,
  signup_limited: 429, server_error: 500,
};

export const fail = (code) => { throw new ApiError(code, STATUS[code]); };

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

// 설정값이 없거나 숫자가 아니면 조용히 넘어가지 않고 실패시킨다
export function setting(env, name) {
  const value = Number(env[name]);
  if (env[name] === undefined || env[name] === '' || !Number.isFinite(value) || value < 0) {
    throw new Error(`missing setting ${name}`);
  }
  return value;
}

export function text(value, max, { allowEmpty = false, multiline = false } = {}) {
  if (typeof value !== 'string') fail('invalid');
  const clean = value.replace(/\r\n?/g, '\n').trim();
  if ((!allowEmpty && !clean) || [...clean].length > max) fail('invalid');
  if (multiline ? /[\x00-\x08\x0B-\x1F\x7F]/.test(clean) : /[\x00-\x1F\x7F]/.test(clean)) fail('invalid');
  return clean;
}

export const nowSeconds = (env) => Math.floor((env.NOW_MS ? env.NOW_MS() : Date.now()) / 1000);
export const nowIso = (env) => new Date(nowSeconds(env) * 1000).toISOString();
