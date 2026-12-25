export type ContactFields = { name: string; email: string; subject: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export const LIMITS = { name: 100, email: 254, subject: 150, messageMin: 10, message: 4000 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(raw: ContactFields): ContactErrors {
  const f = trimAll(raw);
  const errors: ContactErrors = {};
  if (!f.name) errors.name = 'Enter your name.';
  else if (f.name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`;
  if (!EMAIL.test(f.email) || f.email.length > LIMITS.email) errors.email = 'Enter a valid email address.';
  if (f.subject.length > LIMITS.subject) errors.subject = `Keep the subject under ${LIMITS.subject} characters.`;
  if (f.message.length < LIMITS.messageMin) errors.message = `Write at least ${LIMITS.messageMin} characters.`;
  else if (f.message.length > LIMITS.message) errors.message = `Keep the message under ${LIMITS.message} characters.`;
  return errors;
}

// There is no mail backend, so the form opens the visitor's email app with the message filled in.
export function buildMailto(to: string, raw: ContactFields): string {
  const f = trimAll(raw);
  const subject = f.subject || `Message from ${f.name}`;
  const body = `${f.message}\n\n${f.name}\n${f.email}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function trimAll(f: ContactFields): ContactFields {
  return { name: f.name.trim(), email: f.email.trim(), subject: f.subject.trim(), message: f.message.trim() };
}
