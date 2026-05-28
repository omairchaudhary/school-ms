import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbGet } from '../db.js';
import { JWT_SECRET, authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const admin = dbGet('SELECT * FROM admins WHERE username = ?', [username]);
  if (!admin) return res.status(401).json({ error: 'Invalid credentials' });

  if (!bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: admin.id, username: admin.username, name: admin.name }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: admin.id, username: admin.username, name: admin.name } });
});

router.get('/me', authenticateToken, (req, res) => {
  const admin = dbGet('SELECT id, username, name FROM admins WHERE id = ?', [req.user.id]);
  if (!admin) return res.status(404).json({ error: 'User not found' });
  res.json(admin);
});

export default router;
