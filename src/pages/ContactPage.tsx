import { useRef, useState, useEffect, type FormEvent } from 'react';
import { Phone, Mail, MapPin, Clock, Check, Copy } from 'lucide-react';
import { COMPANY } from '../data/tangent';
import { usePageAnimations } from '../lib/motion';

interface ContactPageProps {
  preselectedSystem?: string;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
  system: string;
  message: string;
}

interface FormErrors {
  name?: string;
  contact?: string;
  email?: string;
}

export function ContactPage({ preselectedSystem }: ContactPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  usePageAnimations(containerRef, 'contact');

  const [form, setForm] = useState<FormState>({
    name: '',
    phone: '',
    email: '',
    system: preselectedSystem || 'Not sure yet',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedSystem) {
      setForm((prev) => ({ ...prev, system: preselectedSystem }));
      setSubmitted(false);
    }
  }, [preselectedSystem]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const buildInquiryBody = () => {
    return [
      `Name: ${form.name}`,
      `Phone: ${form.phone || 'Not provided'}`,
      `Email: ${form.email || 'Not provided'}`,
      `System of Interest: ${form.system}`,
      `Project / Site Plan Notes: ${form.message || 'Please contact me to discuss site requirements.'}`,
    ].join('\n');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!form.phone.trim() && !form.email.trim()) {
      nextErrors.contact = 'Provide either a phone number or email address so we can reach you.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitted(true);
  };

  const mailtoHref = `mailto:${COMPANY.email}?subject=${encodeURIComponent(
    `Parking Quote Request — ${form.system}`
  )}&body=${encodeURIComponent(buildInquiryBody())}`;

  return (
    <div ref={containerRef} className="pt-24 sm:pt-28">
      <section className="border-b border-line bg-surface">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div className="max-w-2xl space-y-4">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] text-ink">
              <span className="mask-line">
                <span data-text-mask="hero" className="block">
                  Request a custom parking quote.
                </span>
              </span>
            </h1>
            <p data-hero-reveal className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Share your site details or reach our office and factory in Mumbra, Thane directly.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Form column */}
        <div data-reveal className="lg:col-span-7 bg-surface rounded-xl border border-line p-6 sm:p-8">
          {submitted ? (
            <div className="space-y-5 py-4 route-enter">
              <div className="w-11 h-11 rounded-full bg-accent-soft text-tangent-gold-ink flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold text-ink">
                  Inquiry summary ready
                </h2>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  Since this static site does not auto-send emails from a server, open your email client below or copy the details to send directly to <span className="font-medium text-ink">{COMPANY.email}</span>.
                </p>
              </div>

              <pre className="p-4 rounded-lg bg-canvas border border-line text-xs sm:text-sm font-mono whitespace-pre-wrap text-ink leading-relaxed">
                {buildInquiryBody()}
              </pre>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <a
                  href={mailtoHref}
                  data-magnetic="0.2"
                  className="btn-kinetic btn-kinetic-accent gap-2 w-full sm:w-auto min-h-[46px] px-6 py-3 text-sm font-semibold rounded-full whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>Open in Email App</span>
                </a>
                <button
                  type="button"
                  data-magnetic="0.18"
                  onClick={() => handleCopy(buildInquiryBody(), 'inquiry')}
                  className="btn-kinetic btn-kinetic-outline gap-2 w-full sm:w-auto min-h-[46px] px-4 py-3 text-sm font-semibold rounded-full whitespace-nowrap"
                >
                  {copiedKey === 'inquiry' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Summary</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="link-kinetic text-sm font-medium text-ink-muted hover:text-ink min-h-[44px] px-2 py-2"
                >
                  Edit details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-ink">
                  Project Inquiry
                </h2>
                <p className="text-sm text-ink-muted">
                  Tell us about your building plan and preferred parking system.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-sm font-medium text-ink">
                    Full Name <span className="text-tangent-gold-ink">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: undefined });
                    }}
                    placeholder="Your name"
                    className="w-full h-12 sm:h-11 px-3.5 rounded-md border border-line-strong bg-canvas text-ink text-base sm:text-sm placeholder:text-ink-subtle focus:bg-surface transition-colors"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-700 font-medium">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-system" className="block text-sm font-medium text-ink">
                    Parking System
                  </label>
                  <select
                    id="contact-system"
                    value={form.system}
                    onChange={(e) => setForm({ ...form, system: e.target.value })}
                    className="w-full h-12 sm:h-11 px-3.5 rounded-md border border-line-strong bg-canvas text-ink text-base sm:text-sm focus:bg-surface transition-colors"
                  >
                    <option value="Not sure yet">Not sure yet — advise per site plan</option>
                    <option value="StackPark">StackPark (2-level dependent)</option>
                    <option value="GridPark">GridPark (8 in 3 / 14 in 5)</option>
                    <option value="ParkingTower">ParkingTower (vertical residential)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="block text-sm font-medium text-ink">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => {
                      setForm({ ...form, phone: e.target.value });
                      if (errors.contact) setErrors({ ...errors, contact: undefined });
                    }}
                    placeholder="+91 ..."
                    className="w-full h-12 sm:h-11 px-3.5 rounded-md border border-line-strong bg-canvas text-ink text-base sm:text-sm placeholder:text-ink-subtle focus:bg-surface transition-colors tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-sm font-medium text-ink">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      if (errors.email || errors.contact) {
                        setErrors({ ...errors, email: undefined, contact: undefined });
                      }
                    }}
                    placeholder="name@company.com"
                    className="w-full h-12 sm:h-11 px-3.5 rounded-md border border-line-strong bg-canvas text-ink text-base sm:text-sm placeholder:text-ink-subtle focus:bg-surface transition-colors"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-700 font-medium">{errors.email}</p>
                  )}
                </div>
              </div>

              {errors.contact && (
                <p className="text-xs text-red-700 font-medium">{errors.contact}</p>
              )}

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-sm font-medium text-ink">
                  Site Plan / Project Details
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share estimated vehicle count, location, or timeline requirements..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-line-strong bg-canvas text-ink text-base sm:text-sm placeholder:text-ink-subtle focus:bg-surface transition-colors resize-y"
                />
              </div>

              <button
                type="submit"
                data-magnetic="0.2"
                className="btn-kinetic btn-kinetic-accent w-full sm:w-auto min-h-[48px] px-7 py-3.5 text-sm font-semibold rounded-full whitespace-nowrap"
              >
                Prepare Quote Inquiry
              </button>
            </form>
          )}
        </div>

        {/* Direct Contact & Locations */}
        <div data-stagger className="lg:col-span-5 space-y-5">
          <div data-stagger-item className="card-kinetic p-6 rounded-xl bg-surface border border-line space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">Direct Contact</h2>
            <div className="space-y-1 text-sm">
              <a
                href={COMPANY.phoneHref}
                className="link-kinetic gap-3 min-h-[44px] text-ink hover:text-tangent-gold-ink transition-colors tabular-nums font-medium w-fit"
              >
                <Phone className="w-4 h-4 text-tangent-gold-ink shrink-0" />
                <span>{COMPANY.phoneDisplay}</span>
              </a>
              <a
                href={COMPANY.emailHref}
                className="link-kinetic gap-3 min-h-[44px] text-ink hover:text-tangent-gold-ink transition-colors font-medium break-all w-fit"
              >
                <Mail className="w-4 h-4 text-tangent-gold-ink shrink-0" />
                <span>{COMPANY.email}</span>
              </a>
              <div className="flex items-start gap-3 text-ink-muted pt-1">
                <Clock className="w-4 h-4 text-tangent-gold-ink shrink-0 mt-0.5" />
                <div className="space-y-0.5 tabular-nums">
                  <p>{COMPANY.hours.openDays}</p>
                  <p>{COMPANY.hours.closedDay}</p>
                </div>
              </div>
            </div>
          </div>

          <div data-stagger-item className="card-kinetic p-6 rounded-xl bg-surface border border-line space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                <MapPin className="w-4 h-4 text-tangent-gold-ink shrink-0" />
                <span>Office</span>
              </h3>
              <button
                type="button"
                onClick={() => handleCopy(COMPANY.officeAddress, 'office')}
                className="tab-kinetic inline-flex items-center gap-1.5 min-h-[40px] px-2.5 -mr-2.5 rounded-md hover:bg-surface-subtle text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
              >
                {copiedKey === 'office' ? <Check className="w-3.5 h-3.5 text-tangent-gold-ink" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'office' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              {COMPANY.officeAddress}
            </p>
          </div>

          <div data-stagger-item className="card-kinetic p-6 rounded-xl bg-surface border border-line space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                <MapPin className="w-4 h-4 text-tangent-gold-ink shrink-0" />
                <span>Factory</span>
              </h3>
              <button
                type="button"
                onClick={() => handleCopy(COMPANY.factoryAddress, 'factory')}
                className="tab-kinetic inline-flex items-center gap-1.5 min-h-[40px] px-2.5 -mr-2.5 rounded-md hover:bg-surface-subtle text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
              >
                {copiedKey === 'factory' ? <Check className="w-3.5 h-3.5 text-tangent-gold-ink" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'factory' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              {COMPANY.factoryAddress}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
