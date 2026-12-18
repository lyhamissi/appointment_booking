import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { Alert, Button, Input } from '../components/ui';

export default function Login() {
  const [email, setEmail] = useState('admin@bookeasy.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-violet-50 px-5">
    <div className="w-full max-w-md">
      <div className="mb-8 text-center"><span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg"><CalendarDays size={28} /></span><h1 className="text-2xl font-extrabold text-navy">Admin Sign In</h1><p className="mt-2 text-sm text-slate-500">Manage your appointments and business</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50">
        {error && <div className="mb-5"><Alert type="error" message={error} onClose={() => setError('')} /></div>}
        <form onSubmit={submit} className="space-y-5">
          <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@bookeasy.com" required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
          <Button type="submit" loading={loading} className="w-full bg-indigo-600 py-3 text-white hover:bg-indigo-700"><Lock size={16} /> Sign In</Button>
        </form>
        <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500"><ShieldCheck size={15} className="text-emerald-500" /> JWT protected • Password hashed with bcrypt</div>
      </div>
      <p className="mt-6 text-center text-xs text-slate-400">Demo: admin@bookeasy.com / Admin@123456</p>
    </div>
  </div>;
}
