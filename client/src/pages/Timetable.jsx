import { useState, useEffect } from 'react';
import { Plus, AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = [
  { num:1,start:'08:00',end:'08:40' }, { num:2,start:'08:45',end:'09:25' }, { num:3,start:'09:30',end:'10:10' },
  { num:4,start:'10:25',end:'11:05' }, { num:5,start:'11:10',end:'11:50' }, { num:6,start:'12:30',end:'13:10' },
  { num:7,start:'13:15',end:'13:55' }, { num:8,start:'14:00',end:'14:40' },
];

export default function Timetable() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classId, setClassId] = useState('');
  const [timetable, setTimetable] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editSlot, setEditSlot] = useState(null);
  const [form, setForm] = useState({ subject: '', teacher_id: '', replacement_teacher_id: '', start_time: '', end_time: '', room: '' });
  const [conflict, setConflict] = useState(null);
  const toast = useToast();

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data));
    api.get('/teachers').then(r => setTeachers(r.data));
  }, []);

  useEffect(() => {
    if (classId) api.get(`/timetable?class_id=${classId}`).then(r => setTimetable(r.data));
  }, [classId]);

  const getSlot = (day, period) => timetable.find(t => t.day_of_week === day && t.period_number === period);

  const handleEdit = (day, period) => {
    const slot = getSlot(day, period.num);
    setEditSlot({ day, period });
    setForm({
      subject: slot?.subject || '',
      teacher_id: slot?.teacher_id || '',
      replacement_teacher_id: slot?.replacement_teacher_id || '',
      start_time: slot?.start_time || period.start,
      end_time: slot?.end_time || period.end,
      room: slot?.room || ''
    });
    setConflict(null);
    setShowModal(true);
  };

  // Check conflict when teacher changes
  const checkConflict = async (teacherId, isReplacement = false) => {
    if (isReplacement) {
      setForm(f => ({...f, replacement_teacher_id: teacherId}));
    } else {
      setForm(f => ({...f, teacher_id: teacherId}));
    }
    if (!teacherId || !editSlot) { setConflict(null); return; }
    try {
      const r = await api.get(`/timetable/conflicts?teacher_id=${teacherId}&day_of_week=${editSlot.day}&period_number=${editSlot.period.num}&exclude_class=${classId}`);
      if (r.data.length > 0) {
        const tName = teachers.find(t => t.id === Number(teacherId))?.name || 'Teacher';
        setConflict(`⚠️ ${tName} is already assigned to ${r.data[0].class_name} on ${editSlot.day}, Period ${editSlot.period.num}`);
      } else { setConflict(null); }
    } catch (e) { setConflict(null); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/timetable', {
        class_id: Number(classId), day_of_week: editSlot.day, period_number: editSlot.period.num,
        start_time: form.start_time, end_time: form.end_time,
        subject: form.subject, teacher_id: form.teacher_id || null,
        replacement_teacher_id: form.replacement_teacher_id || null,
        room: form.room
      });
      toast('Timetable updated');
      setShowModal(false);
      api.get(`/timetable?class_id=${classId}`).then(r => setTimetable(r.data));
    } catch (err) {
      toast(err.response?.data?.error || 'Error saving', 'error');
    }
  };

  const subjectColors = {
    Mathematics:'#7c3aed', Physics:'#3b82f6', English:'#10b981', Chemistry:'#f59e0b',
    Biology:'#ef4444', Urdu:'#8b5cf6', 'Computer Science':'#06b6d4', Islamiat:'#ec4899',
    'Physical Education':'#f97316'
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1>Class Timetable</h1></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-bar" style={{ margin: 0 }}>
          <select value={classId} onChange={e => setClassId(e.target.value)} style={{minWidth:200}}>
            <option value="">Select Class</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
          </select>
        </div>
      </div>

      {classId && (
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table style={{width:'100%',borderCollapse:'collapse',minWidth:950}}>
            <thead>
              <tr>
                <th style={{padding:12,background:'var(--bg)',borderBottom:'2px solid var(--primary)',fontWeight:700,fontSize:'0.8rem',textTransform:'uppercase',color:'var(--primary)',letterSpacing:0.5,width:100}}>Period</th>
                {DAYS.map(d => (
                  <th key={d} style={{padding:12,background:'var(--bg)',borderBottom:'2px solid var(--primary)',fontWeight:700,fontSize:'0.8rem',textTransform:'uppercase',color:'var(--primary)',letterSpacing:0.5}}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERIODS.map((p,pi) => (
                <tr key={p.num}>
                  <td style={{padding:8,borderBottom:'1px solid var(--border-light)',background: pi===3 ? '#fef3c7' : pi===5 ? '#fef3c7' : 'transparent'}}>
                    <div style={{fontWeight:700,color:'var(--text-heading)',fontSize:'0.9rem'}}>
                      {pi === 3 ? '☕ Break' : pi === 5 ? '🍽️ Lunch' : `P-${p.num}`}
                    </div>
                    <div style={{fontSize:'0.7rem',color:'var(--text-muted)'}}>{p.start} - {p.end}</div>
                  </td>
                  {DAYS.map(d => {
                    const slot = getSlot(d, p.num);
                    const color = slot ? (subjectColors[slot.subject] || '#7c3aed') : 'transparent';
                    return (
                      <td key={d} style={{padding:4,borderBottom:'1px solid var(--border-light)'}}>
                        <div onClick={() => handleEdit(d, p)}
                          style={{
                            padding:8,borderRadius:10,cursor:'pointer',minHeight:65,
                            background:slot ? `${color}12` : 'var(--bg)',
                            border:`1.5px solid ${slot ? `${color}35` : 'var(--border-light)'}`,
                            transition:'all 0.2s',position:'relative'
                          }}>
                          {slot ? (<>
                            <div style={{fontWeight:700,fontSize:'0.82rem',color:'var(--text-heading)'}}>{slot.subject}</div>
                            <div style={{fontSize:'0.7rem',color,marginTop:2,fontWeight:600}}>{slot.teacher_name || ''}</div>
                            {slot.replacement_teacher_name && (
                              <div style={{fontSize:'0.65rem',color:'#e11d48',marginTop:1,fontWeight:600,display:'flex',alignItems:'center',gap:2}}>
                                <RefreshCw size={10} /> Sub: {slot.replacement_teacher_name}
                              </div>
                            )}
                            {(slot.start_time !== p.start || slot.end_time !== p.end) && (
                              <div style={{fontSize:'0.6rem',color:'var(--text-muted)',marginTop:1}}>
                                ⏰ {slot.start_time} - {slot.end_time}
                              </div>
                            )}
                          </>) : (
                            <div style={{color:'var(--text-muted)',fontSize:'0.75rem',display:'flex',alignItems:'center',justifyContent:'center',height:36,opacity:0.5}}>
                              <Plus size={12} /> Add
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={`${editSlot?.day} — Period ${editSlot?.period?.num}`} size="sm">
        <form onSubmit={handleSave}>
          {conflict && (
            <div style={{background:'#fef2f2',border:'1px solid #fca5a5',borderRadius:8,padding:12,marginBottom:16,display:'flex',gap:8,alignItems:'flex-start'}}>
              <AlertTriangle size={18} color="#ef4444" style={{flexShrink:0,marginTop:2}} />
              <span style={{fontSize:'0.85rem',color:'#991b1b'}}>{conflict}</span>
            </div>
          )}
          <div className="form-group"><label>Subject *</label>
            <select value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required>
              <option value="">Select Subject</option>
              {['Mathematics','Physics','English','Chemistry','Biology','Urdu','Computer Science','Islamiat','Physical Education'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Regular Teacher</label>
            <select value={form.teacher_id} onChange={e => checkConflict(e.target.value, false)}>
              <option value="">Select Teacher</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
            </select>
          </div>
          <div className="form-group"><label>Replacement Teacher (Optional - If regular is absent)</label>
            <select value={form.replacement_teacher_id} onChange={e => checkConflict(e.target.value, true)}>
              <option value="">Select Replacement Teacher</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
            </select>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:16}}>
            <div className="form-group"><label>Start Time *</label>
              <input type="time" value={form.start_time} onChange={e => setForm({...form, start_time: e.target.value})} required /></div>
            <div className="form-group"><label>End Time *</label>
              <input type="time" value={form.end_time} onChange={e => setForm({...form, end_time: e.target.value})} required /></div>
          </div>
          <div className="form-group"><label>Room / Lab</label>
            <input value={form.room} onChange={e => setForm({...form, room: e.target.value})} placeholder="e.g. Lab 1, Room 101" /></div>
          <div style={{display:'flex',gap:12,justifyContent:'flex-end'}}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={!!conflict}>Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
