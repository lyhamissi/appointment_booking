import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CalendarDays, CheckCircle2, Clock, Loader2, ArrowLeft } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, getErrorMessage } from '../lib/api';
import type { Service, Slot } from '../types';
import { today, money, formatDate } from '../lib/utils';
import { Alert, Button, Card, Input, Select, Textarea } from '../components/ui';

const schema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().regex(/^\+?[0-9\s\-()]{7,20}$/, 'Enter a valid phone number'),
  serviceId: z.string().min(1, 'Please select a service'),
  appointmentDate: z.string().min(1, 'Please choose a date').refine((d) => d >= today(), 'Date cannot be in the past'),
  startTime: z.string().min(1, 'Please choose a time slot'),
  notes: z.string().max(1000).optional(),
});
type FormData = z.infer<typeof schema>;

export default function Booking() {
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get('serviceId') || '';
  const [services, setServices] = useState<Service[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ id: string; date: string; time: string; service: string } | null>(null);

  const { register, handleSubmit, watch, formState: { errors, isSubmitted }, setValue, trigger } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { fullName: '', email: '', phone: '', serviceId: '', appointmentDate: today(), startTime: '', notes: '' },
  });
  const serviceId = watch('serviceId');
  const date = watch('appointmentDate');
  const selectedTime = watch('startTime');
  const selectedService = useMemo(() => services.find((s) => s.id === serviceId), [services, serviceId]);

  useEffect(() => {
    api.get('/services')
      .then((r) => {
        const active = (r.data.data as Service[]).filter((s) => s.isActive);
        setServices(active);
        if (preselectedServiceId && active.some((s) => s.id === preselectedServiceId)) {
          setValue('serviceId', preselectedServiceId, { shouldValidate: false, shouldDirty: true });
        }
      })
      .catch((e) => setError(getErrorMessage(e)));
  }, [preselectedServiceId, setValue]);

  const fetchSlots = async (svcId: string, d: string) => {
    setSlotsLoading(true);
    setSlotsError('');
    try {
      const r = await api.get('/availability', { params: { date: d, serviceId: svcId } });
      setSlots(r.data.data.slots);
    } catch (e) {
      setSlotsError(getErrorMessage(e));
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    setValue('startTime', '', { shouldValidate: isSubmitted });
    if (!serviceId || !date) { setSlots([]); setSlotsError(''); return; }
    if (date < today()) { setSlots([]); setSlotsError('Please choose today or a future date.'); return; }
    fetchSlots(serviceId, date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceId, date]);

  const onSubmit = async (data: FormData) => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const { data: response } = await api.post('/appointments', data);
      const service = services.find((s) => s.id === data.serviceId);
      setConfirmation({ id: response.data.id, date: data.appointmentDate, time: data.startTime, service: service?.name || '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      const msg = getErrorMessage(e);
      setError(msg);
      if (msg.toLowerCase().includes('already booked') || msg.toLowerCase().includes('slot')) {
        setValue('startTime', '', { shouldValidate: true });
        if (data.serviceId && data.appointmentDate) await fetchSlots(data.serviceId, data.appointmentDate);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) return <div className="mx-auto max-w-2xl px-5 py-20">
    <Card className="p-10 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={36} /></div>
      <h1 className="text-3xl font-bold text-navy">Booking Confirmed!</h1>
      <p className="mt-3 text-slate-600">Your appointment request has been received. We'll confirm it shortly.</p>
      <div className="mx-auto mt-8 max-w-md space-y-3 rounded-xl bg-slate-50 p-6 text-left text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Reference</span><span className="font-mono font-semibold text-navy">{confirmation.id.slice(0, 8).toUpperCase()}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Service</span><span className="font-semibold text-navy">{confirmation.service}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="font-semibold text-navy">{formatDate(confirmation.date)}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Time</span><span className="font-semibold text-navy">{confirmation.time}</span></div>
      </div>
      <div className="mt-8 flex justify-center gap-3">
        <button onClick={() => { setConfirmation(null); window.location.reload(); }} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Book Another</button>
        <Link to="/" className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy">Back Home</Link>
      </div>
    </Card>
  </div>;

  return <div className="bg-slate-50 py-14">
    <div className="mx-auto max-w-6xl px-5">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to home</Link>
      <div className="mb-8"><h1 className="text-3xl font-bold text-navy">Book an Appointment</h1><p className="mt-2 text-slate-600">Fill in your details and choose a time that suits you.</p></div>
      {error && <div className="mb-5"><Alert type="error" message={error} onClose={() => setError('')} /></div>}
      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-navy"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">1</span> Your Details</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Input label="Full Name *" placeholder="Afua Hamissi" error={errors.fullName?.message} {...register('fullName', { onBlur: () => trigger('fullName') })} />
            <Input label="Email Address *" type="email" placeholder="lyhamissi@gmail.com" error={errors.email?.message} {...register('email', { onBlur: () => trigger('email') })} />
            <Input label="Phone Number *" type="tel" placeholder="+250 793 213 119" error={errors.phone?.message} {...register('phone', { onBlur: () => trigger('phone') })} />
            <Select label="Service *" error={errors.serviceId?.message} {...register('serviceId', { onChange: () => { setValue('startTime', '', { shouldValidate: false }); trigger('serviceId'); } })}>
              <option value="">Select a service</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {money(s.price)} ({s.duration} min)</option>)}
            </Select>
          </div>
          <div className="my-8 border-t border-slate-100" />
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-navy"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">2</span> Date & Time</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Input label="Appointment Date *" type="date" min={today()} error={errors.appointmentDate?.message} {...register('appointmentDate', { onChange: () => { setValue('startTime', '', { shouldValidate: false }); trigger('appointmentDate'); } })} />
            <div><span className="mb-1.5 block text-sm font-medium text-slate-700">Duration</span><div className="flex h-[46px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-600"><Clock size={16} />{selectedService ? `${selectedService.duration} minutes` : '— minutes'}</div></div>
          </div>
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">Available Time Slots *</span>
              {(slotsLoading || submitting) && <span className="flex items-center gap-1.5 text-xs text-slate-500"><Loader2 size={13} className="animate-spin" /> {slotsLoading ? 'Loading slots...' : 'Booking...'}</span>}
            </div>
            {slotsError && <Alert type="error" message={slotsError} />}
            {!serviceId && <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">Select a service and date to see available time slots.</p>}
            {serviceId && date && !slotsLoading && slots.length > 0 && <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">{slots.map((slot) => <button key={slot.start} type="button" disabled={!slot.available || submitting} onClick={() => { setValue('startTime', slot.start, { shouldValidate: true, shouldDirty: true }); trigger('startTime'); }} className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition ${!slot.available ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through' : selectedTime === slot.start ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm' : 'border-slate-200 bg-white text-navy hover:border-indigo-400 hover:bg-indigo-50'}`}>{slot.start}</button>)}</div>}
            {serviceId && date && !slotsLoading && slots.length === 0 && !slotsError && <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">No slots available for this date. Please choose another date.</p>}
            {errors.startTime && <p className="mt-2 text-xs text-rose-600">{errors.startTime.message}</p>}
          </div>
          <div className="mt-6"><Textarea label="Notes (Optional)" rows={3} placeholder="Anything we should know?" error={errors.notes?.message} {...register('notes')} /></div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <p className="flex items-center gap-2 text-xs text-slate-500"><CalendarDays size={15} /> Business hours: Mon-Fri 8AM-6PM</p>
            <Button type="submit" loading={submitting} className="bg-indigo-600 px-8 text-white hover:bg-indigo-700">Confirm Booking</Button>
          </div>
        </form>
      </Card>
    </div>
  </div>;
}
