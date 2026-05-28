import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(dbAll(`SELECT c.*, t.name as teacher_name,
    (SELECT COUNT(*) FROM students s WHERE s.class_id = c.id) as student_count
    FROM classes c LEFT JOIN teachers t ON c.teacher_id = t.id ORDER BY c.name ASC`));
});

router.get('/:id', (req, res) => {
  const cls = dbGet('SELECT c.*, t.name as teacher_name FROM classes c LEFT JOIN teachers t ON c.teacher_id = t.id WHERE c.id = ?', [Number(req.params.id)]);
  if (!cls) return res.status(404).json({ error: 'Class not found' });
  const students = dbAll('SELECT * FROM students WHERE class_id = ? ORDER BY roll_number', [Number(req.params.id)]);
  res.json({ ...cls, students });
});

router.post('/', (req, res) => {
  const { name, section, teacher_id, room_number, capacity, academic_year } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const r = dbRun('INSERT INTO classes (name,section,teacher_id,room_number,capacity,academic_year) VALUES (?,?,?,?,?,?)',
    [name, section||'A', teacher_id, room_number, capacity||40, academic_year||'2025-2026']);
  dbSave();
  res.status(201).json(dbGet('SELECT * FROM classes WHERE id = ?', [r.lastInsertRowid]));
});

router.put('/:id', (req, res) => {
  const { name, section, teacher_id, room_number, capacity, academic_year } = req.body;
  dbRun('UPDATE classes SET name=?,section=?,teacher_id=?,room_number=?,capacity=?,academic_year=? WHERE id=?',
    [name, section, teacher_id, room_number, capacity, academic_year, Number(req.params.id)]);
  dbSave();
  res.json(dbGet('SELECT * FROM classes WHERE id = ?', [Number(req.params.id)]));
});

router.delete('/:id', (req, res) => {
  dbRun('DELETE FROM classes WHERE id = ?', [Number(req.params.id)]);
  dbSave();
  res.json({ success: true });
});

export default router;
