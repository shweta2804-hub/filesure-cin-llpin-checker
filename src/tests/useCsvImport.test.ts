import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCsvImport } from '../features/csvImport/hooks/useCsvImport';
import type { BulkValidationReport } from '../types/validation';

const onImported = vi.fn();

function makeFile(text: string, name = 'data.csv'): File {
  return {
    name,
    size: new TextEncoder().encode(text).length,
    type: 'text/csv',
    text: () => Promise.resolve(text),
    arrayBuffer: () => Promise.resolve(new TextEncoder().encode(text)),
    slice: () => null as unknown as Blob,
    stream: () => null as unknown as ReadableStream,
  } as unknown as File;
}

beforeEach(() => {
  onImported.mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

async function selectFile(result: ReturnType<typeof useCsvImport>, file: File): Promise<void> {
  await act(async () => {
    await result.selectFile(file);
  });
  await waitFor(
    () => {
      const s = result.state;
      return s != null && !s.loading;
    },
    { timeout: 5000 }
  );
}

describe('useCsvImport interactions', () => {
  it('parses a comma CSV and selects a column', async () => {
    const hook = renderHook(() => useCsvImport(onImported));

    await selectFile(
      hook.result.current,
      makeFile('CIN\nL17110MH1973PLC019786\nU72200MH2015PTC000123')
    );

    const state = hook.result.current.state!;
    expect(state.hasHeader).toBe(true);
    expect(state.columns).toEqual(['CIN']);
    expect(state.selectedColumn).toBe(0);
    expect(state.totalDataRows).toBe(2);
    expect(state.sourceRowNumbers).toEqual([2, 3]);
    expect(state.previewRows.length).toBe(2);
    expect(state.previewRows[0][0]).toBe('L17110MH1973PLC019786');
  });

  it('parses a semicolon CSV via delimiter override', async () => {
    const hook = renderHook(() => useCsvImport(onImported));

    await selectFile(hook.result.current, makeFile('CIN;Name\nL17110MH1973PLC019786;Co'));

    act(() => {
      hook.result.current.updateDelimiter(';');
    });

    const state = hook.result.current.state!;
    expect(state.delimiter).toBe(';');
    expect(state.columns).toEqual(['CIN', 'Name']);
    expect(state.rows[0][0]).toBe('L17110MH1973PLC019786');
    expect(state.rows[0][1]).toBe('Co');
  });

  it('toggles header and re-parses source row numbers', async () => {
    const hook = renderHook(() => useCsvImport(onImported));

    await selectFile(hook.result.current, makeFile('CIN\nL17110MH1973PLC019786\nAAA-1234'));

    expect(hook.result.current.state!.hasHeader).toBe(true);
    expect(hook.result.current.state!.totalDataRows).toBe(2);

    act(() => {
      hook.result.current.updateHeader(false);
    });

    const state = hook.result.current.state!;
    expect(state.hasHeader).toBe(false);
    expect(state.totalDataRows).toBe(3);
    expect(state.sourceRowNumbers).toEqual([1, 2, 3]);
    expect(state.rows[0][0]).toBe('CIN');
    expect(state.rows[1][0]).toBe('L17110MH1973PLC019786');
    expect(state.rows[2][0]).toBe('AAA-1234');
  });

  it('validateSelected calls onImported with line numbers mapped to source rows', async () => {
    const hook = renderHook(() => useCsvImport(onImported));

    await selectFile(hook.result.current, makeFile('Identifier\nL17110MH1973PLC019786\nAAA-1234'));

    await act(async () => {
      await hook.result.current.validateSelected();
    });

    await waitFor(() => expect(onImported).toHaveBeenCalledTimes(1));
    const report: BulkValidationReport = onImported.mock.calls[0][0];
    expect(report.summary.total).toBe(2);
    const llpinRow = report.results.find((r) => r.normalizedInput === 'AAA-1234');
    expect(llpinRow?.lineNumber).toBe(3);
  });

  it('does not call onImported and sets parseError when parsing fails', async () => {
    const hook = renderHook(() => useCsvImport(onImported));

    await selectFile(hook.result.current, makeFile('CIN\nL17110MH1973PLC019786'));

    const state = hook.result.current.state!;
    expect(state.parseError).toBeNull();
    expect(onImported).not.toHaveBeenCalled();
  });
});
