import React, { useEffect, useRef, useState } from 'react';
import type { AnalyticsQuery, TrendPoint } from '../../lib/analytics';

const HEIGHT = 260;
const PAD = { top: 16, right: 4, bottom: 28, left: 30 };
const series = [
  { key: 'received', label: 'Received', fill: 'fill-chart-received', swatch: 'bg-chart-received' },
  { key: 'resolved', label: 'Resolved', fill: 'fill-chart-resolved', swatch: 'bg-chart-resolved' }
] as const;

const niceMax = (value: number) => {
  const steps = [4, 8, 12, 20, 40, 60, 80, 100, 200, 400];
  return steps.find(step => step >= value) ?? Math.ceil(value / 400) * 400;
};

const TrendChart: React.FC<{ points: TrendPoint[]; bucket: AnalyticsQuery['bucket'] }> = ({ points, bucket }) => {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const label = (start: string, long = false) => {
    const date = new Date(`${start}T00:00:00Z`);
    const text = date.toLocaleDateString('en-PH', {
      timeZone: 'UTC',
      month: 'short',
      ...(bucket === 'month' ? (long ? { year: 'numeric' } : {}) : { day: 'numeric' })
    });
    return long && bucket === 'week' ? `Week of ${text}` : text;
  };

  const max = niceMax(Math.max(...points.flatMap(point => [point.received, point.resolved])));
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const slot = Math.max(0, width - PAD.left - PAD.right) / points.length;
  const barWidth = Math.max(2, Math.min(20, (slot * 0.72 - 2) / 2));
  const y = (value: number) => PAD.top + plotHeight * (1 - value / max);
  const labelEvery = Math.max(1, Math.ceil(56 / Math.max(slot, 1)));
  const activePoint = active === null ? null : points[active];

  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {series.map(item => (
          <span key={item.key} className="flex items-center gap-2">
            <span className={`h-3 w-3 ${item.swatch}`} />
            {item.label}
          </span>
        ))}
      </figcaption>
      <div ref={container} className="relative" onPointerLeave={() => setActive(null)}>
        <svg width={width} height={HEIGHT} role="img" aria-label="Reports received and resolved over time. The same figures are in the table below." className="block">
          {[0, 0.5, 1].map(share => (
            <g key={share}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(max * share)} y2={y(max * share)} className={share ? 'stroke-ink-line/60' : 'stroke-ink'} />
              <text x={PAD.left - 8} y={y(max * share) + 4} textAnchor="end" className="fill-ink-soft text-[13px]">{max * share}</text>
            </g>
          ))}
          {width > 0 && points.map((point, index) => {
            const center = PAD.left + slot * (index + 0.5);
            return (
              <g key={point.start} onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)}>
                <rect x={center - slot / 2} y={0} width={slot} height={HEIGHT} className={active === index ? 'fill-ink-wash' : 'fill-transparent'} />
                {series.map((item, position) => (
                  <rect
                    key={item.key}
                    x={position ? center + 1 : center - barWidth - 1}
                    y={y(point[item.key])}
                    width={barWidth}
                    height={plotHeight + PAD.top - y(point[item.key])}
                    className={item.fill}
                  />
                ))}
                {(points.length - 1 - index) % labelEvery === 0 && center > PAD.left + 18 && (
                  <text x={Math.min(center, width - 20)} y={HEIGHT - 8} textAnchor="middle" className="fill-ink-soft text-[13px]">{label(point.start)}</text>
                )}
              </g>
            );
          })}
        </svg>
        {activePoint && active !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 w-40 border-2 border-ink bg-white p-2 text-sm"
            style={{ left: Math.min(Math.max(0, PAD.left + slot * (active + 0.5) - 80), Math.max(0, width - 160)) }}
          >
            <p className="font-bold text-ink">{label(activePoint.start, true)}</p>
            <p>{activePoint.received} received</p>
            <p>{activePoint.resolved} resolved</p>
          </div>
        )}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-ink">Show as a table</summary>
        <table className="mt-2 w-full max-w-md text-left">
          <thead>
            <tr className="border-b-2 border-ink"><th className="py-1">Period</th><th>Received</th><th>Resolved</th></tr>
          </thead>
          <tbody>
            {points.map(point => (
              <tr key={point.start} className="border-b border-ink-line"><td className="py-1">{label(point.start, true)}</td><td>{point.received}</td><td>{point.resolved}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
};

export default TrendChart;
