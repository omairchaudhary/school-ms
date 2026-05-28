import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import api from '../utils/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

const emptyForm = { name:'', section:'A', teacher_id:'', room_number:'', capacity:40, academic_year:'2025-2026' };

export default function Classes() {
  const [data, setData] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const toast = useToast();

  const load = () => { api.get('/classes').then(r => setData(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); api.get('/teachers').then(r => setTeachers(r.data)); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/classes/${editId}`, form); toast('Class updated'); }
      else { await api.post('/classes', form); toast('Class added'); }
      setShowModal(false); setForm(emptyForm); setEditId(null); load();
    } catch (err) { toast(err.response?.data?.error || 'Error', 'error'); }
  };

  const columns = [
    { key: 'name', label: 'Class' },
    { key: 'section', label: 'Section' },
    { key: 'teacher_name', label: 'Class Teacher', render: v => v || '-' },
    { key: 'room_number', label: 'Room' },
    { key: 'student_count', label: 'Students', render: v => <span className="badge badge-primary">{v}</span> },
    { key: 'capacity', label: 'Capacity' },
  ];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Classes</h1>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setEditId(null); setShowModal(true); }}><Plus size={18} /> Add Class</button>
      </div>

      <DataTable columns={columns} data={data} onEdit={r => { setForm(r); setEditId(r.id); setShowModal(true); }} onDelete={r => setDeleteItem(r)} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Class' : 'Add Class'}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
            <div className="form-group"><label>Section</label><input value={form.section||''} onChange={e => setForm({...form, section: e.target.value})} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Class Teacher</label>
              <select value={form.teacher_id||''} onChange={e => setForm({...form, teacher_id: e.target.value || null})}>
                <option value="">Select Teacher</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
              </select>
            </div>
            <div className="form-group"><label>Room</label><input value={form.room_number||''} onChange={e => setForm({...form, room_number: e.target.value})} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Capacity</label><input type="number" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} /></div>
            <div className="form-group"><label>Academic Year</label><input value={form.academic_year||''} onChange={e => setForm({...form, academic_year: e.target.value})} /></div>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add'} Class</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteItem} onClose={() => setDeleteItem(null)}
        onConfirm={async () => { await api.delete(`/classes/${deleteItem.id}`); toast('Class deleted'); setDeleteItem(null); load(); }}
        message={`Delete class "${deleteItem?.name}"?`} />
    </div>
  );
}
