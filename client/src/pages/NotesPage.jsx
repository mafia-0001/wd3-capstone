import { useEffect, useState } from 'react';
import { FileText, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api';
import { Button, Card, EmptyState, ErrorMessage, PageTitle } from '../components/UI';

const blank = { title: '', content: '', pinned: false };

export default function NotesPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState('');
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('newest');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      params.set('sort', sort);
      const result = await api(`/notes?${params.toString()}`);
      setItems(result.data.items);
    } catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, [q, sort]);
  function edit(item) {
    setEditingId(item._id);
    setForm({ title: item.title, content: item.content, pinned: item.pinned });
    setOpen(true);
  }
  function reset() { setForm(blank); setEditingId(''); setOpen(false); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (editingId) await api(`/notes/${editingId}`, { method: 'PATCH', body: form });
      else await api('/notes', { method: 'POST', body: form });
      reset(); await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this note?')) return;
    try { await api(`/notes/${id}`, { method: 'DELETE' }); await load(); }
    catch (err) { setError(err.message); }
  }
  async function togglePin(item) {
    try { await api(`/notes/${item._id}`, { method: 'PATCH', body: { pinned: !item.pinned } }); await load(); }
    catch (err) { setError(err.message); }
  }

  return <div className="page-stack"><PageTitle eyebrow="YOUR PRIVATE WORKSPACE" title="Notes that move you forward." description="Keep interview prep, follow-ups and career thoughts in one private place." action={<Button onClick={() => { setForm(blank); setEditingId(''); setOpen((value) => !value); }}><Plus size={16} /> New note</Button>} />
    {error && <ErrorMessage>{error}</ErrorMessage>}
    {open && <Card><div className="section-line"><div><span className="eyebrow">{editingId ? 'EDIT NOTE' : 'NEW NOTE'}</span><h2>{editingId ? 'Update your note.' : 'Capture a thought.'}</h2></div><button className="icon-button" onClick={reset}><X size={18} /></button></div><form className="form-stack" onSubmit={submit}><label>Title<input required maxLength="120" value={form.title} onChange={(e) => setForm((x) => ({ ...x, title: e.target.value }))} placeholder="Interview prep — frontend role" /></label><label>Note<textarea required rows="6" maxLength="5000" value={form.content} onChange={(e) => setForm((x) => ({ ...x, content: e.target.value }))} placeholder="Write down what you want to remember…" /></label><label className="checkbox-label"><input type="checkbox" checked={form.pinned} onChange={(e) => setForm((x) => ({ ...x, pinned: e.target.checked }))} /> Pin this note</label><div className="form-actions"><Button disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Create note'}</Button><Button type="button" variant="secondary" onClick={reset}>Cancel</Button></div></form></Card>}
    <Card className="filter-card"><div className="search-field"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your notes" /></div><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Recently updated</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option></select></Card>
    {items.length ? <div className="notes-grid">{items.map((item) => <Card className="note-card" key={item._id}><div className="note-card-head"><span className="note-icon"><FileText size={17} /></span><div className="note-actions"><button className={`icon-button pin-button ${item.pinned ? 'is-pinned' : ''}`} onClick={() => togglePin(item)} aria-label="Toggle pin"><Pin size={16} /></button><button className="icon-button delete-note" onClick={() => remove(item._id)} aria-label="Delete note"><Trash2 size={16} /></button></div></div><button className="note-title" onClick={() => edit(item)}>{item.title}</button><p>{item.content}</p><div className="note-card-footer"><small>{new Date(item.updatedAt).toLocaleDateString('en-IN')}</small><button className="text-link" onClick={() => edit(item)}>Edit</button></div></Card>)}</div> : <EmptyState icon={FileText} title="Your notes start here" detail="Save a useful question, a recruiter follow-up or an idea you want to revisit." action={!open && <Button onClick={() => setOpen(true)}>Create your first note</Button>} />}
  </div>;
}
