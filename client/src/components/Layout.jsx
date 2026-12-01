import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Bell, Bookmark, Briefcase, Compass, FileText, LayoutDashboard, LogOut, PlusCircle, UserRound, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function Layout() {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api('/notifications').then((result) => setNotifications(result.data.items || [])).catch(() => {});
  }, []);

  const unread = notifications.filter((item) => !item.readAt).length;
  const links = [
    { to: '/app', label: 'Overview', icon: LayoutDashboard },
    ...(user.role === 'student' ? [{ to: '/opportunities', label: 'Explore opportunities', icon: Compass }, { to: '/saved', label: 'Saved opportunities', icon: Bookmark }, { to: '/applications', label: 'My applications', icon: Briefcase }] : []),
    ...(user.role === 'recruiter' ? [{ to: '/manage', label: 'Manage listings', icon: PlusCircle }] : []),
    ...(user.role === 'admin' ? [{ to: '/admin/users', label: 'User directory', icon: Users }, { to: '/admin/opportunities', label: 'Opportunity review', icon: Briefcase }] : []),
    { to: '/notes', label: 'My notes', icon: FileText },
    { to: '/profile', label: 'My profile', icon: UserRound },
  ];

  async function markRead(item) {
    if (!item.readAt) {
      await api(`/notifications/${item._id}/read`, { method: 'PATCH' }).catch(() => {});
      setNotifications((items) => items.map((n) => n._id === item._id ? { ...n, readAt: new Date().toISOString() } : n));
    }
    setShowNotifications(false);
    if (item.link) navigate(item.link);
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <NavLink to="/app" className="brand-lockup"><span className="brand-mark">M</span><span>money<span className="brand-light">maker</span><small>YOUR NEXT MOVE, CONNECTED</small></span></NavLink>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><Icon size={18} /><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-spark">✳</div><strong>Make your next move.</strong><p>Small steps lead to big things. Keep showing up.</p></div><button className="side-link signout" onClick={() => { logout(); navigate('/'); }}><LogOut size={18} /><span>Sign out</span></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{links.find((link) => location.pathname === link.to)?.label || 'MoneyMaker'}</strong></div><div className="topbar-right"><div className="notification-wrap"><button className="icon-button" onClick={() => setShowNotifications((show) => !show)}><Bell size={19} />{unread > 0 && <i>{unread}</i>}</button>{showNotifications && <div className="notification-panel"><div className="notification-heading"><strong>Notifications</strong><small>{unread} unread</small></div>{notifications.length ? notifications.slice(0, 7).map((item) => <button key={item._id} className={`notification-item ${!item.readAt ? 'unread' : ''}`} onClick={() => markRead(item)}><strong>{item.title}</strong><span>{item.message}</span></button>) : <p className="notification-empty">You're all caught up.</p>}</div>}</div><div className="top-user"><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.role}</small></div></div></div></header>
      <div className="page-content"><Outlet /></div>
      <footer className="app-footer"><span>© 2026 MoneyMaker</span><span>Built by Sambhav Sharma · Roll No. 2501010015</span></footer>
    </main>
  </div>;
}
