// Shows how much of a listing has been reserved. Turns amber when nearly gone, grey when sold out.
export default function PortionBar({ total, reserved }: { total: number; reserved: number }) {
  const pct = total > 0 ? Math.min(100, Math.round((reserved / total) * 100)) : 0;
  const soldOut = pct >= 100;
  const almostGone = pct >= 80 && !soldOut;
  const tone = soldOut ? 'sold' : almostGone ? 'low' : '';

  return (
    <div
      className="portion-bar"
      role="img"
      aria-label={`${reserved} of ${total} portions reserved`}
    >
      <div className={`portion-fill ${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
