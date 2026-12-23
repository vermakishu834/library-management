const crypto = require('node:crypto');
const express = require('express');
const { rateLimit } = require('express-rate-limit');

const COOKIE = 'library_session';
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

const password = process.env.ADMIN_PASSWORD ?? '';
if (password.length < 10) {
  console.error('Set ADMIN_PASSWORD (at least 10 characters) in the .env file. See .env.example.');
  process.exit(1);
}

// The key comes from the password, so changing the password logs everyone out.
const key = crypto.scryptSync(password, 'library-session', 32);
const sign = (text) => crypto.createHmac('sha256', key).update(text).digest('base64url');

// Hashing first gives equal lengths, which timingSafeEqual needs.
const hash = (text) => crypto.createHash('sha256').update(text).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));

function isLoggedIn(req) {
  const [, expires, signature] =
    new RegExp(`(?:^|; )${COOKIE}=(\\d+)\\.([\\w-]+)`).exec(req.headers.cookie) ?? [];
  return Boolean(expires) && Number(expires) > Date.now() && same(signature, sign(expires));
}

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax', // other websites cannot submit our forms as the logged-in admin
  secure: process.env.NODE_ENV === 'production',
};

const showLogin = (res, status, error) =>
  res.status(status).render('login', { title: 'Log in', error });

const limitWrongPasswords = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  handler: (req, res) => showLogin(res, 429, 'Too many wrong passwords. Try again in 15 minutes.'),
});

const router = express.Router();

router.get('/login', (req, res) => {
  if (isLoggedIn(req)) return res.redirect('/books');
  showLogin(res, 200, null);
});

router.post('/login', limitWrongPasswords, (req, res) => {
  if (!same(String(req.body?.password ?? ''), password)) {
    return showLogin(res, 401, 'Wrong password.');
  }
  const expires = String(Date.now() + SESSION_MS);
  res.cookie(COOKIE, `${expires}.${sign(expires)}`, { ...cookieOptions, maxAge: SESSION_MS });
  res.redirect('/books');
});

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE, cookieOptions);
  res.redirect('/login');
});

// Everything mounted after this router needs a login.
router.use((req, res, next) => {
  if (!isLoggedIn(req)) return res.redirect('/login');
  res.locals.loggedIn = true;
  next();
});

module.exports = router;
