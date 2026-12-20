import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Film,
  Building2,
  Ticket,
  Bell,
  MapPin,
  ChevronDown,
  User,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Heart,
} from 'lucide-react';
import IMoviesLogo from '../common/IMoviesLogo';
import { useAuth } from '../../context/AuthContext';
import { useCity } from '../../context/CityContext';

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/theatres', label: 'Theatres', icon: Building2 },
  { to: '/my-bookings', label: 'Orders', icon: Ticket },
];

const Navbar = () => {
  const { user, isAdmin, logout, markNotificationsRead } = useAuth();
  const { city, setCityModalOpen } = useCity();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const unreadCount = user?.notifications?.filter((n) => !n.read).length || 0;

  const handleOpenNotifs = () => {
    setNotifOpen((prev) => !prev);
    if (!notifOpen && unreadCount > 0) {
      markNotificationsRead();
    }
  };

  return (
    <header className="sticky top-0 z-50 no-print border-b border-white/[0.06] bg-[#09090d]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-18 py-3">
        {/* Brand */}
        <Link to="/" className="shrink-0">
          <IMoviesLogo />
        </Link>

        {/* Centered floating pill nav (Reference 1 aesthetic) */}
        <nav className="hidden lg:flex items-center gap-1 rounded-full bg-[#15151d] border border-white/[0.08] p-1.5 shadow-inner">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#ff453a] text-white shadow-lg shadow-[#ff453a]/30'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#ff6b2b] text-white shadow-lg shadow-[#ff6b2b]/30'
                    : 'text-amber-300 hover:text-white hover:bg-white/[0.05]'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        {/* Right utilities */}
        <div className="flex items-center gap-2.5">
          {/* City button */}
          <button
            onClick={() => setCityModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#15151d] hover:bg-white/10 border border-white/[0.08] px-3.5 py-2 text-xs font-medium text-zinc-200 transition"
          >
            <MapPin className="h-3.5 w-3.5 text-[#ff453a]" />
            <span>{city === 'All' ? 'All Cities' : city}</span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
          </button>

          {/* Notifications */}
          {user && (
            <div className="relative" ref={notifRef}>
              <button
                onClick={handleOpenNotifs}
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#15151d] hover:bg-white/10 border border-white/[0.08] text-zinc-200 transition"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#ff453a] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#14141c] border border-white/10 shadow-2xl p-3 z-50">
                  <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-white/[0.08]">
                    <span className="text-sm font-semibold text-white">Notifications</span>
                    <span className="text-[11px] text-zinc-400">{user.notifications?.length || 0} total</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {user.notifications?.length ? (
                      [...user.notifications].reverse().slice(0, 6).map((n, i) => (
                        <div key={i} className="rounded-xl bg-white/[0.04] p-2.5">
                          <p className="text-xs font-semibold text-white">{n.title}</p>
                          <p className="text-[11px] text-zinc-400 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-zinc-500 text-center py-4">All caught up!</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Profile or Login */}
          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full bg-[#15151d] hover:bg-white/10 border border-white/[0.08] p-1 pr-2.5 transition"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#ff453a] to-[#ff6b2b] text-xs font-bold text-white uppercase">
                  {user.name?.[0] || 'U'}
                </div>
                <span className="hidden md:inline text-xs font-medium text-zinc-200 max-w-[90px] truncate">
                  {user.name?.split(' ')[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400 hidden md:inline" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#14141c] border border-white/10 shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-white/[0.08] mb-1.5">
                    <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                    <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/my-bookings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.06]"
                  >
                    <Ticket className="h-4 w-4 text-[#ff453a]" /> My Bookings
                  </Link>
                  <Link
                    to="/my-bookings?tab=wishlist"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.06]"
                  >
                    <Heart className="h-4 w-4 text-pink-400" /> Saved Wishlist
                  </Link>
                  <Link
                    to="/my-bookings?tab=profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.06]"
                  >
                    <User className="h-4 w-4 text-sky-400" /> Profile Settings
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-amber-300 hover:bg-white/[0.06]"
                    >
                      <ShieldCheck className="h-4 w-4" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setProfileOpen(false);
                      navigate('/');
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-[#ff453a]/25 transition"
            >
              Sign In
            </Link>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen((p) => !p)}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full bg-[#15151d] border border-white/[0.08] text-zinc-200"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/[0.07] bg-[#0e0e14] px-4 py-4 space-y-2">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-[#ff453a] text-white' : 'text-zinc-300 hover:bg-white/[0.06]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium text-amber-300 hover:bg-white/[0.06]"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </NavLink>
          )}
          <button
            onClick={() => {
              setMobileOpen(false);
              setCityModalOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-zinc-300 bg-white/[0.04]"
          >
            <MapPin className="h-4 w-4 text-[#ff453a]" />
            City: {city === 'All' ? 'All Cities' : city}
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
