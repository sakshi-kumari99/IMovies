import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Sparkles, Clock } from 'lucide-react';
import api, { resolveMedia } from '../api/client';
import { useCity } from '../context/CityContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const TheatresPage = () => {
  const { city, setCityModalOpen } = useCity();
  const [theatres, setTheatres] = useState([]);
  const [showsByTheatre, setShowsByTheatre] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = city && city !== 'All' ? { city } : {};
        const today = new Date().toISOString().split('T')[0];
        const [tRes, sRes] = await Promise.all([
          api.get('/theatres', { params }),
          api.get('/shows', { params: { ...params, date: today } }),
        ]);
        setTheatres(tRes.data.theatres || []);
        const grouped = {};
        (sRes.data.shows || []).forEach((s) => {
          const id = s.theatreId?._id;
          if (!grouped[id]) grouped[id] = [];
          grouped[id].push(s);
        });
        setShowsByTheatre(grouped);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [city]);

  if (loading) return <LoadingSpinner label="Finding flagship theatres near you..." />;

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">Premium Cinemas</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Theatres {city !== 'All' ? `in ${city}` : 'Across India'}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            IMAX Laser, Dolby Atmos, 4DX & luxury recliner lounges.
          </p>
        </div>

        <button
          onClick={() => setCityModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#15151d] hover:bg-white/10 border border-white/10 px-4 py-2.5 text-xs font-semibold text-white transition"
        >
          <MapPin className="h-4 w-4 text-[#ff453a]" />
          Change City ({city === 'All' ? 'All Cities' : city})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {theatres.map((t) => {
          const tShows = showsByTheatre[t._id] || [];
          return (
            <div
              key={t._id}
              className="overflow-hidden rounded-[28px] bg-[#14141c] border border-white/[0.08] shadow-xl flex flex-col"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={resolveMedia(t.image)}
                  alt={t.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14141c] via-[#14141c]/30 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">{t.city}</span>
                    <h2 className="font-display text-2xl font-bold text-white">{t.name}</h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-md px-3 py-1 text-xs font-bold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {t.rating}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-5 flex-1 flex flex-col">
                <p className="text-sm text-zinc-400 flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#ff453a] shrink-0 mt-0.5" />
                  <span>{t.address}{t.landmark ? ` • ${t.landmark}` : ''}</span>
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {t.amenities?.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] border border-white/[0.08] px-3 py-1 text-[11px] text-zinc-300"
                    >
                      <Sparkles className="h-3 w-3 text-amber-400" /> {a}
                    </span>
                  ))}
                </div>

                {tShows.length > 0 && (
                  <div className="pt-3 border-t border-white/[0.07]">
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#ff453a]" /> Today’s Showtimes
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {tShows.slice(0, 6).map((sh) => (
                        <Link
                          key={sh._id}
                          to={`/booking/${sh._id}`}
                          className="rounded-xl bg-white/[0.04] hover:bg-[#ff453a] border border-white/10 hover:border-[#ff453a] px-3 py-2 text-xs transition group"
                        >
                          <p className="font-bold text-white">{sh.time}</p>
                          <p className="text-[10px] text-zinc-400 group-hover:text-white/90 truncate max-w-[120px]">
                            {sh.movieId?.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TheatresPage;
