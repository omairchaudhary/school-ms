import { useState, useEffect } from 'react';
import { Save, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function Grades() {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [subject, setSubject] = useState('');
  const [examType, setExamType] = useState('Mid-term');
  const [weekNum, setWeekNum] = useState('1');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({});
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  const subjects = ['Mathematics','Physics','English','Chemistry','Biology','Urdu','Computer Science','Islamiat'];
  const examTypes = ['Mid-term','Final','Weekly Test','Monthly Test'];

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data));
    api.get('/settings').then(r => setSettings(r.data));
  }, []);

  useEffect(() => {
    if (!classId) return;
    setLoading(true);
    api.get(`/classes/${classId}`).then(r => {
      setStudents(r.data.students || []);
      const g = {};
      r.data.students?.forEach(s => { g[s.id] = { marks: '', grade: '' }; });
      setGrades(g);
    }).finally(() => setLoading(false));
  }, [classId]);

  useEffect(() => {
    if (classId && subject && examType) {
      let url = `/grades?class_id=${classId}&subject=${subject}&exam_type=${examType}`;
      api.get(url).then(r => {
        const g = { ...grades };
        const filtered = examType === 'Weekly Test' ? r.data.filter(e => e.week_number === Number(weekNum)) : r.data;
        filtered.forEach(eg => { g[eg.student_id] = { marks: eg.marks_obtained, grade: eg.grade }; });
        setGrades(g);
      });
    }
  }, [classId, subject, examType, weekNum]);

  const totalMarks = examType === 'Weekly Test' ? 50 : 100;

  const calcGrade = (marks) => {
    const pct = (marks / totalMarks) * 100;
    const aPlus = settings?.grade_a_plus_min ?? 90;
    const a = settings?.grade_a_min ?? 80;
    const b = settings?.grade_b_min ?? 70;
    const c = settings?.grade_c_min ?? 60;
    if (pct >= aPlus) return 'A+';
    if (pct >= a) return 'A';
    if (pct >= b) return 'B';
    if (pct >= c) return 'C';
    return 'F';
  };

  const handleMarksChange = (sid, marks) => {
    const m = Number(marks);
    setGrades(prev => ({ ...prev, [sid]: { marks, grade: marks ? calcGrade(m) : '' } }));
  };

  const handleSave = async () => {
    if (!subject) { toast('Select a subject', 'error'); return; }
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    const gradeList = students.filter(s => grades[s.id]?.marks !== '' && grades[s.id]?.marks !== undefined).map(s => ({
      student_id: s.id, class_id: Number(classId), subject, exam_type: examType,
      marks_obtained: Number(grades[s.id].marks), total_marks: totalMarks, grade: grades[s.id].grade,
      date: now.toISOString().split('T')[0], month,
      week_number: examType === 'Weekly Test' ? Number(weekNum) : null
    }));
    if (gradeList.length === 0) { toast('No grades to save', 'warning'); return; }
    await api.post('/grades', { grades: gradeList });
    toast(`${gradeList.length} grades saved`);
  };

  const viewReport = (sid) => navigate(`/students/${sid}`);

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1>Grades & Tests</h1></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-bar" style={{ margin: 0, flexWrap:'wrap' }}>
          <select value={classId} onChange={e => setClassId(e.target.value)} style={{minWidth:160}}>
            <option value="">Select Class</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
          </select>
          <select value={subject} onChange={e => setSubject(e.target.value)} style={{minWidth:160}}>
            <option value="">Select Subject</option>
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={examType} onChange={e => setExamType(e.target.value)} style={{minWidth:150}}>
            {examTypes.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          {examType === 'Weekly Test' && (
            <select value={weekNum} onChange={e => setWeekNum(e.target.value)} style={{minWidth:120}}>
              {[1,2,3,4,5].map(w => <option key={w} value={w}>Week {w}</option>)}
            </select>
          )}
          {classId && subject && <button className="btn btn-primary" onClick={handleSave}><Save size={18} /> Save Grades</button>}
        </div>
      </div>

      <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
        {examTypes.map(e => (
          <span key={e} className={`badge badge-${e==='Weekly Test'?'info':e==='Monthly Test'?'warning':e==='Mid-term'?'primary':'success'}`}
            style={{padding:'6px 14px',fontSize:'0.85rem',cursor:'pointer',opacity:examType===e?1:0.5}} onClick={() => setExamType(e)}>
            {e} ({e==='Weekly Test'?'50':'100'} marks)
          </span>
        ))}
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : classId && subject && students.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="dt-table">
            <thead><tr><th>Roll #</th><th>Name</th><th>Marks (/{totalMarks})</th><th>Grade</th><th>Performance</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td>{s.roll_number}</td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td><input type="number" min="0" max={totalMarks} value={grades[s.id]?.marks ?? ''} onChange={e => handleMarksChange(s.id, e.target.value)} style={{width:100}} /></td>
                  <td><span className={`badge badge-${grades[s.id]?.grade?.startsWith('A')?'success':grades[s.id]?.grade==='B'?'info':grades[s.id]?.grade==='C'?'warning':'danger'}`}>{grades[s.id]?.grade || '-'}</span></td>
                  <td><button className="btn btn-sm btn-secondary" onClick={() => viewReport(s.id)}><FileText size={14} /> Profile</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
