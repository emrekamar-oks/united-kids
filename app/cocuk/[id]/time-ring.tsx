// Kalan süre halkası. Değer sunucudan gelir; burada yalnızca gösterilir.
export function TimeRing({ remainingSec, limitMin }: { remainingSec: number; limitMin: number }) {
  const size = 64;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = Math.max(1, limitMin * 60);
  const frac = Math.min(1, Math.max(0, remainingSec / total));
  const minutes = Math.ceil(remainingSec / 60);

  return (
    <div className="time-ring" role="img" aria-label={`Kalan süre ${minutes} dakika`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--orange)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text
          x="50%"
          y="50%"
          dominantBaseline="central"
          textAnchor="middle"
          fontSize="20"
          fontWeight="800"
          fill="var(--navy)"
        >
          {minutes}
        </text>
      </svg>
      <span className="time-ring-label">{minutes} dakika</span>
    </div>
  );
}
