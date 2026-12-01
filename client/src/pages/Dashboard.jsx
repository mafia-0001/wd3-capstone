import { useEffect, useState } from 'react';
import { ArrowUpRight, Bookmark, Briefcase, Building2, TrendingUp, CircleCheck, Clock3, Compass, FileText, Plus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Card, EmptyState, Loading, OpportunityCard, PageTitle, StatCard, Status } from '../components/UI';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/dashboard/summary').then((result) => setData(result.data)).catch((err) => setError(err.message)); }, []);
  if (!data && !error) return <Loading />;
  const firstName = user.name.split(' ')[0];

  if (error) return <div className="page-stack"><PageTitle eyebrow="OVERVIEW" title={`Good to see you, ${firstName}.`} /><Card><p className="form-error">{error}</p></Card></div>;

  if (user.role === 'student') return <div className="page-stack">
    <PageTitle eyebrow="STUDENT WORKSPACE" title={`Good morning, ${firstName}.`} description="A little progress each day adds up to big results." action={<Link to="/opportunities" className="button button-primary">Explore roles <ArrowUpRight size={16} /></Link>} />
    <div className="stats-grid"><StatCard label="Applications sent" value={data.stats.totalApplications} detail="Your career momentum" icon={FileText} /><StatCard label="Saved opportunities" value={data.stats.savedOpportunities} detail="Worth a closer look" icon={Bookmark} /><StatCard label="Shortlisted" value={data.stats.interviews} detail="A step forward" icon={CircleCheck} /></div>
    <div className="content-grid"><div className="page-stack"><div className="section-line"><div><span className="eyebrow">CURATED FOR YOU</span><h2>Fresh opportunities</h2></div><Link to="/opportunities" className="text-link">View all <ArrowUpRight size={15} /></Link></div><div className="opportunity-grid">{data.recommended?.length ? data.recommended.map((item) => <OpportunityCard key={item._id} item={item} />) : <EmptyState icon={Compass} title="Your next opportunity is out there" detail="Check back soon for new openings." />}</div></div><div className="page-stack"><Card className="progress-card"><div className="eyebrow">YOUR MOMENTUM</div><h3>Keep your profile ready.</h3><p>A complete profile helps hiring teams understand what makes you a great fit.</p><div className="progress-track"><span style={{ width: `${Math.min(100, 30 + (user.profile?.skills?.length || 0) * 10 + (user.profile?.resumeUrl ? 20 : 0))}%` }} /></div><small>{Math.min(100, 30 + (user.profile?.skills?.length || 0) * 10 + (user.profile?.resumeUrl ? 20 : 0))}% profile readiness</small><Link to="/profile" className="text-link">Update profile <ArrowUpRight size={15} /></Link></Card><Card><div className="section-line"><h3>Application snapshot</h3><Link to="/applications" className="text-link">See all</Link></div>{data.statusCounts?.length ? data.statusCounts.map((item) => <div className="mini-row" key={item._id}><span>{item._id}</span><strong>{item.count}</strong></div>) : <p className="muted small">Your applications will show up here.</p>}</Card></div></div>
  </div>;

  if (user.role === 'recruiter') return <div className="page-stack">
    <PageTitle eyebrow="HIRING WORKSPACE" title={`Welcome, ${firstName}.`} description="Find the right people and keep great conversations moving." action={<Link to="/manage" className="button button-primary"><Plus size={16} /> Post an opportunity</Link>} />
    <div className="stats-grid"><StatCard label="Live listings" value={data.stats.listings} detail="Opportunities you've posted" icon={Briefcase} /><StatCard label="Total applicants" value={data.stats.applications} detail="Across your listings" icon={Users} /><StatCard label="Shortlisted" value={data.stats.shortlisted} detail="Candidates to reconnect with" icon={CircleCheck} /></div>
    <div className="content-grid"><Card><div className="section-line"><div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent applicants</h2></div><Link to="/manage" className="text-link">Manage listings</Link></div>{data.recentApplications?.length ? data.recentApplications.map((item) => <div className="applicant-row" key={item._id}><span className="avatar avatar-soft">{item.applicant?.name?.slice(0, 1) || 'C'}</span><div className="grow"><strong>{item.applicant?.name}</strong><small>{item.opportunity?.title}</small></div><Status value={item.status} /><Link to={`/manage/${item.opportunity?._id}/applicants`} className="text-link">Review</Link></div>) : <EmptyState icon={Users} title="Your candidate list starts here" detail="Publish a listing and interested candidates will appear here." action={<Link to="/manage" className="button button-secondary">Create a listing</Link>} />}</Card><Card className="recruiter-tip"><div className="tip-mark">✳</div><span className="eyebrow">A BETTER HIRING LOOP</span><h3>Great candidates deserve a great process.</h3><p>Keep listings clear, respond thoughtfully, and use application chat to make the next step easy.</p></Card></div>
  </div>;

  return <div className="page-stack"><PageTitle eyebrow="ADMIN WORKSPACE" title="Platform overview." description="A quick look at the MoneyMaker community." action={<Link to="/admin/users" className="button button-primary">Manage users <ArrowUpRight size={16} /></Link>} /><div className="stats-grid"><StatCard label="Registered users" value={data.stats.users} detail="Across all roles" icon={Users} /><StatCard label="Active opportunities" value={data.stats.activeOpportunities} detail="Open for applications" icon={Briefcase} /><StatCard label="Applications" value={data.stats.applications} detail="Total platform activity" icon={FileText} /></div><Card><div className="section-line"><h2>Community mix</h2><Link to="/admin/users" className="text-link">User directory</Link></div>{data.roleCounts?.map((item) => <div className="mini-row" key={item._id}><span>{item._id}</span><strong>{item.count}</strong></div>)}</Card></div>;
}
