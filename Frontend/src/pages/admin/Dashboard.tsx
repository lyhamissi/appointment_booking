import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarCheck, CheckCircle2, Clock, Users, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';
import type { Appointment, Enquiry } from '../../types';
import { formatDate, formatTime, statusColor } from '../../lib/utils';
import { Badge, Card, Empty } from '../../components/ui';

interface Stats { total: number; pending: number; confirmed: number; cancelled: number; todayCount: number; customers: number; }

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [monthly, setMonthly] = useState<{ month: number; count: number }[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'), api.get('/dashboard/appointments'),
      api.get('/dashboard/monthly'), api.get('/enquiries'),
    ]).then(([s, a, m, e]) => {
      setStats(s.data.data); setUpcoming(a.data.data);
      setMonthly(m.data.data); setEnquiries(e.data.data.slice(0, 5));
    }).catch((err) => setError(err.message));
  }, []);

  const cards = [
    { label: "Today's Appointments", value: stats?.todayCount, icon: CalendarCheck, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Appointments', value: stats?.total, icon: Clock, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Pending', value: stats?.pending, icon: AlertCircle, color: 'bg-amber-50 text-amber-600' },
    { label: 'Confirmed', value: stats?.confirmed, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
  ];

  return <div>
    <div className="mb-7"><h1 className="text-2xl font-bold text-navy">Dashboard</h1><p className="mt-1 text-sm text-slate-500">Welcome back! Here's what's happening today.</p></div>
    {error && <p className="mb-4 text-sm text-rose-600">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, color }) => <Card key={label} className="p-5"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-navy">{value ?? '—'}</p></div><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon size={21} /></span></div></Card>)}
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-3">
      <Card className="p-6 xl:col-span-2">
        <div className="mb-6 flex items-center justify-between"><div><h2 className="text-lg font-bold text-navy">Monthly Appointments</h2><p className="text-xs text-slate-500">{new Date().getFullYear()} overview</p></div><span className="flex items-center gap-2 text-xs text-slate-500"><Users size={14} />{stats?.customers ?? 0} customers</span></div>
        <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthly.map((m) => ({ name: new Date(2000, m.month - 1, 1).toLocaleString('en', { month: 'short' }), count: m.count }))}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0' }} /><Bar dataKey="count" fill="#4f46e5" radius={[5, 5, 0, 0]} maxBarSize={36} /></BarChart></ResponsiveContainer></div>
      </Card>
      <Card className="p-6"><h2 className="mb-4 text-lg font-bold text-navy">Recent Enquiries</h2>{enquiries.length === 0 ? <Empty message="No enquiries yet" /> : <div className="space-y-4">{enquiries.map((e) => <div key={e.id} className="border-b border-slate-100 pb-3 last:border-0"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-navy">{e.name}</p><Badge status={e.status} /></div><p className="text-xs font-medium text-slate-500">{e.subject}</p><p className="mt-1 line-clamp-2 text-xs text-slate-400">{e.message}</p></div>)}</div>}</Card>
    </div>
    <Card className="mt-6 p-6">
      <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold text-navy">Upcoming Appointments</h2><Link to="/admin/appointments" className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all <ArrowRight size={15} /></Link></div>
      {upcoming.length === 0 ? <Empty message="No upcoming appointments" /> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500"><tr><th className="pb-3 font-medium">Customer</th><th className="pb-3 font-medium">Service</th><th className="pb-3 font-medium">Date & Time</th><th className="pb-3 font-medium">Status</th></tr></thead><tbody>{upcoming.map((a) => <tr key={a.id} className="border-b border-slate-50 last:border-0"><td className="py-3"><p className="font-medium text-navy">{a.customer?.fullName}</p><p className="text-xs text-slate-500">{a.customer?.email}</p></td><td className="py-3 text-slate-600">{a.service?.name}</td><td className="py-3 text-slate-600">{formatDate(a.appointmentDate)}<span className="text-slate-400"> · {formatTime(a.startTime)}</span></td><td className="py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusColor(a.status)}`}>{a.status}</span></td></tr>)}</tbody></table></div>}
    </Card>
  </div>;
}
