import React from 'react';
import type { Analytics } from '../../lib/analytics';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const blocks = ['12 AM', '3 AM', '6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];

// When incidents happened: days down, three-hour blocks across
const HourGrid: React.FC<{ cells: Analytics['by_hour'] }> = ({ cells }) => {
  const max = Math.max(1, ...cells.map(cell => cell.count));
  // Weekday 0 is Sunday in the data and the last row here
  const countAt = (row: number, block: number) =>
    cells.find(cell => cell.weekday === (row + 1) % 7 && cell.block === block)?.count ?? 0;

  return (
    <table className="w-full table-fixed border-separate border-spacing-[2px] text-center text-sm">
      <thead>
        <tr className="text-ink-soft">
          <th className="w-10"><span className="sr-only">Day</span></th>
          {blocks.map(block => <th key={block} scope="col" className="pb-1 text-[13px] font-normal leading-tight">{block}</th>)}
        </tr>
      </thead>
      <tbody>
        {days.map((day, row) => (
          <tr key={day}>
            <th scope="row" className="text-left font-semibold text-ink">{day}</th>
            {blocks.map((block, index) => {
              const count = countAt(row, index);
              const share = count / max;
              return (
                <td
                  key={block}
                  title={`${day}, from ${block}: ${count} incident${count === 1 ? '' : 's'}`}
                  className={`h-9 ${share > 0.45 ? 'text-white' : 'text-ink-dark'}`}
                  style={{ backgroundColor: count ? `rgb(27 42 122 / ${0.12 + share * 0.88})` : '#f5f6fc' }}
                >
                  {count || <span className="sr-only">0</span>}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default HourGrid;
