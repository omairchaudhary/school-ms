import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './PrintReport.css';

export default function PrintReport() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (type === 'student') {
      Promise.all([api.get(`/grades/report/${id}`), api.get(`/students/${id}/performance`)]).then(([rpt, perf]) => {
        setData({ ...rpt.data, ...perf.data });
      }).finally(() => setLoading(false));
    } else if (type === 'fee') {
      api.get(`/fees/receipt/${id}`).then(r => setData(r.data)).finally(() => setLoading(false));
    }
  }, [type, id]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!data) return <div className="empty-state"><h3>Not found</h3></div>;

  const handlePrint = () => window.print();

  if (type === 'fee') {
    const { fee, settings } = data;
    return (
      <div className="print-page">
        <div className="no-print" style={{display:'flex',gap:12,marginBottom:20,padding:'12px 24px',background:'var(--bg-card)',boxShadow:'var(--shadow)',borderRadius:8}}>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Back</button>
          <button className="btn btn-primary" onClick={handlePrint}>🖨️ Print Receipt</button>
        </div>
        <div className="print-container receipt">
          <div className="school-header">
            {settings?.school_logo ? (
              <img src={settings.school_logo} alt="Logo" style={{width:70,height:70,borderRadius:12,objectFit:'cover'}} />
            ) : (
              <div className="school-logo-placeholder">🏫</div>
            )}
            <div>
              <h1>{settings?.school_name || 'The Violet Academy'}</h1>
              <p>{settings?.school_address}</p>
              <p>📞 {settings?.school_phone} | ✉️ {settings?.school_email}</p>
            </div>
          </div>
          <div className="receipt-title">FEE RECEIPT</div>
          <div className="receipt-meta">
            <div><strong>Receipt No:</strong> {fee.receipt_number || 'N/A'}</div>
            <div><strong>Date:</strong> {fee.paid_date || fee.due_date}</div>
          </div>
          <table className="print-table">
            <tbody>
              <tr><td className="label-cell">Student Name</td><td>{fee.student_name}</td></tr>
              <tr><td className="label-cell">Father's Name</td><td>{fee.father_name || 'N/A'}</td></tr>
              <tr><td className="label-cell">Class</td><td>{fee.class_name} - {fee.class_section}</td></tr>
              <tr><td className="label-cell">Roll Number</td><td>{fee.roll_number}</td></tr>
              <tr><td className="label-cell">B-Form/CNIC</td><td>{fee.bform_cnic || 'N/A'}</td></tr>
            </tbody>
          </table>
          <table className="print-table fee-detail" style={{marginTop:20}}>
            <thead><tr><th>Fee Type</th><th>Month</th><th>Amount (Rs.)</th><th>Status</th></tr></thead>
            <tbody>
              <tr>
                <td>{fee.fee_type}</td>
                <td>{fee.month || '-'}</td>
                <td style={{fontWeight:800,fontSize:'1.1rem'}}>Rs. {Number(fee.amount).toLocaleString()}</td>
                <td><strong style={{color:fee.status==='Paid'?'#10b981':'#ef4444'}}>{fee.status}</strong></td>
              </tr>
            </tbody>
            <tfoot><tr><td colSpan={2} style={{textAlign:'right',fontWeight:700}}>Total</td><td colSpan={2} style={{fontWeight:900,fontSize:'1.2rem'}}>Rs. {Number(fee.amount).toLocaleString()}</td></tr></tfoot>
          </table>
          {fee.payment_method && <p style={{marginTop:12,fontSize:'0.9rem'}}>Payment Method: <strong>{fee.payment_method}</strong></p>}
          <div className="receipt-footer">
            <div className="sign-box"><div className="sign-line"></div><p>Accountant</p></div>
            <div className="sign-box"><div className="sign-line"></div><p>Principal</p></div>
          </div>
          <p className="print-note">This is a computer-generated receipt. • {settings?.school_name} • {settings?.academic_year}</p>
        </div>
      </div>
    );
  }

  // Student Report Card
  const { student, percentage, byExamType, settings, attStats } = data;
  const attRate = attStats?.total > 0 ? Math.round((attStats.present/attStats.total)*100) : 0;

  const getOverallGrade = (pct) => {
    const p = Number(pct);
    const aPlus = settings?.grade_a_plus_min ?? 90;
    const a = settings?.grade_a_min ?? 80;
    const b = settings?.grade_b_min ?? 70;
    const c = settings?.grade_c_min ?? 60;
    if (p >= aPlus) return 'A+';
    if (p >= a) return 'A';
    if (p >= b) return 'B';
    if (p >= c) return 'C';
    return 'F';
  };

  return (
    <div className="print-page">
      <div className="no-print" style={{display:'flex',gap:12,marginBottom:20,padding:'12px 24px',background:'var(--bg-card)',boxShadow:'var(--shadow)',borderRadius:8}}>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Back</button>
        <button className="btn btn-primary" onClick={handlePrint}>🖨️ Print Report Card</button>
      </div>
      <div className="print-container report-card">
        <div className="school-header">
          {settings?.school_logo ? (
            <img src={settings.school_logo} alt="Logo" style={{width:70,height:70,borderRadius:12,objectFit:'cover'}} />
          ) : (
            <div className="school-logo-placeholder">🏫</div>
          )}
          <div>
            <h1>{settings?.school_name || 'The Violet Academy'}</h1>
            <p>{settings?.school_address}</p>
            <p>📞 {settings?.school_phone} | ✉️ {settings?.school_email}</p>
          </div>
        </div>
        <div className="receipt-title">STUDENT REPORT CARD</div>
        <div className="receipt-meta">
          <div><strong>Academic Year:</strong> {settings?.academic_year || '2025-2026'}</div>
          <div><strong>Date:</strong> {new Date().toLocaleDateString('en-PK')}</div>
        </div>

        <div className="student-info-grid">
          <table className="print-table">
            <tbody>
              <tr><td className="label-cell">Student Name</td><td><strong>{student.name}</strong></td></tr>
              <tr><td className="label-cell">Father's Name</td><td>{student.father_name||'N/A'}</td></tr>
              <tr><td className="label-cell">Class</td><td>{student.class_name}</td></tr>
              <tr><td className="label-cell">Roll No.</td><td>{student.roll_number}</td></tr>
            </tbody>
          </table>
          <table className="print-table">
            <tbody>
              <tr><td className="label-cell">B-Form/CNIC</td><td>{student.bform_cnic||'N/A'}</td></tr>
              <tr><td className="label-cell">Date of Birth</td><td>{student.date_of_birth||'N/A'}</td></tr>
              <tr><td className="label-cell">Gender</td><td>{student.gender}</td></tr>
              <tr><td className="label-cell">Attendance</td><td>{attRate}% ({attStats?.present||0}/{attStats?.total||0})</td></tr>
            </tbody>
          </table>
        </div>

        {/* Group grades by exam type */}
        {Object.entries(byExamType || {}).map(([examType, gList]) => (
          <div key={examType} style={{marginTop:20}}>
            <h3 style={{fontSize:'1rem',marginBottom:8,color:'#1e1b4b',borderBottom:'2px solid #7c3aed',paddingBottom:4,display:'inline-block'}}>{examType}</h3>
            <table className="print-table grade-table">
              <thead><tr><th>Subject</th><th>Marks Obtained</th><th>Total Marks</th><th>Percentage</th><th>Grade</th></tr></thead>
              <tbody>
                {gList.map(g => (
                  <tr key={g.id}>
                    <td>{g.subject}</td>
                    <td style={{textAlign:'center',fontWeight:700}}>{g.marks_obtained}</td>
                    <td style={{textAlign:'center'}}>{g.total_marks}</td>
                    <td style={{textAlign:'center'}}>{((g.marks_obtained/g.total_marks)*100).toFixed(0)}%</td>
                    <td style={{textAlign:'center',fontWeight:700}}>{g.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        <div className="overall-result" style={{marginTop:24,padding:16,background:'#f3f0ff',borderRadius:8,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div><strong>Overall Result:</strong></div>
          <div style={{fontSize:'1.5rem',fontWeight:900,color:'#7c3aed'}}>{percentage}%</div>
          <div><strong>Grade: {getOverallGrade(percentage)}</strong></div>
        </div>

        <div className="receipt-footer" style={{marginTop:30}}>
          <div className="sign-box"><div className="sign-line"></div><p>Class Teacher</p></div>
          <div className="sign-box"><div className="sign-line"></div><p>Principal</p></div>
          <div className="sign-box"><div className="sign-line"></div><p>Parent/Guardian</p></div>
        </div>
        <p className="print-note">{settings?.school_name} • {settings?.academic_year} • This is a computer-generated report card</p>
      </div>
    </div>
  );
}
