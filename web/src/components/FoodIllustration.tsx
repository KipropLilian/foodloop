// A simple bowl of produce drawn in SVG, with steam that drifts up. Purely decorative.
export default function FoodIllustration() {
  return (
    <svg className="food-art" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <g className="steam">
        <path d="M56 34 q-8 -9 0 -18 q8 -9 0 -18" />
        <path d="M80 30 q-8 -9 0 -18 q8 -9 0 -18" />
        <path d="M104 34 q-8 -9 0 -18 q8 -9 0 -18" />
      </g>
      <ellipse className="shadow" cx="80" cy="104" rx="64" ry="8" />
      <circle className="fruit green" cx="108" cy="62" r="11" />
      <circle className="fruit red" cx="56" cy="62" r="12" />
      <circle className="fruit orange" cx="82" cy="54" r="14" />
      <ellipse className="bread" cx="70" cy="66" rx="11" ry="6" />
      <path className="bowl" d="M22 66 Q22 98 80 98 Q138 98 138 66 Z" />
      <rect className="rim" x="18" y="60" width="124" height="10" rx="5" />
    </svg>
  );
}
