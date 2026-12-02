import { STATUSES } from '../../utils/applicationRules';

// Controlled inputs; the dashboard debounces the search before querying the API.
export default function SearchFilterBar({ search, onSearchChange, status, onStatusChange }) {
  return (
    <div className="search-filter-bar" role="search">
      <div className="field search-field">
        <label htmlFor="application-search">Search</label>
        <input
          id="application-search"
          type="search"
          placeholder="Client name or application ID"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="field status-field">
        <label htmlFor="status-filter">Status</label>
        <select id="status-filter" value={status} onChange={(e) => onStatusChange(e.target.value)}>
          <option value="">All</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
