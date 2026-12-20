import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Ticket, Heart, User, Calendar, Clock, MapPin, X, Trash2 } from 'lucide-react';
import api, { formatCurrency, resolveMedia } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DigitalTicket from '../components/booking/DigitalTicket';
import MovieCard from '../components/common/MovieCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const MyBookingsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, loadUser, updateUser } = useAuth();
  const { showToast } = useToast();

  const initialTab = searchParams.get('tab') || 'bookings';
  const [tab, setTab] = useState(initialTab);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || 'Mumbai',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.city || 'Mumbai',
    });
  }, [user]);

  const changeTab = (next) => {
    setTab(next);
    setSearchParams(next === 'bookings' ? {} : { tab: next });
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking and release the seats?')) return;
    try {
      await api.put(`/bookings/${id}/cancel`);
      showToast('Booking cancelled and seats released.', 'success');
      loadBookings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/auth/profile', profileForm);
      updateUser(data.user);
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings.filter((b) => b.status === 'confirmed' && b.showDate >= today);
  const pastBookings = bookings.filter((b) => !(b.status === 'confirmed' && b.showDate >= today));

  const wishlistMovies = (user?.wishlist || []).filter((m) => typeof m === 'object' && m?._id);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Dashboard</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Hello, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Manage your tickets, saved movies, and profile.</p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full bg-[#15151d] border border-white/[0.08] p-1">
          {[
            { key: 'bookings', label: 'My Bookings', icon: Ticket },
            { key: 'wishlist', label: 'Wishlist', icon: Heart },
            { key: 'profile', label: 'Profile', icon: User },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => changeTab(key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === key ? 'bg-[#ff453a] text-white shadow' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'bookings' && (
        loading ? (
          <LoadingSpinner label="Fetching your tickets..." />
        ) : bookings.length === 0 ? (
          <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] py-16 text-center">
            <Ticket className="mx-auto h-12 w-12 text-zinc-600 mb-3" />
            <h3 className="font-display text-xl font-bold text-white">No bookings yet</h3>
            <p className="text-sm text-zinc-400 mt-1">Pick a movie and grab your favorite seats!</p>
            <Link
              to="/movies"
              className="mt-5 inline-block rounded-full bg-[#ff453a] px-6 py-2.5 text-sm font-bold text-white"
            >
              Browse Movies
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {upcomingBookings.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-white">Upcoming Shows ({upcomingBookings.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {upcomingBookings.map((b) => (
                    <div
                      key={b._id}
                      className="flex flex-col sm:flex-row gap-4 rounded-3xl bg-[#14141c] border border-white/[0.08] p-4 shadow-lg"
                    >
                      <img
                        src={resolveMedia(b.movieId?.posterUrl)}
                        alt={b.movieId?.title}
                        className="h-36 w-24 rounded-2xl object-cover border border-white/10 shrink-0"
                      />
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-lg font-bold text-white truncate">{b.movieId?.title}</h3>
                            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-400 shrink-0">
                              Confirmed
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-zinc-400 flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#ff453a]" /> {b.theatreId?.name}
                          </p>
                          <p className="mt-1 text-xs text-zinc-300 flex items-center gap-3">
                            <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {b.showDate}</span>
                            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {b.showTime}</span>
                          </p>
                          <p className="mt-1.5 text-xs font-semibold text-amber-300">
                            Seats: {b.seats?.map((s) => s.seatId).join(', ')} • {formatCurrency(b.totalAmount)}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={() => setActiveTicket(b)}
                            className="flex-1 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-2 text-xs font-bold text-white transition"
                          >
                            View QR Ticket
                          </button>
                          <button
                            onClick={() => handleCancel(b._id)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition"
                            title="Cancel booking"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {pastBookings.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-zinc-300">History & Other ({pastBookings.length})</h2>
                <div className="space-y-3">
                  {pastBookings.map((b) => (
                    <div
                      key={b._id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#14141c] border border-white/[0.07] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveMedia(b.movieId?.posterUrl)}
                          alt=""
                          className="h-14 w-10 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-semibold text-white">{b.movieId?.title}</p>
                          <p className="text-xs text-zinc-400">
                            {b.showDate} • {b.showTime} • {b.bookingCode} • {formatCurrency(b.totalAmount)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : b.status === 'pending'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-red-500/15 text-red-400'
                        }`}>
                          {b.status}
                        </span>
                        {b.status === 'pending' && (
                          <Link
                            to={`/checkout/${b._id}`}
                            className="rounded-full bg-[#ff453a] px-3.5 py-1.5 text-xs font-semibold text-white"
                          >
                            Complete Pay
                          </Link>
                        )}
                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => setActiveTicket(b)}
                            className="rounded-full bg-white/[0.07] hover:bg-white/[0.15] px-3.5 py-1.5 text-xs font-semibold text-white"
                          >
                            Ticket
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      )}

      {tab === 'wishlist' && (
        wishlistMovies.length === 0 ? (
          <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] py-16 text-center">
            <Heart className="mx-auto h-12 w-12 text-zinc-600 mb-3" />
            <h3 className="font-display text-xl font-bold text-white">Your watchlist is empty</h3>
            <p className="text-sm text-zinc-400 mt-1">Tap the heart icon on any movie to save it for later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {wishlistMovies.map((m, i) => (
              <MovieCard key={m._id} movie={m} index={i} />
            ))}
          </div>
        )
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg rounded-3xl bg-[#14141c] border border-white/[0.08] p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-white">Personal Information</h2>
          <div>
            <label className="text-xs font-semibold text-zinc-400 block mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-400 block mb-1.5">Email Address</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full rounded-2xl bg-[#0e0e14]/50 border border-white/[0.06] px-4 py-3 text-sm text-zinc-500 cursor-not-allowed"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-zinc-400 block mb-1.5">Phone Number</label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-400 block mb-1.5">Preferred City</label>
              <select
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
              >
                {['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="w-full rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-3 text-sm font-bold text-white transition"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Digital Ticket Modal */}
      {activeTicket && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto"
          onClick={() => setActiveTicket(null)}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setActiveTicket(null)}
              className="no-print absolute -top-12 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <DigitalTicket booking={activeTicket} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
