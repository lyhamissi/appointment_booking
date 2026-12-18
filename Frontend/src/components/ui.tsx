import React, { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';

export function Button({ children, className = '', loading, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return <button {...props} disabled={props.disabled || loading} className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${className}`}>{loading && <Loader2 size={16} className="animate-spin" />}{children}</button>;
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; leftIcon?: ReactNode };
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input({ label, error, className = '', leftIcon, ...props }, ref) {
  return <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
    <div className="relative">
      {leftIcon && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">{leftIcon}</span>}
      <input ref={ref} {...props} className={`h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${leftIcon ? 'pl-10' : ''} ${error ? 'border-rose-400' : ''} ${className}`} />
    </div>
    {error && <span className="mt-1 flex items-center gap-1 text-xs text-rose-600"><AlertCircle size={12} />{error}</span>}
  </label>;
});

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: ReactNode };
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, error, children, className = '', ...props }, ref) {
  return <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
    <select ref={ref} {...props} className={`h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm leading-5 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${error ? 'border-rose-400' : ''} ${className}`}>{children}</select>
    {error && <span className="mt-1 flex items-center gap-1 text-xs text-rose-600"><AlertCircle size={12} />{error}</span>}
  </label>;
});

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string };
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ label, error, className = '', ...props }, ref) {
  return <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
    <textarea ref={ref} {...props} className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${error ? 'border-rose-400' : ''} ${className}`} />
    {error && <span className="mt-1 flex items-center gap-1 text-xs text-rose-600"><AlertCircle size={12} />{error}</span>}
  </label>;
});

export function Alert({ type, message, onClose }: { type: 'success' | 'error'; message: string; onClose?: () => void }) {
  const success = type === 'success';
  return <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${success ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}>
    {success ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
    <span className="flex-1">{message}</span>
    {onClose && <button onClick={onClose} aria-label="Close"><X size={16} /></button>}
  </div>;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function Badge({ status }: { status: string }) {
  const colors: Record<string, string> = { PENDING: 'bg-amber-100 text-amber-700', CONFIRMED: 'bg-emerald-100 text-emerald-700', CANCELLED: 'bg-rose-100 text-rose-700', NEW: 'bg-blue-100 text-blue-700', READ: 'bg-slate-100 text-slate-600', CLOSED: 'bg-emerald-100 text-emerald-700', ACTIVE: 'bg-emerald-100 text-emerald-700', INACTIVE: 'bg-slate-100 text-slate-600' };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status] || colors.NEW}`}>{status}</span>;
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
      <div className="mb-5 flex items-center justify-between"><h3 className="text-lg font-bold text-navy">{title}</h3><button onClick={onClose} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X size={20} /></button></div>
      {children}
    </div>
  </div>;
}

export function Empty({ message }: { message: string }) {
  return <div className="py-12 text-center text-sm text-slate-500">{message}</div>;
}
