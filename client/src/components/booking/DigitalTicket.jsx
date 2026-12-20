import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Clock, MapPin, Armchair, Printer, Share2, CheckCircle2, Ticket } from 'lucide-react';
import { formatCurrency, resolveMedia } from '../../api/client';

const DigitalTicket = ({ booking, showActions = true }) => {
  if (!booking) return null;

  const movie = booking.movieId || {};
  const theatre = booking.theatreId || {};
  const seatLabels = booking.seats?.map((s) => s.seatId).join(', ') || '';

  const handlePrint = () => window.print();

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `🎬 *IMovies Digital Ticket*\n` +
        `Movie: ${movie.title || 'Movie'}\n` +
        `Theatre: ${theatre.name || ''}, ${booking.city || ''}\n` +
        `Date & Time: ${booking.showDate} • ${booking.showTime}\n` +
        `Seats: ${seatLabels}\n` +
        `Format: ${booking.format} • ${booking.language}\n` +
        `Booking ID: ${booking.bookingCode}\n` +
        `Total Paid: ${formatCurrency(booking.totalAmount)}\n\n` +
        `Booked with IMovies — Movie Ticket Booking Made Simple!`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        id="printable-ticket"
        className="relative overflow-hidden rounded-3xl bg-[#14141c] border border-white/10 shadow-2xl"
      >
        {/* Top coral gradient bar */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[#ff453a] via-[#ff5e3a] to-[#ff6b2b] px-6 py-3.5 text-white">
          <div className="flex items-center gap-2 font-display font-bold tracking-tight">
            <Ticket className="h-5 w-5" />
            <span>IMovies E-Ticket</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-xs font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {booking.status === 'confirmed' ? 'CONFIRMED' : booking.status?.toUpperCase()}
          </span>
        </div>

        {/* Main body */}
        <div className="p-6 flex flex-col sm:flex-row gap-6">
          <img
            src={resolveMedia(movie.posterUrl)}
            alt={movie.title}
            className="h-44 w-32 rounded-2xl object-cover border border-white/10 shrink-0 mx-auto sm:mx-0 shadow-lg"
          />

          <div className="flex-1 min-w-0">
            <h3 className="font-display text-2xl font-bold text-white leading-tight">{movie.title}</h3>
            <p className="mt-1 text-xs font-medium text-amber-300">
              {booking.format} • {booking.language} • {movie.ageRating || 'UA 13+'}
            </p>

            <div className="mt-4 space-y-2.5 text-sm text-zinc-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#ff453a] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">{theatre.name}</p>
                  <p className="text-xs text-zinc-400">{theatre.address || booking.city} • {booking.screenName}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#ff453a]" />
                  <span>{booking.showDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#ff453a]" />
                  <span>{booking.showTime}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Armchair className="h-4 w-4 text-amber-400" />
                <span className="font-semibold text-white">Seats: {seatLabels}</span>
                <span className="text-xs text-zinc-400">({booking.seats?.length} ticket{booking.seats?.length > 1 ? 's' : ''})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Perforated Tear Line */}
        <div className="relative my-1 flex items-center">
          <div className="h-7 w-7 -ml-3.5 rounded-full bg-[#09090d] border border-white/10" />
          <div className="flex-1 ticket-divider mx-2" />
          <div className="h-7 w-7 -mr-3.5 rounded-full bg-[#09090d] border border-white/10" />
        </div>

        {/* Bottom QR + Amount section */}
        <div className="p-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <p className="text-[11px] uppercase tracking-widest text-zinc-500">Booking ID</p>
            <p className="font-mono text-xl font-bold tracking-wider text-white">{booking.bookingCode}</p>
            <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-x-5 gap-y-1 text-xs text-zinc-400">
              <span>Tickets: {formatCurrency(booking.subtotal)}</span>
              <span>Fees: {formatCurrency((booking.convenienceFee || 0) + (booking.taxAmount || 0))}</span>
              {booking.discountAmount > 0 && (
                <span className="text-emerald-400">Discount: -{formatCurrency(booking.discountAmount)}</span>
              )}
            </div>
            <p className="text-sm font-bold text-white pt-1">
              Total Paid: <span className="text-[#ff453a]">{formatCurrency(booking.totalAmount)}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-lg shrink-0">
            <QRCodeSVG
              value={booking.qrPayload || booking.bookingCode}
              size={112}
              level="M"
              includeMargin={false}
            />
          </div>
        </div>
      </div>

      {showActions && (
        <div className="no-print mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 px-5 py-2.5 text-sm font-semibold text-white transition"
          >
            <Printer className="h-4 w-4" />
            Download / Print Ticket
          </button>
          <button
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition"
          >
            <Share2 className="h-4 w-4" />
            Share on WhatsApp
          </button>
        </div>
      )}
    </div>
  );
};

export default DigitalTicket;
