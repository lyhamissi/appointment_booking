import { useEffect, useState } from 'react';
import { Mail, MailOpen } from 'lucide-react';
import { api } from '../../lib/api';
import type { Enquiry } from '../../types';
import { Badge, Card, Empty } from '../../components/ui';

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  useEffect(() => { api.get('/enquiries').then((r) => setEnquiries(r.data.data)).catch(() => {}); }, []);
  return <div>
    <div className="mb-6"><h1 className="text-2xl font-bold text-navy">Enquiries</h1><p className="mt-1 text-sm text-slate-500">Messages submitted through the contact form</p></div>
    {enquiries.length === 0 ? <Card><Empty message="No enquiries yet" /></Card> : <div className="grid gap-4 md:grid-cols-2">{enquiries.map((e) => <Card key={e.id} className="p-5"><div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">{e.status === 'NEW' ? <Mail size={17} /> : <MailOpen size={17} />}</span><div><p className="text-sm font-semibold text-navy">{e.name}</p><p className="text-xs text-slate-500">{e.email}</p></div></div><Badge status={e.status} /></div><p className="mt-4 text-sm font-semibold text-navy">{e.subject}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{e.message}</p><p className="mt-4 text-xs text-slate-400">{new Date(e.createdAt).toLocaleString()}</p></Card>)}</div>}
  </div>;
}
