'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Magnetic } from '@/components/ui/Magnetic';
import { buildMailto, LIMITS, validateContact, type ContactErrors, type ContactFields } from '@/lib/contact';

const EMPTY: ContactFields = { name: '', email: '', subject: '', message: '' };

// No mail backend is configured, so this never claims a message was sent. It validates the fields and
// opens the visitor's email app with everything filled in; the address is shown beside it as a fallback.
export function ContactForm({ to }: { to: string }) {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const id = useId();

  const set = (k: keyof ContactFields) => (e: { target: { value: string } }) => setFields((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateContact(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setStatus('Please fix the highlighted fields.');
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus('Opening your email app with the message filled in.');
    window.location.href = buildMailto(to, fields);
  };

  const field = (k: keyof ContactFields, label: string, props: Record<string, unknown> = {}, area = false) => {
    const err = errors[k];
    const common = {
      id: `${id}-${k}`, name: k, value: fields[k], onChange: set(k),
      'aria-invalid': err ? true : undefined, 'aria-describedby': err ? `${id}-${k}-err` : undefined, ...props,
    };
    return (
      <div className="field">
        <label htmlFor={`${id}-${k}`}>{label}</label>
        {area ? <textarea {...common} /> : <input {...common} />}
        {err && <p id={`${id}-${k}-err`} className="field-error">{err}</p>}
      </div>
    );
  };

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {field('name', 'Name', { autoComplete: 'name', maxLength: LIMITS.name, required: true })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: LIMITS.email, required: true })}
      </div>
      {field('subject', 'Subject (optional)', { maxLength: LIMITS.subject })}
      {field('message', 'Message', { maxLength: LIMITS.message, required: true }, true)}
      <div className="flex flex-wrap items-center gap-4">
        <Magnetic><button type="submit" className="btn btn-primary">Open in email app</button></Magnetic>
        <p className="faint text-sm">This form opens your own email app. Nothing is sent from this site.</p>
      </div>
      <p className="muted text-sm" role="status" aria-live="polite">{status}</p>
    </form>
  );
}
