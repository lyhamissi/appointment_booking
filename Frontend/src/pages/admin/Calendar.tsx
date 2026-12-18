import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { api } from '../../lib/api';
import type { Appointment } from '../../types';
import { formatTime } from '../../lib/utils';
import { Card, Empty } from '../../components/ui';

const now = new Date();

export default function CalendarPage() {
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => { api.get('/appointments').then((r) => setAppointments(r.data.data)).catch(() => {}); }, []);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prefix = ['2026', String(month + 1).padStart(2, '0')];
  const key = (d: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const byDate = (d: number) => appointments.filter((a) => a.appointmentDate === key(d) && a.status !== 'CANCELLED');
  void prefix;

  const shift = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear()); setMonth(next.getMonth()); setSelected(null);
  };

  return <div>
    <div className="mb-6"><h1 className="text-2xl font-bold text-navy">Calendar</h1><p className="mt-1 text-sm text-slate-500">Monthly view of scheduled appointments</p></div>
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="p-5 xl:col-span-2">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold text-navy">{new Date(year, month, 1).toLocaleString('en', { month: 'long', year: 'numeric' })}</h2><div className="flex gap-2"><button onClick={() => shift(-1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><ChevronLeft size={18} /></button><button onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">Today</button><button onClick={() => shift(1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><ChevronRight size={18} /></button></div></div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase text-slate-400">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-2">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }, (_, i) => <div key={`empty-${i}`} />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
            const items = byDate(d);
            const isToday = d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
            return <button key={d} onClick={() => setSelected(key(d))} className={`min-h-[76px] rounded-lg border p-1.5 text-left transition ${selected === key(d) ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-indigo-300'} ${isToday ? 'ring-1 ring-inset ring-indigo-400' : ''}`}>
              <span className={`text-xs font-semibold ${isToday ? 'text-indigo-600' : 'text-slate-600'}`}>{d}</span>
              {items.slice(0, 2).map((a) => <span key={a.id} className={`mt-1 block truncate rounded px-1 py-0.5 text-[10px] ${a.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{formatTime(a.startTime)} {a.customer?.fullName.split(' ')[0]}</span>)}
              {items.length > 2 && <span className="mt-0.5 block text-[10px] text-slate-400">+{items.length - 2} more</span>}
            </button>;
          })}
        </div>
      </Card>
      <Card className="p-5">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-navy"><CalendarDays size={19} className="text-indigo-600" /> {selected ? new Date(`${selected}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : 'Select a date'}</h2>
        {!selected ? <Empty message="Click a day to view its appointments" /> : byDate(Number(selected.slice(-2))).length === 0 ? <Empty message="No appointments on this day" /> : <div className="space-y-3">{byDate(Number(selected.slice(-2))).map((a) => <div key={a.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><p className="text-sm font-semibold text-navy">{formatTime(a.startTime)} - {formatTime(a.endTime)}</p><p className="mt-1 text-xs text-slate-600">{a.customer?.fullName} · {a.service?.name}</p><span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${a.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{a.status}</span></div>)}</div>}
      </Card>
    </div>
  </div>;
}
