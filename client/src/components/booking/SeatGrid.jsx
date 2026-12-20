import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../api/client';

const tierLabels = {
  standard: { label: 'Standard', accent: 'border-zinc-600/80 text-zinc-200' },
  premium: { label: 'Premium', accent: 'border-sky-500/60 text-sky-300' },
  vip: { label: 'VIP Recliner', accent: 'border-amber-400/70 text-amber-300' },
};

const SeatGrid = ({ seats = [], selectedSeatIds = [], onToggleSeat, maxSelect = 10 }) => {
  // Group seats by row
  const grouped = useMemo(() => {
    const map = {};
    seats.forEach((s) => {
      if (!map[s.row]) map[s.row] = [];
      map[s.row].push(s);
    });
    return Object.keys(map)
      .sort()
      .map((row) => {
        const rowSeats = map[row].sort((a, b) => a.col - b.col);
        return {
          row,
          tier: rowSeats[0]?.tier || 'standard',
          price: rowSeats[0]?.price || 240,
          seats: rowSeats,
        };
      });
  }, [seats]);

  const colCount = grouped[0]?.seats?.length || 14;
  const leftAisle = Math.floor(colCount * 0.22);
  const rightAisle = Math.ceil(colCount * 0.78);

  const getSeatStyle = (seat, isSelected) => {
    if (isSelected) {
      return 'bg-[#ff453a] border-[#ff6b57] text-white shadow-md shadow-[#ff453a]/40 scale-105';
    }
    if (seat.status === 'booked') {
      return 'bg-sky-600/75 border-sky-400/50 text-sky-100/70 cursor-not-allowed opacity-85';
    }
    if (seat.status === 'blocked' || seat.status === 'locked') {
      return 'bg-zinc-800/70 border-zinc-700/60 text-zinc-600 cursor-not-allowed';
    }
    if (seat.status === 'mine') {
      return 'bg-amber-500/80 border-amber-300 text-zinc-950 font-semibold';
    }
    if (seat.tier === 'vip') {
      return 'bg-amber-500/10 border-amber-400/50 hover:bg-amber-400/30 text-amber-200';
    }
    if (seat.tier === 'premium') {
      return 'bg-sky-500/10 border-sky-400/40 hover:bg-sky-400/30 text-sky-200';
    }
    return 'bg-[#20202b] border-white/15 hover:bg-white/20 hover:border-white/40 text-zinc-300';
  };

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[640px] px-2">
        {/* Legend */}
        <div className="mb-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-300">
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-[#20202b] border border-white/20" />
            Available
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-sky-500/10 border border-sky-400/60" />
            Premium
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-amber-500/15 border border-amber-400/70" />
            VIP Recliner
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-sky-600/80 border border-sky-400/50" />
            Booked
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-zinc-800 border border-zinc-700" />
            Sold Out / Held
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-[#ff453a] border border-[#ff6b57] shadow shadow-[#ff453a]/40" />
            Selected ({selectedSeatIds.length}/{maxSelect})
          </div>
        </div>

        {/* Curved glowing screen */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="cinema-screen-curve mx-auto h-2.5 w-full rounded-t-[100%]" />
          <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.35em] text-zinc-400">
            All eyes this way — Screen
          </p>
        </div>

        {/* Seat Rows */}
        <div className="flex flex-col items-center gap-2.5">
          {grouped.map((group, gIdx) => {
            const prevTier = gIdx > 0 ? grouped[gIdx - 1].tier : null;
            const showTierHeader = prevTier !== group.tier;

            return (
              <React.Fragment key={group.row}>
                {showTierHeader && (
                  <div className="w-full max-w-3xl flex items-center gap-3 mt-3 mb-1 px-4">
                    <div className="h-px flex-1 bg-white/[0.08]" />
                    <span className={`text-[11px] font-semibold uppercase tracking-widest ${tierLabels[group.tier]?.accent || 'text-zinc-400'}`}>
                      {tierLabels[group.tier]?.label || group.tier} • {formatCurrency(group.price)}
                    </span>
                    <div className="h-px flex-1 bg-white/[0.08]" />
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  <span className="w-5 text-center text-xs font-semibold text-zinc-500">{group.row}</span>
                  <div className="flex items-center gap-1.5">
                    {group.seats.map((seat, idx) => {
                      const isSelected = selectedSeatIds.includes(seat.seatId);
                      const disabled = seat.status === 'booked' || seat.status === 'blocked' || seat.status === 'locked';
                      const gapAfter = idx + 1 === leftAisle || idx + 1 === rightAisle;

                      return (
                        <React.Fragment key={seat.seatId}>
                          <motion.button
                            type="button"
                            whileTap={disabled ? undefined : { scale: 0.9 }}
                            disabled={disabled}
                            onClick={() => onToggleSeat(seat)}
                            title={`${seat.seatId} • ${seat.tier.toUpperCase()} • ${formatCurrency(seat.price)} • ${seat.status}`}
                            className={`flex items-center justify-center rounded-t-lg rounded-b-sm border text-[10px] font-medium transition-all duration-150 ${
                              seat.tier === 'vip' ? 'h-8 w-8 sm:h-8.5 sm:w-9' : 'h-7 w-7 sm:h-8 sm:w-8'
                            } ${getSeatStyle(seat, isSelected)}`}
                          >
                            {seat.col}
                          </motion.button>
                          {gapAfter && <div className="w-4 sm:w-6" />}
                        </React.Fragment>
                      );
                    })}
                  </div>
                  <span className="w-5 text-center text-xs font-semibold text-zinc-500">{group.row}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Column numbers guide */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-zinc-600">
          <span className="w-5" />
          {grouped[0]?.seats?.map((seat, idx) => {
            const gapAfter = idx + 1 === leftAisle || idx + 1 === rightAisle;
            return (
              <React.Fragment key={seat.col}>
                <span className="w-7 sm:w-8 text-center">{seat.col}</span>
                {gapAfter && <div className="w-4 sm:w-6" />}
              </React.Fragment>
            );
          })}
          <span className="w-5" />
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
