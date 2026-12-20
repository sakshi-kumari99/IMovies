import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Heart, Ticket } from 'lucide-react';
import { formatDuration, resolveMedia } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const MovieCard = ({ movie, index = 0 }) => {
  const { isWishlisted, toggleWishlist } = useAuth();
  const { showToast } = useToast();
  const wishlisted = isWishlisted(movie._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(movie._id);
    if (res?.requiresAuth) {
      showToast('Please sign in to save movies to your wishlist.', 'info');
      return;
    }
    showToast(res.wishlisted ? `Saved ${movie.title} to wishlist` : `Removed from wishlist`, 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-[#14141b] border border-white/[0.07] hover:border-[#ff453a]/40 transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-[#ff453a]/10"
    >
      <Link to={`/movies/${movie.slug || movie._id}`} className="relative aspect-[2/3] overflow-hidden bg-zinc-900">
        <img
          src={resolveMedia(movie.posterUrl)}
          alt={movie.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14141b] via-[#14141b]/10 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-amber-400 border border-white/10">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {movie.imdbRating?.toFixed(1) || '8.0'}
          </span>
          <button
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-white hover:bg-[#ff453a] hover:border-[#ff453a] transition"
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#ff453a] text-[#ff453a]' : ''}`} />
          </button>
        </div>

        {/* Status ribbon */}
        {movie.status === 'upcoming' && (
          <span className="absolute bottom-3 left-3 rounded-full bg-[#ff6b2b] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
            Coming Soon
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 pt-3">
        <Link to={`/movies/${movie.slug || movie._id}`}>
          <h3 className="font-display text-base font-bold text-white group-hover:text-[#ff453a] transition line-clamp-1">
            {movie.title}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDuration(movie.durationMinutes)}
          </span>
          <span>•</span>
          <span className="truncate">{movie.languages?.slice(0, 2).join(', ')}</span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {movie.genres?.slice(0, 2).map((g) => (
            <span
              key={g}
              className="rounded-lg bg-white/[0.05] border border-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-zinc-300"
            >
              {g}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-3.5">
          <Link
            to={`/movies/${movie.slug || movie._id}`}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/[0.06] hover:bg-[#ff453a] py-2.5 text-xs font-semibold text-white transition-colors duration-200 border border-white/[0.08] hover:border-[#ff453a]"
          >
            <Ticket className="h-3.5 w-3.5" />
            {movie.status === 'upcoming' ? 'Explore Details' : 'Book Now'}
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default MovieCard;
