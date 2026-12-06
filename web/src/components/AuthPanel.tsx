import { useState, type FormEvent } from 'react';
import { apiFetch, type Session } from '../api';

export default function AuthPanel({ onSession }: { onSession: (s: Session) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'RESIDENT' | 'DONOR'>('RESIDENT');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        const data = await apiFetch<{ accessToken: string; user: Session['user'] }>('/auth/login', {
          method: 'POST',
          body: { email: form.email, password: form.password },
        });
        onSession({ token: data.accessToken, user: data.user });
      } else {
        const data = await apiFetch<{ accessToken: string; user: Session['user'] }>('/auth/register', {
          method: 'POST',
          body: { name: form.name, email: form.email, password: form.password, role },
        });
        onSession({ token: data.accessToken, user: data.user });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth">
      <h2>{mode === 'login' ? 'Log in' : 'Create an account'}</h2>
      <form className="stack form" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <>
            <label>Name
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>I am a
              <select value={role} onChange={(e) => setRole(e.target.value as 'RESIDENT' | 'DONOR')}>
                <option value="RESIDENT">Resident, reserving food</option>
                <option value="DONOR">Donor, a business posting surplus</option>
              </select>
            </label>
          </>
        )}
        <label>Email
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>Password
          <input
            type="password"
            required
            minLength={mode === 'register' ? 8 : undefined}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register'}
        </button>
      </form>
      <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'No account? Register' : 'Already registered? Log in'}
      </button>
    </section>
  );
}
