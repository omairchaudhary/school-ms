import { useState, useEffect } from 'react';
import { Plus, CreditCard, DollarSign, AlertCircle, Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatCard from '../components/StatCard';
import { useToast } from '../components/Toast';

export default function Fees() {
  const [fees, setFees] = useState([]);
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payItem, setPayItem] = useState(null);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState({ student_id:'', fee_type:'Tuition Fee', amount:'', due_date:'', remarks:'', month:'' });
  const [deleteItem, setDeleteItem] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  const load = () => {
    const url = filter ? `/fees?status=${filter}` : '/fees';
    Promise.all([api.get(url), api.get('/fees/stats')]).then(([f, s]) => {
      setFees(f.data); setStats(s.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); api.get('/students').then(r => setStudents(r.data)); }, [filter]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/fees', form);
    toast('Fee record added'); setShowModal(false); setForm({ student_id:'', fee_type:'Tuition Fee', amount:'', due_date:'', remarks:'', month:'' }); load();
  };

  const handlePay = async () => {
    const receipt = `VAS-${Date.now().toString().slice(-8)}`;
    await api.put(`/fees/${payItem.id}`, {
      status: 'Paid', paid_date: new Date().toISOString().split('T')[0],
      payment_method: 'Cash', receipt_number: receipt, amount: payItem.amount
    });
    toast('Payment recorded'); setShowPayModal(false); setPayItem(null); load();
  };

  const columns = [
    { key: 'student_name', label: 'Student' },
    { key: 'father_name', label: "Father's Name" },
    { key: 'class_name', label: 'Class' },
    { key: 'fee_type', label: 'Type' },
    { key: 'month', label: 'Month' },
    { key: 'amount', label: 'Amount (Rs.)', render: v => <strong>Rs. {Number(v).toLocaleString()}</strong> },
    { key: 'due_date', label: 'Due Date' },
    { key: 'status', label: 'Status', render: v => (
      <span className={`badge badge-${v==='Paid'?'success':v==='Overdue'?'danger':'warning'}`}>{v}</span>
    )},
    { key: 'receipt_number', label: 'Receipt', render: (v, row) => v ?
      <button className="btn btn-sm btn-secondary" style={{padding:'2px 8px',fontSize:'0.75rem'}} onClick={() => navigate(`/report/fee/${row.id}`)}>
        <Printer size={12} /> {v}
      </button> : '-'
    },
  ];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Fee Collection</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Add Fee</button>
      </div>

      {stats && (
        <div className="stats-grid">
          <StatCard icon={DollarSign} label="Total Collected" value={`Rs. ${(stats.collected||0).toLocaleString()}`} color="success" />
          <StatCard icon={CreditCard} label="Pending" value={`Rs. ${(stats.pending||0).toLocaleString()}`} color="warning" />
          <StatCard icon={AlertCircle} label="Overdue" value={`Rs. ${(stats.overdue||0).toLocaleString()}`} color="danger" />
        </div>
      )}

      <div className="filter-bar">
        {['', 'Paid', 'Pending', 'Overdue'].map(f => (
          <button key={f} className={`btn btn-sm ${filter===f?'btn-primary':'btn-secondary'}`}
            onClick={() => setFilter(f)}>{f||'All'}</button>
        ))}
      </div>

      <DataTable columns={columns} data={fees}
        onEdit={row => { if (row.status !== 'Paid') { setPayItem(row); setShowPayModal(true); } }}
        onDelete={row => setDeleteItem(row)} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Fee Record">
        <form onSubmit={handleAdd}>
          <div className="form-group"><label>Student</label>
            <select value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} required>
              <option value="">Select Student</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class_name || 'No class'})</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Fee Type</label>
              <select value={form.fee_type} onChange={e => setForm({...form, fee_type: e.target.value})}>
                <option>Tuition Fee</option><option>Lab Fee</option><option>Library Fee</option><option>Exam Fee</option><option>Transport</option><option>Other</option>
              </select>
            </div>
            <div className="form-group"><label>Amount (Rs.)</label><input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required placeholder="e.g. 6000" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Due Date</label><input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} required /></div>
            <div className="form-group"><label>Month</label><input type="month" value={form.month} onChange={e => setForm({...form, month: e.target.value})} /></div>
          </div>
          <div className="form-group"><label>Remarks</label><textarea value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} rows={2} /></div>
          <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Fee</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showPayModal} onClose={() => setShowPayModal(false)} title="Record Payment" size="sm">
        {payItem && (
          <div style={{textAlign:'center'}}>
            <p style={{marginBottom:8}}><strong>{payItem.student_name}</strong></p>
            <p style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>Father: {payItem.father_name}</p>
            <p style={{fontSize:'2.5rem',fontWeight:900,color:'var(--primary)',margin:'16px 0'}}>Rs. {Number(payItem.amount).toLocaleString()}</p>
            <p style={{color:'var(--text-muted)',marginBottom:24}}>{payItem.fee_type} • {payItem.month || payItem.due_date}</p>
            <div style={{display:'flex',gap:12,justifyContent:'center'}}>
              <button className="btn btn-secondary" onClick={() => setShowPayModal(false)}>Cancel</button>
              <button className="btn btn-success" onClick={handlePay}>✅ Mark as Paid</button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={!!deleteItem} onClose={() => setDeleteItem(null)}
        onConfirm={async () => { await api.delete(`/fees/${deleteItem.id}`); toast('Fee deleted'); setDeleteItem(null); load(); }}
        message="Delete this fee record?" />
    </div>
  );
}
