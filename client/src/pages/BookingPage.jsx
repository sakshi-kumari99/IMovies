import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Ticket, MapPin, Calendar, Clock } from 'lucide-react';
import api, { formatCurrency } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SeatGrid from '../components/booking/SeatGrid';
import LoadingSpinner from '../components/common/LoadingSpinner';

const BookingPage = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locking, setLocking] = useState(false);

  const fetchSeats = async () => {
    try {
      const { data } = await api.get(`/shows/${showId}/seats`);
      setShow(data.show);
      setSeats(data.seats || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showId]);

  const selectedSeats = useMemo(
    () => seats.filter((s) => selectedSeatIds.includes(s.seatId)),
    [seats, selectedSeatIds]
  );

  const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const handleToggleSeat = (seat) => {
    setSelectedSeatIds((prev) => {
      if (prev.includes(seat.seatId)) return prev.filter((id) => id !== seat.seatId);
      if (prev.length >= 10) {
        showToast('You can select up to 10 seats per booking.', 'info');
        return prev;
      }
      return [...prev, seat.seatId];
    });
  };

  const handleProceed = async () => {
    if (!user) {
      showToast('Please sign in to lock your seats.', 'info');
      navigate('/login', { state: { from: `/booking/${showId}` } });
      return;
    }
    setLocking(true);
    try {
      const { data } = await api.post('/bookings/lock', { showId, seatIds: selectedSeatIds });
      showToast('Seats reserved! Complete checkout within 10 minutes.', 'success');
      navigate(`/checkout/${data.booking._id}`);
    } catch (err) {
      showToast(err.message, 'error');
      setSelectedSeatIds([]);
      fetchSeats();
    } finally {
      setLocking(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing auditorium seat map..." />;
  if (!show) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={`/movies/${show.movieId?._id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to movie details
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {show.movieId?.title}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#ff453a]" />
              {show.theatreId?.name} • {show.screenId?.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#ff453a]" />
              {show.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#ff453a]" />
              {show.time} ({show.format} • {show.language})
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-[32px] bg-[#14141c] border border-white/[0.08] p-5 sm:p-8 shadow-2xl">
        <SeatGrid seats={seats} selectedSeatIds={selectedSeatIds} onToggleSeat={handleToggleSeat} />
      </div>

      {/* Action Buttons (Reference 2 bottom bar) */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl bg-[#14141c] border border-white/10 p-5 shadow-xl">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">Seats Selected</p>
            <p className="font-semibold text-white">
              {selectedSeatIds.length > 0 ? selectedSeatIds.join(', ') : 'Pick seats from the layout above'}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">Total Amount</p>
            <p className="font-display text-2xl font-bold text-[#ff453a]">{formatCurrency(totalAmount)}</p>
          </div>
        </div>

        <button
          onClick={handleProceed}
          disabled={selectedSeatIds.length === 0 || locking}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] disabled:bg-zinc-700 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#ff453a]/30 transition"
        >
          <Ticket className="h-4 w-4" />
          {locking ? 'Reserving...' : 'Buy Tickets'}
        </button>
      </div>
    </div>
  );
};

export default BookingPage;
