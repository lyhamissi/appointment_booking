import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Clock, DollarSign } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Service } from '../types';
import { money } from '../lib/utils';
import { Alert, Card } from '../components/ui';

export default function ServiceDetail() {
  const { slug = '' } = useParams();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get(`/services/${slug}`)
      .then((r) => setService(r.data.data))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="mx-auto max-w-4xl px-5 py-16"><div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" /></div>;

  if (error || !service) return <div className="mx-auto max-w-3xl px-5 py-16">
    <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to home</Link>
    <Card className="p-8">
      <h1 className="text-2xl font-bold text-navy">Service not found</h1>
      <p className="mt-2 text-slate-600">{error || 'This service is unavailable or may have been removed.'}</p>
      <Link to="/#services" className="mt-6 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Browse services</Link>
    </Card>
  </div>;

  return <div className="bg-slate-50 py-14">
    <div className="mx-auto max-w-4xl px-5">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to home</Link>
      <Card className="p-8 md:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${service.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{service.isActive ? 'Available for booking' : 'Currently unavailable'}</span>
            <h1 className="mt-4 text-3xl font-bold text-navy md:text-4xl">{service.name}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">{service.description || 'No description provided for this service yet.'}</p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center gap-2 text-sm font-medium text-slate-500"><DollarSign size={16} className="text-indigo-600" /> Price</div><p className="mt-2 text-xl font-bold text-navy">{money(service.price)}</p></div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center gap-2 text-sm font-medium text-slate-500"><Clock size={16} className="text-indigo-600" /> Duration</div><p className="mt-2 text-xl font-bold text-navy">{service.duration} minutes</p></div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center gap-2 text-sm font-medium text-slate-500"><CalendarDays size={16} className="text-indigo-600" /> Booking</div><p className="mt-2 text-xl font-bold text-navy">{service.isActive ? 'Open' : 'Closed'}</p></div>
        </div>
        {!service.isActive && <div className="mt-6"><Alert type="error" message="This service is currently inactive and cannot be booked." /></div>}
        <div className="mt-8 flex flex-wrap gap-3">
          {service.isActive ? <Link to={`/book?serviceId=${service.id}`} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Book Now</Link> : <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-400">Booking unavailable</span>}
          <Link to="/#services" className="inline-flex items-center rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-navy hover:bg-slate-50">View all services</Link>
        </div>
      </Card>
    </div>
  </div>;
}
