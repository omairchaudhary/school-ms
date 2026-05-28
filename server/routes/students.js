import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const { class_id, status, search } = req.query;
  let q = `SELECT s.*, c.name as class_name, c.section as class_section 
           FROM students s LEFT JOIN classes c ON s.class_id = c.id WHERE 1=1`;
  const p = [];
  if (class_id) { q += ' AND s.class_id = ?'; p.push(Number(class_id)); }
  if (status) { q += ' AND s.status = ?'; p.push(status); }
  if (search) { q += ' AND (s.name LIKE ? OR s.bform_cnic LIKE ? OR s.father_name LIKE ?)'; p.push(`%${search}%`,`%${search}%`,`%${search}%`); }
  q += ' ORDER BY s.name ASC';
  res.json(dbAll(q, p));
});

router.get('/:id', (req, res) => {
  const s = dbGet(`SELECT s.*, c.name as class_name, c.section as class_section
     FROM students s LEFT JOIN classes c ON s.class_id = c.id WHERE s.id = ?`, [Number(req.params.id)]);
  if (!s) return res.status(404).json({ error: 'Student not found' });
  res.json(s);
});

router.post('/', (req, res) => {
  const b = req.body;
  if (!b.name) return res.status(400).json({ error: 'Name is required' });
  const r = dbRun(
    `INSERT INTO students (name,photo,bform_cnic,date_of_birth,gender,blood_group,religion,phone,email,address,class_id,roll_number,admission_date,
     father_name,father_cnic,father_phone,father_occupation,mother_name,mother_cnic,mother_phone,guardian_name,guardian_cnic,guardian_phone,guardian_relation)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [b.name,b.photo||'',b.bform_cnic,b.date_of_birth,b.gender,b.blood_group,b.religion,b.phone,b.email,b.address,
     b.class_id,b.roll_number,b.admission_date,b.father_name,b.father_cnic,b.father_phone,b.father_occupation,
     b.mother_name,b.mother_cnic,b.mother_phone,b.guardian_name,b.guardian_cnic,b.guardian_phone,b.guardian_relation]);
  dbSave();
  res.status(201).json(dbGet('SELECT * FROM students WHERE id = ?', [r.lastInsertRowid]));
});

router.put('/:id', (req, res) => {
  const b = req.body;
  dbRun(`UPDATE students SET name=?,photo=?,bform_cnic=?,date_of_birth=?,gender=?,blood_group=?,religion=?,phone=?,email=?,address=?,class_id=?,roll_number=?,admission_date=?,
    father_name=?,father_cnic=?,father_phone=?,father_occupation=?,mother_name=?,mother_cnic=?,mother_phone=?,
    guardian_name=?,guardian_cnic=?,guardian_phone=?,guardian_relation=?,status=? WHERE id=?`,
    [b.name,b.photo||'',b.bform_cnic,b.date_of_birth,b.gender,b.blood_group,b.religion,b.phone,b.email,b.address,
     b.class_id,b.roll_number,b.admission_date,b.father_name,b.father_cnic,b.father_phone,b.father_occupation,
     b.mother_name,b.mother_cnic,b.mother_phone,b.guardian_name,b.guardian_cnic,b.guardian_phone,b.guardian_relation,
     b.status||'Active',Number(req.params.id)]);
  dbSave();
  res.json(dbGet('SELECT * FROM students WHERE id = ?', [Number(req.params.id)]));
});

router.delete('/:id', (req, res) => {
  dbRun('DELETE FROM students WHERE id = ?', [Number(req.params.id)]);
  dbSave();
  res.json({ success: true });
});

// Performance stats for a student
router.get('/:id/performance', (req, res) => {
  const id = Number(req.params.id);
  const student = dbGet('SELECT s.*, c.name as class_name FROM students s LEFT JOIN classes c ON s.class_id = c.id WHERE s.id = ?', [id]);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  // All grades
  const grades = dbAll('SELECT * FROM grades WHERE student_id = ? ORDER BY date, subject', [id]);

  // Subject-wise avg
  const subjectAvg = dbAll(`SELECT subject, exam_type,
    AVG(marks_obtained) as avg_marks, AVG(total_marks) as avg_total,
    COUNT(*) as count
    FROM grades WHERE student_id = ? GROUP BY subject, exam_type ORDER BY subject`, [id]);

  // Monthly performance trend
  const monthlyTrend = dbAll(`SELECT month, AVG(marks_obtained * 100.0 / total_marks) as avg_percentage,
    COUNT(*) as tests_taken FROM grades WHERE student_id = ? AND month IS NOT NULL
    GROUP BY month ORDER BY month`, [id]);

  // Weekly test trend
  const weeklyTrend = dbAll(`SELECT week_number, subject, marks_obtained, total_marks, date
    FROM grades WHERE student_id = ? AND exam_type = 'Weekly Test' ORDER BY date`, [id]);

  // Overall stats
  let totalObt = 0, totalMax = 0;
  grades.forEach(g => { totalObt += g.marks_obtained; totalMax += g.total_marks; });
  const overallPercentage = totalMax > 0 ? ((totalObt / totalMax) * 100).toFixed(1) : 0;

  // Attendance stats
  const attStats = dbGet(`SELECT COUNT(*) as total,
    SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) as present,
    SUM(CASE WHEN status='Absent' THEN 1 ELSE 0 END) as absent,
    SUM(CASE WHEN status='Late' THEN 1 ELSE 0 END) as late
    FROM attendance WHERE student_id = ?`, [id]);

  res.json({ student, grades, subjectAvg, monthlyTrend, weeklyTrend, overallPercentage, attStats });
});

export default router;
