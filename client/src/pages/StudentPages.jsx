import { useEffect, useState } from 'react';
import { ArrowUpRight, MessageCircle, FileText, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Button, Card, EmptyState, ErrorMessage, Loading, PageTitle, Status } from '../components/UI';

export function ApplicationsPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api('/applications/mine').then((result) => setItems(result.data.items)).catch((err) => setError(err.message)); }, []);
  return <div className="page-stack"><PageTitle eyebrow="YOUR CAREER JOURNEY" title="My applications." description="Every application is a step forward. Keep track of where things stand." />{error && <ErrorMessage>{error}</ErrorMessage>}{items.length ? <div className="application-list">{items.map((item) => <Card className="application-row" key={item._id}><div className="application-brand"><span>{item.opportunity?.company?.slice(0, 1) || 'C'}</span></div><div className="grow"><strong>{item.opportunity?.title || 'Opportunity'}</strong><small>{item.opportunity?.company} · {item.opportunity?.location}</small><div className="application-meta"><Status value={item.status} /><span>Applied {new Date(item.createdAt).toLocaleDateString('en-IN')}</span></div></div><Link className="button button-secondary button-small" to={`/chat/${item._id}`}><MessageCircle size={14} /> Chat</Link><Link className="text-link" to={`/opportunities/${item.opportunity?._id}`}>Details <ArrowUpRight size={14} /></Link></Card>)}</div> : <EmptyState icon={FileText} title="Your journey starts with one application" detail="Explore opportunities that match your interests and apply when you're ready." action={<Link to="/opportunities" className="button button-primary">Explore opportunities</Link>} />}</div>;
}

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name || '', headline: user.profile?.headline || '', bio: user.profile?.bio || '', location: user.profile?.location || '', skills: (user.profile?.skills || []).join(', '), resumeUrl: user.profile?.resumeUrl || '', portfolioUrl: user.profile?.portfolioUrl || '', companyName: user.profile?.companyName || '', companyWebsite: user.profile?.companyWebsite || '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault(); setError(''); setMessage(''); setBusy(true);
    try {
      const result = await api('/auth/profile', { method: 'PATCH', body: { ...form, skills: form.skills.split(',').map((x) => x.trim()).filter(Boolean) } });
      setUser(result.data.user); setMessage('Your profile has been updated.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <div className="page-stack"><PageTitle eyebrow="YOUR IDENTITY" title="My profile." description="Give people a clearer picture of your experience, strengths and direction." /><Card><div className="profile-identity"><span className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><h2>{user.name}</h2><p>{user.role} · {user.email}</p></div></div><form onSubmit={submit} className="form-grid profile-form"><label>Full name<input required value={form.name} onChange={(e) => update('name', e.target.value)} /></label><label>Headline<input value={form.headline} onChange={(e) => update('headline', e.target.value)} placeholder="Computer Science Student" /></label><label>Location<input value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Delhi, India" /></label><label>Skills (comma separated)<input value={form.skills} onChange={(e) => update('skills', e.target.value)} placeholder="JavaScript, React, Node.js" /></label>{user.role === 'student' && <><label>Resume URL<input type="url" value={form.resumeUrl} onChange={(e) => update('resumeUrl', e.target.value)} placeholder="https://…" /></label><label>Portfolio URL<input type="url" value={form.portfolioUrl} onChange={(e) => update('portfolioUrl', e.target.value)} placeholder="https://…" /></label></>}{user.role === 'recruiter' && <><label>Company name<input value={form.companyName} onChange={(e) => update('companyName', e.target.value)} /></label><label>Company website<input type="url" value={form.companyWebsite} onChange={(e) => update('companyWebsite', e.target.value)} /></label></>}<label className="full-span">About you<textarea rows="5" value={form.bio} onChange={(e) => update('bio', e.target.value)} placeholder="A few lines about what you do and what you're looking for…" /></label><div className="full-span form-actions"><ErrorMessage>{error}</ErrorMessage>{message && <div className="success-message">{message}</div>}<Button disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</Button></div></form></Card></div>;
}
