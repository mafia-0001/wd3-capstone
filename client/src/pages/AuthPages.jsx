import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ErrorMessage, Button } from '../components/UI';

function AuthFrame({ title, subtitle, children, footer }) {
  return <div className="auth-page"><Link to="/" className="auth-back"><ArrowLeft size={16} /> MoneyMaker</Link><div className="auth-brand"><span className="brand-mark">M</span><span>money<span className="brand-light">maker</span></span></div><div className="auth-card"><div className="eyebrow">YOUR NEXT MOVE, CONNECTED</div><h1>{title}</h1><p className="muted">{subtitle}</p>{children}<div className="auth-footer">{footer}</div></div><div className="auth-bottom">A thoughtful start can change everything.</div></div>;
}

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/app" replace />;

  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await login(email, password); navigate('/app'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <AuthFrame title="Welcome back." subtitle="Pick up where you left off. Your next move is waiting." footer={<>New to MoneyMaker? <Link to="/register">Create an account</Link></>}>
    <form onSubmit={submit} className="auth-form"><label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword((x) => !x)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label><ErrorMessage>{error}</ErrorMessage><Button className="button-full" disabled={busy}>{busy ? 'Signing in…' : <>Log in <ArrowUpRight size={17} /></>}</Button></form>
  </AuthFrame>;
}

export function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', role: 'student' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/app" replace />;
  function update(key, value) { setValues((current) => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await register(values); navigate('/app'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <AuthFrame title="Start something." subtitle="Create your MoneyMaker account and make your next move count." footer={<>Already on MoneyMaker? <Link to="/login">Log in</Link></>}>
    <form onSubmit={submit} className="auth-form"><label>Full name<input required minLength="2" value={values.name} onChange={(e) => update('name', e.target.value)} placeholder="Your name" /></label><label>Email address<input type="email" required value={values.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" /></label><label>Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} required minLength="8" value={values.password} onChange={(e) => update('password', e.target.value)} placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword((x) => !x)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label><label>I'm joining as<select value={values.role} onChange={(e) => update('role', e.target.value)}><option value="student">Student / Candidate</option><option value="recruiter">Recruiter / Hiring team</option></select></label><ErrorMessage>{error}</ErrorMessage><Button className="button-full" disabled={busy}>{busy ? 'Creating account…' : <>Create account <ArrowUpRight size={17} /></>}</Button><small className="fine-print">By creating an account, you agree to use CareerDock respectfully and honestly.</small></form>
  </AuthFrame>;
}
