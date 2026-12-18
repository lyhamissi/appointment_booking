import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Power } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import type { Service } from '../../types';
import { money } from '../../lib/utils';
import { Alert, Button, Card, Empty, Input, Modal, Select, Textarea } from '../../components/ui';

type FormState = { name: string; description: string; duration: number; price: number; isActive: boolean };

export default function ServicesAdmin() {
  const [services, setServices] = useState<Service[]>([]);
  const [editing, setEditing] = useState<Service | 'new' | null>(null);
  const [form, setForm] = useState<FormState>({ name: '', description: '', duration: 30, price: 0, isActive: true });
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/services').then((r) => setServices(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const notify = (message: string, type: 'success' | 'error' = 'success') => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

  const openNew = () => { setForm({ name: '', description: '', duration: 30, price: 0, isActive: true }); setEditing('new'); };
  const openEdit = (s: Service) => { setForm({ name: s.name, description: s.description, duration: s.duration, price: Number(s.price), isActive: s.isActive }); setEditing(s); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing === 'new') { await api.post('/services', form); notify('Service created'); }
      else { await api.put(`/services/${(editing as Service).id}`, form); notify('Service updated'); }
      setEditing(null); load();
    } catch (err) { notify(getErrorMessage(err), 'error'); }
    finally { setSaving(false); }
  };

  const remove = async (s: Service) => {
    if (!window.confirm(`Delete "${s.name}"? Existing appointments will also be removed.`)) return;
    try { await api.delete(`/services/${s.id}`); notify('Service deleted'); load(); }
    catch (e) { notify(getErrorMessage(e), 'error'); }
  };

  const toggle = async (s: Service) => {
    try { await api.put(`/services/${s.id}`, { isActive: !s.isActive }); notify(`Service ${!s.isActive ? 'activated' : 'deactivated'}`); load(); }
    catch (e) { notify(getErrorMessage(e), 'error'); }
  };

  return <div>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-navy">Services</h1><p className="mt-1 text-sm text-slate-500">Manage the services customers can book</p></div><Button onClick={openNew} className="bg-indigo-600 text-white hover:bg-indigo-700"><Plus size={16} /> Add Service</Button></div>
    {alert && <div className="mb-4"><Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} /></div>}
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {services.length === 0 ? <Card className="col-span-full"><Empty message="No services yet. Add your first service." /></Card> : services.map((s) => <Card key={s.id} className="p-5">
        <div className="flex items-start justify-between"><div><h3 className="text-base font-bold text-navy">{s.name}</h3><span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{s.isActive ? 'ACTIVE' : 'INACTIVE'}</span></div><div className="flex gap-1"><button onClick={() => openEdit(s)} title="Edit" className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={15} /></button><button onClick={() => toggle(s)} title="Activate / Deactivate" className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"><Power size={15} /></button><button onClick={() => remove(s)} title="Delete" className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button></div></div>
        <p className="mt-3 min-h-[40px] text-sm text-slate-600">{s.description || 'No description'}</p>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-lg font-bold text-indigo-600">{money(s.price)}</span><span className="text-xs text-slate-500">{s.duration} minutes</span></div>
      </Card>)}
    </div>
    {editing && <Modal title={editing === 'new' ? 'Add Service' : 'Edit Service'} onClose={() => setEditing(null)}>
      <form onSubmit={save} className="space-y-4">
        <Input label="Service Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Haircut & Styling" required />
        <Textarea label="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description" />
        <div className="grid grid-cols-2 gap-3"><Input label="Duration (minutes)" type="number" min={1} max={480} value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} required /><Input label="Price ($)" type="number" min={0} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required /></div>
        <Select label="Status" value={form.isActive ? 'true' : 'false'} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })}><option value="true">Active</option><option value="false">Inactive</option></Select>
        <div className="flex justify-end gap-2 pt-2"><Button type="button" onClick={() => setEditing(null)} className="border border-slate-300 bg-white text-slate-600">Cancel</Button><Button type="submit" loading={saving} className="bg-indigo-600 text-white hover:bg-indigo-700">Save Service</Button></div>
      </form>
    </Modal>}
  </div>;
}
