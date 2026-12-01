import { useEffect, useState } from 'react';
import { Search, ShieldCheck, UserRound } from 'lucide-react';
import { api } from '../api';
import { Button, Card, ErrorMessage, PageTitle, Status } from '../components/UI';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('All');
  const [error, setError] = useState('');
  async function load() {
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (role !== 'All') params.set('role', role);
      const result = await api(`/admin/users?${params.toString()}`);
      setUsers(result.data.users);
    } catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, [q, role]);
  async function toggle(user) {
    try {
      await api(`/admin/users/${user._id}/status`, { method: 'PATCH', body: { isActive: !user.isActive } });
      await load();
    } catch (err) { setError(err.message); }
  }
  return <div className="page-stack"><PageTitle eyebrow="PLATFORM ADMINISTRATION" title="The community." description="Manage member access and keep the MoneyMaker workspace healthy." /><Card className="filter-card"><div className="search-field"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" /></div><select value={role} onChange={(e) => setRole(e.target.value)}><option>All</option><option value="student">Student</option><option value="recruiter">Recruiter</option><option value="admin">Admin</option></select></Card>{error && <ErrorMessage>{error}</ErrorMessage>}<Card><div className="section-line"><div><span className="eyebrow">MEMBER DIRECTORY</span><h2>{users.length} members</h2></div><ShieldCheck size={20} className="muted" /></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Member</th><th>Role</th><th>Joined</th><th>Account</th><th></th></tr></thead><tbody>{users.map((user) => <tr key={user._id}><td><div className="member-cell"><span className="avatar avatar-soft">{user.name.slice(0, 1)}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div></td><td><span className="role-pill">{user.role}</span></td><td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td><td><Status value={user.isActive ? 'Active' : 'Inactive'} /></td><td><Button variant="secondary" className="button-small" disabled={user.role === 'admin'} onClick={() => toggle(user)}>{user.isActive ? 'Deactivate' : 'Activate'}</Button></td></tr>)}</tbody></table></div></Card></div>;
}
