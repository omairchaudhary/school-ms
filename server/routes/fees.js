import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const { student_id, status } = req.query;
  let q = `SELECT f.*, s.name as student_name, s.roll_number, s.father_name, c.name as class_name
           FROM fees f JOIN students s ON f.student_id = s.id LEFT JOIN classes c ON s.class_id = c.id WHERE 1=1`;
  const p = [];
  if (student_id) { q += ' AND f.student_id = ?'; p.push(Number(student_id)); }
  if (status) { q += ' AND f.status = ?'; p.push(status); }
  q += ' ORDER BY f.due_date DESC';
  res.json(dbAll(q, p));
});

router.post('/', (req, res) => {
  const { student_id, fee_type, amount, due_date, status, remarks, month } = req.body;
  if (!student_id || !fee_type || !amount || !due_date) return res.status(400).json({ error: 'Missing fields' });
  const r = dbRun('INSERT INTO fees (student_id,fee_type,amount,due_date,status,remarks,month) VALUES (?,?,?,?,?,?,?)',
    [student_id, fee_type, amount, due_date, status||'Pending', remarks, month]);
  dbSave();
  res.status(201).json(dbGet('SELECT * FROM fees WHERE id = ?', [r.lastInsertRowid]));
});

router.put('/:id', (req, res) => {
  const { status, paid_date, payment_method, receipt_number, remarks, amount } = req.body;
  const existing = dbGet('SELECT * FROM fees WHERE id = ?', [Number(req.params.id)]);
  dbRun('UPDATE fees SET status=?,paid_date=?,payment_method=?,receipt_number=?,remarks=?,amount=? WHERE id=?',
    [status, paid_date, payment_method, receipt_number, remarks, amount || existing?.amount, Number(req.params.id)]);
  dbSave();
  res.json(dbGet('SELECT * FROM fees WHERE id = ?', [Number(req.params.id)]));
});

router.delete('/:id', (req, res) => {
  dbRun('DELETE FROM fees WHERE id = ?', [Number(req.params.id)]);
  dbSave();
  res.json({ success: true });
});

router.get('/stats', (req, res) => {
  res.json(dbGet(`SELECT SUM(amount) as total_amount,
    SUM(CASE WHEN status='Paid' THEN amount ELSE 0 END) as collected,
    SUM(CASE WHEN status='Pending' THEN amount ELSE 0 END) as pending,
    SUM(CASE WHEN status='Overdue' THEN amount ELSE 0 END) as overdue,
    COUNT(*) as total_records,
    SUM(CASE WHEN status='Paid' THEN 1 ELSE 0 END) as paid_count,
    SUM(CASE WHEN status='Overdue' THEN 1 ELSE 0 END) as overdue_count FROM fees`));
});

// Fee receipt with school info
router.get('/receipt/:id', (req, res) => {
  const fee = dbGet(`SELECT f.*, s.name as student_name, s.roll_number, s.father_name, s.bform_cnic,
    c.name as class_name, c.section as class_section
    FROM fees f JOIN students s ON f.student_id = s.id LEFT JOIN classes c ON s.class_id = c.id WHERE f.id = ?`, [Number(req.params.id)]);
  if (!fee) return res.status(404).json({ error: 'Fee not found' });
  const settings = dbGet('SELECT * FROM settings LIMIT 1');
  res.json({ fee, settings });
});

router.get('/structure', (req, res) => {
  res.json(dbAll('SELECT fs.*, c.name as class_name FROM fee_structure fs LEFT JOIN classes c ON fs.class_id = c.id ORDER BY c.name'));
});

router.post('/structure', (req, res) => {
  const { class_id, fee_type, amount, frequency, academic_year } = req.body;
  const r = dbRun('INSERT INTO fee_structure (class_id,fee_type,amount,frequency,academic_year) VALUES (?,?,?,?,?)',
    [class_id, fee_type, amount, frequency||'Monthly', academic_year||'2025-2026']);
  dbSave();
  res.status(201).json(dbGet('SELECT * FROM fee_structure WHERE id = ?', [r.lastInsertRowid]));
});

router.delete('/structure/:id', (req, res) => {
  dbRun('DELETE FROM fee_structure WHERE id = ?', [Number(req.params.id)]);
  dbSave();
  res.json({ success: true });
});

export default router;
