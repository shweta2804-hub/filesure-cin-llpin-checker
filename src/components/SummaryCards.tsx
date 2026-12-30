import type { BulkValidationSummary } from '../types/validation';

interface SummaryCardsProps {
  summary: BulkValidationSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    { label: 'Total', value: summary.total },
    { label: 'Valid', value: summary.valid },
    { label: 'Invalid', value: summary.invalid },
    { label: 'Companies', value: summary.companies },
    { label: 'LLPs', value: summary.llps },
    { label: 'Duplicates', value: summary.duplicates },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => (
        <div key={card.label} className="card p-4">
          <p className="text-sm font-medium uppercase tracking-wide text-text-muted">
            {card.label}
          </p>
          <p className="mt-2 text-2xl font-semibold text-text">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
