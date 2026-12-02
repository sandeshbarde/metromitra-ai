import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { LogIn, UserPlus } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuthSession } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const authMutation = useMutation({
    mutationFn: async () => {
      if (mode === 'register') {
        return api.register({ email, password, displayName });
      }
      return api.login({ email, password });
    },
    onSuccess: (data) => {
      setAuthSession(data);
      navigate('/dashboard');
    },
    onError: (err) => {
      setErrorMsg(err.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    authMutation.mutate();
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="flex justify-center">
        <img
          src="/metromitra-logo.png"
          alt="MetroMitra AI — Pune Pink Line"
          className="h-24 w-auto rounded-xl border border-[var(--mm-border)] bg-white p-2 object-contain"
        />
      </div>
      <div>
        <h1 className="text-2xl font-bold">
          {mode === 'login' ? 'Sign In to MetroMitra AI' : 'Create Commuter Account'}
        </h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Sync your saved Pink Line commutes and preferences, or continue as a guest.
        </p>
      </div>

      <div className="flex rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] p-1">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`flex-1 rounded-md py-2 text-sm font-semibold ${
            mode === 'login' ? 'bg-[#142238] text-white' : 'text-[var(--mm-text-secondary)]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode('register')}
          className={`flex-1 rounded-md py-2 text-sm font-semibold ${
            mode === 'register' ? 'bg-[#142238] text-white' : 'text-[var(--mm-text-secondary)]'
          }`}
        >
          Register
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-4"
      >
        {mode === 'register' && (
          <div>
            <label htmlFor="auth-name" className="block text-xs font-semibold mb-1">
              Display Name
            </label>
            <input
              id="auth-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
              required
              minLength={2}
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold mb-1">
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="block text-xs font-semibold mb-1">
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
            required
            minLength={8}
          />
        </div>

        {errorMsg && (
          <p role="alert" className="text-xs text-[#D64A4A]">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={authMutation.isPending}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E83E8C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d1327b]"
        >
          {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {authMutation.isPending
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>

      <div className="text-center text-xs text-[var(--mm-text-secondary)]">
        Prefer not to register?{' '}
        <Link to="/guest" className="font-semibold text-[#20B8C5] hover:underline">
          Continue with Guest Access
        </Link>
      </div>
    </div>
  );
}
