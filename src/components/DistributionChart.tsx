import { useState } from 'react';
import { formatPercent } from '../utils/format';
import type { DistributionItem } from '../features/analytics/logic/analyticsTypes';

interface DistributionChartProps {
  title: string;
  items: readonly DistributionItem[];
  total: number;
  emptyMessage: string;
  maxItems?: number;
}

export function DistributionChart({
  title,
  items,
  total,
  emptyMessage,
  maxItems = 10,
}: DistributionChartProps) {
  const [showTable, setShowTable] = useState(false);
  const topItems = items.slice(0, maxItems);
  const otherCount = items.slice(maxItems).reduce((sum, item) => sum + item.count, 0);
  const chartItems =
    otherCount > 0 ? [...topItems, { key: 'other', label: 'Other', count: otherCount }] : topItems;
  const maxCount = Math.max(...chartItems.map((item) => item.count), 0);

  if (items.length === 0 || total === 0) {
    return (
      <section className="card p-4">
        <h3 className="text-base font-semibold text-text">{title}</h3>
        <p className="mt-2 text-sm text-text-muted">{emptyMessage}</p>
        <p className="mt-2 text-sm text-text-muted">0%</p>
      </section>
    );
  }

  return (
    <section className="card p-4">
      <h3 className="text-base font-semibold text-text">{title}</h3>
      <div className="mt-3 space-y-2">
        {chartItems.map((item) => {
          const width = maxCount === 0 ? 0 : Math.min(100, (item.count / maxCount) * 100);
          return (
            <div key={item.key}>
              <div className="flex items-center justify-between text-sm">
                <span>{item.label}</span>
                <span>
                  {item.count} ({formatPercent(item.count, total)})
                </span>
              </div>
              <div
                role="img"
                aria-label={`${item.label}: ${item.count} (${formatPercent(item.count, total)})`}
                className="mt-1 h-2 rounded bg-primary/20"
              >
                <div className="h-2 rounded bg-primary" style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        className="btn btn-tertiary mt-3"
        onClick={() => setShowTable((value) => !value)}
      >
        {showTable ? 'Hide data table' : 'Show data table'}
      </button>
      {showTable && (
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left">
                Label
              </th>
              <th scope="col" className="text-left">
                Count
              </th>
              <th scope="col" className="text-left">
                Percent
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.key} className="border-t border-border">
                <td>{item.label}</td>
                <td>{item.count}</td>
                <td>{formatPercent(item.count, total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
