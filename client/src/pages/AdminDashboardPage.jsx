import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  LayoutGrid,
  Film,
  Building2,
  CalendarClock,
  Ticket,
  Users,
  CreditCard,
  Tag,
  Plus,
  Trash2,
  Edit3,
  Upload,
  X,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api, { formatCurrency, resolveMedia } from '../api/client';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutGrid },
  { key: 'movies', label: 'Movies', icon: Film },
  { key: 'theatres', label: 'Theatres', icon: Building2 },
  { key: 'shows', label: 'Shows', icon: CalendarClock },
  { key: 'bookings', label: 'Bookings', icon: Ticket },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'coupons', label: 'Coupons', icon: Tag },
];

// Circular occupancy progress ring for left schedule timeline (Reference 4)
const RingGauge = ({ percent = 0 }) => {
  const soldOut = percent >= 95;
  const r = 17;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, percent) / 100) * c;
  if (soldOut) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff6b2b] text-[8px] font-extrabold leading-tight text-center text-white shrink-0">
        SOLD<br />OUT
      </div>
    );
  }
  return (
    <div className="relative flex h-10 w-10 items-center justify-center shrink-0">
      <svg className="h-10 w-10 -rotate-90" viewBox="0 0 42 42">
        <circle cx="21" cy="21" r={r} stroke="rgba(255,255,255,0.12)" strokeWidth="3.5" fill="none" />
        <circle
          cx="21"
          cy="21"
          r={r}
          stroke="#ff6b2b"
          strokeWidth="3.5"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[9px] font-bold text-white">{percent}%</span>
    </div>
  );
};

