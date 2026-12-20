import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Youtube, Facebook, Mail, MapPin, Phone } from 'lucide-react';
import IMoviesLogo from '../common/IMoviesLogo';

const Footer = () => (
  <footer className="no-print border-t border-white/[0.07] bg-[#07070b] mt-20">
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <IMoviesLogo />
          <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
            Movie Ticket Booking Made Simple. Discover trending blockbusters, select luxury recliner seats, and carry instant QR tickets straight to the screen.
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            {[Instagram, Twitter, Youtube, Facebook].map((Icon, i) => (
              <a
                key={i}
                href="#"
                onClick={(e) => e.preventDefault()}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.05] hover:bg-[#ff453a] text-zinc-400 hover:text-white transition"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white uppercase tracking-wider mb-4">Explore</h4>
          <ul className="space-y-2.5 text-sm text-zinc-400">
            <li><Link to="/" className="hover:text-[#ff453a] transition">Home</Link></li>
            <li><Link to="/movies" className="hover:text-[#ff453a] transition">All Movies</Link></li>
            <li><Link to="/movies?status=now_showing" className="hover:text-[#ff453a] transition">Now Showing</Link></li>
            <li><Link to="/movies?status=upcoming" className="hover:text-[#ff453a] transition">Upcoming Movies</Link></li>
            <li><Link to="/theatres" className="hover:text-[#ff453a] transition">Popular Theatres</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white uppercase tracking-wider mb-4">Company & Help</h4>
          <ul className="space-y-2.5 text-sm text-zinc-400">
            <li><Link to="/about" className="hover:text-[#ff453a] transition">About IMovies</Link></li>
            <li><Link to="/contact" className="hover:text-[#ff453a] transition">Contact Us</Link></li>
            <li><Link to="/faq" className="hover:text-[#ff453a] transition">FAQ</Link></li>
            <li><Link to="/privacy" className="hover:text-[#ff453a] transition">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#ff453a] transition">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white uppercase tracking-wider mb-4">Contact</h4>
          <ul className="space-y-3 text-sm text-zinc-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#ff453a] shrink-0 mt-0.5" />
              <span>Phoenix Palladium Tower, Lower Parel, Mumbai 400013</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#ff453a] shrink-0" />
              <span>+91 1800-555-0199</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#ff453a] shrink-0" />
              <span>support@imovies.app</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <p>© {new Date().getFullYear()} IMovies. Movie Ticket Booking Made Simple. All rights reserved.</p>
        <p>Built with React, Express, MongoDB & Framer Motion • Razorpay Test-Mode Ready</p>
      </div>
    </div>
  </footer>
);

export default Footer;
