import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbSave } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const { class_id } = req.query;
  let q = `SELECT t.*, te.name as teacher_name, tr.name as replacement_teacher_name 
           FROM timetable t 
           LEFT JOIN teachers te ON t.teacher_id = te.id 
           LEFT JOIN teachers tr ON t.replacement_teacher_id = tr.id 
           WHERE 1=1`;
  const p = [];
  if (class_id) { q += ' AND t.class_id = ?'; p.push(Number(class_id)); }
  q += ' ORDER BY CASE t.day_of_week WHEN "Monday" THEN 1 WHEN "Tuesday" THEN 2 WHEN "Wednesday" THEN 3 WHEN "Thursday" THEN 4 WHEN "Friday" THEN 5 WHEN "Saturday" THEN 6 END, t.period_number';
  res.json(dbAll(q, p));
});

router.post('/', (req, res) => {
  const { class_id, day_of_week, period_number, start_time, end_time, subject, teacher_id, replacement_teacher_id, room } = req.body;
  if (!class_id || !day_of_week || !period_number || !start_time || !end_time || !subject) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // CONFLICT CHECK: main teacher conflict
  if (teacher_id) {
    const conflict = dbGet(
      `SELECT t.*, c.name as class_name FROM timetable t JOIN classes c ON t.class_id = c.id
       WHERE (t.teacher_id = ? OR t.replacement_teacher_id = ?) AND t.day_of_week = ? AND t.period_number = ? AND t.class_id != ?`,
      [Number(teacher_id), Number(teacher_id), day_of_week, Number(period_number), Number(class_id)]
    );
    if (conflict) {
      const teacherName = dbGet('SELECT name FROM teachers WHERE id = ?', [Number(teacher_id)])?.name || 'This teacher';
      return res.status(409).json({
        error: `Conflict: ${teacherName} is already assigned to ${conflict.class_name} on ${day_of_week}, Period ${period_number}`
      });
    }
  }

  // CONFLICT CHECK: replacement teacher conflict
  if (replacement_teacher_id) {
    const conflict = dbGet(
      `SELECT t.*, c.name as class_name FROM timetable t JOIN classes c ON t.class_id = c.id
       WHERE (t.teacher_id = ? OR t.replacement_teacher_id = ?) AND t.day_of_week = ? AND t.period_number = ? AND t.class_id != ?`,
      [Number(replacement_teacher_id), Number(replacement_teacher_id), day_of_week, Number(period_number), Number(class_id)]
    );
    if (conflict) {
      const teacherName = dbGet('SELECT name FROM teachers WHERE id = ?', [Number(replacement_teacher_id)])?.name || 'This replacement teacher';
      return res.status(409).json({
        error: `Conflict: ${teacherName} is already assigned to ${conflict.class_name} on ${day_of_week}, Period ${period_number}`
      });
    }
  }

  // Upsert
  dbRun('DELETE FROM timetable WHERE class_id=? AND day_of_week=? AND period_number=?', [Number(class_id), day_of_week, Number(period_number)]);
  dbRun('INSERT INTO timetable (class_id,day_of_week,period_number,start_time,end_time,subject,teacher_id,replacement_teacher_id,room) VALUES (?,?,?,?,?,?,?,?,?)',
    [Number(class_id), day_of_week, Number(period_number), start_time, end_time, subject, teacher_id ? Number(teacher_id) : null, replacement_teacher_id ? Number(replacement_teacher_id) : null, room]);
  dbSave();
  res.status(201).json({ success: true });
});

router.put('/:id', (req, res) => {
  const { subject, teacher_id, replacement_teacher_id, start_time, end_time, room } = req.body;
  const existing = dbGet('SELECT * FROM timetable WHERE id = ?', [Number(req.params.id)]);

  if (teacher_id && existing) {
    const conflict = dbGet(
      `SELECT t.*, c.name as class_name FROM timetable t JOIN classes c ON t.class_id = c.id
       WHERE (t.teacher_id = ? OR t.replacement_teacher_id = ?) AND t.day_of_week = ? AND t.period_number = ? AND t.id != ?`,
      [Number(teacher_id), Number(teacher_id), existing.day_of_week, existing.period_number, Number(req.params.id)]
    );
    if (conflict) {
      const tName = dbGet('SELECT name FROM teachers WHERE id = ?', [Number(teacher_id)])?.name || 'Teacher';
      return res.status(409).json({ error: `Conflict: ${tName} is already in ${conflict.class_name} at this time` });
    }
  }

  if (replacement_teacher_id && existing) {
    const conflict = dbGet(
      `SELECT t.*, c.name as class_name FROM timetable t JOIN classes c ON t.class_id = c.id
       WHERE (t.teacher_id = ? OR t.replacement_teacher_id = ?) AND t.day_of_week = ? AND t.period_number = ? AND t.id != ?`,
      [Number(replacement_teacher_id), Number(replacement_teacher_id), existing.day_of_week, existing.period_number, Number(req.params.id)]
    );
    if (conflict) {
      const tName = dbGet('SELECT name FROM teachers WHERE id = ?', [Number(replacement_teacher_id)])?.name || 'Replacement Teacher';
      return res.status(409).json({ error: `Conflict: ${tName} is already in ${conflict.class_name} at this time` });
    }
  }

  dbRun('UPDATE timetable SET subject=?,teacher_id=?,replacement_teacher_id=?,start_time=?,end_time=?,room=? WHERE id=?',
    [subject, teacher_id ? Number(teacher_id) : null, replacement_teacher_id ? Number(replacement_teacher_id) : null, start_time, end_time, room, Number(req.params.id)]);
  dbSave();
  res.json(dbGet('SELECT * FROM timetable WHERE id = ?', [Number(req.params.id)]));
});

router.delete('/:id', (req, res) => {
  dbRun('DELETE FROM timetable WHERE id = ?', [Number(req.params.id)]);
  dbSave();
  res.json({ success: true });
});

// Get teacher conflicts for a specific slot
router.get('/conflicts', (req, res) => {
  const { teacher_id, day_of_week, period_number, exclude_class } = req.query;
  if (!teacher_id || !day_of_week || !period_number) return res.json([]);
  let q = `SELECT t.*, c.name as class_name FROM timetable t JOIN classes c ON t.class_id = c.id
           WHERE (t.teacher_id = ? OR t.replacement_teacher_id = ?) AND t.day_of_week = ? AND t.period_number = ?`;
  const p = [Number(teacher_id), Number(teacher_id), day_of_week, Number(period_number)];
  if (exclude_class) { q += ' AND t.class_id != ?'; p.push(Number(exclude_class)); }
  res.json(dbAll(q, p));
});

export default router;
