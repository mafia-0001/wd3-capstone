import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Bookmark, Briefcase, Search, SlidersHorizontal } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Button, Card, EmptyState, ErrorMessage, Loading, OpportunityCard, PageTitle, Status } from '../components/UI';

export function OpportunitiesPage() {
  const [items, setItems] = useState([]);
  const [saved, setSaved] = useState([]);
  const [filters, setFilters] = useState({ q: '', type: 'All', workMode: 'All', location: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  async function load() {
    setLoading(true); setError('');
    const params = new URLSearchParams({ ...filters, page: String(page), limit: '9' });
    Object.keys(filters).forEach((key) => { if (!filters[key] || filters[key] === 'All') params.delete(key); });
    try {
      const result = await api(`/opportunities?${params.toString()}`);
      setItems(result.data.items); setPagination(result.data.pagination);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [filters, page]);
  useEffect(() => {
    if (user.role === 'student') api('/opportunities/saved/list').then((result) => setSaved(result.data.items.map((item) => item._id))).catch(() => {});
  }, [user.role]);

  async function toggleSaved(id) {
    try {
      const result = await api(`/opportunities/${id}/save`, { method: 'POST' });
      setSaved((current) => result.data.saved ? [...current, id] : current.filter((value) => value !== id));
    } catch (err) { setError(err.message); }
  }

  return <div className="page-stack">
    <PageTitle eyebrow="THE OPPORTUNITY BOARD" title="Find your next move." description="A first role, a new challenge or someone to learn from — it starts with a search." />
    <Card className="filter-card"><div className="search-field"><Search size={18} /><input value={filters.q} onChange={(e) => { setPage(1); setFilters((x) => ({ ...x, q: e.target.value })); }} placeholder="Role, company or skill" /></div><div className="filter-selects"><select value={filters.type} onChange={(e) => { setPage(1); setFilters((x) => ({ ...x, type: e.target.value })); }}><option>All</option><option>Internship</option><option>Full-time</option><option>Part-time</option><option>Mentorship</option><option>Freelance</option></select><select value={filters.workMode} onChange={(e) => { setPage(1); setFilters((x) => ({ ...x, workMode: e.target.value })); }}><option>All</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select><input value={filters.location} onChange={(e) => { setPage(1); setFilters((x) => ({ ...x, location: e.target.value })); }} placeholder="Location" /><select value={filters.sort} onChange={(e) => { setPage(1); setFilters((x) => ({ ...x, sort: e.target.value })); }}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="stipend">Highest pay</option><option value="deadline">Closing soon</option></select></div></Card>
    <div className="section-line"><div><span className="eyebrow">OPEN DOORS</span><h2>{pagination?.total ?? '—'} opportunities</h2></div><span className="muted small"><SlidersHorizontal size={14} /> Updated as teams post</span></div>
    {error && <ErrorMessage>{error}</ErrorMessage>}
    {loading ? <Loading /> : items.length ? <><div className="opportunity-grid">{items.map((item) => <OpportunityCard key={item._id} item={item} onSave={user.role === 'student' ? toggleSaved : null} saved={saved.includes(item._id)} />)}</div>{pagination?.pages > 1 && <div className="pagination"><Button variant="secondary" disabled={page <= 1} onClick={() => setPage((x) => x - 1)}>Previous</Button><span>Page {page} of {pagination.pages}</span><Button variant="secondary" disabled={page >= pagination.pages} onClick={() => setPage((x) => x + 1)}>Next</Button></div>}</> : <EmptyState icon={Briefcase} title="No matches this time" detail="Try a different keyword, location or filter." action={<Button variant="secondary" onClick={() => { setPage(1); setFilters({ q: '', type: 'All', workMode: 'All', location: '', sort: 'newest' }); }}>Clear filters</Button>} />}
  </div>;
}

export function OpportunityDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState(user.profile?.resumeUrl || '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { api(`/opportunities/${id}`).then((result) => setItem(result.data.opportunity)).catch((err) => setError(err.message)); }, [id]);
  async function apply(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      await api('/applications', { method: 'POST', body: { opportunityId: id, coverLetter, resumeUrl } });
      setMessage('Your application has been submitted. You can track it from My applications.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  if (!item) return error ? <div className="page-stack"><Link to="/opportunities" className="text-link"><ArrowLeft size={15} /> Back to opportunities</Link><ErrorMessage>{error}</ErrorMessage></div> : <Loading />;
  const amount = item.stipend ? `₹${Number(item.stipend).toLocaleString('en-IN')} / ${item.stipendPeriod}` : 'Unpaid / not specified';
  return <div className="page-stack"><Link to="/opportunities" className="text-link"><ArrowLeft size={15} /> Back to opportunities</Link><div className="detail-grid"><div className="page-stack"><Card className="detail-hero"><div className="opportunity-brand"><span>{item.company.slice(0, 1)}</span><div><strong>{item.company}</strong><small>{item.location}</small></div><Status value={item.status} /></div><h1>{item.title}</h1><div className="detail-meta"><span>{item.type}</span><span>{item.workMode}</span><span>{item.openings} opening{item.openings === 1 ? '' : 's'}</span></div><div className="detail-stats"><div><small>Compensation</small><strong>{amount}</strong></div><div><small>Apply by</small><strong>{new Date(item.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></div><div><small>Applicants</small><strong>{item.applicationCount || 0}</strong></div></div></Card><Card><span className="eyebrow">THE ROLE</span><h2>About this opportunity</h2><p className="detail-description">{item.description}</p><h3>Skills that help</h3><div className="tag-row">{item.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div></Card><Card><span className="eyebrow">THE TEAM</span><h2>{item.company}</h2><p className="muted">An opportunity shared by the hiring team on MoneyMaker.</p></Card></div><div className="page-stack"><Card className="apply-card"><span className="eyebrow">READY WHEN YOU ARE</span><h2>Make the first move.</h2>{user.role === 'student' ? <form className="form-stack" onSubmit={apply}><label>Why are you a good fit?<textarea rows="6" maxLength="2000" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="A short note to the hiring team…" /></label><label>Resume URL<input type="url" value={resumeUrl} onChange={(e) => setResumeUrl(e.target.value)} placeholder="https://…" /></label><ErrorMessage>{error}</ErrorMessage>{message && <div className="success-message">{message}</div>}<Button className="button-full" disabled={busy || !!message}>{busy ? 'Submitting…' : <>Apply now <ArrowUpRight size={16} /></>}</Button><small className="fine-print">Your profile and application details will be shared with this opportunity's recruiter.</small></form> : <p className="muted">Sign in as a student to apply. Recruiters can manage opportunities from their workspace.</p>}</Card></div></div></div>;
}

export function SavedOpportunitiesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    try { const result = await api('/opportunities/saved/list'); setItems(result.data.items); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function remove(id) {
    try { await api(`/opportunities/${id}/save`, { method: 'POST' }); setItems((current) => current.filter((item) => item._id !== id)); }
    catch (err) { setError(err.message); }
  }
  return <div className="page-stack"><PageTitle eyebrow="YOUR SHORTLIST" title="Saved opportunities." description="Keep the roles that caught your attention close by." /><ErrorMessage>{error}</ErrorMessage>{loading ? <Loading /> : items.length ? <div className="opportunity-grid">{items.map((item) => <OpportunityCard key={item._id} item={item} onSave={remove} saved />)}</div> : <EmptyState icon={Bookmark} title="Nothing saved just yet" detail="When an opportunity catches your eye, save it and come back when you're ready." action={<Link to="/opportunities" className="button button-primary">Explore opportunities</Link>} />}</div>;
}
