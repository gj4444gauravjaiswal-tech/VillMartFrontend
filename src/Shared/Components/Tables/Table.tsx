import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Table.scss';

export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: 'right';
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
  emptyText?: string;
  pageSize?: number;
}

/** A table on desktop; each row becomes a card on phones. Paginates on the client. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  emptyText = 'Nothing to show yet.',
  pageSize = 8,
}: DataTableProps<T>) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(safeRows.length / pageSize));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * pageSize;
  const visible = safeRows.slice(start, start + pageSize);

  return (
    <div className="eco-table">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.header} className={c.align === 'right' ? 'is-right' : ''}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="eco-table__state">
                Loading…
              </td>
            </tr>
          ) : visible.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="eco-table__state">
                {emptyText}
              </td>
            </tr>
          ) : (
            visible.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((c) => (
                  <td key={c.header} data-label={c.header} className={c.align === 'right' ? 'is-right' : ''}>
                    <div>{c.cell(row)}</div>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {!loading && safeRows.length > pageSize && (
        <div className="eco-table__pager">
          <span>
            {start + 1}–{Math.min(start + pageSize, safeRows.length)} of {safeRows.length}
          </span>
          <div>
            <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              {current} / {totalPages}
            </span>
            <button type="button" aria-label="Next page" disabled={current === totalPages} onClick={() => setPage(current + 1)}>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