// Segmented radial arc satisfaction gauge (Reference 4 bottom right!)
const SatisfactionArc = ({ value = 86 }) => {
  const segments = 20;
  const filled = Math.round((value / 100) * segments);
  return (
    <div className="relative flex flex-col items-center justify-center pt-2">
      <svg viewBox="0 0 220 125" className="w-full max-w-[230px]">
        {Array.from({ length: segments }).map((_, i) => {
          const angle = Math.PI + (i / (segments - 1)) * Math.PI;
          const x1 = 110 + Math.cos(angle) * 68;
          const y1 = 112 + Math.sin(angle) * 68;
          const x2 = 110 + Math.cos(angle) * 94;
          const y2 = 112 + Math.sin(angle) * 94;
          const active = i < filled;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={active ? '#ff6b2b' : '#2d2d37'}
              strokeWidth="7"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <span className="absolute bottom-2 font-display text-3xl font-bold text-white">{value}%</span>
    </div>
  );
};

const EMPTY_MOVIE = {
  title: '',
  tagline: '',
  description: '',
  posterUrl: '/images/poster-obsidian.jpg',
  bannerUrl: '/images/banner-obsidian.jpg',
  trailerUrl: '',
  genres: 'Action, Sci-Fi',
  languages: 'English, Hindi',
  formats: 'IMAX, 2D',
  durationMinutes: 135,
  releaseDate: new Date().toISOString().split('T')[0],
  status: 'now_showing',
  ageRating: 'UA 16+',
  imdbRating: 8.2,
  director: '',
  writers: '',
  featured: false,
  trending: true,
  recommended: true,
};

const AdminDashboardPage = () => {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState(null);
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [coupons, setCoupons] = useState([]);

  // Live selected show in orange bento card
  const [selectedLiveShowId, setSelectedLiveShowId] = useState('');
  const [liveSeats, setLiveSeats] = useState([]);

  // Modals / Forms
  const [movieModal, setMovieModal] = useState(false);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [movieForm, setMovieForm] = useState(EMPTY_MOVIE);
  const [posterFile, setPosterFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  const [theatreForm, setTheatreForm] = useState({ name: '', city: 'Mumbai', address: '', rating: 4.7, amenities: 'IMAX Laser, Dolby Atmos, Recliner Seats' });
  const [showForm, setShowForm] = useState({ movieId: '', theatreId: '', date: new Date().toISOString().split('T')[0], time: '07:30 PM', language: 'English', format: 'IMAX', standard: 240, premium: 380, vip: 580 });
  const [couponForm, setCouponForm] = useState({ code: '', title: '', description: '', discountType: 'percent', discountValue: 20, maxDiscount: 200, minOrderAmount: 200, validUntil: new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0] });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [statsRes, mRes, tRes, shRes, bRes, uRes, pRes, cRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/movies'),
        api.get('/theatres'),
        api.get('/shows'),
        api.get('/admin/bookings'),
        api.get('/admin/users'),
        api.get('/admin/payments'),
        api.get('/coupons/admin'),
      ]);
      setDashboard(statsRes.data);
      setMovies(mRes.data.movies || []);
      setTheatres(tRes.data.theatres || []);
      setShows(shRes.data.shows || []);
      setBookings(bRes.data.bookings || []);
      setUsers(uRes.data.users || []);
      setPayments(pRes.data.payments || []);
      setCoupons(cRes.data.coupons || []);

      if (statsRes.data.liveSeatShow?._id) {
        setSelectedLiveShowId(statsRes.data.liveSeatShow._id);
        setLiveSeats(statsRes.data.liveSeats || []);
      }
      if (!showForm.movieId && mRes.data.movies?.[0]?._id) {
        setShowForm((prev) => ({
          ...prev,
          movieId: mRes.data.movies[0]._id,
          theatreId: tRes.data.theatres?.[0]?._id || '',
        }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectLiveShow = async (showId) => {
    setSelectedLiveShowId(showId);
    try {
      const { data } = await api.get(`/shows/${showId}/seats`);
      setLiveSeats(data.seats || []);
    } catch {}
  };

  const openAddMovie = () => {
    setEditingMovieId(null);
    setMovieForm(EMPTY_MOVIE);
    setPosterFile(null);
    setBannerFile(null);
    setMovieModal(true);
  };

  const openEditMovie = (m) => {
    setEditingMovieId(m._id);
    setMovieForm({
      title: m.title,
      tagline: m.tagline || '',
      description: m.description,
      posterUrl: m.posterUrl,
      bannerUrl: m.bannerUrl,
      trailerUrl: m.trailerUrl || '',
      genres: (m.genres || []).join(', '),
      languages: (m.languages || []).join(', '),
      formats: (m.formats || []).join(', '),
      durationMinutes: m.durationMinutes,
      releaseDate: m.releaseDate?.split('T')[0] || '',
      status: m.status,
      ageRating: m.ageRating || 'UA 13+',
      imdbRating: m.imdbRating,
      director: m.director || '',
      writers: (m.writers || []).join(', '),
      featured: Boolean(m.featured),
      trending: Boolean(m.trending),
      recommended: Boolean(m.recommended),
    });
    setPosterFile(null);
    setBannerFile(null);
    setMovieModal(true);
  };

  const handleSaveMovie = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(movieForm).forEach(([k, v]) => fd.append(k, String(v)));
      if (posterFile) fd.append('poster', posterFile);
      if (bannerFile) fd.append('banner', bannerFile);

      if (editingMovieId) {
        await api.put(`/movies/${editingMovieId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        showToast('Movie updated!', 'success');
      } else {
        await api.post('/movies', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        showToast('Movie added to catalog!', 'success');
      }
      setMovieModal(false);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Delete this movie and all its shows?')) return;
    await api.delete(`/movies/${id}`);
    showToast('Movie deleted.', 'success');
    loadAll();
  };

  const handleCreateTheatre = async (e) => {
    e.preventDefault();
    try {
      await api.post('/theatres', theatreForm);
      setTheatreForm({ name: '', city: 'Mumbai', address: '', rating: 4.7, amenities: 'IMAX Laser, Dolby Atmos, Recliner Seats' });
      showToast('Theatre added!', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTheatre = async (id) => {
    if (!window.confirm('Remove this theatre and its screens/shows?')) return;
    await api.delete(`/theatres/${id}`);
    showToast('Theatre removed.', 'success');
    loadAll();
  };

  const handleCreateShow = async (e) => {
    e.preventDefault();
    try {
      await api.post('/shows', {
        movieId: showForm.movieId,
        theatreId: showForm.theatreId,
        date: showForm.date,
        time: showForm.time,
        language: showForm.language,
        format: showForm.format,
        pricing: { standard: Number(showForm.standard), premium: Number(showForm.premium), vip: Number(showForm.vip) },
      });
      showToast('Show scheduled & seat matrix generated!', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteShow = async (id) => {
    await api.delete(`/shows/${id}`);
    showToast('Show removed.', 'success');
    loadAll();
  };

  const handleToggleUserRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    await api.put(`/admin/users/${u._id}/role`, { role: nextRole });
    showToast(`Updated ${u.name} to ${nextRole}`, 'success');
    loadAll();
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', couponForm);
      setCouponForm({ ...couponForm, code: '', title: '', description: '' });
      showToast('Coupon created!', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteCoupon = async (id) => {
    await api.delete(`/coupons/${id}`);
    showToast('Coupon deleted.', 'success');
    loadAll();
  };

  if (loading || !dashboard) return <LoadingSpinner label="Loading IMovies Admin Studio..." />;

  const { stats, weeklyIncome, heatmap, todayShows } = dashboard;
  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);
  const viewerBars = [38, 62, 48, 32, 74, 44, 96, 68, 42, 76, 56, 60];
  const heatColors = ['bg-[#2b221f]', 'bg-[#63321e]', 'bg-[#b3491d]', 'bg-[#ff6b2b]'];

  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Pill Navigation (Reference 4!) */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#121216] border border-white/[0.07] px-5 py-3.5">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-white">IMovies Studio</h1>
          <p className="text-[11px] text-zinc-400">Admin Operations & Real-Time Box Office</p>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition ${
                tab === key
                  ? 'bg-white text-[#09090d] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW BENTO GRID (Reference 4 signature dark + vivid orange layout!) */}
      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Top mini KPI row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', val: formatCurrency(stats.totalRevenue), sub: 'All confirmed orders' },
              { label: 'Total Bookings', val: stats.totalBookings, sub: `${stats.confirmedCount} confirmed` },
              { label: 'Active Movies', val: stats.totalMovies, sub: `${stats.totalTheatres} theatres live` },
              { label: 'Registered Users', val: stats.totalUsers, sub: `${stats.occupancyRate}% avg occupancy` },
            ].map((kpi, i) => (
              <div key={i} className="rounded-3xl bg-[#16161b] border border-white/[0.07] p-5">
                <p className="text-xs font-medium text-zinc-400">{kpi.label}</p>
                <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">{kpi.val}</p>
                <p className="mt-1 text-[11px] text-[#ff6b2b] font-medium">{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Main 3-Column Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* LEFT COLUMN: Calendar + Schedule Timeline with Circular Rings */}
            <div className="lg:col-span-3 rounded-[28px] bg-[#16161b] border border-white/[0.07] p-5 flex flex-col gap-5">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-white">{monthLabel} Today</h2>
                  <div className="flex gap-1 text-zinc-500">
                    <ChevronLeft className="h-4 w-4" />
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-y-2 text-center text-[11px]">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <span key={i} className="text-zinc-500 font-semibold">{d}</span>
                  ))}
                  {daysInMonth.slice(0, 28).map((d) => {
                    const isToday = d === now.getDate();
                    return (
                      <span
                        key={d}
                        className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full font-medium ${
                          isToday ? 'bg-[#ff6b2b] text-white font-bold shadow' : 'text-zinc-300'
                        }`}
                      >
                        {d}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/[0.07] pt-4 space-y-3 flex-1">
                <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Today’s Halls</p>
                {todayShows.slice(0, 4).map((sh) => {
                  const pct = sh.totalSeats ? Math.round((sh.bookedSeatsCount / sh.totalSeats) * 100) : 0;
                  return (
                    <button
                      key={sh._id}
                      onClick={() => handleSelectLiveShow(sh._id)}
                      className={`w-full flex items-center justify-between gap-3 rounded-2xl p-3 text-left transition border ${
                        selectedLiveShowId === sh._id
                          ? 'bg-white/[0.08] border-[#ff6b2b]/50'
                          : 'bg-[#1f1f27] border-transparent hover:border-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white uppercase truncate">{sh.movieId?.title}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
                          {sh.time} • {sh.screenId?.name}
                        </p>
                      </div>
                      <RingGauge percent={pct} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CENTER COLUMN: Vivid Orange Live Seat Map + Income Bar Chart */}
            <div className="lg:col-span-6 flex flex-col gap-5">
              {/* Vivid Orange Live Seat Map Card (Signature Reference 4 Card!) */}
              <div className="rounded-[28px] bg-gradient-to-br from-[#ff7a33] to-[#ff5e1f] p-6 text-[#18120e] shadow-2xl shadow-[#ff6b2b]/20">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <select
                    value={selectedLiveShowId}
                    onChange={(e) => handleSelectLiveShow(e.target.value)}
                    className="rounded-full bg-black/15 hover:bg-black/20 px-4 py-1.5 text-xs font-bold text-[#14100d] focus:outline-none cursor-pointer"
                  >
                    {todayShows.map((sh) => (
                      <option key={sh._id} value={sh._id} className="bg-[#16161b] text-white">
                        {sh.movieId?.title} • {sh.time} ({sh.theatreId?.city})
                      </option>
                    ))}
                  </select>
                  <span className="rounded-full bg-black/15 px-3 py-1 text-[11px] font-bold">
                    Live Seat Map
                  </span>
                </div>

                {/* Curved Dark Screen Arc */}
                <div className="mx-auto max-w-sm text-center mb-5">
                  <div className="h-1.5 w-full rounded-t-full bg-black/35" />
                  <p className="mt-1.5 text-xs font-bold tracking-wide text-black/80">Screen</p>
                </div>

                {/* Compact Seat Matrix */}
                <div className="mx-auto max-w-md grid grid-cols-14 gap-1.5 justify-items-center py-1">
                  {liveSeats.slice(0, 84).map((s) => {
                    const cls =
                      s.status === 'booked'
                        ? 'bg-[#121010]'
                        : s.status === 'locked'
                        ? 'bg-black/45'
                        : 'bg-black/15';
                    return (
                      <span
                        key={s._id}
                        title={`${s.seatId} • ${s.status}`}
                        className={`h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-[4px] ${cls} transition`}
                      />
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center justify-center gap-5 text-xs font-semibold text-black/80">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-black/20" /> Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-black/45" /> Pending
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-[#121010]" /> Booked
                  </span>
                </div>
              </div>

              {/* Income Layered Bar Chart Card */}
              <div className="flex-1 rounded-[28px] bg-[#16161b] border border-white/[0.07] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-white">Income</h2>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-zinc-300">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-5">
                  <div>
                    <p className="font-display text-xl sm:text-2xl font-bold text-white">
                      {formatCurrency(stats.totalRevenue)}
                    </p>
                    <p className="text-[11px] text-zinc-400">Total income</p>
                  </div>
                  <div>
                    <p className="font-display text-xl sm:text-2xl font-bold text-white">
                      {formatCurrency(stats.actionRevenue)}
                    </p>
                    <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#ff6b2b]" /> Action / Sci-Fi
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-xl sm:text-2xl font-bold text-white">
                      {formatCurrency(stats.otherRevenue)}
                    </p>
                    <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-zinc-500" /> Other
                    </p>
                  </div>
                </div>

                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyIncome} barGap={-26}>
                      <XAxis dataKey="day" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                        contentStyle={{ background: '#14141c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', fontSize: '12px' }}
                        formatter={(v) => [formatCurrency(v), 'Revenue']}
                      />
                      <Bar dataKey="total" fill="#2c2c36" radius={[10, 10, 6, 6]} barSize={26} />
                      <Bar dataKey="primary" radius={[10, 10, 6, 6]} barSize={26}>
                        {weeklyIncome.map((_, idx) => (
                          <Cell key={idx} fill={idx === 3 ? '#ff7d40' : '#ff6b2b'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Viewers + Customers by Time Heatmap + Customer Satisfaction */}
            <div className="lg:col-span-3 flex flex-col gap-5">
              {/* Viewers card */}
              <div className="rounded-[28px] bg-[#16161b] border border-white/[0.07] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-400">Tickets Sold</span>
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06]">
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-300" />
                  </div>
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {stats.totalTicketsSold} <span className="text-sm font-medium text-zinc-400">confirmed</span>
                </p>
                <div className="mt-4 flex items-end justify-between gap-1.5 h-16">
                  {viewerBars.map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`flex-1 rounded-full ${i === 6 ? 'bg-[#ff6b2b] shadow-lg shadow-[#ff6b2b]/40' : 'bg-[#2c2c36]'}`}
                    />
                  ))}
                </div>
              </div>

              {/* Customers by time heatmap */}
              <div className="rounded-[28px] bg-[#16161b] border border-white/[0.07] p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Customers by time</h3>
                <div className="space-y-1.5">
                  {heatmap.map((row) => (
                    <div key={row.slot} className="grid grid-cols-8 gap-1.5 items-center">
                      <span className="text-[10px] text-zinc-500">{row.slot}h</span>
                      {row.values.map((cell, c) => (
                        <span
                          key={c}
                          title={`${cell.day} ${row.slot}:00`}
                          className={`aspect-square rounded-[6px] ${heatColors[cell.level - 1] || heatColors[0]}`}
                        />
                      ))}
                    </div>
                  ))}
                  <div className="grid grid-cols-8 gap-1.5 pt-1 text-[9px] text-zinc-500 text-center">
                    <span />
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                      <span key={i}>{d}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Customer satisfaction arc */}
              <div className="flex-1 rounded-[28px] bg-[#16161b] border border-white/[0.07] p-5 flex flex-col justify-between">
                <h3 className="text-sm font-semibold text-white">Customer satisfaction</h3>
                <SatisfactionArc value={stats.avgSatisfaction || 86} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MOVIES MANAGEMENT */}
      {tab === 'movies' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-white">Movies ({movies.length})</h2>
            <button
              onClick={openAddMovie}
              className="inline-flex items-center gap-2 rounded-full bg-[#ff6b2b] hover:bg-[#ff7f47] px-5 py-2.5 text-sm font-bold text-white transition"
            >
              <Plus className="h-4 w-4" /> Add Movie
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {movies.map((m) => (
              <div key={m._id} className="flex gap-4 rounded-3xl bg-[#16161b] border border-white/[0.07] p-4">
                <img src={resolveMedia(m.posterUrl)} alt={m.title} className="h-28 w-20 rounded-2xl object-cover shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-white truncate">{m.title}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">{m.status.replace('_', ' ')} • IMDb {m.imdbRating}</p>
                    <p className="text-[11px] text-zinc-500 truncate mt-1">{m.genres?.join(', ')}</p>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => openEditMovie(m)}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteMovie(m._id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-red-500/15 hover:bg-red-500/25 px-3 py-1.5 text-xs font-semibold text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* THEATRES MANAGEMENT */}
      {tab === 'theatres' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateTheatre} className="lg:col-span-4 rounded-3xl bg-[#16161b] border border-white/[0.07] p-6 space-y-3 h-fit">
            <h3 className="font-display text-lg font-bold text-white">Add New Theatre</h3>
            <input required placeholder="Theatre Name" value={theatreForm.name} onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
            <input required placeholder="City" value={theatreForm.city} onChange={(e) => setTheatreForm({ ...theatreForm, city: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
            <input required placeholder="Full Address" value={theatreForm.address} onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
            <input placeholder="Amenities (comma-separated)" value={theatreForm.amenities} onChange={(e) => setTheatreForm({ ...theatreForm, amenities: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
            <button type="submit" className="w-full rounded-full bg-[#ff6b2b] py-2.5 text-sm font-bold text-white">Create Theatre</button>
          </form>
          <div className="lg:col-span-8 space-y-3">
            {theatres.map((t) => (
              <div key={t._id} className="flex items-center justify-between gap-4 rounded-2xl bg-[#16161b] border border-white/[0.07] p-4">
                <div>
                  <h4 className="font-bold text-white">{t.name}</h4>
                  <p className="text-xs text-zinc-400">{t.city} • {t.address}</p>
                </div>
                <button onClick={() => handleDeleteTheatre(t._id)} className="rounded-xl bg-red-500/15 p-2 text-red-400 hover:bg-red-500/25">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SHOWS MANAGEMENT */}
      {tab === 'shows' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateShow} className="lg:col-span-4 rounded-3xl bg-[#16161b] border border-white/[0.07] p-6 space-y-3 h-fit">
            <h3 className="font-display text-lg font-bold text-white">Schedule Showtime</h3>
            <select required value={showForm.movieId} onChange={(e) => setShowForm({ ...showForm, movieId: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white">
              {movies.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
            </select>
            <select required value={showForm.theatreId} onChange={(e) => setShowForm({ ...showForm, theatreId: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white">
              {theatres.map((t) => <option key={t._id} value={t._id}>{t.name} ({t.city})</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input type="date" value={showForm.date} onChange={(e) => setShowForm({ ...showForm, date: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-sm text-white" />
              <input value={showForm.time} onChange={(e) => setShowForm({ ...showForm, time: e.target.value })} placeholder="07:30 PM" className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-sm text-white" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={showForm.standard} onChange={(e) => setShowForm({ ...showForm, standard: e.target.value })} placeholder="Std ₹" className="rounded-xl bg-[#0e0e14] border border-white/10 px-2.5 py-2 text-xs text-white" />
              <input type="number" value={showForm.premium} onChange={(e) => setShowForm({ ...showForm, premium: e.target.value })} placeholder="Prem ₹" className="rounded-xl bg-[#0e0e14] border border-white/10 px-2.5 py-2 text-xs text-white" />
              <input type="number" value={showForm.vip} onChange={(e) => setShowForm({ ...showForm, vip: e.target.value })} placeholder="VIP ₹" className="rounded-xl bg-[#0e0e14] border border-white/10 px-2.5 py-2 text-xs text-white" />
            </div>
            <button type="submit" className="w-full rounded-full bg-[#ff6b2b] py-2.5 text-sm font-bold text-white">Add Show & Seats</button>
          </form>
          <div className="lg:col-span-8 space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
            {shows.slice(0, 30).map((sh) => (
              <div key={sh._id} className="flex items-center justify-between gap-4 rounded-2xl bg-[#16161b] border border-white/[0.07] p-3.5 text-xs">
                <div>
                  <p className="font-bold text-white text-sm">{sh.movieId?.title}</p>
                  <p className="text-zinc-400">{sh.theatreId?.name} • {sh.date} • {sh.time} • {sh.format}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-300 font-semibold">{sh.bookedSeatsCount}/{sh.totalSeats}</span>
                  <button onClick={() => handleDeleteShow(sh._id)} className="rounded-lg bg-red-500/15 p-1.5 text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOOKINGS TABLE */}
      {tab === 'bookings' && (
        <div className="rounded-3xl bg-[#16161b] border border-white/[0.07] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.08] text-xs text-zinc-400 uppercase">
              <tr>
                <th className="px-5 py-4">Code</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Movie & Theatre</th>
                <th className="px-5 py-4">Seats</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-mono text-xs text-amber-300">{b.bookingCode}</td>
                  <td className="px-5 py-3.5 text-zinc-200">{b.userId?.name || 'Guest'}</td>
                  <td className="px-5 py-3.5"><span className="text-white font-medium">{b.movieId?.title}</span><br /><span className="text-xs text-zinc-500">{b.theatreId?.name} • {b.showDate} {b.showTime}</span></td>
                  <td className="px-5 py-3.5 text-xs text-zinc-300">{b.seats?.map((s) => s.seatId).join(', ')}</td>
                  <td className="px-5 py-3.5 font-semibold text-white">{formatCurrency(b.totalAmount)}</td>
                  <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${b.status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-300'}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="rounded-3xl bg-[#16161b] border border-white/[0.07] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.08] text-xs text-zinc-400 uppercase">
              <tr><th className="px-5 py-4">Name</th><th className="px-5 py-4">Email</th><th className="px-5 py-4">City</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-3.5 font-semibold text-white">{u.name}</td>
                  <td className="px-5 py-3.5 text-zinc-400">{u.email}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{u.city}</td>
                  <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-[#ff6b2b]/20 text-[#ff8b57]' : 'bg-white/10 text-zinc-300'}`}>{u.role}</span></td>
                  <td className="px-5 py-3.5"><button onClick={() => handleToggleUserRole(u)} className="text-xs font-semibold text-[#ff6b2b] hover:underline">Toggle Role</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PAYMENTS */}
      {tab === 'payments' && (
        <div className="rounded-3xl bg-[#16161b] border border-white/[0.07] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.08] text-xs text-zinc-400 uppercase">
              <tr><th className="px-5 py-4">Order ID</th><th className="px-5 py-4">Booking</th><th className="px-5 py-4">Method / Mode</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="px-5 py-3.5 font-mono text-xs text-zinc-300">{p.orderId}</td>
                  <td className="px-5 py-3.5 text-white">{p.bookingId?.bookingCode}</td>
                  <td className="px-5 py-3.5 text-xs text-zinc-400">{p.method} • {p.mode}</td>
                  <td className="px-5 py-3.5 font-bold text-white">{formatCurrency(p.amount)}</td>
                  <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${p.status === 'paid' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-zinc-700 text-zinc-300'}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COUPONS */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateCoupon} className="lg:col-span-4 rounded-3xl bg-[#16161b] border border-white/[0.07] p-6 space-y-3 h-fit">
            <h3 className="font-display text-lg font-bold text-white">Create Coupon</h3>
            <input required placeholder="CODE (e.g. SAVE25)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm font-mono text-white" />
            <input required placeholder="Title" value={couponForm.title} onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
            <div className="grid grid-cols-2 gap-2.5">
              <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-sm text-white">
                <option value="percent">Percent %</option><option value="flat">Flat ₹</option>
              </select>
              <input type="number" required value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-sm text-white" />
            </div>
            <button type="submit" className="w-full rounded-full bg-[#ff6b2b] py-2.5 text-sm font-bold text-white">Create Coupon</button>
          </form>
          <div className="lg:col-span-8 space-y-3">
            {coupons.map((c) => (
              <div key={c._id} className="flex items-center justify-between gap-4 rounded-2xl bg-[#16161b] border border-white/[0.07] p-4">
                <div>
                  <span className="font-mono font-bold text-amber-300">{c.code}</span>
                  <span className="ml-2 text-sm font-semibold text-white">{c.title}</span>
                  <p className="text-xs text-zinc-400 mt-0.5">{c.discountType === 'percent' ? `${c.discountValue}% off` : `₹${c.discountValue} flat off`} • Used {c.usedCount}/{c.usageLimit}</p>
                </div>
                <button onClick={() => handleDeleteCoupon(c._id)} className="rounded-xl bg-red-500/15 p-2 text-red-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Movie Modal (supports poster & banner file uploads!) */}
      {movieModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveMovie}
            className="w-full max-w-2xl rounded-3xl bg-[#14141c] border border-white/10 p-6 sm:p-7 space-y-4 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {editingMovieId ? 'Edit Movie' : 'Add New Movie'}
              </h3>
              <button type="button" onClick={() => setMovieModal(false)} className="rounded-full bg-white/10 p-1.5 text-zinc-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="Movie Title" value={movieForm.title} onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
              <input placeholder="Director" value={movieForm.director} onChange={(e) => setMovieForm({ ...movieForm, director: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
            </div>
            <textarea required rows={3} placeholder="Synopsis / Description" value={movieForm.description} onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })} className="w-full rounded-xl bg-[#0e0e14] border border-white/10 px-3.5 py-2.5 text-sm text-white" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <input placeholder="Genres (comma sep)" value={movieForm.genres} onChange={(e) => setMovieForm({ ...movieForm, genres: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-xs text-white" />
              <input placeholder="Languages" value={movieForm.languages} onChange={(e) => setMovieForm({ ...movieForm, languages: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-xs text-white" />
              <select value={movieForm.status} onChange={(e) => setMovieForm({ ...movieForm, status: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-xs text-white">
                <option value="now_showing">Now Showing</option><option value="upcoming">Upcoming</option><option value="ended">Ended</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input type="number" placeholder="Minutes" value={movieForm.durationMinutes} onChange={(e) => setMovieForm({ ...movieForm, durationMinutes: Number(e.target.value) })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-xs text-white" />
              <input type="number" step="0.1" max="10" placeholder="IMDb" value={movieForm.imdbRating} onChange={(e) => setMovieForm({ ...movieForm, imdbRating: Number(e.target.value) })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-xs text-white" />
              <input type="date" value={movieForm.releaseDate} onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })} className="rounded-xl bg-[#0e0e14] border border-white/10 px-3 py-2 text-xs text-white" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-3 text-xs text-zinc-300 cursor-pointer hover:border-[#ff6b2b]">
                <Upload className="h-4 w-4 text-[#ff6b2b]" />
                <span>{posterFile ? posterFile.name : 'Upload Poster Image'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setPosterFile(e.target.files?.[0] || null)} />
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-3 text-xs text-zinc-300 cursor-pointer hover:border-[#ff6b2b]">
                <Upload className="h-4 w-4 text-[#ff6b2b]" />
                <span>{bannerFile ? bannerFile.name : 'Upload Banner Image'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} />
              </label>
            </div>

            <div className="flex items-center gap-5 text-xs text-zinc-300">
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={movieForm.featured} onChange={(e) => setMovieForm({ ...movieForm, featured: e.target.checked })} className="accent-[#ff6b2b]" /> Featured Hero</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={movieForm.trending} onChange={(e) => setMovieForm({ ...movieForm, trending: e.target.checked })} className="accent-[#ff6b2b]" /> Trending</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={movieForm.recommended} onChange={(e) => setMovieForm({ ...movieForm, recommended: e.target.checked })} className="accent-[#ff6b2b]" /> Recommended</label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setMovieModal(false)} className="rounded-full bg-white/10 px-5 py-2 text-xs font-semibold text-white">Cancel</button>
              <button type="submit" className="rounded-full bg-[#ff6b2b] hover:bg-[#ff7f47] px-6 py-2 text-xs font-bold text-white">Save Movie</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
