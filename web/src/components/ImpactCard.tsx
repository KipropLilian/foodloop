import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

interface Impact {
  portions: number;
  estimatedKgRescued: number;
  note: string;
}

// Shows the impact figures as plain text, so they are always visible.
export default function ImpactCard() {
  const [impact, setImpact] = useState<Impact | null>(null);

  useEffect(() => {
    apiFetch<Impact>('/impact').then(setImpact).catch(() => setImpact(null));
  }, []);

  if (!impact) return null;

  return (
    <section className="summary" aria-label="Food rescue impact">
      <div className="stat">
        <span className="stat-value">{impact.portions}</span>
        <span>portions committed to rescue</span>
      </div>
      <div className="stat">
        <span className="stat-value">{impact.estimatedKgRescued} kg</span>
        <span>estimated food rescued</span>
      </div>
      <p className="impact-note">{impact.note}</p>
    </section>
  );
}