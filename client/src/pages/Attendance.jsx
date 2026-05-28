import { useState, useEffect } from 'react';
import { Save, Check, X as XIcon, Clock } from 'lucide-react';
import api from '../utils/api';
import { useToast } from '../components/Toast';

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const toast = useToast();

  useEffect(() => { api.get('/classes').then(r => setClasses(r.data)); }, []);

  useEffect(() => {
    if (!classId) return;
    setLoading(true);
    Promise.all([
      api.get(`/classes/${classId}`),
      api.get(`/attendance?class_id=${classId}&date=${date}`)
    ]).then(([classRes, attRes]) => {
      setStudents(classRes.data.students || []);
      const recs = {};
      attRes.data.forEach(a => { recs[a.student_id] = a.status; });
      // Default to Present for unmarked
      classRes.data.students?.forEach(s => { if (!recs[s.id]) recs[s.id] = 'Present'; });
      setRecords(recs);
    }).finally(() => setLoading(false));

    api.get(`/attendance/stats?class_id=${classId}`).then(r => setStats(r.data.stats));
  }, [classId, date]);

  const handleSave = async () => {
    const recs = students.map(s => ({ student_id: s.id, status: records[s.id] || 'Present' }));
    await api.post('/attendance/mark', { class_id: Number(classId), date, records: recs });
    toast('Attendance saved');
  };

  const setStatus = (studentId, status) => { setRecords(prev => ({ ...prev, [studentId]: status })); };

  const statusColors = { Present: 'var(--success)', Absent: 'var(--danger)', Late: 'var(--warning)', Excused: 'var(--info)' };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1>Attendance</h1></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-bar" style={{ margin: 0 }}>
          <select value={classId} onChange={e => setClassId(e.target.value)} style={{ minWidth: 200 }}>
            <option value="">Select Class</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
          </select>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: 'auto' }} />
          {classId && <button className="btn btn-primary" onClick={handleSave}><Save size={18} /> Save Attendance</button>}
        </div>
      </div>

      {stats && classId && (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
          {[['Total', stats.total, 'var(--primary)'], ['Present', stats.present, 'var(--success)'], ['Absent', stats.absent, 'var(--danger)'], ['Late', stats.late, 'var(--warning)']].map(([label, val, color]) => (
            <div key={label} className="card" style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color }}>{val || 0}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {loading ? <div className="loading"><div className="spinner" /></div> : classId && students.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="dt-table">
            <thead><tr><th>Roll #</th><th>Name</th><th>Status</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td>{s.roll_number}</td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {['Present', 'Absent', 'Late', 'Excused'].map(st => (
                        <button key={st} onClick={() => setStatus(s.id, st)}
                          style={{
                            padding: '6px 14px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 600,
                            background: records[s.id] === st ? statusColors[st] : 'var(--bg)',
                            color: records[s.id] === st ? 'white' : 'var(--text)',
                            border: `1.5px solid ${records[s.id] === st ? statusColors[st] : 'var(--border)'}`,
                            transition: 'all 0.2s'
                          }}>
                          {st === 'Present' && <Check size={14} style={{ marginRight: 4 }} />}
                          {st === 'Absent' && <XIcon size={14} style={{ marginRight: 4 }} />}
                          {st === 'Late' && <Clock size={14} style={{ marginRight: 4 }} />}
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
