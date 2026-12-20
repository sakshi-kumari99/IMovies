import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { Mail, Lock, User, Phone, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import IMoviesLogo from '../components/common/IMoviesLogo';

const AuthShell = ({ title, subtitle, children }) => (
  <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
    <div className="w-full max-w-md rounded-[32px] bg-[#14141c] border border-white/[0.08] p-7 sm:p-9 shadow-2xl">
      <div className="mb-6 flex flex-col items-center text-center">
        <IMoviesLogo />
        <h1 className="mt-5 font-display text-2xl sm:text-3xl font-bold text-white">{title}</h1>
        <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>
      </div>
      {children}
    </div>
  </div>
);

export const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      showToast(`Welcome back, ${loggedUser.name}!`, 'success');
      navigate(loggedUser.role === 'admin' && redirectTo === '/' ? '/admin' : redirectTo, { replace: true });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Welcome Back" subtitle="Sign in to book seats and access your QR tickets.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 py-3 pl-11 pr-4 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 py-3 pl-11 pr-4 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          />
        </div>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs font-medium text-[#ff453a] hover:underline">
            Forgot password?
          </Link>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#ff453a]/25 transition"
        >
          {submitting ? 'Signing in...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {/* Handy Demo Quick-Fill */}
      <div className="mt-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] p-3.5 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 text-center">
          Quick Demo Accounts
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setEmail('user@imovies.app');
              setPassword('User@123');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] py-2 text-xs font-semibold text-zinc-200 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-400" /> Demo User
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@imovies.app');
              setPassword('Admin@123');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] py-2 text-xs font-semibold text-amber-300 transition"
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Demo Admin
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-400">
        New to IMovies?{' '}
        <Link to="/register" className="font-semibold text-[#ff453a] hover:underline">
          Create account
        </Link>
      </p>
    </AuthShell>
  );
};

export const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', city: 'Mumbai', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      showToast('Account created! Welcome to IMovies.', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Create Account" subtitle="Join IMovies for instant tickets & member discounts.">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full name"
            className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 py-3 pl-11 pr-4 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          />
        </div>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email address"
            className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 py-3 pl-11 pr-4 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone"
              className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 py-3 pl-10 pr-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
            />
          </div>
          <select
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-3 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          >
            {['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Password (min 6 characters)"
            className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 py-3 pl-11 pr-4 text-sm text-white focus:border-[#ff453a] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#ff453a]/25 transition"
        >
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-zinc-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#ff453a] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export const ForgotPasswordPage = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      showToast(data.message, 'success');
      if (data.devResetToken) setDevResetUrl(`/reset-password/${data.devResetToken}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot Password" subtitle="Enter your email to generate a secure reset link.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your registered email"
          className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-3 text-sm font-bold text-white transition"
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>
      {devResetUrl && (
        <div className="mt-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 p-3 text-xs text-emerald-300">
          <p className="font-semibold mb-1">Development Mode Reset Link:</p>
          <Link to={devResetUrl} className="underline break-all">{devResetUrl}</Link>
        </div>
      )}
      <p className="mt-5 text-center text-sm text-zinc-400">
        <Link to="/login" className="text-[#ff453a] hover:underline">Back to Sign In</Link>
      </p>
    </AuthShell>
  );
};

export const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      localStorage.setItem('imovies_token', data.token);
      showToast('Password updated! You are now signed in.', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset Password" subtitle="Choose a strong new password for your account.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (min 6 chars)"
          className="w-full rounded-2xl bg-[#0e0e14] border border-white/10 px-4 py-3 text-sm text-white focus:border-[#ff453a] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#ff453a] hover:bg-[#ff5e54] py-3 text-sm font-bold text-white transition"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </AuthShell>
  );
};
