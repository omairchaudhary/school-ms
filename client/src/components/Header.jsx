import { Menu, Bell } from 'lucide-react';
import { getUser } from '../utils/auth';
import './Header.css';

export default function Header({ title, onMenuClick }) {
  const user = getUser();
  return (
    <header className="app-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={onMenuClick}><Menu size={22} /></button>
        <h1 className="header-title">{title}</h1>
      </div>
      <div className="header-right">
        <button className="header-icon-btn"><Bell size={20} /><span className="notif-dot" /></button>
        <div className="header-avatar">
          <div className="avatar">{user?.name?.charAt(0) || 'A'}</div>
          <span className="header-username">{user?.name || 'Admin'}</span>
        </div>
      </div>
    </header>
  );
}
