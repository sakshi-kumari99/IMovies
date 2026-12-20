import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Smartphone,
  Building,
  Wallet,
  Tag,
  ShieldCheck,
  Clock,
  MapPin,
  Armchair,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import api, { formatCurrency, resolveMedia } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const CheckoutPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [booking, setBooking] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [method, setMethod] = useState('upi');
  const [paying, setPaying] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [bRes, cRes] = await Promise.all([api.get(`/bookings/${bookingId}`), api.get('/coupons')]);
        setBooking(bRes.data.booking);
        setCouponInput(bRes.data.booking.couponCode || '');
        setCoupons(cRes.data.coupons || []);
        if (bRes.data.booking.status === 'confirmed') {
          navigate(`/ticket/${bRes.data.booking._id}`, { replace: true });
        }
      } catch (err) {
        showToast(err.message, 'error');
        navigate('/my-bookings');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [bookingId, navigate, showToast]);

  const handleApplyCoupon = async (codeToUse) => {
    const code = (codeToUse ?? couponInput).trim();
    setApplyingCoupon(true);
    try {
      const { data } = await api.post('/bookings/apply-coupon', {
        bookingId: booking._id,
        couponCode: code || null,
      });
      setBooking(data.booking);
      setCouponInput(data.booking.couponCode || '');
      showToast(data.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const { data: orderData } = await api.post('/payments/create-order', { bookingId: booking._id });

      if (orderData.mode === 'razorpay_test') {
        const loaded = await loadRazorpayScript();
        if (!loaded) throw new Error('Could not load Razorpay Checkout SDK.');
        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'IMovies',
          description: `${booking.movieId?.title} (${booking.bookingCode})`,
          order_id: orderData.orderId,
          prefill: { name: user?.name, email: user?.email, contact: user?.phone },
          theme: { color: '#ff453a' },
          handler: async (resp) => {
            await api.post('/payments/verify', {
              bookingId: booking._id,
              orderId: orderData.orderId,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
              method: 'razorpay_test',
            });
            showToast('Payment successful! Your ticket is ready.', 'success');
            navigate(`/ticket/${booking._id}`, { replace: true });
          },
          modal: { ondismiss: () => setPaying(false) },
        });
        rzp.open();
        return;
      }

      // Clearly labeled simulated test checkout (when Razorpay keys aren't set)
      await new Promise((r) => setTimeout(r, 900));
      await api.post('/payments/verify', {
        bookingId: booking._id,
        orderId: orderData.orderId,
        paymentId: `pay_sim_${Date.now()}`,
        signature: 'simulated_test_signature',
        method,
      });
      showToast('Test-mode payment confirmed! Digital ticket generated.', 'success');
      navigate(`/ticket/${booking._id}`, { replace: true });
    } catch (err) {
      showToast(err.message, 'error');
      setPaying(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing secure checkout..." />;
  if (!booking) return null;

  const movie = booking.movieId || {};
  const theatre = booking.theatreId || {};

  const methods = [
    { key: 'upi', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
    { key: 'card', label: 'Credit / Debit Card', icon: CreditCard },
    { key: 'netbanking', label: 'Net Banking', icon: Building },
    { key: 'wallet', label: 'IMovies Wallet', icon: Wallet },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Step 3 of 3</p>
        <h1 className="font-display text-3xl font-bold text-white mt-1">Checkout & Payment</h1>
      </div>

      {/* Transparent test-mode notice */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl bg-amber-500/10 border border-amber-400/25 px-4 py-3 text-xs sm:text-sm text-amber-200">
        <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
        <p>
          <strong>Test Mode Notice:</strong> No real money is charged. Configure{' '}
          <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-xs">RAZORPAY_KEY_ID</code> &amp;{' '}
          <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-xs">RAZORPAY_KEY_SECRET</code> in{' '}
          <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-xs">server/.env</code> to switch to live Razorpay test checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Coupons + Payment Methods */}
        <div className="lg:col-span-7 space-y-6">
          {/* Discount Coupons */}
          <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-6">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Tag className="h-5 w-5 text-[#ff6b2b]" /> Apply Discount Coupon
            </h2>
            <div className="flex gap-2.5">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter promo code (e.g. IMOVIES20)"
                className="flex-1 rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-2.5 text-sm font-mono uppercase text-white placeholder-zinc-500 focus:border-[#ff453a] focus:outline-none"
              />
              <button
                onClick={() => handleApplyCoupon()}
                disabled={applyingCoupon}
                className="rounded-2xl bg-[#ff6b2b] hover:bg-[#ff7f47] px-5 py-2.5 text-sm font-bold text-white transition"
              >
                {booking.couponCode ? 'Update' : 'Apply'}
              </button>
            </div>

            {booking.couponCode && (
              <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-xs text-emerald-300">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  Coupon {booking.couponCode} applied (-{formatCurrency(booking.discountAmount)})
                </span>
                <button
                  onClick={() => handleApplyCoupon('')}
                  className="text-red-300 hover:underline font-semibold"
                >
                  Remove
                </button>
              </div>
            )}

            {coupons.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {coupons.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => handleApplyCoupon(c.code)}
                    className="rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-dashed border-white/20 px-3 py-1.5 text-xs font-mono text-amber-300 transition"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-6">
            <h2 className="font-display text-lg font-bold text-white mb-4">Select Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {methods.map(({ key, label, icon: Icon }) => {
                const active = method === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMethod(key)}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'bg-[#ff453a]/15 border-[#ff453a] text-white'
                        : 'bg-[#0e0e14] border-white/[0.08] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? 'bg-[#ff453a] text-white' : 'bg-white/[0.06] text-zinc-300'}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-semibold">{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={handlePayNow}
              disabled={paying}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff453a] to-[#ff6b2b] hover:opacity-95 disabled:opacity-60 py-4 text-base font-bold text-white shadow-xl shadow-[#ff453a]/25 transition"
            >
              <ShieldCheck className="h-5 w-5" />
              {paying ? 'Processing Payment...' : `Pay ${formatCurrency(booking.totalAmount)} & Confirm Ticket`}
            </button>
            <p className="mt-3 text-center text-[11px] text-zinc-500">
              Seats are held exclusively for you until payment completes. Booking ID: {booking.bookingCode}
            </p>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-6 sticky top-24 space-y-5">
            <div className="flex gap-4">
              <img
                src={resolveMedia(movie.posterUrl)}
                alt={movie.title}
                className="h-28 w-20 rounded-2xl object-cover border border-white/10 shrink-0"
              />
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold text-white leading-tight">{movie.title}</h3>
                <p className="mt-1 text-xs text-amber-300 font-semibold">
                  {booking.format} • {booking.language}
                </p>
                <p className="mt-2 text-xs text-zinc-400 flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#ff453a] shrink-0 mt-0.5" />
                  <span>{theatre.name}, {booking.city}</span>
                </p>
                <p className="mt-1 text-xs text-zinc-400 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#ff453a]" />
                  <span>{booking.showDate} • {booking.showTime}</span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0e0e14] border border-white/[0.06] p-3.5 flex items-center gap-2.5 text-sm">
              <Armchair className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="text-zinc-300">Seats:</span>
              <span className="font-bold text-white">{booking.seats?.map((s) => s.seatId).join(', ')}</span>
            </div>

            <div className="space-y-2.5 text-sm pt-2 border-t border-white/[0.08]">
              <div className="flex justify-between text-zinc-300">
                <span>Tickets ({booking.seats?.length})</span>
                <span>{formatCurrency(booking.subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Convenience Fee</span>
                <span>{formatCurrency(booking.convenienceFee)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>GST & Taxes</span>
                <span>{formatCurrency(booking.taxAmount)}</span>
              </div>
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>Coupon Discount ({booking.couponCode})</span>
                  <span>-{formatCurrency(booking.discountAmount)}</span>
                </div>
              )}
              <div className="ticket-divider my-2" />
              <div className="flex justify-between items-center pt-1">
                <span className="font-bold text-white">Total Payable</span>
                <span className="font-display text-2xl font-extrabold text-[#ff453a]">
                  {formatCurrency(booking.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
