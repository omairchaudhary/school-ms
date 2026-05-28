import { useState, useEffect } from 'react';
import { Save, Lock, Upload, School, Award } from 'lucide-react';
import api from '../utils/api';
import { useToast } from '../components/Toast';

export default function Settings() {
  const [settings, setSettings] = useState({ school_name:'', school_address:'', school_phone:'', school_email:'', school_logo:'', academic_year:'', grade_a_plus_min: 90, grade_a_min: 80, grade_b_min: 70, grade_c_min: 60 });
  const [passwords, setPasswords] = useState({ current_password:'', new_password:'', confirm:'' });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => { api.get('/settings').then(r => setSettings(r.data)).finally(() => setLoading(false)); }, []);

  const handleLogo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 200; canvas.height = 200;
        const ctx = canvas.getContext('2d');
        const min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width-min)/2, (img.height-min)/2, min, min, 0, 0, 200, 200);
        setSettings(s => ({...s, school_logo: canvas.toDataURL('image/png', 0.8)}));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    await api.put('/settings', settings);
    toast('Settings saved');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm) { toast('Passwords do not match', 'error'); return; }
    try {
      await api.put('/settings/password', passwords);
      toast('Password changed');
      setPasswords({ current_password:'', new_password:'', confirm:'' });
    } catch (err) { toast(err.response?.data?.error || 'Error', 'error'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1>Settings</h1></div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 20, display:'flex', alignItems:'center', gap:8 }}><School size={20} /> School Information</h3>
          <form onSubmit={saveSettings}>
            {/* School Logo */}
            <div style={{display:'flex',gap:20,marginBottom:20}}>
              <div style={{width:100,height:100,borderRadius:16,border:'2px dashed var(--border)',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',background:'var(--bg)',cursor:'pointer'}}
                onClick={() => document.getElementById('logo-input').click()}>
                {settings.school_logo ? <img src={settings.school_logo} alt="Logo" style={{width:'100%',height:'100%',objectFit:'cover'}} /> :
                  <div style={{textAlign:'center',color:'var(--text-muted)'}}><Upload size={24} /><div style={{fontSize:'0.7rem',marginTop:4}}>Logo</div></div>}
              </div>
              <input id="logo-input" type="file" accept="image/*" onChange={handleLogo} style={{display:'none'}} />
              <div style={{flex:1}}>
                <p style={{fontSize:'0.85rem',color:'var(--text-muted)',marginBottom:8}}>Upload your school logo. It will appear on printed fee receipts and report cards.</p>
                {settings.school_logo && <button type="button" className="btn btn-sm btn-secondary" onClick={() => setSettings(s => ({...s, school_logo:''}))}>Remove Logo</button>}
              </div>
            </div>

            <div className="form-group"><label>School Name</label>
              <input value={settings.school_name||''} onChange={e => setSettings({...settings, school_name: e.target.value})} /></div>
            <div className="form-group"><label>Address</label>
              <textarea value={settings.school_address||''} onChange={e => setSettings({...settings, school_address: e.target.value})} rows={2} /></div>
            <div className="form-group"><label>Phone</label>
              <input value={settings.school_phone||''} onChange={e => setSettings({...settings, school_phone: e.target.value})} placeholder="+92-XXX-XXXXXXX" /></div>
            <div className="form-group"><label>Email</label>
              <input type="email" value={settings.school_email||''} onChange={e => setSettings({...settings, school_email: e.target.value})} /></div>
            <div className="form-group"><label>Academic Year</label>
              <input value={settings.academic_year||''} onChange={e => setSettings({...settings, academic_year: e.target.value})} /></div>

            {/* Custom Grade Thresholds */}
            <h4 style={{ margin: '24px 0 12px 0', borderTop: '1px solid var(--border-light)', paddingTop: 16, display:'flex', alignItems:'center', gap:8 }}><Award size={18} /> Grading Thresholds (%)</h4>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div className="form-group"><label>A+ Grade Min %</label>
                <input type="number" min="0" max="100" value={settings.grade_a_plus_min ?? 90} onChange={e => setSettings({...settings, grade_a_plus_min: parseInt(e.target.value)})} /></div>
              <div className="form-group"><label>A Grade Min %</label>
                <input type="number" min="0" max="100" value={settings.grade_a_min ?? 80} onChange={e => setSettings({...settings, grade_a_min: parseInt(e.target.value)})} /></div>
              <div className="form-group"><label>B Grade Min %</label>
                <input type="number" min="0" max="100" value={settings.grade_b_min ?? 70} onChange={e => setSettings({...settings, grade_b_min: parseInt(e.target.value)})} /></div>
              <div className="form-group"><label>C Grade Min %</label>
                <input type="number" min="0" max="100" value={settings.grade_c_min ?? 60} onChange={e => setSettings({...settings, grade_c_min: parseInt(e.target.value)})} /></div>
            </div>

            <button type="submit" className="btn btn-primary"><Save size={18} /> Save Settings</button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}><Lock size={20} /> Change Password</h3>
          <form onSubmit={changePassword}>
            <div className="form-group"><label>Current Password</label>
              <input type="password" value={passwords.current_password} onChange={e => setPasswords({...passwords, current_password: e.target.value})} required /></div>
            <div className="form-group"><label>New Password</label>
              <input type="password" value={passwords.new_password} onChange={e => setPasswords({...passwords, new_password: e.target.value})} required /></div>
            <div className="form-group"><label>Confirm New Password</label>
              <input type="password" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} required /></div>
            <button type="submit" className="btn btn-primary"><Save size={18} /> Change Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
