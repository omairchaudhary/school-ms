import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import api from '../utils/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

const emptyForm = { name:'', email:'', phone:'', cnic:'', address:'', gender:'Male', subject:'', qualification:'', join_date:'', salary:'' };

export default function Teachers() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const toast = useToast();

  const load = () => { api.get('/teachers').then(r => setData(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/teachers/${editId}`, form); toast('Teacher updated'); }
      else { await api.post('/teachers', form); toast('Teacher added'); }
      setShowModal(false); setForm(emptyForm); setEditId(null); load();
    } catch (err) { toast(err.response?.data?.error || 'Error', 'error'); }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'subject', label: 'Subject' },
    { key: 'cnic', label: 'CNIC' },
    { key: 'phone', label: 'Phone' },
    { key: 'qualification', label: 'Qualification' },
    { key: 'salary', label: 'Salary (Rs.)', render: v => `Rs. ${Number(v||0).toLocaleString()}` },
    { key: 'status', label: 'Status', render: v => <span className={`badge badge-${v==='Active'?'success':'warning'}`}>{v}</span> },
  ];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Teachers</h1>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setEditId(null); setShowModal(true); }}><Plus size={18} /> Add Teacher</button>
      </div>

      <DataTable columns={columns} data={data} onEdit={r => { setForm(r); setEditId(r.id); setShowModal(true); }} onDelete={r => setDeleteItem(r)} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Teacher' : 'Add Teacher'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
            <div className="form-group"><label>CNIC</label><input value={form.cnic||''} onChange={e => setForm({...form, cnic: e.target.value})} placeholder="XXXXX-XXXXXXX-X" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Email</label><input type="email" value={form.email||''} onChange={e => setForm({...form, email: e.target.value})} /></div>
            <div className="form-group"><label>Phone</label><input value={form.phone||''} onChange={e => setForm({...form, phone: e.target.value})} placeholder="03XX-XXXXXXX" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Gender</label>
              <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}><option>Male</option><option>Female</option></select>
            </div>
            <div className="form-group"><label>Subject</label>
              <select value={form.subject||''} onChange={e => setForm({...form, subject: e.target.value})}>
                <option value="">Select</option>
                {['Mathematics','Physics','English','Chemistry','Biology','Urdu','Computer Science','Islamiat','Physical Education'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Qualification</label><input value={form.qualification||''} onChange={e => setForm({...form, qualification: e.target.value})} /></div>
            <div className="form-group"><label>Salary (Rs.)</label><input type="number" value={form.salary||''} onChange={e => setForm({...form, salary: e.target.value})} placeholder="e.g. 80000" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Join Date</label><input type="date" value={form.join_date||''} onChange={e => setForm({...form, join_date: e.target.value})} /></div>
            <div className="form-group"><label>Address</label><input value={form.address||''} onChange={e => setForm({...form, address: e.target.value})} /></div>
          </div>
          <div style={{display:'flex',gap:12,justifyContent:'flex-end',marginTop:8}}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add'} Teacher</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteItem} onClose={() => setDeleteItem(null)}
        onConfirm={async () => { await api.delete(`/teachers/${deleteItem.id}`); toast('Teacher deleted'); setDeleteItem(null); load(); }}
        message={`Delete teacher "${deleteItem?.name}"?`} />
    </div>
  );
}
