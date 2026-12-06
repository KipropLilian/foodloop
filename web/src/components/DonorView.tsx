import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiFetch, type Session } from '../api';
import { formatWindow, toInputValue } from '../format';
import type { Listing } from './ResidentView';
import PortionBar from './PortionBar';

export default function DonorView({
  session,
  notify,
}: {
  session: Session;
  notify: (kind: 'ok' | 'error', text: string) => void;
}) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const defaults = () => {
    const now = Date.now();
    return {
      description: '',
      totalPortions: 5,
      start: toInputValue(new Date(now + 60 * 60 * 1000)),
      end: toInputValue(new Date(now + 3 * 60 * 60 * 1000)),
    };
  };
  const [form, setForm] = useState(defaults);

  const load = useCallback(async () => {
    try {
      setListings(await apiFetch<Listing[]>('/listings/mine', { token: session.token }));
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load your listings.');
    }
  }, [session.token]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch('/listings', {
        method: 'POST',
        token: session.token,
        body: {
          description: form.description,
          totalPortions: Number(form.totalPortions),
          pickupStart: new Date(form.start).toISOString(),
          pickupEnd: new Date(form.end).toISOString(),
        },
      });
      notify('ok', 'Listing posted. Residents can now reserve it.');
      setForm(defaults);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not post the listing.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2>Post surplus food</h2>
      <form className="stack form" onSubmit={handleSubmit}>
        <label>What is available
          <input required maxLength={200} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label>Portions
          <input type="number" min={1} max={1000} required value={form.totalPortions}
            onChange={(e) => setForm({ ...form, totalPortions: Number(e.target.value) })} />
        </label>
        <div className="two-col">
          <label>Pickup starts
            <input type="datetime-local" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
          </label>
          <label>Pickup ends
            <input type="datetime-local" required value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
          </label>
        </div>
        <button type="submit" className="primary" disabled={busy}>{busy ? 'Posting…' : 'Post listing'}</button>
      </form>

      <h2>Your listings</h2>
      {loadError && <p className="form-error" role="alert">{loadError}</p>}
      {listings.length === 0 && !loadError ? (
        <p className="empty">No listings yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Food</th><th>Pickup</th><th>Progress</th><th>Reserved</th><th>Left</th></tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.id}>
                <td>{l.description}</td>
                <td>{formatWindow(l.pickupStart, l.pickupEnd)}</td>
                <td><PortionBar total={l.totalPortions} reserved={l.reservedPortions} /></td>
                <td>{l.reservedPortions}</td>
                <td>{l.availablePortions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
