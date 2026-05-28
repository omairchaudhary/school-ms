import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, School, ClipboardCheck, BookOpen, CreditCard, Calendar, Settings, LogOut, X } from 'lucide-react';
import { logout } from '../utils/auth';
import './Sidebar.css';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/students', icon: Users, label: 'Students' },
  { to: '/teachers', icon: GraduationCap, label: 'Teachers' },
  { to: '/classes', icon: School, label: 'Classes' },
  { to: '/attendance', icon: ClipboardCheck, label: 'Attendance' },
  { to: '/grades', icon: BookOpen, label: 'Grades' },
  { to: '/fees', icon: CreditCard, label: 'Fees' },
  { to: '/timetable', icon: Calendar, label: 'Timetable' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">
              <School size={22} />
            </div>
            <div>
              <h2>School MS</h2>
              <span>Management System</span>
            </div>
          </div>
          <button className="sidebar-close" onClick={onClose}><X size={20} /></button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}>
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link logout-btn" onClick={logout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
