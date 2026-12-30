import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DistributionChart } from '../components/DistributionChart';

describe('DistributionChart', () => {
  it('renders bars and table', () => {
    render(
      <DistributionChart
        title="By type"
        items={[
          { key: 'CIN', label: 'CIN', count: 2 },
          { key: 'LLPIN', label: 'LLPIN', count: 1 },
        ]}
        total={3}
        emptyMessage="No identifiers"
      />
    );
    expect(screen.getByText('By type')).toBeInTheDocument();
    expect(screen.getByText('2 (66.7%)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Show data table/i })).toBeInTheDocument();
  });

  it('handles zero total', () => {
    render(
      <DistributionChart title="By type" items={[]} total={0} emptyMessage="No identifiers" />
    );
    expect(screen.getByText('0%')).toBeInTheDocument();
  });
});
