import { useState, useEffect } from 'react';
import { Users, GraduationCap, School, ClipboardCheck, CreditCard, TrendingUp } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!stats) return <div className="empty-state"><h3>Could not load dashboard</h3></div>;

  const { counts, feeStats, attendanceChart, feeChart, recentStudents, recentFees } = stats;

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1>Dashboard</h1></div>

      <div className="stats-grid">
        <StatCard icon={Users} label="Total Students" value={counts.students} color="primary" />
        <StatCard icon={GraduationCap} label="Total Teachers" value={counts.teachers} color="info" />
        <StatCard icon={School} label="Total Classes" value={counts.classes} color="warning" />
        <StatCard icon={ClipboardCheck} label="Attendance Rate" value={`${counts.attendanceRate}%`} color="success" />
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Attendance Overview</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={attendanceChart}>
              <defs>
                <linearGradient id="gPresent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e5f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="present" stroke="#7c3aed" fillOpacity={1} fill="url(#gPresent)" name="Present" />
              <Area type="monotone" dataKey="absent" stroke="#ef4444" fillOpacity={0.1} fill="#ef4444" name="Absent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Fee Collection (Rs.)</h3>
          <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
            <div style={{ flex: 1, padding: 16, background: 'var(--success-bg)', borderRadius: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>Collected</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-heading)' }}>Rs. {(feeStats.collected || 0).toLocaleString()}</div>
            </div>
            <div style={{ flex: 1, padding: 16, background: 'var(--danger-bg)', borderRadius: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 600 }}>Pending</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-heading)' }}>Rs. {(feeStats.pending || 0).toLocaleString()}</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={feeChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e5f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => `Rs. ${Number(v).toLocaleString()}`} />
              <Bar dataKey="collected" fill="#7c3aed" radius={[6, 6, 0, 0]} name="Collected" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Recent Students</h3>
          {(recentStudents||[]).map(s => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--primary-bg)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>
                {s.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-heading)', fontSize: '0.9rem' }}>{s.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Added recently</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Recent Fee Activity</h3>
          {(recentFees||[]).map(f => (
            <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: f.status === 'Paid' ? 'var(--success-bg)' : 'var(--danger-bg)', color: f.status === 'Paid' ? 'var(--success)' : 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CreditCard size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-heading)', fontSize: '0.9rem' }}>{f.student_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rs. {Number(f.amount).toLocaleString()}</div>
              </div>
              <span className={`badge badge-${f.status === 'Paid' ? 'success' : f.status === 'Overdue' ? 'danger' : 'warning'}`}>{f.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
