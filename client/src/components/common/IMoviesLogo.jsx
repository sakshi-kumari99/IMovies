import React from 'react';
import { Clapperboard } from 'lucide-react';

const IMoviesLogo = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff453a] to-[#ff6b2b] shadow-lg shadow-[#ff453a]/25">
      <Clapperboard className="h-5 w-5 text-white" strokeWidth={2.2} />
      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-[#09090d]" />
    </div>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span className="font-display text-xl font-bold tracking-tight text-white">
          I<span className="text-[#ff453a]">Movies</span>
        </span>
        <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase mt-0.5">
          Tickets Made Simple
        </span>
      </div>
    )}
  </div>
);

export default IMoviesLogo;
