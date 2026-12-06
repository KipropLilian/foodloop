import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import CountUp from './CountUp';

interface Impact {
  portions: number;
  estimatedKgRescued: number;
  note: string;
}

export default function ImpactCard() {
  const [impact, setImpact] = useState<Impact | null>(null);

  useEffect(() => {
    apiFetch<Impact>('/impact').then(setImpact).catch(() => setImpact(null));
  }, []);

  if (!impact) return null;
  const kgDecimals = Number.isInteger(impact.estimatedKgRescued) ? 0 : 1;

  return (
    <section className="summary" aria-label="Food rescue impact">
      <div className="stat">
        <span className="stat-value">
          <CountUp value={impact.portions} />
        </span>
        <span>portions committed to rescue</span>
      </div>
      <div className="stat">
        <span className="stat-value">
          <CountUp value={impact.estimatedKgRescued} decimals={kgDecimals} /> kg
        </span>
        <span>estimated food rescued ({impact.note})</span>
      </div>
    </section>
  );
}
