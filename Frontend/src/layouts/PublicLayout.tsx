import { Link, Outlet, useLocation } from 'react-router-dom';
import { CalendarDays, Phone, Mail, MapPin, Instagram, Facebook, Twitter, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return <div className="min-h-screen bg-white">
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><CalendarDays size={22} /></span>
          <span className="text-xl font-extrabold tracking-tight text-navy">BookEase<span className="text-indigo-600">.</span></span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Home</Link>
          <Link to="/#services" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Services</Link>
          <Link to="/#about" className="text-sm font-medium text-slate-600 hover:text-indigo-600">About</Link>
          <Link to="/#contact" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Contact</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/admin/login" className="hidden text-sm font-medium text-slate-600 hover:text-indigo-600 sm:block">Login</Link>
          <Link to="/book" className={`rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 ${pathname === '/book' ? 'ring-2 ring-indigo-200' : ''}`}>Book Appointment</Link>
          <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && <nav className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
        {[['Home', '/'], ['Services', '/#services'], ['About', '/#about'], ['Contact', '/#contact'], ['Login', '/admin/login']].map(([label, to]) => <Link key={label} to={to} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700">{label}</Link>)}
      </nav>}
    </header>
    <main><Outlet /></main>
    <footer className="bg-navy text-slate-300" id="contact">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div><div className="mb-4 flex items-center gap-2 text-white"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600"><CalendarDays size={20} /></span><span className="text-lg font-bold">BookEase.</span></div><p className="text-sm leading-relaxed text-slate-400">Premium care, perfectly scheduled. Book your next appointment in minutes.</p></div>
        <div><h4 className="mb-4 text-sm font-semibold text-white">Visit Us</h4><p className="flex items-center gap-2 text-sm text-slate-400"><MapPin size={15} /> Kigali, Rwanda</p><p className="mt-2 flex items-center gap-2 text-sm text-slate-400"><Phone size={15} /> +250 793 213 119</p><p className="mt-2 flex items-center gap-2 text-sm text-slate-400"><Mail size={15} /> lyhamissi@gmail.com</p></div>
        <div><h4 className="mb-4 text-sm font-semibold text-white">Hours</h4><p className="text-sm text-slate-400">Mon - Fri: 8:00 AM - 6:00 PM</p><p className="mt-1 text-sm text-slate-400">Saturday: 9:00 AM - 4:00 PM</p><p className="mt-1 text-sm text-slate-400">Sunday: Closed</p></div>
        <div><h4 className="mb-4 text-sm font-semibold text-white">Follow Us</h4><div className="flex gap-3 text-slate-400"><Instagram size={20} /><Facebook size={20} /><Twitter size={20} /></div></div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} BookEase. All rights reserved.</div>
    </footer>
  </div>;
}
