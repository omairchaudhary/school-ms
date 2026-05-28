import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const { class_id, student_id, subject, exam_type } = req.query;
  let q = `SELECT g.*, s.name as student_name, s.roll_number FROM grades g JOIN students s ON g.student_id = s.id WHERE 1=1`;
  const p = [];
  if (class_id) { q += ' AND g.class_id = ?'; p.push(Number(class_id)); }
  if (student_id) { q += ' AND g.student_id = ?'; p.push(Number(student_id)); }
  if (subject) { q += ' AND g.subject = ?'; p.push(subject); }
  if (exam_type) { q += ' AND g.exam_type = ?'; p.push(exam_type); }
  q += ' ORDER BY s.roll_number, g.subject';
  res.json(dbAll(q, p));
});

router.post('/', (req, res) => {
  const { grades } = req.body;
  if (!Array.isArray(grades)) return res.status(400).json({ error: 'grades array required' });
  for (const g of grades) {
    dbRun('INSERT INTO grades (student_id,class_id,subject,exam_type,marks_obtained,total_marks,grade,remarks,date,month,week_number) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [g.student_id, g.class_id, g.subject, g.exam_type, g.marks_obtained, g.total_marks||100, g.grade, g.remarks, g.date, g.month||null, g.week_number||null]);
  }
  dbSave();
  res.status(201).json({ success: true, count: grades.length });
});

router.put('/:id', (req, res) => {
  const { marks_obtained, total_marks, grade, remarks } = req.body;
  dbRun('UPDATE grades SET marks_obtained=?,total_marks=?,grade=?,remarks=? WHERE id=?',
    [marks_obtained, total_marks, grade, remarks, Number(req.params.id)]);
  dbSave();
  res.json(dbGet('SELECT * FROM grades WHERE id = ?', [Number(req.params.id)]));
});

router.delete('/:id', (req, res) => {
  dbRun('DELETE FROM grades WHERE id = ?', [Number(req.params.id)]);
  dbSave();
  res.json({ success: true });
});

router.get('/report/:studentId', (req, res) => {
  const student = dbGet('SELECT s.*, c.name as class_name FROM students s LEFT JOIN classes c ON s.class_id = c.id WHERE s.id = ?', [Number(req.params.studentId)]);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const settings = dbGet('SELECT * FROM settings LIMIT 1');
  const grades = dbAll('SELECT * FROM grades WHERE student_id = ? ORDER BY subject, exam_type', [Number(req.params.studentId)]);
  let totalMarks = 0, totalObtained = 0;
  for (const g of grades) { totalObtained += g.marks_obtained; totalMarks += g.total_marks; }
  const percentage = totalMarks > 0 ? ((totalObtained / totalMarks) * 100).toFixed(1) : 0;

  // Group by exam type
  const byExamType = {};
  grades.forEach(g => {
    if (!byExamType[g.exam_type]) byExamType[g.exam_type] = [];
    byExamType[g.exam_type].push(g);
  });

  res.json({ student, grades, percentage, byExamType, settings });
});

export default router;
