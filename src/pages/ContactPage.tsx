import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Clock, Mail, MapPin, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePixora } from '../context/PixoraContext';

const TOPICS = [
  'General Inquiry',
  'Collection Suggestion',
  'Styling & Lookbook Request',
  'Technical Feedback',
  'Collaboration',
];

const CONTACT_EMAIL = 'hello@threadscape.studio';

interface FormState {
  name: string;
  email: string;
  topic: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  topic: TOPICS[0],
  message: '',
};

export const ContactPage: React.FC = () => {
  const { showToast } = usePixora();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<FormState | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim();
    const cleanMessage = form.message.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < 10) {
      setError('Please include a brief message (at least 10 characters).');
      return;
    }

    const record = {
      name: cleanName,
      email: cleanEmail,
      topic: form.topic,
      message: cleanMessage,
    };

    try {
      const existingRaw = window.localStorage.getItem('threadscape_inquiries_v1');
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      const next = [{ ...record, createdAt: new Date().toISOString() }, ...existing].slice(0, 20);
      window.localStorage.setItem('threadscape_inquiries_v1', JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }

    setSubmitted(record);
    setForm(INITIAL_FORM);
    showToast('Inquiry saved — thank you for reaching out', 'success');
  };

  const buildMailtoHref = (data: FormState) => {
    const subject = encodeURIComponent(`[Threadscape] ${data.topic} — ${data.name}`);
    const body = encodeURIComponent(
      `Name: ${data.name}\nEmail: ${data.email}\nTopic: ${data.topic}\n\n${data.message}`
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left info column */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-8"
        >
          <div className="space-y-4">
            <div className="text-xs font-medium tracking-wide text-zinc-500">
              Contact Threadscape
            </div>
            <h1 className="font-display text-[clamp(2.3rem,3.8vw,3.4rem)] font-medium text-zinc-950 leading-[1.06] tracking-tight">
              Start a conversation
            </h1>
            <p className="text-[15px] text-zinc-600 leading-relaxed max-w-md">
              Questions about curated collections, requests for specific men&rsquo;s silhouettes, or feedback on the discovery feed — we&rsquo;d love to hear from you.
            </p>
          </div>

          <div className="space-y-5 pt-6 border-t border-zinc-200/80 text-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 inline-flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs text-zinc-500">Email</div>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-medium text-zinc-950 hover:text-[#1E40AF] transition-colors"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 inline-flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs text-zinc-500">Response Hours</div>
                <div className="font-medium text-zinc-950">Mon – Sat · 10:00 AM – 6:00 PM</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 inline-flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs text-zinc-500">Studio</div>
                <div className="font-medium text-zinc-950">Digital menswear curation studio</div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-200/80 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-zinc-600">
            <Link to="/about" className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors">
              <span>About us</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/explore" className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors">
              <span>Explore styles</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/ai-discovery" className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors">
              <span>Threadscape AI</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.section>

        {/* Right form card */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <div className="rounded-3xl bg-white border border-zinc-200/80 p-6 sm:p-10 shadow-[0_1px_24px_-12px_rgba(9,9,11,0.08)]">
            {submitted ? (
              <div className="space-y-5 py-4">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 inline-flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-medium text-zinc-950">
                    Thanks, {submitted.name}
                  </h2>
                  <p className="text-sm text-zinc-600 leading-relaxed max-w-lg">
                    Your inquiry regarding <span className="font-medium text-zinc-900">{submitted.topic}</span> has been saved locally in this browser. Direct email dispatch is not connected yet, so you can also open it in your email app below.
                  </p>
                </div>

                <div className="rounded-2xl bg-zinc-50 border border-zinc-200/80 p-4 text-xs text-zinc-700 space-y-1.5">
                  <div>
                    <span className="text-zinc-500">From:</span> {submitted.email}
                  </div>
                  <div className="whitespace-pre-line leading-relaxed pt-1">{submitted.message}</div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={buildMailtoHref(submitted)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1E40AF] text-white hover:bg-[#1D358A] transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Open in email app</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium border border-zinc-300 text-zinc-800 hover:bg-zinc-100 transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-1 pb-2">
                  <h2 className="font-display text-2xl font-medium text-zinc-950">
                    Send us a message
                  </h2>
                  <p className="text-xs text-zinc-500">
                    All fields are required so we can reply accurately.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-zinc-700">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 border border-zinc-200 text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-[#1E40AF] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-zinc-700">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 border border-zinc-200 text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-[#1E40AF] transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-topic" className="block text-xs font-semibold text-zinc-700">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    name="topic"
                    value={form.topic}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 border border-zinc-200 text-zinc-950 focus:bg-white focus:outline-none focus:border-[#1E40AF] transition-colors"
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-zinc-700">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Share what you're looking for, a category suggestion, or feedback..."
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 border border-zinc-200 text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-[#1E40AF] transition-colors resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {error}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <p className="text-[11.5px] text-zinc-500">
                    Saved locally with one-click email draft export.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-950 text-white hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send message</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.section>
      </div>
    </main>
  );
};
