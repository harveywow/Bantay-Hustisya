import { isRising } from '../../lib/analytics';
import type { Comparison } from '../../lib/analytics';

type Props<Key extends string> = {
  rows: Comparison<Key>[];
  labelOf: (key: Key) => string;
  onSelect: (key: Key) => void;
};

// Bars for this period, with a tick where the previous period ended
const RankBars = <Key extends string>({ rows, labelOf, onSelect }: Props<Key>) => {
  const shown = rows.filter(row => row.count > 0);
  const max = Math.max(1, ...shown.flatMap(row => [row.count, row.previous]));
  if (shown.length === 0) return <p>No reports in this period.</p>;
  return (
    <>
      <ul>
        {shown.map(row => (
          <li key={row.key}>
            <button type="button" onClick={() => onSelect(row.key)} title="See these reports" className="block min-h-[52px] w-full py-2 text-left hover:bg-ink-wash">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-ink">
                  {labelOf(row.key)}
                  {isRising(row) && <span className="ml-2 text-sm text-stamp">Rising</span>}
                </span>
                <span className="whitespace-nowrap text-sm text-ink-soft">
                  <strong className="text-base text-ink-dark">{row.count}</strong> was {row.previous}
                </span>
              </span>
              <span className="relative mt-1.5 block h-2.5 bg-ink-wash">
                <span className="absolute inset-y-0 left-0 bg-chart-received" style={{ width: `${(row.count / max) * 100}%` }} />
                <span className="absolute -inset-y-1 w-[3px] -translate-x-full bg-ink-dark outline outline-1 outline-white" style={{ left: `max(3px, ${(row.previous / max) * 100}%)` }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-ink-soft">The dark tick marks the previous period.</p>
    </>
  );
};

export default RankBars;
