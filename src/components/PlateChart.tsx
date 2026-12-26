export const ITEM_COLORS = ['#C4F25A', '#5FD38D', '#FFD166', '#9EE3B6', '#7CCB4A', '#BDE8D2', '#E3F59A'];

function wedge(cx: number, cy: number, r: number, a0: number, a1: number) {
  const pt = (a: number) => [cx + r * Math.sin(a * 2 * Math.PI), cy - r * Math.cos(a * 2 * Math.PI)];
  const [x0, y0] = pt(a0); const [x1, y1] = pt(a1);
  if (a1 - a0 >= 0.999) return `M${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;
  return `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
}

/** The plate, with each food's share drawn as a wedge. */
export default function PlateChart({ parts }: { parts: { share: number; color: string; name: string }[] }) {
  let a = 0;
  const total = parts.reduce((s, p) => s + p.share, 0);
  const label = parts.map((p) => `${p.name} ${Math.round(p.share * 100)}%`).join(', ') || 'Empty plate';
  return (
    <svg width="132" height="132" viewBox="0 0 140 140" role="img" aria-label={`Plate: ${label}${total > 1 ? ' (more than a full plate)' : ''}`} className="shrink-0">
      <circle cx="70" cy="70" r="68" fill="#285E37" />
      <circle cx="70" cy="70" r="57" fill="#23552F" stroke="#3E7A4C" strokeDasharray="3 4" />
      {parts.map((p, i) => {
        const a0 = a; a = Math.min(1, a + p.share);
        return a > a0 ? <path key={i} d={wedge(70, 70, 57, a0, a)} fill={p.color} stroke="#1D4A2A" strokeWidth="2" /> : null;
      })}
    </svg>
  );
}
