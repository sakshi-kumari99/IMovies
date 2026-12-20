import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Film } from 'lucide-react';
import api from '../api/client';
import MovieCard from '../components/common/MovieCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const MoviesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [meta, setMeta] = useState({ genres: [], languages: [] });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'All');
  const [language, setLanguage] = useState(searchParams.get('language') || 'All');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    api.get('/movies/meta').then(({ data }) => setMeta(data)).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (genre !== 'All') params.genre = genre;
        if (language !== 'All') params.language = language;
        if (status !== 'all') params.status = status;
        if (minRating) params.minRating = minRating;
        if (sort) params.sort = sort;

        const { data } = await api.get('/movies', { params });
        setMovies(data.movies || []);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchMovies, 220);
    return () => clearTimeout(timer);
  }, [search, genre, language, status, minRating, sort]);

  const clearFilters = () => {
    setSearch('');
    setGenre('All');
    setLanguage('All');
    setStatus('all');
    setMinRating('');
    setSort('featured');
    setSearchParams({});
  };

  const hasFilters = search || genre !== 'All' || language !== 'All' || status !== 'all' || minRating;

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff453a]">Catalog</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Explore Movies
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Filter by genre, language, release status, or IMDb rating.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search movie title or director..."
            className="w-full rounded-full bg-[#15151d] border border-white/10 py-2.5 pl-11 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#ff453a] focus:outline-none"
          />
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mb-8 rounded-3xl bg-[#14141c] border border-white/[0.08] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <SlidersHorizontal className="h-4 w-4 text-[#ff453a]" />
            Filters
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'all', label: 'All Releases' },
              { key: 'now_showing', label: 'Now Showing' },
              { key: 'upcoming', label: 'Upcoming' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setStatus(item.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  status === item.key
                    ? 'bg-[#ff453a] text-white'
                    : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          >
            <option value="All">All Genres</option>
            {meta.genres?.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          >
            <option value="All">All Languages</option>
            {meta.languages?.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          >
            <option value="">Any IMDb Rating</option>
            <option value="8.5">8.5+ Masterpieces</option>
            <option value="8">8.0+ Acclaimed</option>
            <option value="7">7.0+ Popular</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="newest">Sort: Newest First</option>
            <option value="title">Sort: A – Z</option>
          </select>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-zinc-400">{movies.length} movie(s) found</span>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff453a] hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear all filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Filtering movies..." />
      ) : movies.length === 0 ? (
        <div className="rounded-3xl bg-[#14141c] border border-white/[0.08] py-20 text-center">
          <Film className="mx-auto h-12 w-12 text-zinc-600 mb-3" />
          <h3 className="font-display text-xl font-bold text-white">No movies match your filters</h3>
          <p className="text-sm text-zinc-400 mt-1">Try widening your genre, language, or rating selection.</p>
          <button
            onClick={clearFilters}
            className="mt-5 rounded-full bg-[#ff453a] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {movies.map((m, i) => (
            <MovieCard key={m._id} movie={m} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MoviesPage;
