import React from 'react';
import { Film } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading cinema experience...' }) => (
  <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 text-zinc-400">
    <div className="relative flex h-14 w-14 items-center justify-center">
      <div className="absolute inset-0 rounded-full border-2 border-white/10 border-t-[#ff453a] animate-spin" />
      <Film className="h-6 w-6 text-[#ff453a]" />
    </div>
    <p className="text-sm font-medium tracking-wide">{label}</p>
  </div>
);

export default LoadingSpinner;
