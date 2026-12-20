import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Play,
  Heart,
  Star,
  Clock,
  SlidersHorizontal,
  ChevronRight,
  Ticket,
  Copy,
  Check,
  Sparkles,
  Quote,
  Mail,
  ArrowRight,
} from 'lucide-react';
import api, { formatDuration, resolveMedia } from '../api/client';
import { useCity } from '../context/CityContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import MovieCard from '../components/common/MovieCard';
import TrailerModal from '../components/common/TrailerModal';
import LoadingSpinner from '../components/common/LoadingSpinner';

const TESTIMONIALS = [
  {
    name: 'Riya Deshmukh',
    city: 'Mumbai',
    quote: 'IMovies replaced every other ticket app for our weekend group. The live seat map and instant QR ticket are genuinely effortless.',
    rating: 5,
  },
  {
    name: 'Vikram Nair',
    city: 'Bengaluru',
    quote: 'Love the dark cinematic interface—zero clutter, crisp showtime filters, and checkout took under thirty seconds with IMOVIES20.',
    rating: 5,
  },
  {
    name: 'Ananya Verma',
    city: 'Delhi',
    quote: 'WhatsApp ticket sharing with friends is such a thoughtful touch. Booked IMAX recliners for Celestial Drift with zero hassle!',
    rating: 5,
  },
];

