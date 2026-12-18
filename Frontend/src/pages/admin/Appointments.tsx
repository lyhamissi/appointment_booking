import { useCallback, useEffect, useState } from 'react';
import { Search, Filter, Eye, Edit3, Check, X, Trash2, Plus, CalendarDays } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import type { Appointment, Service } from '../../types';
import { formatDate, formatTime } from '../../lib/utils';
import { Alert, Badge, Button, Card, Empty, Input, Modal, Select, Textarea } from '../../components/ui';

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [form, setForm] = useState({ customerId: '', serviceId: '', appointmentDate: '', startTime: '', notes: '', status: 'PENDING' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api.get('/appointments', { params: { search, status, date } })
      .then((r) => setAppointments(r.data.data))
      .catch((e) => setAlert({ type: 'error', message: getErrorMessage(e) }))
      .finally(() => setLoading(false));
  }, [search, status, date]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api.get('/services').then((r) => setServices(r.data.data)).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const changeStatus = async (id: string, newStatus: string) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status: newStatus });
      notify(`Appointment ${newStatus.toLowerCase()} successfully`);
      load();
      if (detail?.id === id) setDetail({ ...detail, status: newStatus as Appointment['status'] });
    } catch (e) { notify(getErrorMessage(e), 'error'); }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this appointment permanently?')) return;
    try { await api.delete(`/appointments/${id}`); notify('Appointment deleted'); setDetail(null); load(); }
    catch (e) { notify(getErrorMessage(e), 'error'); }
  };

  const openEdit = (a: Appointment) => {
    setEditing(a);
    setForm({ customerId: a.customerId, serviceId: a.serviceId, appointmentDate: a.appointmentDate, startTime: a.startTime, notes: a.notes || '', status: a.status });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/appointments/${editing!.id}`, form);
      notify('Appointment updated'); setEditing(null); load();
    } catch (err) { notify(getErrorMessage(err), 'error'); }
    finally { setSaving(false); }
  };

  return <div>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-navy">Appointments</h1><p className="mt-1 text-sm text-slate-500">Manage and track all bookings</p></div><Button onClick={load} className="border border-slate-300 bg-white text-navy hover:bg-slate-50"><Plus size={16} /> Refresh</Button></div>
    {alert && <div className="mb-4"><Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} /></div>}
    <Card className="mb-5 p-4">
      <div className="grid gap-3 md:grid-cols-4">
        <div className="relative"><Search size={16} className="absolute left-3 top-3.5 text-slate-400" /><Input label="Search" placeholder="Name or email" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" /></div>
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="CONFIRMED">Confirmed</option><option value="CANCELLED">Cancelled</option></Select>
        <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <div className="flex items-end"><Button onClick={() => { setSearch(''); setStatus(''); setDate(''); }} className="w-full border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"><Filter size={15} /> Clear Filters</Button></div>
      </div>
    </Card>
    <Card className="overflow-hidden">
      {loading ? <div className="py-16 text-center text-sm text-slate-500">Loading appointments...</div> : appointments.length === 0 ? <Empty message="No appointments found. Try adjusting your filters." /> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr>{['Customer', 'Service', 'Date & Time', 'Status', 'Actions'].map((h) => <th key={h} className="whitespace-nowrap px-5 py-3.5 font-medium">{h}</th>)}</tr></thead><tbody>{appointments.map((a) => <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50/60">
        <td className="px-5 py-3.5"><p className="font-semibold text-navy">{a.customer?.fullName || 'Unknown'}</p><p className="text-xs text-slate-500">{a.customer?.email}</p></td>
        <td className="px-5 py-3.5 text-slate-600">{a.service?.name}<span className="block text-xs text-slate-400">{a.service?.duration} min</span></td>
        <td className="whitespace-nowrap px-5 py-3.5 text-slate-600"><span className="flex items-center gap-1.5"><CalendarDays size={14} className="text-slate-400" />{formatDate(a.appointmentDate)}</span><span className="ml-5 text-xs text-slate-500">{formatTime(a.startTime)} - {formatTime(a.endTime)}</span></td>
        <td className="px-5 py-3.5"><Badge status={a.status} /></td>
        <td className="px-5 py-3.5"><div className="flex items-center gap-1">
          <button title="View details" onClick={() => setDetail(a)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><Eye size={16} /></button>
          <button title="Edit" onClick={() => openEdit(a)} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"><Edit3 size={16} /></button>
          {a.status !== 'CONFIRMED' && <button title="Confirm" onClick={() => changeStatus(a.id, 'CONFIRMED')} className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"><Check size={16} /></button>}
          {a.status !== 'CANCELLED' && <button title="Cancel" onClick={() => changeStatus(a.id, 'CANCELLED')} className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"><X size={16} /></button>}
          <button title="Delete" onClick={() => remove(a.id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
        </div></td>
      </tr>)}</tbody></table></div>}
    </Card>

    {detail && <Modal title="Appointment Details" onClose={() => setDetail(null)}>
      <div className="space-y-3 text-sm">
        {[['Reference', detail.id.slice(0, 8).toUpperCase()], ['Customer', detail.customer?.fullName || ''], ['Email', detail.customer?.email || ''], ['Phone', detail.customer?.phone || ''], ['Service', detail.service?.name || ''], ['Date', formatDate(detail.appointmentDate)], ['Time', `${formatTime(detail.startTime)} - ${formatTime(detail.endTime)}`], ['Notes', detail.notes || '—']].map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-slate-100 py-2"><span className="text-slate-500">{label}</span><span className="text-right font-medium text-navy">{value}</span></div>)}
        <div className="flex justify-between py-2"><span className="text-slate-500">Status</span><Badge status={detail.status} /></div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {detail.status !== 'CONFIRMED' && <Button onClick={() => changeStatus(detail.id, 'CONFIRMED')} className="bg-emerald-600 text-white hover:bg-emerald-700"><Check size={15} /> Confirm</Button>}
        {detail.status !== 'CANCELLED' && <Button onClick={() => changeStatus(detail.id, 'CANCELLED')} className="bg-amber-500 text-white hover:bg-amber-600"><X size={15} /> Cancel</Button>}
        <Button onClick={() => { openEdit(detail); setDetail(null); }} className="bg-indigo-600 text-white hover:bg-indigo-700"><Edit3 size={15} /> Edit</Button>
        <Button onClick={() => remove(detail.id)} className="bg-rose-600 text-white hover:bg-rose-700"><Trash2 size={15} /> Delete</Button>
      </div>
    </Modal>}

    {editing && <Modal title="Edit Appointment" onClose={() => setEditing(null)}>
      <form onSubmit={saveEdit} className="space-y-4">
        <Select label="Customer" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
          <option value="">Select customer</option>
          {appointments.filter((a) => a.customer).map((a) => <option key={a.customerId} value={a.customerId}>{a.customer!.fullName} ({a.customer!.email})</option>)}
        </Select>
        <Select label="Service" value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })}>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <div className="grid grid-cols-2 gap-3"><Input label="Date" type="date" value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} required /><Input label="Start Time" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required /></div>
        <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>PENDING</option><option>CONFIRMED</option><option>CANCELLED</option></Select>
        <Textarea label="Notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <div className="flex justify-end gap-2 pt-2"><Button type="button" onClick={() => setEditing(null)} className="border border-slate-300 bg-white text-slate-600">Cancel</Button><Button type="submit" loading={saving} className="bg-indigo-600 text-white hover:bg-indigo-700">Save Changes</Button></div>
      </form>
    </Modal>}
  </div>;
}
