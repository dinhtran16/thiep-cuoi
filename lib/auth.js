// Password gate for the admin page and admin API.
// Set ADMIN_PASSWORD in the Pages project's environment variables.
// The browser shows its own login box; any username works, only the password is checked.

function unauthorized(message) {
  return new Response(message, {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Thiep cuoi admin", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}

function sameString(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function requireAdmin({ request, env, next }) {
  const expected = env.ADMIN_PASSWORD;
  if (!expected) return new Response('Chưa đặt ADMIN_PASSWORD cho trang quản trị.', { status: 500 });
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return unauthorized('Cần mật khẩu');
  let decoded = '';
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
  } catch {
    return unauthorized('Sai mật khẩu');
  }
  const password = decoded.slice(decoded.indexOf(':') + 1);
  if (!sameString(password, expected)) return unauthorized('Sai mật khẩu');
  const response = await next();
  const out = new Response(response.body, response);
  out.headers.set('Cache-Control', 'no-store');
  out.headers.set('X-Robots-Tag', 'noindex');
  return out;
}
