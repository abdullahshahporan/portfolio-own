import { useState } from 'react';
import { usePortfolioData } from '../context/DataContext';
import SceneTitle from './SceneTitle';

const emptyForm = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const { data } = usePortfolioData();
  const { personal, social } = data;
  const [form, setForm] = useState(emptyForm);
  const [state, setState] = useState('idle');
  const sendsDirectly = Boolean(data.web3formsKey);

  const submit = async (event) => {
    event.preventDefault();
    if (!sendsDirectly) {
      window.location.href = `mailto:${personal.email}?subject=${encodeURIComponent(form.subject || 'Portfolio enquiry')}&body=${encodeURIComponent(`Hi Abdullah,\n\n${form.message}\n\nFrom: ${form.name} (${form.email})`)}`;
      setState('handed-off');
      return;
    }
    setState('sending');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_key: data.web3formsKey, ...form, from_name: 'Portfolio Contact Form' }),
      });
      const result = await response.json();
      if (!result.success) throw new Error('Submission failed');
      setState('sent');
      setForm(emptyForm);
    } catch { setState('error'); }
  };

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (state !== 'sending') setState('idle');
  };

  const socials = [
    { label: 'GitHub', href: social.github },
    { label: 'LinkedIn', href: social.linkedin },
    { label: 'Facebook', href: social.facebook },
    { label: 'Instagram', href: social.instagram },
    { label: 'Website', href: social.website },
  ].filter((item) => item.href);

  return (
    <section id="contact" className="scene contact" data-formation="7" aria-labelledby="contact-title">
      <div className="container-x contact-grid">
        <div>
          <SceneTitle id="contact-title" text="Let's build the next one." />
          <p className="section-lede">Open to internships, collaborations and freelance work.</p>
          {personal.email && <a className="contact-email" href={`mailto:${personal.email}`}>{personal.email}</a>}
          {socials.length > 0 && (
            <ul className="social-list">
              {socials.map((item) => <li key={item.label}><a className="text-link" href={item.href} target="_blank" rel="noreferrer">{item.label}</a></li>)}
            </ul>
          )}
        </div>

        <form className="form" onSubmit={submit} aria-describedby="form-note">
          <div className="form-row">
            <label className="field">Name<input className="input" required autoComplete="name" value={form.name} onChange={update('name')} /></label>
            <label className="field">Email<input className="input" required type="email" autoComplete="email" value={form.email} onChange={update('email')} /></label>
          </div>
          <label className="field">Subject<input className="input" value={form.subject} onChange={update('subject')} /></label>
          <label className="field">Message<textarea className="input" required rows="5" value={form.message} onChange={update('message')} /></label>
          <div>
            <button type="submit" className="btn btn-primary" disabled={state === 'sending'} aria-busy={state === 'sending'}>
              {state === 'sending' ? 'Sending' : sendsDirectly ? 'Send message' : 'Open in email app'}
            </button>
          </div>
          <p id="form-note" className={`form-status ${state === 'error' ? 'is-error' : state === 'sent' ? 'is-success' : ''}`} role="status">
            {state === 'error' && `The message did not send. Please write to ${personal.email} directly.`}
            {state === 'sent' && 'Message sent. Thank you.'}
            {state === 'handed-off' && `Your email app should now be open with this message. If it is not, write to ${personal.email}.`}
          </p>
        </form>
      </div>
    </section>
  );
}
