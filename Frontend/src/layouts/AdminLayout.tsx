import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, CalendarCheck, Users, Scissors, Mail, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarCheck },
  { to: '/admin/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/services', label: 'Services', icon: Scissors },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Mail },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('Administrator');
  useEffect(() => { api.get('/auth/me').then((r) => setAdminEmail(r.data.data?.email || 'Administrator')).catch(() => {}); }, []);
  const doLogout = () => { logout(); navigate('/admin/login'); };

  return <div className="min-h-screen bg-slate-50">
    {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5"><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white"><CalendarDays size={20} /></span><span className="text-lg font-extrabold text-navy">BookEase<span className="text-indigo-600">.</span></span></div><button className="lg:hidden" onClick={() => setOpen(false)}><X size={20} /></button></div>
      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
        {nav.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-navy'}`}><Icon size={18} />{label}</NavLink>)}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <a href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"><ExternalLink size={18} />View Website</a>
        <button onClick={doLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"><LogOut size={18} />Logout</button>
      </div>
    </aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur">
        <button className="rounded-lg p-2 text-slate-600 lg:hidden" onClick={() => setOpen(true)}><Menu size={22} /></button>
        <div className="ml-auto flex items-center gap-3"><div className="text-right"><p className="text-sm font-semibold text-navy">Administrator</p><p className="text-xs text-slate-500">{adminEmail}</p></div><span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">A</span></div>
      </header>
      <main className="p-5 md:p-8"><Outlet /></main>
    </div>
  </div>;
}
