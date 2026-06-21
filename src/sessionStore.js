const sessions = new Map();

function parseCookies(req) {
  const header = req.headers.cookie || '';
  return header.split(';').reduce((cookies, cookie) => {
    const [name, ...rest] = cookie.trim().split('=');
    if (!name) return cookies;
    cookies[name] = decodeURIComponent(rest.join('='));
    return cookies;
  }, {});
}

function getSession(req, cookieName = 'authToken') {
  const cookies = parseCookies(req);
  const token = cookies[cookieName];
  if (!token || !sessions.has(token)) return null;
  return sessions.get(token);
}

module.exports = { sessions, parseCookies, getSession };
