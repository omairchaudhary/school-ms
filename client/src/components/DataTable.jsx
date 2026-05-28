import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Edit, Trash2, Eye } from 'lucide-react';
import './DataTable.css';

export default function DataTable({ columns, data, onEdit, onDelete, onView, searchable = true, pageSize = 10 }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  let filtered = data;
  if (search) {
    const s = search.toLowerCase();
    filtered = data.filter(row => columns.some(c => String(row[c.key] || '').toLowerCase().includes(s)));
  }

  if (sortCol) {
    filtered = [...filtered].sort((a, b) => {
      const av = a[sortCol] || '', bv = b[sortCol] || '';
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key) => {
    if (sortCol === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(key); setSortDir('asc'); }
  };

  return (
    <div className="data-table-container card">
      {searchable && (
        <div className="dt-toolbar">
          <div className="search-input-wrapper">
            <Search size={16} />
            <input placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <span className="dt-count">{filtered.length} records</span>
        </div>
      )}
      <div className="dt-scroll">
        <table className="dt-table">
          <thead>
            <tr>
              {columns.map(c => (
                <th key={c.key} onClick={() => c.sortable !== false && handleSort(c.key)}
                  className={c.sortable !== false ? 'sortable' : ''}>
                  {c.label}
                  {sortCol === c.key && <span className="sort-icon">{sortDir === 'asc' ? ' ↑' : ' ↓'}</span>}
                </th>
              ))}
              {(onEdit || onDelete || onView) && <th style={{ width: 120 }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="dt-empty">No records found</td></tr>
            ) : paged.map((row, i) => (
              <tr key={row.id || i}>
                {columns.map(c => (
                  <td key={c.key}>{c.render ? c.render(row[c.key], row) : row[c.key]}</td>
                ))}
                {(onEdit || onDelete || onView) && (
                  <td>
                    <div className="dt-actions">
                      {onView && <button className="btn-icon" title="View" onClick={() => onView(row)}><Eye size={16} /></button>}
                      {onEdit && <button className="btn-icon" title="Edit" onClick={() => onEdit(row)}><Edit size={16} /></button>}
                      {onDelete && <button className="btn-icon btn-icon-danger" title="Delete" onClick={() => onDelete(row)}><Trash2 size={16} /></button>}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="dt-pagination">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /></button>
          <span>Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  );
}
