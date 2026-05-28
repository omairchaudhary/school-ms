import { useState, useEffect } from 'react';
import { Plus, Camera, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

const emptyForm = { name:'',photo:'',bform_cnic:'',date_of_birth:'',gender:'Male',blood_group:'',religion:'Islam',phone:'',email:'',address:'',
  class_id:'',roll_number:'',admission_date:'',father_name:'',father_cnic:'',father_phone:'',father_occupation:'',
  mother_name:'',mother_cnic:'',mother_phone:'',guardian_name:'',guardian_cnic:'',guardian_phone:'',guardian_relation:'Father' };

export default function Students() {
  const [data, setData] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [tab, setTab] = useState('personal');
  const toast = useToast();
  const navigate = useNavigate();

  const load = () => { api.get('/students').then(r => setData(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); api.get('/classes').then(r => setClasses(r.data)); }, []);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 200;
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');
        const min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width-min)/2, (img.height-min)/2, min, min, 0, 0, size, size);
        setForm(f => ({...f, photo: canvas.toDataURL('image/jpeg', 0.7)}));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/students/${editId}`, form); toast('Student updated'); }
      else { await api.post('/students', form); toast('Student added'); }
      setShowModal(false); setForm(emptyForm); setEditId(null); setTab('personal'); load();
    } catch (err) { toast(err.response?.data?.error || 'Error', 'error'); }
  };

  const handleEdit = (row) => { setForm(row); setEditId(row.id); setTab('personal'); setShowModal(true); };

  const columns = [
    { key: 'photo', label: '', render: (v) => (
      <div style={{width:36,height:36,borderRadius:8,background:'var(--primary-bg)',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
        {v ? <img src={v} alt="" style={{width:36,height:36,objectFit:'cover'}} /> : <span style={{color:'var(--primary)',fontWeight:700,fontSize:'0.85rem'}}>📷</span>}
      </div>
    ), sortable: false },
    { key: 'name', label: 'Student Name' },
    { key: 'roll_number', label: 'Roll #' },
    { key: 'class_name', label: 'Class', render: (v,r) => v ? `${v} - ${r.class_section}` : '-' },
    { key: 'father_name', label: 'Father Name' },
    { key: 'father_phone', label: 'Contact' },
    { key: 'bform_cnic', label: 'B-Form/CNIC' },
    { key: 'status', label: 'Status', render: v => <span className={`badge badge-${v==='Active'?'success':'warning'}`}>{v}</span> },
  ];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const formTabs = [
    { id:'personal', label:'Personal Info' }, { id:'parent', label:'Father / Mother' },
    { id:'guardian', label:'Guardian' }, { id:'academic', label:'Academic' }
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Students</h1>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setEditId(null); setTab('personal'); setShowModal(true); }}>
          <Plus size={18} /> New Admission
        </button>
      </div>

      <DataTable columns={columns} data={data} onEdit={handleEdit} onDelete={row => setDeleteItem(row)}
        onView={row => navigate(`/students/${row.id}`)} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Student' : 'New Student Admission'} size="lg">
        <form onSubmit={handleSubmit}>
          {/* Tab Nav */}
          <div style={{display:'flex',gap:4,marginBottom:20,background:'var(--bg)',borderRadius:10,padding:4}}>
            {formTabs.map(t => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)}
                style={{flex:1,padding:'8px 12px',borderRadius:8,fontSize:'0.85rem',fontWeight:600,border:'none',cursor:'pointer',transition:'all 0.2s',
                  background:tab===t.id?'var(--primary)':'transparent',color:tab===t.id?'white':'var(--text)'}}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Personal Info Tab */}
          {tab === 'personal' && (<>
            <div style={{display:'flex',gap:24,marginBottom:20}}>
              <div style={{textAlign:'center'}}>
                <div style={{width:120,height:120,borderRadius:16,border:'2px dashed var(--border)',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',background:'var(--bg)',cursor:'pointer',position:'relative'}}
                  onClick={() => document.getElementById('photo-input').click()}>
                  {form.photo ? <img src={form.photo} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> :
                    <div style={{textAlign:'center',color:'var(--text-muted)'}}><Camera size={28} /><div style={{fontSize:'0.7rem',marginTop:4}}>Upload Photo</div></div>}
                </div>
                <input id="photo-input" type="file" accept="image/*" onChange={handlePhoto} style={{display:'none'}} />
              </div>
              <div style={{flex:1}}>
                <div className="form-row">
                  <div className="form-group"><label>Student Name *</label><input value={form.name} onChange={e => setForm({...form, name:e.target.value})} required placeholder="Full name" /></div>
                  <div className="form-group"><label>B-Form / CNIC No.</label><input value={form.bform_cnic||''} onChange={e => setForm({...form, bform_cnic:e.target.value})} placeholder="XXXXX-XXXXXXX-X" /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Date of Birth</label><input type="date" value={form.date_of_birth||''} onChange={e => setForm({...form, date_of_birth:e.target.value})} /></div>
                  <div className="form-group"><label>Gender</label>
                    <select value={form.gender} onChange={e => setForm({...form, gender:e.target.value})}><option>Male</option><option>Female</option></select>
                  </div>
                </div>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Blood Group</label>
                <select value={form.blood_group||''} onChange={e => setForm({...form, blood_group:e.target.value})}>
                  <option value="">Select</option>{['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Religion</label>
                <select value={form.religion||''} onChange={e => setForm({...form, religion:e.target.value})}>
                  <option>Islam</option><option>Christianity</option><option>Hinduism</option><option>Other</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Phone</label><input value={form.phone||''} onChange={e => setForm({...form, phone:e.target.value})} placeholder="03XX-XXXXXXX" /></div>
              <div className="form-group"><label>Email</label><input type="email" value={form.email||''} onChange={e => setForm({...form, email:e.target.value})} /></div>
            </div>
            <div className="form-group"><label>Address</label><textarea value={form.address||''} onChange={e => setForm({...form, address:e.target.value})} rows={2} placeholder="Full address" /></div>
          </>)}

          {/* Parent Info Tab */}
          {tab === 'parent' && (<>
            <h4 style={{color:'var(--primary)',marginBottom:16,fontSize:'1rem'}}>👨 Father's Information</h4>
            <div className="form-row">
              <div className="form-group"><label>Father's Name *</label><input value={form.father_name||''} onChange={e => setForm({...form, father_name:e.target.value})} placeholder="Full name" /></div>
              <div className="form-group"><label>Father's CNIC</label><input value={form.father_cnic||''} onChange={e => setForm({...form, father_cnic:e.target.value})} placeholder="XXXXX-XXXXXXX-X" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Father's Phone</label><input value={form.father_phone||''} onChange={e => setForm({...form, father_phone:e.target.value})} placeholder="03XX-XXXXXXX" /></div>
              <div className="form-group"><label>Occupation</label><input value={form.father_occupation||''} onChange={e => setForm({...form, father_occupation:e.target.value})} placeholder="e.g. Business, Govt. Service" /></div>
            </div>
            <h4 style={{color:'var(--primary)',marginBottom:16,marginTop:24,fontSize:'1rem'}}>👩 Mother's Information</h4>
            <div className="form-row">
              <div className="form-group"><label>Mother's Name</label><input value={form.mother_name||''} onChange={e => setForm({...form, mother_name:e.target.value})} placeholder="Full name" /></div>
              <div className="form-group"><label>Mother's CNIC</label><input value={form.mother_cnic||''} onChange={e => setForm({...form, mother_cnic:e.target.value})} placeholder="XXXXX-XXXXXXX-X" /></div>
            </div>
            <div className="form-group"><label>Mother's Phone</label><input value={form.mother_phone||''} onChange={e => setForm({...form, mother_phone:e.target.value})} placeholder="03XX-XXXXXXX" style={{maxWidth:'calc(50% - 8px)'}} /></div>
          </>)}

          {/* Guardian Tab */}
          {tab === 'guardian' && (<>
            <h4 style={{color:'var(--primary)',marginBottom:16,fontSize:'1rem'}}>🛡️ Guardian Information</h4>
            <div className="form-row">
              <div className="form-group"><label>Guardian Name</label><input value={form.guardian_name||''} onChange={e => setForm({...form, guardian_name:e.target.value})} /></div>
              <div className="form-group"><label>Relation</label>
                <select value={form.guardian_relation||''} onChange={e => setForm({...form, guardian_relation:e.target.value})}>
                  <option>Father</option><option>Mother</option><option>Uncle</option><option>Aunt</option><option>Grandfather</option><option>Other</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Guardian CNIC</label><input value={form.guardian_cnic||''} onChange={e => setForm({...form, guardian_cnic:e.target.value})} placeholder="XXXXX-XXXXXXX-X" /></div>
              <div className="form-group"><label>Guardian Phone</label><input value={form.guardian_phone||''} onChange={e => setForm({...form, guardian_phone:e.target.value})} placeholder="03XX-XXXXXXX" /></div>
            </div>
          </>)}

          {/* Academic Tab */}
          {tab === 'academic' && (<>
            <div className="form-row">
              <div className="form-group"><label>Class</label>
                <select value={form.class_id||''} onChange={e => setForm({...form, class_id:e.target.value})}>
                  <option value="">Select Class</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Roll Number</label><input value={form.roll_number||''} onChange={e => setForm({...form, roll_number:e.target.value})} /></div>
            </div>
            <div className="form-group"><label>Admission Date</label><input type="date" value={form.admission_date||''} onChange={e => setForm({...form, admission_date:e.target.value})} style={{maxWidth:'calc(50% - 8px)'}} /></div>
          </>)}

          <div style={{display:'flex',gap:12,justifyContent:'flex-end',marginTop:20,paddingTop:16,borderTop:'1px solid var(--border-light)'}}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Admit'} Student</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteItem} onClose={() => setDeleteItem(null)}
        onConfirm={async () => { await api.delete(`/students/${deleteItem.id}`); toast('Student deleted'); setDeleteItem(null); load(); }}
        message={`Delete student "${deleteItem?.name}"? All related records will be removed.`} />
    </div>
  );
}
