import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const { status, search } = req.query;
  let q = 'SELECT * FROM teachers WHERE 1=1';
  const p = [];
  if (status) { q += ' AND status = ?'; p.push(status); }
  if (search) { q += ' AND (name LIKE ? OR cnic LIKE ?)'; p.push(`%${search}%`,`%${search}%`); }
  q += ' ORDER BY name ASC';
  res.json(dbAll(q, p));
});

router.get('/:id', (req, res) => {
  const t = dbGet('SELECT * FROM teachers WHERE id = ?', [Number(req.params.id)]);
  if (!t) return res.status(404).json({ error: 'Teacher not found' });
  const classes = dbAll('SELECT * FROM classes WHERE teacher_id = ?', [Number(req.params.id)]);
  res.json({ ...t, classes });
});

router.post('/', (req, res) => {
  const { name, email, phone, cnic, address, gender, subject, qualification, join_date, salary, photo } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const r = dbRun('INSERT INTO teachers (name,email,phone,cnic,address,gender,subject,qualification,join_date,salary,photo) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    [name, email, phone, cnic, address, gender, subject, qualification, join_date, salary||0, photo||'']);
  dbSave();
  res.status(201).json(dbGet('SELECT * FROM teachers WHERE id = ?', [r.lastInsertRowid]));
});

router.put('/:id', (req, res) => {
  const { name, email, phone, cnic, address, gender, subject, qualification, join_date, salary, photo, status } = req.body;
  dbRun('UPDATE teachers SET name=?,email=?,phone=?,cnic=?,address=?,gender=?,subject=?,qualification=?,join_date=?,salary=?,photo=?,status=? WHERE id=?',
    [name, email, phone, cnic, address, gender, subject, qualification, join_date, salary||0, photo||'', status||'Active', Number(req.params.id)]);
  dbSave();
  res.json(dbGet('SELECT * FROM teachers WHERE id = ?', [Number(req.params.id)]));
});

router.delete('/:id', (req, res) => {
  dbRun('DELETE FROM teachers WHERE id = ?', [Number(req.params.id)]);
  dbSave();
  res.json({ success: true });
});

export default router;
