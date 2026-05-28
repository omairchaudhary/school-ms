import { Router } from 'express';
import { dbAll, dbGet } from '../db.js';

const router = Router();

router.get('/stats', (req, res) => {
  const students = dbGet("SELECT COUNT(*) as count FROM students WHERE status='Active'")?.count || 0;
  const teachers = dbGet("SELECT COUNT(*) as count FROM teachers WHERE status='Active'")?.count || 0;
  const classes = dbGet('SELECT COUNT(*) as count FROM classes')?.count || 0;

  const today = new Date().toISOString().split('T')[0];
  const ta = dbGet(`SELECT COUNT(*) as total, SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) as present FROM attendance WHERE date = ?`, [today]);
  const attendanceRate = ta && ta.total > 0 ? Math.round((ta.present / ta.total) * 100) : 0;

  const feeStats = dbGet(`SELECT SUM(CASE WHEN status='Paid' THEN amount ELSE 0 END) as collected,
    SUM(CASE WHEN status IN ('Pending','Overdue') THEN amount ELSE 0 END) as pending FROM fees`) || { collected: 0, pending: 0 };

  const attendanceChart = dbAll(`SELECT date, SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) as present,
    SUM(CASE WHEN status='Absent' THEN 1 ELSE 0 END) as absent, COUNT(*) as total
    FROM attendance WHERE date >= date('now', '-14 days') GROUP BY date ORDER BY date`).slice(-7);

  const feeChart = dbAll(`SELECT strftime('%Y-%m', paid_date) as month, SUM(amount) as collected
    FROM fees WHERE status='Paid' AND paid_date IS NOT NULL GROUP BY month ORDER BY month DESC LIMIT 6`).reverse();

  const recentStudents = dbAll('SELECT id, name, created_at FROM students ORDER BY created_at DESC LIMIT 3');
  const recentFees = dbAll("SELECT f.id, s.name as student_name, f.amount, f.status, f.created_at FROM fees f JOIN students s ON f.student_id = s.id ORDER BY f.created_at DESC LIMIT 3");

  res.json({ counts: { students, teachers, classes, attendanceRate }, feeStats, attendanceChart, feeChart, recentStudents, recentFees });
});

export default router;
