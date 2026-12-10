const express = require('express');
const { User } = require('../models/User');
const { signToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { role = 'user', username = '', email = '', password = '' } = req.body || {};

    if (role === 'admin') {
      const expectedUser = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
      const expectedPass = process.env.ADMIN_PASSWORD || 'admin123';
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@historyarchive.com';

      if (username.trim().toLowerCase() === expectedUser && password === expectedPass) {
        const adminProfile = {
          id: 'admin_1',
          username: username.trim(),
          email: adminEmail,
          role: 'admin',
        };
        const token = signToken(adminProfile);
        return res.json({ user: adminProfile, token });
      }

      return res.status(401).json({
        error: 'Invalid admin credentials! Use demo credentials: admin / admin123',
      });
    }

    const cleanName = username.trim();
    if (!cleanName) {
      return res.status(400).json({ error: 'Username is required.' });
    }

    const fallbackEmail = `${
      cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'
    }@historyarchive.com`;
    const normalizedEmail = (email.trim() || fallbackEmail).toLowerCase();

    let savedUser = await User.findOne({ email: normalizedEmail });
    if (savedUser) {
      savedUser.username = cleanName;
      savedUser.lastActiveAt = new Date();
      savedUser.status = 'Active';
      await savedUser.save();
    } else {
      const count = await User.countDocuments();
      savedUser = await User.create({
        userId: `user_${101 + count}`,
        username: cleanName,
        email: normalizedEmail,
        role: 'user',
        lastActiveAt: new Date(),
        status: 'Active',
      });
    }

    const userJson = savedUser.toJSON();
    const token = signToken(userJson);
    return res.json({ user: userJson, token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Authentication service error.' });
  }
});

router.get('/users', requireAdmin, async (_req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ lastActiveAt: -1 });
    return res.json({ users: users.map((u) => u.toJSON()) });
  } catch (err) {
    console.error('Fetch users error:', err);
    return res.status(500).json({ error: 'Failed to load registered users.' });
  }
});

module.exports = router;
