import { useEffect, useState } from 'react';
import { Briefcase, ShieldCheck } from 'lucide-react';
import { api } from '../api';
import { Button, Card, EmptyState, ErrorMessage, PageTitle, Status } from '../components/UI';

export default function AdminOpportunitiesPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  async function load() {
    try { const result = await api('/opportunities/mine'); setItems(result.data.items); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);
  async function updateStatus(item, status) {
    try { await api(`/admin/opportunities/${item._id}/status`, { method: 'PATCH', body: { status } }); await load(); }
    catch (err) { setError(err.message); }
  }
  return <div className="page-stack"><PageTitle eyebrow="PLATFORM MODERATION" title="Opportunity directory." description="Review published opportunities and control their visibility." /><ErrorMessage>{error}</ErrorMessage><Card><div className="section-line"><div><span className="eyebrow">ALL LISTINGS</span><h2>{items.length} opportunities</h2></div><ShieldCheck size={20} className="muted" /></div>{items.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Opportunity</th><th>Recruiter</th><th>Deadline</th><th>Status</th><th>Change status</th></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td><div className="member-cell"><span className="listing-icon"><Briefcase size={16} /></span><div><strong>{item.title}</strong><small>{item.company} · {item.type}</small></div></div></td><td>{item.createdBy?.name || '—'}</td><td>{new Date(item.deadline).toLocaleDateString('en-IN')}</td><td><Status value={item.status} /></td><td><select className="admin-status-select" value={item.status} onChange={(e) => updateStatus(item, e.target.value)}><option>Active</option><option>Closed</option><option>Draft</option></select></td></tr>)}</tbody></table></div> : <EmptyState icon={Briefcase} title="No opportunities yet" detail="Recruiter listings will appear here." />}</Card></div>;
}
