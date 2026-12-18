import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Clock, Scissors, ShieldCheck, Sparkles, Star, CheckCircle2, Phone, Mail, MapPin } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Service } from '../types';
import { money, formatTime } from '../lib/utils';
import { Alert, Button, Card, Empty, Input, Textarea } from '../components/ui';

type NextAvailable = { serviceId: string; serviceName: string; serviceSlug: string; startTime: string; endTime: string };
type HomeData = { date: string; stats: { bookingsCount?: number }; nextAvailable: NextAvailable[] };

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState('');
  const [homeData, setHomeData] = useState<HomeData | null>(null);
  const [homeLoading, setHomeLoading] = useState(true);
  const [contact, setContact] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactState, setContactState] = useState<{ error?: string; success?: string; loading?: boolean }>({});
  useEffect(() => {
    setServicesLoading(true);
    api.get('/services', { params: { active: true } })
      .then((r) => setServices((r.data.data as Service[]).slice(0, 6)))
      .catch((e) => setServicesError(getErrorMessage(e)))
      .finally(() => setServicesLoading(false));
  }, []);
  useEffect(() => {
    setHomeLoading(true);
    api.get('/public/home')
      .then((r) => setHomeData(r.data.data))
      .catch(() => setHomeData(null))
      .finally(() => setHomeLoading(false));
  }, []);

  const sendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactState({ loading: true });
    try {
      await api.post('/enquiries', contact);
      setContactState({ success: 'Thanks! Your message has been sent.' });
      setContact({ name: '', email: '', subject: '', message: '' });
    } catch (err) { setContactState({ error: getErrorMessage(err) }); }
  };
  return <>
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1.5 text-xs font-semibold text-indigo-700"><Sparkles size={14} /> Your time, beautifully organized</span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-navy md:text-6xl">Look your best.<br /><span className="text-indigo-600">Book in seconds.</span></h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">BookEase connects you with experienced professionals for hair, beauty and wellness services. Choose your service, pick a time that works, and we'll handle the rest.</p>
          <div className="mt-8 flex flex-wrap gap-4"><Link to="/book" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">Book Appointment <ArrowRight size={18} /></Link><a href="#services" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-navy hover:border-indigo-300">Explore Services</a></div>
          <div className="mt-10 flex flex-wrap gap-8 text-sm text-slate-600"><span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-500" /> Instant confirmation</span><span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-500" /> No double bookings</span><span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-500" /> Easy rescheduling</span></div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-indigo-100/50 blur-2xl" />
          <div className="relative rounded-3xl border border-white bg-white p-8 shadow-2xl shadow-indigo-100">
            <div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Next available</p><p className="text-lg font-bold text-navy">Today's schedule</p></div>{homeData && homeData.nextAvailable.length > 0 && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Open</span>}</div>
            {homeLoading ? <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="h-[72px] animate-pulse rounded-xl bg-slate-100" />)}</div>
            : homeData && homeData.nextAvailable.length > 0 ? homeData.nextAvailable.map((slot) => <Link key={`${slot.serviceId}-${slot.startTime}`} to={`/book?serviceId=${slot.serviceId}`} className="mb-3 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/40"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600"><Clock size={18} /></div><div><p className="text-sm font-semibold text-navy">{formatTime(slot.startTime)}</p><p className="text-xs text-slate-500">{slot.serviceName}</p></div></div><span className="text-xs font-medium text-emerald-600">Available</span></Link>)
            : <div className="rounded-xl border border-slate-100 bg-slate-50 p-5 text-sm text-slate-600">No available slots for today. Check another date when booking.</div>}
            <Link to="/book" className="mt-4 block rounded-xl bg-navy py-3 text-center text-sm font-semibold text-white hover:bg-slate-800">Reserve a slot</Link>
          </div>
        </div>
      </div>
    </section>

    <section id="services" className="mx-auto max-w-7xl px-5 py-20">
      <div className="mb-12 text-center"><span className="text-sm font-semibold uppercase tracking-wider text-indigo-600">What we offer</span><h2 className="mt-2 text-3xl font-bold text-navy md:text-4xl">Our Services</h2><p className="mx-auto mt-3 max-w-xl text-slate-600">Professional services tailored to you, with transparent pricing and flexible scheduling.</p></div>
      {servicesError && <div className="mx-auto mb-6 max-w-2xl"><Alert type="error" message={servicesError} /></div>}
      {servicesLoading ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((i) => <div key={i} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />)}</div>
      : services.length === 0 ? <Card className="mx-auto max-w-2xl"><Empty message="No services available right now. Please check back soon." /></Card>
      : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => <Link key={service.id} to={`/services/${service.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Scissors size={22} /></div>
          <h3 className="text-lg font-bold text-navy">{service.name}</h3><p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">{service.description || 'No description provided.'}</p>
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><div><span className="text-lg font-bold text-indigo-600">{money(service.price)}</span><span className="ml-2 text-xs text-slate-500">{service.duration} min</span></div><span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-navy group-hover:bg-indigo-600 group-hover:text-white">View & Book</span></div>
        </Link>)}
      </div>}
    </section>

    <section id="about" className="bg-slate-50 py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:grid-cols-2">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-10 text-white"><h3 className="text-3xl font-bold">A better way to book</h3><p className="mt-4 text-indigo-100">We built BookEase to remove the back-and-forth of scheduling. Real-time availability, instant confirmation, and reminders mean you can focus on what matters.</p>
          {homeData?.stats.bookingsCount ? <div className="mt-8 grid grid-cols-1 gap-4 text-center sm:max-w-xs"><div className="rounded-xl bg-white/10 px-4 py-3"><p className="text-2xl font-bold">{homeData.stats.bookingsCount.toLocaleString()}</p><p className="text-xs text-indigo-200">Bookings recorded</p></div></div> : null}
        </div>
        <div><h2 className="text-3xl font-bold text-navy">Why choose us?</h2><div className="mt-8 space-y-5">
          {[[CalendarCheck, 'Real-time availability', 'See exactly which slots are open before you book.'], [ShieldCheck, 'No double bookings', 'Our system guarantees your slot is yours alone.'], [Star, 'Exceptional service', 'Experienced professionals dedicated to you.']].map(([Icon, title, desc]) => { const I = Icon as typeof CalendarCheck; return <div key={title as string} className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm"><I size={20} /></span><div><h4 className="font-semibold text-navy">{title as string}</h4><p className="text-sm text-slate-600">{desc as string}</p></div></div>; })}
        </div></div>
      </div>
    </section>

    <section id="contact" className="mx-auto max-w-7xl px-5 py-20">
      <div className="grid gap-8 md:grid-cols-2">
        <div><h2 className="text-3xl font-bold text-navy">Get in touch</h2><p className="mt-3 max-w-md text-slate-600">Have a question? Send us a message and our team will get back to you.</p><div className="mt-8 space-y-4 text-sm text-slate-600"><span className="flex items-center gap-3"><Phone size={18} className="text-indigo-600" /> +250 793 213 119</span><span className="flex items-center gap-3"><Mail size={18} className="text-indigo-600" /> lyhamissi@gmail.com</span><span className="flex items-center gap-3"><MapPin size={18} className="text-indigo-600" /> Kigali, Rwanda</span></div></div>
        <form onSubmit={sendEnquiry} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {contactState.error && <Alert type="error" message={contactState.error} />}
          {contactState.success && <Alert type="success" message={contactState.success} />}
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Your Name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} required /><Input label="Email" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} required /></div>
          <Input label="Subject" value={contact.subject} onChange={(e) => setContact({ ...contact, subject: e.target.value })} required />
          <Textarea label="Message" rows={4} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} required />
          <Button type="submit" loading={contactState.loading} className="bg-indigo-600 text-white hover:bg-indigo-700">Send Message</Button>
        </form>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-10 text-center"><h2 className="text-3xl font-bold text-navy">Ready to get started?</h2><p className="mt-3 text-slate-600">Join hundreds of happy clients. Book your appointment today.</p><Link to="/book" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 font-semibold text-white hover:bg-indigo-700">Book Now <ArrowRight size={18} /></Link></section>
  </>;
}
