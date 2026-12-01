import { useState, type FormEvent } from 'react';
import { Code2, Link2, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Reveal } from '../animations/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { Button } from '../components/Button';
import { profile } from '../data/profile';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000';

interface FormState {
  name: string;
  email: string;
  message: string;
}

const initialForm: FormState = { name: '', email: '', message: '' };

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function Contact() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const validate = (): boolean => {
    const nextErrors: Partial<FormState> = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email.';
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.message.trim()) nextErrors.message = 'Please enter a message.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setStatus('success');
      setForm(initialForm);
    } catch {
      setStatus('error');
      setErrorMessage('Could not reach the server. Please try again later, or email me directly.');
    }
  };

  return (
    <section id="contact" className="relative py-24" aria-label="Contact">
      <div className="section-pad">
        <SectionHeading
          eyebrow="Contact"
          title="Let's build something"
          description="Have a role, project, or question in mind? Reach out — I usually reply within a day or two."
        />

        <div className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-5">
          <Reveal className="glass-panel p-6 sm:p-7 lg:col-span-2" as="div">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-accent-cyan">Direct contact</h3>
            <ul className="mt-5 space-y-4 text-sm text-slate-300">
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="focus-ring flex items-center gap-3 rounded-lg py-1 hover:text-accent-cyan"
                >
                  <Mail size={16} aria-hidden="true" /> {profile.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="focus-ring flex items-center gap-3 rounded-lg py-1 hover:text-accent-cyan"
                >
                  <Phone size={16} aria-hidden="true" /> {profile.phone}
                </a>
              </li>
              <li className="flex items-center gap-3 py-1">
                <MapPin size={16} aria-hidden="true" /> {profile.location}
              </li>
            </ul>

            <div className="mt-6 flex gap-3 border-t border-white/10 pt-6">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Payal Mor's GitHub profile"
                className="focus-ring glass flex h-10 w-10 items-center justify-center rounded-full hover:text-accent-cyan"
              >
                <Code2 size={18} />
              </a>
              {profile.linkedin ? (
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Payal Mor's LinkedIn profile"
                  className="focus-ring glass flex h-10 w-10 items-center justify-center rounded-full hover:text-accent-cyan"
                >
                  <Link2 size={18} />
                </a>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="glass-panel p-6 sm:p-7 lg:col-span-3" as="div">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-slate-400">
                  Name
                </label>
                <input
                  id="contact-name"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="focus-ring w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600"
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                />
                {errors.name ? (
                  <p id="contact-name-error" className="mt-1 text-xs text-red-400">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-slate-400">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="focus-ring w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                />
                {errors.email ? (
                  <p id="contact-email-error" className="mt-1 text-xs text-red-400">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-slate-400">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  value={form.message}
                  onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
                  rows={4}
                  className="focus-ring w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600"
                  placeholder="Tell me about your role, project, or question…"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                />
                {errors.message ? (
                  <p id="contact-message-error" className="mt-1 text-xs text-red-400">
                    {errors.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                disabled={status === 'submitting'}
                icon={status === 'submitting' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                className="w-full sm:w-auto"
              >
                {status === 'submitting' ? 'Sending…' : 'Send message'}
              </Button>

              <div role="status" aria-live="polite">
                {status === 'success' ? (
                  <p className="text-sm text-emerald-400">Thanks for reaching out! I'll get back to you soon.</p>
                ) : null}
                {status === 'error' ? <p className="text-sm text-red-400">{errorMessage}</p> : null}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Contact;
