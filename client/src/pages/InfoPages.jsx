import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, Send, Film, Shield, FileText } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';

export const AboutPage = () => (
  <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 space-y-8">
    <div className="text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Our Story</p>
      <h1 className="font-display text-4xl font-bold text-white mt-2">
        Movie Ticket Booking Made Simple.
      </h1>
      <p className="mt-4 text-zinc-400 leading-relaxed max-w-2xl mx-auto">
        IMovies was crafted for true film lovers who value speed, clarity, and comfort. We partner with premier IMAX, Dolby Atmos, and boutique recliner cinemas across India to turn movie night into an effortless ritual.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      {[
        { stat: '2.4M+', label: 'Happy Moviegoers' },
        { stat: '120+', label: 'Premium Screens' },
        { stat: '99.9%', label: 'Instant QR Confirmation' },
      ].map((s, i) => (
        <div key={i} className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-6 text-center">
          <p className="font-display text-3xl font-extrabold text-[#ff453a]">{s.stat}</p>
          <p className="text-sm text-zinc-400 mt-1">{s.label}</p>
        </div>
      ))}
    </div>

    <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-8 space-y-4">
      <div className="flex items-center gap-2 text-white font-display text-xl font-bold">
        <Film className="h-5 w-5 text-[#ff453a]" /> Why Choose IMovies?
      </div>
      <p className="text-sm text-zinc-400 leading-relaxed">
        Every detail — from atomic real-time seat locking that eliminates double-bookings to clean transparent pricing, verified audience reviews, and WhatsApp ticket sharing — is engineered to respect your time before the lights dim.
      </p>
    </div>
  </div>
);

export const ContactPage = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/misc/contact', form);
      showToast(data.message, 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Support</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">Contact Us</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Questions about group bookings, refunds, or cinema partnerships? Reach out anytime.
          </p>
        </div>
        <div className="space-y-4 rounded-3xl bg-[#14141c] border border-white/[0.08] p-6 text-sm text-zinc-300">
          <p className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-[#ff453a] shrink-0" />
            Phoenix Palladium Tower, Lower Parel, Mumbai 400013
          </p>
          <p className="flex items-center gap-3">
            <Phone className="h-5 w-5 text-[#ff453a] shrink-0" />
            +91 1800-555-0199
          </p>
          <p className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-[#ff453a] shrink-0" />
            support@imovies.app
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-3xl bg-[#14141c] border border-white/[0.08] p-6 sm:p-8 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your Name"
            className="rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address"
            className="rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          />
        </div>
        <input
          type="text"
          required
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          placeholder="Subject"
          className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
        />
        <textarea
          rows={5}
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="How can we help you?"
          className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] px-7 py-3 text-sm font-bold text-white transition"
        >
          <Send className="h-4 w-4" />
          {sending ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
};

const FAQS = [
  {
    q: 'How does IMovies prevent two people from booking the same seat?',
    a: 'Our backend uses MongoDB atomic conditional locks with a unique compound index on each show and seat. When you click Proceed to Checkout, your selected seats are reserved exclusively for 10 minutes while you complete payment.',
  },
  {
    q: 'Can I cancel my booking and get seats released?',
    a: 'Yes! Visit My Bookings in your dashboard and click the cancel icon on any upcoming booking. Seats are immediately released back into the live auditorium map.',
  },
  {
    q: 'Where can I find my QR ticket?',
    a: 'Right after checkout your digital ticket appears instantly with a scannable QR code. It is also stored forever inside My Bookings, with one-click Print/Download and WhatsApp sharing.',
  },
  {
    q: 'Are promo codes valid on VIP recliner seats?',
    a: 'Yes! Try IMOVIES20 for 20% off, FIRST100 for ₹100 off orders above ₹400, or VIP150 for ₹150 off bookings above ₹700.',
  },
  {
    q: 'Is payment charged in development test mode?',
    a: 'No real money is charged. When Razorpay keys are not set in server/.env, IMovies runs a clearly labeled simulated test-mode checkout. Adding valid Razorpay test credentials activates the official Razorpay test-mode SDK seamlessly.',
  },
];

export const FaqPage = () => {
  const [open, setOpen] = useState(0);
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-6">
      <div className="text-center mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Help Center</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
          Frequently Asked Questions
        </h1>
      </div>
      {FAQS.map((f, i) => (
        <div key={i} className="rounded-3xl bg-[#14141c] border border-white/[0.08] overflow-hidden">
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            className="flex w-full items-center justify-between px-6 py-5 text-left font-semibold text-white"
          >
            <span>{f.q}</span>
            <ChevronDown className={`h-5 w-5 text-[#ff453a] transition-transform ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <div className="px-6 pb-5 text-sm text-zinc-400 leading-relaxed">{f.a}</div>}
        </div>
      ))}
    </div>
  );
};

export const PrivacyPage = () => (
  <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-5 text-sm text-zinc-400 leading-relaxed">
    <div className="flex items-center gap-2.5 text-white mb-4">
      <Shield className="h-6 w-6 text-[#ff453a]" />
      <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
    </div>
    <p>IMovies respects your privacy. We collect only the essential details required to process your movie reservations, issue digital QR tickets, and display personalized booking history.</p>
    <p>Passwords are never stored in plain text — all accounts are secured with salted bcrypt password hashes and signed JSON Web Tokens (JWT).</p>
    <p>Payment processing in production is handled directly by Razorpay with HMAC-SHA256 signature verification; IMovies never stores raw credit/debit card numbers.</p>
  </div>
);

export const TermsPage = () => (
  <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-5 text-sm text-zinc-400 leading-relaxed">
    <div className="flex items-center gap-2.5 text-white mb-4">
      <FileText className="h-6 w-6 text-[#ff453a]" />
      <h1 className="font-display text-3xl font-bold">Terms & Conditions</h1>
    </div>
    <p>Tickets booked on IMovies are valid solely for the selected cinema, screen, date, showtime, and seat numbers displayed on your digital QR pass.</p>
    <p>Please arrive at least 15 minutes before showtime and carry valid ID for films rated A 18+. Seats held during checkout expire automatically after 10 minutes if payment is not completed.</p>
    <p>Promotional coupons are subject to minimum order thresholds, validity dates, and redemption limits.</p>
  </div>
);
