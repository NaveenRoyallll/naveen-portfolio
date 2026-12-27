import { useState, type FormEvent } from 'react';
import { Check, Copy, Mail, MapPin, Send } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import { contactFormSchema } from '../../lib/validation';
import { DynamicIcon } from '../shared/SocialIcon';
import { safeExternalUrl } from '../../lib/utils';

export function ContactSection() {
  const { data, submitContactMessage } = usePortfolio();
  const { notify } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const socials = data.socialLinks
    .filter((s) => s.is_published && (s.platform === 'GitHub' || s.platform === 'LinkedIn'))
    .sort((a, b) => a.sort_order - b.sort_order);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.profile.email);
      setCopied(true);
      notify('Email copied to clipboard', 'info', data.profile.email);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Unable to copy email', 'error');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = contactFormSchema.safeParse({ name, email, subject, message, website });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const lastSentRaw = window.sessionStorage.getItem('naveen_contact_last_sent');
    if (lastSentRaw && Date.now() - Number(lastSentRaw) < 30_000) {
      notify('Please wait a moment', 'info', 'A message was just sent. Try again in 30 seconds.');
      return;
    }

    setSubmitting(true);
    const { error } = await submitContactMessage({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
    setSubmitting(false);

    if (error) {
      notify('Could not send message', 'error', error);
      return;
    }

    window.sessionStorage.setItem('naveen_contact_last_sent', String(Date.now()));
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    notify('Message sent', 'success', 'Thank you for reaching out — it is saved to the Admin Inbox.');
  };

  return (
    <section id="contact" className="py-24 sm:py-32 border-t border-line">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left copy */}
          <div className="lg:col-span-5 space-y-6">
            <p className="section-eyebrow text-accent">10 / Contact</p>
            <h2 className="font-display text-4xl sm:text-6xl font-semibold tracking-[-0.03em] leading-[1.02] text-ink">
              Have an idea worth building?
            </h2>
            <p className="text-base sm:text-lg text-muted leading-relaxed">
              Let&apos;s connect, exchange ideas and create something meaningful.
            </p>

            <div className="pt-4 space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Mail className="w-4 h-4 text-accent shrink-0" />
                  <span className="text-sm text-ink truncate">{data.profile.email}</span>
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1 rounded-full border border-line-strong px-3 py-1 text-[11px] font-mono-tech text-muted hover:text-ink transition-colors shrink-0"
                >
                  {copied ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4">
                <MapPin className="w-4 h-4 text-accent shrink-0" />
                <span className="text-sm text-ink">{data.profile.location}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              {socials.map((s) => {
                const href = safeExternalUrl(s.url);
                if (!href) return null;
                return (
                  <a
                    key={s.id}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent transition-colors"
                  >
                    <DynamicIcon name={s.icon_key} className="w-3.5 h-3.5" />
                    {s.label}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="editorial-card rounded-3xl p-6 sm:p-10 space-y-5"
            >
              {/* Honeypot field hidden from real users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-mono-tech uppercase tracking-[0.14em] text-muted mb-2">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none transition-colors"
                  />
                  {errors.name && <p className="text-xs text-red-400 mt-1.5">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-mono-tech uppercase tracking-[0.14em] text-muted mb-2">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none transition-colors"
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1.5">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-mono-tech uppercase tracking-[0.14em] text-muted mb-2">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship, project collaboration, or just saying hello"
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none transition-colors"
                />
                {errors.subject && <p className="text-xs text-red-400 mt-1.5">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-mono-tech uppercase tracking-[0.14em] text-muted mb-2">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a quick note about your idea, role, or timeline..."
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none transition-colors resize-y"
                />
                {errors.message && <p className="text-xs text-red-400 mt-1.5">{errors.message}</p>}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-7 py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
                {submitted && (
                  <p className="text-xs font-mono-tech text-accent">
                    Received — thank you for reaching out.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
