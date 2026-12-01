import { Link } from 'react-router-dom';

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>;
}

export function Card({ children, className = '' }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function PageTitle({ eyebrow, title, description, action }) {
  return <div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>{action && <div>{action}</div>}</div>;
}

export function StatCard({ label, value, detail, icon: Icon }) {
  return <Card className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{Icon && <Icon size={18} />}</span></div><strong>{value ?? '—'}</strong><small>{detail}</small></Card>;
}

export function Status({ value }) {
  const tone = String(value || '').toLowerCase().replaceAll(' ', '-');
  return <span className={`status status-${tone}`}>{value}</span>;
}

export function EmptyState({ icon: Icon, title, detail, action }) {
  return <div className="empty-state">{Icon && <div className="empty-icon"><Icon size={24} /></div>}<h3>{title}</h3><p>{detail}</p>{action}</div>;
}

export function OpportunityCard({ item, onSave, saved = false }) {
  const amount = item.stipend > 0 ? `₹${Number(item.stipend).toLocaleString('en-IN')}/${item.stipendPeriod === 'year' ? 'yr' : item.stipendPeriod === 'project' ? 'project' : 'mo'}` : 'Unpaid';
  return <Card className="opportunity-card">
    <div className="opportunity-brand"><span>{(item.company || 'C').slice(0, 1).toUpperCase()}</span><div><strong>{item.company}</strong><small>{item.location}</small></div>{item.type && <span className="type-pill">{item.type}</span>}{item.matchScore > 0 && <span className="match-pill">{item.matchScore}% skill match</span>}</div>
    <Link className="opportunity-title" to={`/opportunities/${item._id}`}>{item.title}</Link>
    <p className="opportunity-description">{item.description}</p>
    <div className="tag-row">{(item.skills || []).slice(0, 4).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>
    <div className="opportunity-footer"><div><strong>{amount}</strong><small>{item.workMode} · {item.openings || 1} opening{item.openings === 1 ? '' : 's'}</small></div><div className="card-actions"><Link className="text-link" to={`/opportunities/${item._id}`}>View details <span>↗</span></Link>{onSave && <button className={`save-button ${saved ? 'saved' : ''}`} onClick={() => onSave(item._id)} aria-label="Save opportunity">{saved ? '★' : '☆'}</button>}</div></div>
  </Card>;
}

export function Loading() {
  return <div className="loading"><span className="spinner" /> Loading MoneyMaker…</div>;
}

export function ErrorMessage({ children }) {
  return children ? <div className="form-error">{children}</div> : null;
}
