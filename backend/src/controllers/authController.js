const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const { signToken } = require('../utils/jwt');

// Compared against when the user does not exist, so timing does not reveal valid usernames.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

async function login(req, res) {
  const { username, password } = req.body ?? {};
  // PostgreSQL rejects NUL bytes in text, so treat them as bad credentials.
  const isWellFormed =
    typeof username === 'string' && typeof password === 'string' && !username.includes('\0');

  const user = isWellFormed ? await userModel.findByUsername(username) : undefined;
  const matches =
    isWellFormed && (await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH));

  if (!user || !matches) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  return res.json({ token: signToken(user), username: user.username, role: user.role });
}

module.exports = { login };
