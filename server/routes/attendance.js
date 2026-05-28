import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.post('/mark', (req, res) => {
  const { class_id, date, records } = req.body;
  if (!class_id || !date || !Array.isArray(records)) {
    return res.status(400).json({ error: 'class_id, date, and records array required' });
  }
  for (const r of records) {
    dbRun(`INSERT OR REPLACE INTO attendance (student_id,class_id,date,status,remarks) VALUES (?,?,?,?,?)`,
      [r.student_id, class_id, date, r.status, r.remarks || null]);
  }
  dbSave();
  res.json({ success: true, count: records.length });
});

router.get('/', (req, res) => {
  const { class_id, date, student_id } = req.query;
  let q = `SELECT a.*, s.name as student_name, s.roll_number FROM attendance a JOIN students s ON a.student_id = s.id WHERE 1=1`;
  const p = [];
  if (class_id) { q += ' AND a.class_id = ?'; p.push(Number(class_id)); }
  if (date) { q += ' AND a.date = ?'; p.push(date); }
  if (student_id) { q += ' AND a.student_id = ?'; p.push(Number(student_id)); }
  q += ' ORDER BY s.roll_number, a.date DESC';
  res.json(dbAll(q, p));
});

router.get('/stats', (req, res) => {
  const { class_id, month } = req.query;
  let q = `SELECT COUNT(*) as total, SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) as present,
    SUM(CASE WHEN status='Absent' THEN 1 ELSE 0 END) as absent,
    SUM(CASE WHEN status='Late' THEN 1 ELSE 0 END) as late FROM attendance WHERE 1=1`;
  const p = [];
  if (class_id) { q += ' AND class_id = ?'; p.push(Number(class_id)); }
  if (month) { q += " AND strftime('%Y-%m', date) = ?"; p.push(month); }
  const stats = dbGet(q, p);

  let dq = `SELECT date, SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) as present,
    SUM(CASE WHEN status='Absent' THEN 1 ELSE 0 END) as absent, COUNT(*) as total
    FROM attendance WHERE date >= date('now', '-30 days')`;
  const dp = [];
  if (class_id) { dq += ' AND class_id = ?'; dp.push(Number(class_id)); }
  dq += ' GROUP BY date ORDER BY date';
  const daily = dbAll(dq, dp);

  res.json({ stats, daily });
});

export default router;
