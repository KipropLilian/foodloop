import { useCallback, useEffect, useState } from 'react';
import { apiFetch, type Reservation, type Session } from '../api';
import { formatWindow } from '../format';
import PortionBar from './PortionBar';

export interface Listing {
  id: number;
  description: string;
  totalPortions: number;
  reservedPortions: number;
  pickupStart: string;
  pickupEnd: string;
  availablePortions: number;
  donor: { id: number; name: string };
}

export default function ResidentView({
  session,
  notify,
}: {
  session: Session;
  notify: (kind: 'ok' | 'error', text: string) => void;
}) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [open, mine] = await Promise.all([
        apiFetch<Listing[]>('/listings'),
        apiFetch<Reservation[]>('/reservations/mine', { token: session.token }),
      ]);
      setListings(open);
      setReservations(mine);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load listings.');
    }
  }, [session.token]);

  useEffect(() => {
    load();
  }, [load]);

  async function reserve(listingId: number, portions: number) {
    try {
      await apiFetch(`/listings/${listingId}/reservations`, { method: 'POST', body: { portions }, token: session.token });
      notify('ok', `Reserved ${portions} portion(s).`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Reservation failed.');
    }
    load();
  }

  async function cancel(reservationId: number) {
    try {
      await apiFetch(`/reservations/${reservationId}/cancel`, { method: 'PATCH', token: session.token });
      notify('ok', 'Reservation cancelled. The portions are back in the pool.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Cancellation failed.');
    }
    load();
  }

  const active = reservations.filter((r) => r.status === 'ACTIVE');
  const now = Date.now();

  return (
    <>
      <h2>Available now</h2>
      {loadError && <p className="form-error" role="alert">{loadError}</p>}
      {listings.length === 0 && !loadError && <p className="empty">Nothing is available right now. Check back later.</p>}
      <div className="grid">
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} onReserve={reserve} />
        ))}
      </div>

      <h2>Your reservations</h2>
      {active.length === 0 ? (
        <p className="empty">You have no active reservations.</p>
      ) : (
        <ul className="reservations">
          {active.map((r) => {
            const open = r.listing ? new Date(r.listing.pickupEnd).getTime() > now : false;
            return (
              <li key={r.id}>
                <div>
                  <strong>{r.listing?.description ?? 'Listing'}</strong>
                  <div className="muted">
                    {r.portions} portion(s)
                    {r.listing ? `, ${formatWindow(r.listing.pickupStart, r.listing.pickupEnd)}` : ''}
                  </div>
                </div>
                <button onClick={() => cancel(r.id)} disabled={!open}>
                  {open ? 'Cancel' : 'Window closed'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function ListingCard({ listing, onReserve }: { listing: Listing; onReserve: (id: number, n: number) => void }) {
  const [portions, setPortions] = useState(1);
  const left = listing.availablePortions;
  return (
    <article className="card">
      <div className="donor">{listing.donor.name}</div>
      <h3>{listing.description}</h3>
      <div className="muted">Pickup {formatWindow(listing.pickupStart, listing.pickupEnd)}</div>
      <div className="left">{left} of {listing.totalPortions} portions left</div>
      <PortionBar total={listing.totalPortions} reserved={listing.reservedPortions} />
      <div className="reserve-row">
        <input
          type="number"
          min={1}
          max={Math.max(1, Math.min(10, left))}
          value={portions}
          onChange={(e) => setPortions(Number(e.target.value))}
          aria-label="Portions to reserve"
          disabled={left === 0}
        />
        <button className="primary" disabled={left === 0} onClick={() => onReserve(listing.id, portions)}>
          {left === 0 ? 'Sold out' : 'Reserve'}
        </button>
      </div>
    </article>
  );
}
