import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(dbGet('SELECT * FROM settings LIMIT 1') || {});
});

router.put('/', (req, res) => {
  const { school_name, school_address, school_phone, school_email, school_logo, academic_year, grade_a_plus_min, grade_a_min, grade_b_min, grade_c_min } = req.body;
  dbRun('UPDATE settings SET school_name=?,school_address=?,school_phone=?,school_email=?,school_logo=?,academic_year=?,grade_a_plus_min=?,grade_a_min=?,grade_b_min=?,grade_c_min=?,updated_at=CURRENT_TIMESTAMP WHERE id=1',
    [school_name, school_address, school_phone, school_email, school_logo||'', academic_year, Number(grade_a_plus_min||90), Number(grade_a_min||80), Number(grade_b_min||70), Number(grade_c_min||60)]);
  dbSave();
  res.json(dbGet('SELECT * FROM settings LIMIT 1'));
});

router.put('/password', (req, res) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) return res.status(400).json({ error: 'Both passwords required' });
  const admin = dbGet('SELECT * FROM admins WHERE id = ?', [req.user.id]);
  if (!bcrypt.compareSync(current_password, admin.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  dbRun('UPDATE admins SET password_hash = ? WHERE id = ?', [bcrypt.hashSync(new_password, 10), req.user.id]);
  dbSave();
  res.json({ success: true });
});

export default router;
