import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Play,
  Heart,
  Star,
  Clock,
  Calendar,
  MapPin,
  Ticket,
  ChevronRight,
  MessageSquare,
  CheckCircle2,
  Armchair,
} from 'lucide-react';
import api, { formatCurrency, formatDuration, getNextDays, resolveMedia } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCity } from '../context/CityContext';
import { useToast } from '../context/ToastContext';
import TrailerModal from '../components/common/TrailerModal';
import SeatGrid from '../components/booking/SeatGrid';
import LoadingSpinner from '../components/common/LoadingSpinner';

const MovieDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { city, setCityModalOpen } = useCity();
  const { showToast } = useToast();

  const days = useMemo(() => getNextDays(7), []);

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(days[0].iso);
  const [selectedShowId, setSelectedShowId] = useState('');
  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [locking, setLocking] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);

  // Review form
  const [reviewRating, setReviewRating] = useState(9);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    const loadMovie = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/movies/${id}`);
        setMovie(data.movie);
        const [revRes] = await Promise.all([api.get(`/reviews/movie/${data.movie._id}`)]);
        setReviews(revRes.data.reviews || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadMovie();
  }, [id, showToast]);

  useEffect(() => {
    if (!movie?._id) return;
    const loadShows = async () => {
      try {
        const params = { movieId: movie._id, date: selectedDate };
        if (city && city !== 'All') params.city = city;
        let { data } = await api.get('/shows', { params });
        // Fallback: if selected city has no shows for this movie on that date, load across all cities
        if (!data.shows?.length && city !== 'All') {
          const fallback = await api.get('/shows', { params: { movieId: movie._id, date: selectedDate } });
          data = fallback.data;
        }
        setShows(data.shows || []);
        setSelectedShowId(data.shows?.[0]?._id || '');
        setSelectedSeatIds([]);
      } catch {
        setShows([]);
      }
    };
    loadShows();
  }, [movie?._id, selectedDate, city]);

  useEffect(() => {
    if (!selectedShowId) {
      setSeats([]);
      return;
    }
    const loadSeats = async () => {
      setSeatsLoading(true);
      try {
        const { data } = await api.get(`/shows/${selectedShowId}/seats`);
        setSeats(data.seats || []);
        setSelectedSeatIds([]);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setSeatsLoading(false);
      }
    };
    loadSeats();
  }, [selectedShowId, showToast]);

  const activeShow = shows.find((s) => s._id === selectedShowId);

  const selectedSeatObjects = useMemo(
    () => seats.filter((s) => selectedSeatIds.includes(s.seatId)),
    [seats, selectedSeatIds]
  );

  const subtotal = selectedSeatObjects.reduce((sum, s) => sum + s.price, 0);

  const handleToggleSeat = (seat) => {
    setSelectedSeatIds((prev) => {
      if (prev.includes(seat.seatId)) return prev.filter((id) => id !== seat.seatId);
      if (prev.length >= 10) {
        showToast('Maximum 10 seats per booking.', 'info');
        return prev;
      }
      return [...prev, seat.seatId];
    });
  };

  const handleProceedToCheckout = async () => {
    if (!user) {
      showToast('Please sign in to reserve seats and complete booking.', 'info');
      navigate('/login', { state: { from: `/movies/${movie.slug || movie._id}` } });
      return;
    }
    if (!activeShow || selectedSeatIds.length === 0) {
      showToast('Please pick at least one available seat.', 'info');
      return;
    }
    setLocking(true);
    try {
      const { data } = await api.post('/bookings/lock', {
        showId: activeShow._id,
        seatIds: selectedSeatIds,
      });
      showToast('Seats reserved for 10 minutes!', 'success');
      navigate(`/checkout/${data.booking._id}`);
    } catch (err) {
      showToast(err.message, 'error');
      // Refresh seat grid after conflict
      const { data } = await api.get(`/shows/${activeShow._id}/seats`);
      setSeats(data.seats || []);
      setSelectedSeatIds([]);
    } finally {
      setLocking(false);
    }
  };

  const handleWishlist = async () => {
    const res = await toggleWishlist(movie._id);
    if (res?.requiresAuth) {
      showToast('Sign in to manage your watchlist.', 'info');
      return;
    }
    showToast(res.wishlisted ? 'Added to Watchlist!' : 'Removed from Watchlist', 'success');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Sign in to post a movie review.', 'info');
      navigate('/login');
      return;
    }
    setReviewSubmitting(true);
    try {
      await api.post(`/reviews/movie/${movie._id}`, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      const revRes = await api.get(`/reviews/movie/${movie._id}`);
      setReviews(revRes.data.reviews || []);
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you! Your review has been published.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading movie details..." />;
  if (!movie) return null;

  const wishlisted = isWishlisted(movie._id);

  // Group shows by theatre for easy picking
  const theatreGroups = shows.reduce((acc, s) => {
    const tid = s.theatreId?._id || 't';
    if (!acc[tid]) acc[tid] = { theatre: s.theatreId, shows: [] };
    acc[tid].shows.push(s);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Main Movie Header Card (Reference 3 Layout) */}
      <section className="relative overflow-hidden rounded-[32px] bg-[#13131b] border border-white/[0.08] p-6 sm:p-8 lg:p-10 shadow-2xl">
        {/* Subtle atmospheric banner backdrop */}
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <img
            src={resolveMedia(movie.bannerUrl || movie.posterUrl)}
            alt=""
            className="h-full w-full object-cover blur-md scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#13131b] via-[#13131b]/85 to-[#13131b]/95" />
        </div>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Poster Column */}
          <div className="lg:col-span-3 mx-auto lg:mx-0 w-full max-w-[260px]">
            <img
              src={resolveMedia(movie.posterUrl)}
              alt={movie.title}
              className="aspect-[2/3] w-full rounded-3xl object-cover border border-white/15 shadow-2xl"
            />
          </div>

          {/* Center Details Column */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              {movie.status === 'upcoming' && (
                <span className="inline-block mb-2 rounded-full bg-[#ff6b2b] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  Coming Soon • {new Date(movie.releaseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                {movie.title}
              </h1>
            </div>

            {/* Genre Chips */}
            <div className="flex flex-wrap gap-2">
              {movie.genres?.map((g) => (
                <span
                  key={g}
                  className="rounded-full bg-white/[0.08] border border-white/10 px-3.5 py-1 text-xs font-medium text-zinc-200"
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Badges Row */}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-[#09090d]">
                <Star className="h-3.5 w-3.5 fill-[#09090d]" />
                IMDb {movie.imdbRating?.toFixed(1)}/10
              </span>
              <span className="rounded-lg bg-white/[0.08] px-2.5 py-1 text-xs font-bold text-orange-300 border border-white/10">
                {movie.ageRating}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <Clock className="h-4 w-4 text-emerald-400" />
                {formatDuration(movie.durationMinutes)}
              </span>
              <span className="text-xs text-zinc-400">
                {movie.languages?.join(' • ')}
              </span>
            </div>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
              {movie.description}
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setTrailerOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full bg-indigo-100 hover:bg-white text-[#09090d] pl-6 pr-2.5 py-2.5 text-xs sm:text-sm font-bold tracking-wider uppercase transition shadow-lg"
              >
                Watch Trailer
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#09090d] text-white">
                  <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                </span>
              </button>

              <button
                onClick={handleWishlist}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider transition ${
                  wishlisted
                    ? 'bg-[#ff453a]/15 border-[#ff453a] text-[#ff7a70]'
                    : 'bg-transparent border-white/25 hover:border-white text-zinc-200'
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#ff453a] text-[#ff453a]' : ''}`} />
                {wishlisted ? 'In Watchlist' : 'To Watchlist +'}
              </button>
            </div>
          </div>

          {/* Right Cast & Crew Column (Reference 3!) */}
          <div className="lg:col-span-3 space-y-5 lg:border-l lg:border-white/10 lg:pl-7">
            <div className="pb-4 border-b border-white/[0.08]">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Director</p>
              <p className="mt-1 text-sm font-semibold text-white flex items-center justify-between">
                {movie.director}
                <ChevronRight className="h-4 w-4 text-zinc-600" />
              </p>
            </div>
            <div className="pb-4 border-b border-white/[0.08]">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Writers</p>
              <p className="mt-1 text-sm text-zinc-200 leading-relaxed">
                {movie.writers?.length ? movie.writers.join(' • ') : movie.director}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Stars</p>
              <ul className="space-y-2">
                {movie.cast?.map((c, idx) => (
                  <li key={idx} className="text-sm flex items-center justify-between gap-2">
                    <span className="font-medium text-white">{c.name}</span>
                    <span className="text-xs text-zinc-500 truncate">{c.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Inline Booking Bar: Date, City, Theatres & Showtimes (Reference 3!) */}
      {movie.status === 'now_showing' ? (
        <section className="space-y-6">
          <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#ff453a]" />
                <h2 className="font-display text-lg font-bold text-white">Select Date & Showtime</h2>
              </div>
              <button
                onClick={() => setCityModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-4 py-1.5 text-xs font-semibold text-white transition"
              >
                <MapPin className="h-3.5 w-3.5 text-[#ff453a]" />
                {city === 'All' ? 'All Cities' : city}
              </button>
            </div>

            {/* 7-day Date Strip */}
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {days.map((d) => {
                const active = selectedDate === d.iso;
                return (
                  <button
                    key={d.iso}
                    onClick={() => setSelectedDate(d.iso)}
                    className={`flex min-w-[72px] flex-col items-center rounded-2xl border px-3 py-2.5 transition ${
                      active
                        ? 'bg-[#ff453a] border-[#ff453a] text-white shadow-lg shadow-[#ff453a]/30'
                        : 'bg-[#0e0e14] border-white/[0.08] text-zinc-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider">{d.month}</span>
                    <span className="text-lg font-bold leading-tight mt-0.5">{d.dayNum}</span>
                    <span className="text-[10px] mt-0.5">{d.dayShort}</span>
                  </button>
                );
              })}
            </div>

            {/* Theatres & Showtimes */}
            {Object.values(theatreGroups).length === 0 ? (
              <div className="rounded-2xl bg-black/25 border border-dashed border-white/10 p-6 text-center text-sm text-zinc-400">
                No scheduled shows for this date. Try another day or switch city!
              </div>
            ) : (
              <div className="space-y-3">
                {Object.values(theatreGroups).map(({ theatre, shows: tShows }) => (
                  <div
                    key={theatre?._id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-[#0e0e14] border border-white/[0.07] p-4"
                  >
                    <div>
                      <p className="font-semibold text-white">{theatre?.name}</p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {theatre?.city} • {theatre?.address}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tShows.map((sh) => {
                        const active = sh._id === selectedShowId;
                        return (
                          <button
                            key={sh._id}
                            onClick={() => setSelectedShowId(sh._id)}
                            className={`flex flex-col items-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                              active
                                ? 'bg-[#ff453a] border-[#ff453a] text-white shadow-lg shadow-[#ff453a]/25'
                                : 'bg-white/[0.04] border-white/10 text-zinc-200 hover:border-[#ff453a]/60'
                            }`}
                          >
                            <span>{sh.time}</span>
                            <span className={`text-[10px] mt-0.5 ${active ? 'text-white/90' : 'text-zinc-400'}`}>
                              {sh.format} • {sh.language}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Seat Selection Section */}
          {activeShow && (
            <div className="rounded-[32px] bg-[#14141c] border border-white/[0.08] p-5 sm:p-8 shadow-2xl">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <Armchair className="h-6 w-6 text-[#ff453a]" />
                    Select Your Seats
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    {activeShow.theatreId?.name} • {activeShow.screenId?.name} • {activeShow.date} • {activeShow.time}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/booking/${activeShow._id}`)}
                  className="rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-200 transition"
                >
                  Open Full-Screen Map
                </button>
              </div>

              {seatsLoading ? (
                <LoadingSpinner label="Loading real-time seat availability..." />
              ) : (
                <SeatGrid
                  seats={seats}
                  selectedSeatIds={selectedSeatIds}
                  onToggleSeat={handleToggleSeat}
                />
              )}

              {/* Bottom Checkout Summary Bar */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-[#0e0e14] border border-white/10 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">Selected Seats</p>
                    <p className="font-semibold text-white">
                      {selectedSeatIds.length ? selectedSeatIds.join(', ') : 'None selected'}
                    </p>
                  </div>
                  <div className="hidden sm:block h-8 w-px bg-white/10" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">Ticket Subtotal</p>
                    <p className="font-display text-xl font-bold text-amber-400">
                      {formatCurrency(subtotal)}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleProceedToCheckout}
                  disabled={selectedSeatIds.length === 0 || locking}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] disabled:bg-zinc-700 disabled:text-zinc-400 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#ff453a]/25 transition"
                >
                  <Ticket className="h-4 w-4" />
                  {locking ? 'Locking Seats...' : `Proceed to Checkout (${selectedSeatIds.length})`}
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-8 text-center">
          <h3 className="font-display text-2xl font-bold text-white">Advance Bookings Opening Soon</h3>
          <p className="mt-2 text-sm text-zinc-400">
            Save <strong className="text-white">{movie.title}</strong> to your watchlist to be notified when tickets go live!
          </p>
        </div>
      )}

      {/* Audience Ratings & Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-3xl bg-[#14141c] border border-white/[0.08] p-6">
          <h3 className="font-display text-xl font-bold text-white flex items-center gap-2 mb-4">
            <MessageSquare className="h-5 w-5 text-[#ff453a]" />
            Rate & Review
          </h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-zinc-400 flex justify-between mb-1.5">
                <span>Your Rating</span>
                <span className="text-amber-400 font-bold">{reviewRating}/10</span>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full accent-[#ff453a]"
              />
            </div>
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline (optional)"
              className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-[#ff453a] focus:outline-none"
            />
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share what you loved about this movie..."
              className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-[#ff453a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={reviewSubmitting}
              className="w-full rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-2.5 text-sm font-bold text-white transition"
            >
              {reviewSubmitting ? 'Publishing...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-display text-xl font-bold text-white">
            Audience Reviews ({reviews.length})
          </h3>
          {reviews.length === 0 ? (
            <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-8 text-center text-sm text-zinc-400">
              Be the first to review {movie.title}!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="rounded-3xl bg-[#14141c] border border-white/[0.08] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{rev.userName}</span>
                      {rev.verifiedBooking && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" /> Verified Booking
                        </span>
                      )}
                    </div>
                    {rev.title && <p className="text-sm font-semibold text-zinc-200 mt-1">{rev.title}</p>}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 text-amber-300 px-2.5 py-1 text-xs font-bold">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {rev.rating}/10
                  </span>
                </div>
                <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        title={movie.title}
        trailerUrl={movie.trailerUrl}
      />
    </div>
  );
};

export default MovieDetailPage;
