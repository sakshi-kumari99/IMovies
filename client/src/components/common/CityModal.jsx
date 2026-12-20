import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, X, Check } from 'lucide-react';
import { useCity } from '../../context/CityContext';

const CityModal = () => {
  const { city, setCity, cities, cityModalOpen, setCityModalOpen } = useCity();

  return (
    <AnimatePresence>
      {cityModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setCityModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="w-full max-w-md rounded-3xl bg-[#14141b] border border-white/10 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff453a]/15 text-[#ff453a]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Choose Your City</h3>
                  <p className="text-xs text-zinc-400">See movies & showtimes near you</p>
                </div>
              </div>
              <button
                onClick={() => setCityModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {cities.map((c) => {
                const active = city === c;
                return (
                  <button
                    key={c}
                    onClick={() => setCity(c)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition border ${
                      active
                        ? 'bg-[#ff453a] border-[#ff453a] text-white shadow-lg shadow-[#ff453a]/25'
                        : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span>{c === 'All' ? 'All Cities' : c}</span>
                    {active && <Check className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CityModal;
