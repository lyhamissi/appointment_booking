import { useEffect, useState } from 'react';
import { Search, Users, Eye } from 'lucide-react';
import { api } from '../../lib/api';
import type { Customer, Appointment } from '../../types';
import { formatDate, formatTime } from '../../lib/utils';
import { Badge, Card, Empty, Input, Modal } from '../../components/ui';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<(Customer & { appointments: Appointment[] }) | null>(null);

  useEffect(() => { api.get('/customers').then((r) => setCustomers(r.data.data)).catch(() => {}); }, []);

  const filtered = customers.filter((c) => `${c.fullName} ${c.email} ${c.phone}`.toLowerCase().includes(search.toLowerCase()));
  const openDetail = async (id: string) => {
    const { data } = await api.get(`/customers/${id}`);
    setDetail(data.data);
  };

  return <div>
    <div className="mb-6"><h1 className="text-2xl font-bold text-navy">Customers</h1><p className="mt-1 text-sm text-slate-500">View customers and their appointment history</p></div>
    <Card className="mb-5 p-4"><div className="relative max-w-md"><Search size={16} className="absolute left-3 top-3.5 text-slate-400" /><Input label="Search" placeholder="Search by name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" /></div></Card>
    <Card className="overflow-hidden">
      {filtered.length === 0 ? <Empty message="No customers found" /> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr>{['Customer', 'Email', 'Phone', 'Appointments', ''].map((h) => <th key={h} className="px-5 py-3.5 font-medium">{h}</th>)}</tr></thead><tbody>{filtered.map((c) => <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/60"><td className="px-5 py-3.5"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">{c.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('')}</span><span className="font-semibold text-navy">{c.fullName}</span></div></td><td className="px-5 py-3.5 text-slate-600">{c.email}</td><td className="px-5 py-3.5 text-slate-600">{c.phone}</td><td className="px-5 py-3.5"><span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"><Users size={13} />{c.appointmentCount ?? 0}</span></td><td className="px-5 py-3.5"><button onClick={() => openDetail(c.id)} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"><Eye size={16} /></button></td></tr>)}</tbody></table></div>}
    </Card>
    {detail && <Modal title="Customer Profile" onClose={() => setDetail(null)}>
      <div className="mb-5 space-y-2 text-sm"><p className="text-lg font-bold text-navy">{detail.fullName}</p><p className="text-slate-600">{detail.email}</p><p className="text-slate-600">{detail.phone}</p><p className="text-xs text-slate-400">Member since {new Date(detail.createdAt).toLocaleDateString()}</p></div>
      <h4 className="mb-3 text-sm font-bold text-navy">Appointment History ({detail.appointments.length})</h4>
      {detail.appointments.length === 0 ? <Empty message="No appointments yet" /> : <div className="max-h-72 space-y-2 overflow-y-auto">{detail.appointments.map((a) => <div key={a.id} className="rounded-xl border border-slate-100 p-3"><div className="flex items-center justify-between"><p className="text-sm font-medium text-navy">{a.service?.name}</p><Badge status={a.status} /></div><p className="mt-1 text-xs text-slate-500">{formatDate(a.appointmentDate)} · {formatTime(a.startTime)} - {formatTime(a.endTime)}</p></div>)}</div>}
    </Modal>}
  </div>;
}
