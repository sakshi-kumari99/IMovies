import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Home } from 'lucide-react';
import api from '../api/client';
import DigitalTicket from '../components/booking/DigitalTicket';
import LoadingSpinner from '../components/common/LoadingSpinner';

const TicketSuccessPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/bookings/${bookingId}`)
      .then(({ data }) => setBooking(data.booking))
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <LoadingSpinner label="Generating your digital QR ticket..." />;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="no-print text-center"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
          Booking Confirmed!
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Enjoy the show! Your digital ticket and QR code are ready below and saved in My Bookings.
        </p>
      </motion.div>

      <DigitalTicket booking={booking} showActions={true} />

      <div className="no-print flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/my-bookings"
          className="inline-flex items-center gap-2 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] px-6 py-2.5 text-sm font-bold text-white transition"
        >
          View All Bookings <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-6 py-2.5 text-sm font-semibold text-zinc-200 transition"
        >
          <Home className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
};

export default TicketSuccessPage;
