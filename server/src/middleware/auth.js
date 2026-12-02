
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(userId, tokenVersion = 0) {
  return jwt.sign(
    {
      sub: String(userId),
      tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      algorithm: 'HS256',
    }
  );
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ['HS256'],
  });
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Not signed in' });
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      return res.status(401).json({ error: 'Account not found' });
    }

    if ((payload.tokenVersion ?? 0) !== user.tokenVersion) {
      return res.status(401).json({
        error: 'Session expired. Sign in again.',
      });
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Sign in again.' });
  }
}

module.exports = { signToken, verifyToken, requireAuth };
