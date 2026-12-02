import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Compass } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';

export default function GuestPage() {
  const navigate = useNavigate();
  const { setAuthSession } = useApp();
  const [name, setName] = useState('Pune Commuter');

  const guestMutation = useMutation({
    mutationFn: () => api.startGuestSession(name.trim() || 'Guest Commuter'),
    onSuccess: (data) => {
      setAuthSession(data);
      navigate('/planner');
    }
  });

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Guest Access</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Start an instant guest session to plan Pink Line journeys, explore stations, and chat
          with MetroMitra AI without creating an account.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-4">
        <div>
          <label htmlFor="guest-name" className="block text-xs font-semibold mb-1">
            Display Label (Optional)
          </label>
          <input
            id="guest-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
          />
        </div>

        <button
          type="button"
          onClick={() => guestMutation.mutate()}
          disabled={guestMutation.isPending}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#142238] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3354]"
        >
          <Compass className="h-4 w-4" />
          {guestMutation.isPending ? 'Starting Guest Session...' : 'Continue as Guest'}
        </button>
      </div>
    </div>
  );
}