const HomePage = () => {
  const { city, setCityModalOpen } = useCity();
  const { isWishlisted, toggleWishlist } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeIdx, setActiveIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subLoading, setSubLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const cityParam = city && city !== 'All' ? `?city=${encodeURIComponent(city)}` : '';
        const [mRes, tRes, cRes] = await Promise.all([
          api.get('/movies'),
          api.get(`/theatres${cityParam}`),
          api.get('/coupons'),
        ]);
        setMovies(mRes.data.movies || []);
        setTheatres(tRes.data.theatres || []);
        setCoupons(cRes.data.coupons || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [city, showToast]);

  const featuredMovies = useMemo(() => {
    const f = movies.filter((m) => m.featured);
    return f.length ? f.slice(0, 5) : movies.slice(0, 5);
  }, [movies]);

  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % featuredMovies.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  const heroMovie = featuredMovies[activeIdx] || movies[0];

  const trendingMovies = useMemo(() => movies.filter((m) => m.trending), [movies]);
  const nowShowing = useMemo(() => movies.filter((m) => m.status === 'now_showing'), [movies]);
  const upcoming = useMemo(() => movies.filter((m) => m.status === 'upcoming'), [movies]);
  const recommended = useMemo(() => movies.filter((m) => m.recommended), [movies]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres?.some((g) => g.toLowerCase().includes(q)) ||
        m.languages?.some((l) => l.toLowerCase().includes(q))
    );
  }, [searchQuery, movies]);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Copied promo code ${code}!`, 'success');
    setTimeout(() => setCopiedCode(''), 2500);
  };

  const handleHeroWishlist = async () => {
    if (!heroMovie) return;
    const res = await toggleWishlist(heroMovie._id);
    if (res?.requiresAuth) {
      showToast('Please sign in to save movies to your wishlist.', 'info');
      return;
    }
    showToast(res.wishlisted ? `Saved ${heroMovie.title} to wishlist` : 'Removed from wishlist', 'success');
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubLoading(true);
    try {
      const { data } = await api.post('/misc/newsletter', { email: newsletterEmail });
      showToast(data.message, 'success');
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing IMovies showcase..." />;

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pt-5 pb-10 space-y-14">
      {/* Top Toolbar: Date | City Filter | Search Movies (Reference 1 aesthetic) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 text-sm text-zinc-300 font-medium">
            <span className="hidden sm:inline">{todayFormatted}</span>
            <span className="hidden sm:inline h-4 w-px bg-white/15" />
            <button
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#09090d] px-3 py-1.5 text-xs font-bold hover:bg-zinc-200 transition"
            >
              <MapPin className="h-3.5 w-3.5 text-[#ff453a]" />
              {city === 'All' ? 'All Cities' : city}
            </button>
          </div>

          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`);
                }
              }}
              placeholder="Search movies, genres, or languages..."
              className="w-full rounded-full bg-[#15151d] border border-white/[0.08] py-2.5 pl-11 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#ff453a] focus:outline-none transition"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#14141c] border border-white/10 shadow-2xl p-2 z-40">
                {searchResults.slice(0, 5).map((m) => (
                  <Link
                    key={m._id}
                    to={`/movies/${m.slug || m._id}`}
                    onClick={() => setSearchQuery('')}
                    className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/[0.06] transition"
                  >
                    <img
                      src={resolveMedia(m.posterUrl)}
                      alt={m.title}
                      className="h-12 w-9 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{m.title}</p>
                      <p className="text-xs text-zinc-400">
                        {m.genres?.slice(0, 2).join(', ')} • IMDb {m.imdbRating}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/movies"
            className="hidden md:inline-flex items-center gap-2 ml-auto rounded-full bg-[#15151d] hover:bg-white/10 border border-white/[0.08] px-4 py-2 text-xs font-medium text-zinc-200 transition"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff453a]" />
            Browse All Filters
          </Link>
        </div>

        {/* Hero Showcase + Right Vertical Thumbnail Switcher */}
        {heroMovie && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Main Hero Column */}
            <div className="lg:col-span-10 flex flex-col gap-4">
              {/* Wide Cinematic Banner */}
              <div className="relative h-[300px] sm:h-[380px] lg:h-[420px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#121218] shadow-2xl">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={heroMovie._id}
                    src={resolveMedia(heroMovie.bannerUrl || heroMovie.posterUrl)}
                    alt={heroMovie.title}
                    initial={{ opacity: 0.35, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.55 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>

                <div className="absolute inset-0 bg-gradient-to-r from-[#09090d]/90 via-[#09090d]/35 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090d]/85 via-transparent to-transparent" />

                {/* Top-right wishlist button */}
                <button
                  onClick={handleHeroWishlist}
                  aria-label="Save to wishlist"
                  className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white hover:bg-[#ff453a] hover:border-[#ff453a] transition"
                >
                  <Heart
                    className={`h-5 w-5 ${isWishlisted(heroMovie._id) ? 'fill-[#ff453a] text-[#ff453a]' : ''}`}
                  />
                </button>

                {/* Overlay tagline & status */}
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-lg">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff453a]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white mb-3">
                      <Sparkles className="h-3 w-3" />
                      Featured Premiere
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-lg leading-none">
                      {heroMovie.title}
                    </h1>
                    {heroMovie.tagline && (
                      <p className="mt-2 text-sm sm:text-base text-zinc-200/90 font-medium">
                        {heroMovie.tagline}
                      </p>
                    )}
                  </div>

                  {/* Watch Trailer Coral Pill CTA */}
                  <button
                    onClick={() => setTrailerOpen(true)}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] pl-5 pr-2 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase text-white shadow-xl shadow-[#ff453a]/35 transition hover:scale-[1.02]"
                  >
                    <span>Watch Trailer</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#ff453a]">
                      <Play className="h-4 w-4 fill-[#ff453a] ml-0.5" />
                    </span>
                  </button>
                </div>
              </div>

              {/* Dual Info + Quick Ticket Bento Cards directly below hero (Reference 1!) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Left Details Card */}
                <div className="md:col-span-7 relative rounded-[26px] bg-[#14141c] border border-white/[0.08] p-5 sm:p-6 shadow-xl">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {heroMovie.title}
                    </h2>
                    <span className="shrink-0 flex h-8 w-7 items-center justify-center rounded-b-lg bg-amber-400 text-[#09090d] font-extrabold text-xs shadow">
                      #{activeIdx + 1}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-[#09090d]">
                      IMDb {heroMovie.imdbRating?.toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-300 font-medium">
                      <Clock className="h-3.5 w-3.5 text-zinc-400" />
                      {formatDuration(heroMovie.durationMinutes)}
                    </span>
                    <span className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
                      {heroMovie.ageRating}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {heroMovie.genres?.map((g) => (
                      <span
                        key={g}
                        className="rounded-full bg-white/[0.05] border border-white/[0.08] px-3 py-1 text-xs text-zinc-200"
                      >
                        {g}
                      </span>
                    ))}
                    {heroMovie.formats?.slice(0, 2).map((f) => (
                      <span
                        key={f}
                        className="rounded-full bg-[#ff453a]/15 border border-[#ff453a]/30 px-2.5 py-1 text-[11px] font-semibold text-[#ff7a70]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <p className="mt-3.5 text-sm text-zinc-400 leading-relaxed line-clamp-2">
                    {heroMovie.description}{' '}
                    <Link
                      to={`/movies/${heroMovie.slug || heroMovie._id}`}
                      className="text-[#ff453a] hover:underline font-medium"
                    >
                      Read more...
                    </Link>
                  </p>
                </div>

                {/* Right Quick Ticket Card */}
                <div className="md:col-span-5 flex flex-col justify-between rounded-[26px] bg-[#14141c] border border-white/[0.08] p-5 sm:p-6 shadow-xl">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-bold text-white leading-tight">
                          {heroMovie.title}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-400">
                          {heroMovie.genres?.slice(0, 1)} | {heroMovie.ageRating} | {formatDuration(heroMovie.durationMinutes)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 shrink-0">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {(heroMovie.imdbRating / 2).toFixed(1)} | {(heroMovie.votesCount / 1000).toFixed(1)}K+
                      </span>
                    </div>

                    <p className="mt-4 text-center text-xs sm:text-sm italic font-medium text-[#ff7a59]">
                      {heroMovie.promoText || 'Get up to 20% off with code IMOVIES20!'}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="ticket-divider mb-4" />
                    <Link
                      to={`/movies/${heroMovie.slug || heroMovie._id}`}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-3 text-sm font-bold text-white shadow-lg shadow-[#ff453a]/30 transition hover:scale-[1.01]"
                    >
                      <Ticket className="h-4 w-4" />
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Vertical Thumbnail Selector */}
            <div className="lg:col-span-2 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible no-scrollbar justify-between">
              {featuredMovies.map((m, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={m._id}
                    onClick={() => setActiveIdx(idx)}
                    className={`group relative h-20 w-32 lg:w-full lg:flex-1 shrink-0 overflow-hidden rounded-2xl border-2 transition-all duration-300 ${
                      active
                        ? 'border-[#ff453a] scale-[1.02] shadow-lg shadow-[#ff453a]/25'
                        : 'border-white/[0.08] opacity-55 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveMedia(m.bannerUrl || m.posterUrl)}
                      alt={m.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="absolute bottom-2 left-2.5 right-2 text-left text-[11px] font-semibold text-white truncate">
                      {m.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Currently Trending */}
      {trendingMovies.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Hot Right Now</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Currently Trending
              </h2>
            </div>
            <Link
              to="/movies"
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-4 py-2 text-xs font-semibold text-zinc-200 transition"
            >
              See all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {trendingMovies.slice(0, 5).map((m, i) => (
              <MovieCard key={m._id} movie={m} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Now Showing */}
      <section>
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">In Theatres</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Now Showing {city !== 'All' ? `in ${city}` : ''}
            </h2>
          </div>
          <Link
            to="/movies?status=now_showing"
            className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-4 py-2 text-xs font-semibold text-zinc-200 transition"
          >
            See all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {nowShowing.map((m, i) => (
            <MovieCard key={m._id} movie={m} index={i} />
          ))}
        </div>
      </section>

      {/* Special Offers & Promo Coupons */}
      {coupons.length > 0 && (
        <section className="rounded-[32px] bg-gradient-to-br from-[#18121a] via-[#151218] to-[#1a1110] border border-white/[0.08] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff6b2b]">Exclusive Perks</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Offers & Ticket Coupons
              </h2>
            </div>
            <Link to="/movies" className="text-sm font-semibold text-[#ff6b2b] hover:underline inline-flex items-center gap-1">
              Redeem at checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coupons.slice(0, 3).map((coupon) => (
              <div
                key={coupon._id}
                className="relative flex flex-col justify-between rounded-2xl bg-black/40 border border-white/10 p-5 hover:border-[#ff6b2b]/50 transition"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#ff6b2b]/20 text-[#ff9366] px-2.5 py-0.5 text-[11px] font-bold">
                    {coupon.discountType === 'percent' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-white">{coupon.title}</h3>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{coupon.description}</p>
                </div>
                <div className="mt-5 flex items-center justify-between rounded-xl bg-white/[0.04] border border-dashed border-white/20 px-3 py-2">
                  <span className="font-mono text-sm font-bold tracking-wider text-amber-300">{coupon.code}</span>
                  <button
                    onClick={() => handleCopyCoupon(coupon.code)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#ff6b2b] transition"
                  >
                    {copiedCode === coupon.code ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedCode === coupon.code ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Movies */}
      {upcoming.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff6b2b]">Releasing Soon</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Upcoming Movies
              </h2>
            </div>
            <Link
              to="/movies?status=upcoming"
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-4 py-2 text-xs font-semibold text-zinc-200 transition"
            >
              See all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {upcoming.map((m, i) => (
              <MovieCard key={m._id} movie={m} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Theatres */}
      {theatres.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">Flagship Auditoriums</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Popular Cinemas & Theatres
              </h2>
            </div>
            <Link
              to="/theatres"
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-4 py-2 text-xs font-semibold text-zinc-200 transition"
            >
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {theatres.slice(0, 3).map((t) => (
              <Link
                key={t._id}
                to={`/theatres`}
                className="group overflow-hidden rounded-3xl bg-[#14141c] border border-white/[0.07] hover:border-sky-400/40 transition shadow-lg"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={resolveMedia(t.image)}
                    alt={t.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#14141c] via-transparent to-transparent" />
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {t.rating}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-white group-hover:text-sky-300 transition">
                    {t.name}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400 line-clamp-1">{t.address}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {t.formats?.slice(0, 3).map((f) => (
                      <span
                        key={f}
                        className="rounded-md bg-sky-500/15 border border-sky-400/25 px-2 py-0.5 text-[11px] font-medium text-sky-300"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Picks */}
      {recommended.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400">Handpicked</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Recommended For You
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {recommended.slice(0, 5).map((m, i) => (
              <MovieCard key={m._id} movie={m} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section>
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Moviegoers Love Us</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
            Rated 4.9/5 Across India
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="rounded-3xl bg-[#14141c] border border-white/[0.07] p-6 relative">
              <Quote className="h-8 w-8 text-[#ff453a]/25 mb-3" />
              <p className="text-sm text-zinc-300 leading-relaxed">“{t.quote}”</p>
              <div className="mt-5 flex items-center justify-between pt-4 border-t border-white/[0.06]">
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-500">{t.city}</p>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#ff453a]/20 via-[#1a131c] to-[#ff6b2b]/20 border border-white/10 p-8 sm:p-12 text-center">
        <div className="mx-auto max-w-xl">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ff453a] text-white shadow-lg shadow-[#ff453a]/30">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Never Miss a Premiere
          </h2>
          <p className="mt-2 text-sm text-zinc-300">
            Subscribe for early-bird ticket drops, secret screening invites, and weekend promo codes.
          </p>
          <form onSubmit={handleNewsletter} className="mt-6 flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-full bg-black/50 border border-white/15 px-5 py-3 text-sm text-white placeholder-zinc-400 focus:border-[#ff453a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={subLoading}
              className="rounded-full bg-[#ff453a] hover:bg-[#ff5e54] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#ff453a]/30 transition disabled:opacity-60"
            >
              {subLoading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>

      {heroMovie && (
        <TrailerModal
          isOpen={trailerOpen}
          onClose={() => setTrailerOpen(false)}
          title={heroMovie.title}
          trailerUrl={heroMovie.trailerUrl}
        />
      )}
    </div>
  );
};

export default HomePage;
