import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, User, Printer } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import api from '../utils/api';

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    api.get(`/students/${id}/performance`).then(r => setData(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!data) return <div className="empty-state"><h3>Student not found</h3></div>;

  const { student, grades, subjectAvg, monthlyTrend, weeklyTrend, overallPercentage, attStats } = data;
  const attRate = attStats?.total > 0 ? Math.round((attStats.present / attStats.total) * 100) : 0;

  // Build radar data for subject performance
  const subjectRadar = {};
  subjectAvg.forEach(s => {
    if (!subjectRadar[s.subject]) subjectRadar[s.subject] = { subject: s.subject };
    subjectRadar[s.subject][s.exam_type] = Math.round((s.avg_marks / s.avg_total) * 100);
  });
  const radarData = Object.values(subjectRadar);

  // Weekly test trend
  const weeklyData = {};
  weeklyTrend.forEach(w => {
    const key = `Week ${w.week_number}`;
    if (!weeklyData[key]) weeklyData[key] = { week: key };
    weeklyData[key][w.subject] = Math.round((w.marks_obtained / w.total_marks) * 100);
  });
  const weeklyChartData = Object.values(weeklyData);

  const tabs = ['overview','grades','attendance','print'];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <button className="btn-icon" onClick={() => navigate('/students')}><ArrowLeft size={18} /></button>
          <h1>Student Profile</h1>
        </div>
      </div>

      {/* Student Info Card */}
      <div className="card" style={{marginBottom:24,padding:0,overflow:'hidden'}}>
        <div style={{background:'linear-gradient(135deg, var(--primary), var(--primary-dark))',padding:'24px 28px',color:'white',display:'flex',gap:20,alignItems:'center'}}>
          <div style={{width:90,height:90,borderRadius:16,border:'3px solid rgba(255,255,255,0.4)',overflow:'hidden',background:'rgba(255,255,255,0.2)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
            {student.photo ? <img src={student.photo} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> :
              <span style={{fontSize:'2rem',fontWeight:800}}>{student.name?.charAt(0)}</span>}
          </div>
          <div style={{flex:1}}>
            <h2 style={{color:'white',margin:0,fontSize:'1.4rem'}}>{student.name}</h2>
            <div style={{opacity:0.85,fontSize:'0.9rem',marginTop:4}}>{student.class_name || 'No Class'} • Roll #{student.roll_number} • {student.gender}</div>
            <div style={{opacity:0.7,fontSize:'0.8rem',marginTop:4}}>B-Form: {student.bform_cnic || 'N/A'}</div>
          </div>
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:'2.5rem',fontWeight:900}}>{overallPercentage}%</div>
            <div style={{opacity:0.8,fontSize:'0.85rem'}}>Overall Score</div>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:0}}>
          {[
            {label:'Father',value:student.father_name,sub:student.father_phone},
            {label:'Mother',value:student.mother_name,sub:student.mother_phone},
            {label:'Guardian',value:student.guardian_name,sub:`${student.guardian_relation} • ${student.guardian_phone||''}`},
            {label:'Attendance',value:`${attRate}%`,sub:`${attStats?.present||0}/${attStats?.total||0} Present`}
          ].map((item,i) => (
            <div key={i} style={{padding:16,borderRight:i<3?'1px solid var(--border-light)':'none',borderTop:'1px solid var(--border-light)'}}>
              <div style={{fontSize:'0.75rem',color:'var(--text-muted)',fontWeight:600,textTransform:'uppercase',letterSpacing:0.5}}>{item.label}</div>
              <div style={{fontWeight:700,color:'var(--text-heading)',marginTop:4,fontSize:'0.95rem'}}>{item.value||'N/A'}</div>
              <div style={{fontSize:'0.8rem',color:'var(--text-muted)',marginTop:2}}>{item.sub||''}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:'flex',gap:4,marginBottom:20,background:'var(--bg-card)',borderRadius:12,padding:4,border:'1px solid var(--border-light)'}}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{flex:1,padding:'10px',borderRadius:8,fontSize:'0.9rem',fontWeight:600,border:'none',cursor:'pointer',
            background:tab===t?'var(--primary)':'transparent',color:tab===t?'white':'var(--text)',transition:'all 0.2s',textTransform:'capitalize'}}>
            {t === 'print' ? '🖨️ Print Report' : t}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="charts-grid">
          <div className="card">
            <h3 style={{marginBottom:16}}>Subject Performance (Radar)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" tick={{fontSize:11}} />
                <PolarRadiusAxis angle={90} domain={[0,100]} tick={{fontSize:10}} />
                <Radar name="Mid-term" dataKey="Mid-term" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.3} />
                <Radar name="Final" dataKey="Final" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3 style={{marginBottom:16}}>Monthly Progress Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{fontSize:11}} />
                <YAxis domain={[0,100]} tick={{fontSize:11}} />
                <Tooltip formatter={(v) => `${Number(v).toFixed(1)}%`} />
                <Line type="monotone" dataKey="avg_percentage" stroke="#7c3aed" strokeWidth={3} dot={{fill:'#7c3aed',r:5}} name="Avg %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {weeklyChartData.length > 0 && (
            <div className="card" style={{gridColumn:'1/-1'}}>
              <h3 style={{marginBottom:16}}>Weekly Test Performance</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={weeklyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="week" tick={{fontSize:11}} />
                  <YAxis domain={[0,100]} tick={{fontSize:11}} />
                  <Tooltip />
                  {['Mathematics','Physics','English','Chemistry'].map((s,i) => (
                    <Bar key={s} dataKey={s} fill={['#7c3aed','#3b82f6','#10b981','#f59e0b'][i]} radius={[4,4,0,0]} name={s} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Grades Tab */}
      {tab === 'grades' && (
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <table className="dt-table">
            <thead><tr><th>Subject</th><th>Exam Type</th><th>Marks</th><th>Total</th><th>%</th><th>Grade</th></tr></thead>
            <tbody>
              {grades.map(g => (
                <tr key={g.id}>
                  <td style={{fontWeight:600}}>{g.subject}</td>
                  <td><span className={`badge badge-${g.exam_type.includes('Weekly')?'info':g.exam_type.includes('Monthly')?'warning':'primary'}`}>{g.exam_type}{g.week_number ? ` #${g.week_number}`:''}</span></td>
                  <td style={{fontWeight:700}}>{g.marks_obtained}</td>
                  <td>{g.total_marks}</td>
                  <td>{((g.marks_obtained/g.total_marks)*100).toFixed(0)}%</td>
                  <td><span className={`badge badge-${g.grade?.startsWith('A')?'success':g.grade==='B'?'info':g.grade==='C'?'warning':'danger'}`}>{g.grade}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Attendance Tab */}
      {tab === 'attendance' && attStats && (
        <div className="stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
          {[['Total Days',attStats.total,'var(--primary)'],['Present',attStats.present,'var(--success)'],['Absent',attStats.absent,'var(--danger)'],['Late',attStats.late,'var(--warning)']].map(([l,v,c]) => (
            <div key={l} className="card" style={{textAlign:'center',padding:24}}>
              <div style={{fontSize:'2.5rem',fontWeight:900,color:c}}>{v||0}</div>
              <div style={{fontSize:'0.9rem',color:'var(--text-muted)',marginTop:4}}>{l}</div>
            </div>
          ))}
        </div>
      )}

      {/* Print Tab */}
      {tab === 'print' && (
        <div className="card" style={{textAlign:'center',padding:40}}>
          <Printer size={48} color="var(--primary)" style={{marginBottom:16}} />
          <h3>Print Student Report Card</h3>
          <p style={{color:'var(--text-muted)',marginBottom:20}}>Generate a professional printable report card with school header</p>
          <button className="btn btn-primary" onClick={() => navigate(`/report/student/${id}`)}>
            Open Print Preview
          </button>
        </div>
      )}
    </div>
  );
}
