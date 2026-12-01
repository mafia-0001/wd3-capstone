import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, Plus, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { Button, Card, EmptyState, ErrorMessage, Loading, PageTitle, Status } from '../components/UI';

const initialForm = { title: '', company: '', description: '', type: 'Internship', workMode: 'Remote', location: '', skills: '', stipend: '0', stipendPeriod: 'month', openings: '1', deadline: '' };

export function ManageOpportunitiesPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try { const result = await api('/opportunities/mine'); setItems(result.data.items); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);
  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const payload = { ...form, skills: form.skills.split(',').map((x) => x.trim()).filter(Boolean), stipend: Number(form.stipend), openings: Number(form.openings), deadline: new Date(form.deadline).toISOString() };
      await api('/opportunities', { method: 'POST', body: payload });
      setForm(initialForm); setCreating(false); setMessage('Opportunity published successfully.'); await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function closeListing(item) {
    try { await api(`/opportunities/${item._id}`, { method: 'PATCH', body: { status: item.status === 'Active' ? 'Closed' : 'Active' } }); await load(); }
    catch (err) { setError(err.message); }
  }
  async function removeListing(id) {
    if (!window.confirm('Delete this opportunity and remove it from saved lists?')) return;
    try { await api(`/opportunities/${id}`, { method: 'DELETE' }); await load(); }
    catch (err) { setError(err.message); }
  }

  return <div className="page-stack"><PageTitle eyebrow="RECRUITER WORKSPACE" title="Your opportunities." description="Create clear openings and keep every candidate moving." action={<Button onClick={() => setCreating((x) => !x)}><Plus size={16} /> {creating ? 'Close form' : 'New opportunity'}</Button>} />
    {message && <div className="success-message">{message}</div>}{error && <ErrorMessage>{error}</ErrorMessage>}
    {creating && <Card><div className="section-line"><div><span className="eyebrow">NEW LISTING</span><h2>Tell candidates what you're building.</h2></div></div><form className="form-grid" onSubmit={submit}><label>Role title<input required value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="Frontend Engineering Intern" /></label><label>Company<input required value={form.company} onChange={(e) => update('company', e.target.value)} placeholder="Your company" /></label><label>Opportunity type<select value={form.type} onChange={(e) => update('type', e.target.value)}><option>Internship</option><option>Full-time</option><option>Part-time</option><option>Mentorship</option><option>Freelance</option></select></label><label>Work mode<select value={form.workMode} onChange={(e) => update('workMode', e.target.value)}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label><label>Location<input required value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Delhi, India or Remote" /></label><label>Skills (comma separated)<input value={form.skills} onChange={(e) => update('skills', e.target.value)} placeholder="React, JavaScript, CSS" /></label><label>Compensation amount<input type="number" min="0" value={form.stipend} onChange={(e) => update('stipend', e.target.value)} /></label><label>Compensation period<select value={form.stipendPeriod} onChange={(e) => update('stipendPeriod', e.target.value)}><option value="month">Per month</option><option value="year">Per year</option><option value="project">Per project</option><option value="unpaid">Unpaid</option></select></label><label>Openings<input type="number" min="1" value={form.openings} onChange={(e) => update('openings', e.target.value)} /></label><label>Application deadline<input type="date" min={new Date().toISOString().slice(0, 10)} required value={form.deadline} onChange={(e) => update('deadline', e.target.value)} /></label><label className="full-span">Description<textarea rows="5" required maxLength="6000" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="What will the candidate work on? What will they learn?" /></label><div className="full-span form-actions"><Button disabled={busy}>{busy ? 'Publishing…' : 'Publish opportunity'}</Button><Button type="button" variant="secondary" onClick={() => setCreating(false)}>Cancel</Button></div></form></Card>}
    <div className="section-line"><div><span className="eyebrow">YOUR PIPELINE</span><h2>{items.length} listing{items.length === 1 ? '' : 's'}</h2></div></div>
    {items.length ? <div className="listing-list">{items.map((item) => <Card className="listing-row" key={item._id}><div className="listing-main"><span className="listing-icon"><BriefcaseBusiness size={18} /></span><div className="grow"><strong>{item.title}</strong><small>{item.company} · {item.type} · {item.location}</small><div className="listing-meta"><Status value={item.status} /><span>{item.applicationCount || 0} applicants</span><span>Closes {new Date(item.deadline).toLocaleDateString('en-IN')}</span></div></div></div><div className="listing-actions"><Link className="button button-secondary button-small" to={`/manage/${item._id}/applicants`}><Users size={14} /> Review applicants</Link><Button variant="quiet" className="button-small" onClick={() => closeListing(item)}>{item.status === 'Active' ? 'Close' : 'Reopen'}</Button><Button variant="danger" className="button-small" onClick={() => removeListing(item._id)}>Delete</Button></div></Card>)}</div> : <EmptyState icon={BriefcaseBusiness} title="Your first listing starts here" detail="Publish an opportunity and meet candidates who are ready to grow." action={<Button onClick={() => setCreating(true)}>Create opportunity</Button>} />}
  </div>;
}

export function ApplicantsPage() {
  const { opportunityId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState('');
  async function load() {
    try { const result = await api(`/applications/opportunity/${opportunityId}`); setData(result.data); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, [opportunityId]);
  async function updateStatus(applicationId, status) {
    setSaving(applicationId); setError('');
    try { await api(`/applications/${applicationId}/status`, { method: 'PATCH', body: { status } }); await load(); }
    catch (err) { setError(err.message); }
    finally { setSaving(''); }
  }
  if (!data && !error) return <Loading />;
  return <div className="page-stack"><Link to="/manage" className="text-link">← Back to listings</Link><PageTitle eyebrow="CANDIDATE PIPELINE" title={data?.opportunity?.title || 'Applicants'} description={`${data?.items?.length || 0} candidates have applied to this opportunity.`} />{error && <ErrorMessage>{error}</ErrorMessage>}{data?.items?.length ? <div className="applicant-list">{data.items.map((item) => <Card className="applicant-card" key={item._id}><div className="applicant-top"><span className="avatar avatar-soft">{item.applicant?.name?.slice(0, 1)}</span><div className="grow"><strong>{item.applicant?.name}</strong><small>{item.applicant?.email} · {item.applicant?.profile?.headline || 'Candidate'}</small></div><Status value={item.status} /></div>{item.applicant?.profile?.skills?.length > 0 && <div className="tag-row">{item.applicant.profile.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>}{item.coverLetter && <blockquote>{item.coverLetter}</blockquote>}{item.resumeUrl && <a className="text-link" href={item.resumeUrl} target="_blank" rel="noreferrer">View resume <ArrowUpRight size={14} /></a>}<div className="applicant-bottom"><small>Applied {new Date(item.createdAt).toLocaleDateString('en-IN')}</small><div className="applicant-controls"><Link className="button button-secondary button-small" to={`/chat/${item._id}`}>Message candidate</Link><select disabled={saving === item._id} value={item.status} onChange={(e) => updateStatus(item._id, e.target.value)}><option>Submitted</option><option>Under review</option><option>Shortlisted</option><option>Rejected</option><option>Hired</option></select></div></div></Card>)}</div> : <EmptyState icon={Users} title="No applications yet" detail="Candidates who apply will appear here." />}</div>;
}
