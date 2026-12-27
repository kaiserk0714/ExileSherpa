const encoder = new TextEncoder();
const decoder = new TextDecoder();
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const TOTP_PERIOD = 30;
const TOTP_DIGITS = 6;
const SECRET_BYTES = 20;

const toBase64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export const randomToken = () => toBase64(crypto.getRandomValues(new Uint8Array(32)));
export const sha256 = async (value) => toHex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));

const derived = new Map();

// 비밀 변수 하나에서 용도별 키를 나눠 만들고, 같은 서버 인스턴스에서는 다시 쓴다
function deriveKey(env, info, algorithm, usages) {
  if (!env.APP_SECRET || env.APP_SECRET.length < 32) throw new Error('missing secret APP_SECRET');
  const cacheKey = `${info}\n${env.APP_SECRET}`;
  if (!derived.has(cacheKey)) {
    const params = { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: encoder.encode(info) };
    derived.set(cacheKey, crypto.subtle.importKey('raw', encoder.encode(env.APP_SECRET), 'HKDF', false, ['deriveKey'])
      .then((base) => crypto.subtle.deriveKey(params, base, algorithm, false, usages)));
  }
  return derived.get(cacheKey);
}

const sealKey = (env, purpose) => deriveKey(env, purpose, { name: 'AES-GCM', length: 256 }, ['encrypt', 'decrypt']);

export async function seal(env, purpose, value) {
  const key = await sealKey(env, purpose);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(JSON.stringify(value)));
  return `${toBase64(iv)}.${toBase64(new Uint8Array(data))}`;
}

export async function open(env, purpose, sealed) {
  const [iv, data] = String(sealed).split('.');
  const key = await sealKey(env, purpose);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(iv) }, key, fromBase64(data));
  return JSON.parse(decoder.decode(plain));
}

export async function ipHash(env, ip) {
  const key = await deriveKey(env, 'ip', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(ip)));
}

export async function passMac(env, value) {
  const key = await deriveKey(env, 'admin-pass', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}

export function base32Encode(bytes) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of bytes) {
    value = ((value << 8) | byte) & 0xffff;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s) {
  let bits = 0;
  let value = 0;
  const out = [];
  for (const char of s) {
    value = ((value << 5) | BASE32.indexOf(char)) & 0xffff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

export const newSecret = () => base32Encode(crypto.getRandomValues(new Uint8Array(SECRET_BYTES)));

const totpKey = (secret) =>
  crypto.subtle.importKey('raw', base32Decode(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);

async function codeAt(key, step) {
  const counter = new DataView(new ArrayBuffer(8));
  counter.setBigUint64(0, BigInt(step));
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, counter.buffer));
  const offset = mac[mac.length - 1] & 15;
  const number = new DataView(mac.buffer).getUint32(offset) & 0x7fffffff;
  return String(number % 10 ** TOTP_DIGITS).padStart(TOTP_DIGITS, '0');
}

export const totpCode = async (secret, step) => codeAt(await totpKey(secret), step);

// 맞는 코드의 시간 구간을 돌려주고 없으면 null
export async function matchStep(secret, code, seconds, window) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return null;
  const current = Math.floor(seconds / TOTP_PERIOD);
  const key = await totpKey(secret);
  let matched = null;
  for (let step = current - window; step <= current + window; step++) {
    if ((await codeAt(key, step)) === code) matched = step;
  }
  return matched;
}
