import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { listApplications } from '../api/applicationsApi';
import DeleteConfirmModal from '../components/applications/DeleteConfirmModal';
import SearchFilterBar from '../components/applications/SearchFilterBar';
import ApplicationsTable from '../components/dashboard/ApplicationsTable';
import SummaryCards from '../components/dashboard/SummaryCards';
import Banner from '../components/layout/Banner';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { getErrorMessage, isCanceled } from '../utils/apiError';

export default function DashboardPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // A message handed over by the create and edit pages after saving.
  const [flash, setFlash] = useState(() => location.state?.flash ?? '');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const typedSearch = search.trim();
  const debounced = useDebouncedValue(typedSearch, 400);
  // Clearing the box shows everything at once; only typing waits.
  const debouncedSearch = typedSearch ? debounced : '';

  const [applications, setApplications] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Bumped after a delete or retry to reload the table and the summary.
  const [refreshKey, setRefreshKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);

  // Clear the handed-over message from history so a reload does not show it again.
  useEffect(() => {
    if (location.state?.flash) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    listApplications({ search: debouncedSearch, status }, controller.signal)
      .then((rows) => {
        setApplications(rows);
        setLoading(false);
      })
      .catch((err) => {
        if (isCanceled(err)) return;
        setError(getErrorMessage(err, 'Could not load applications.'));
        setLoading(false);
      });
    return () => controller.abort();
  }, [debouncedSearch, status, refreshKey]);

  const dismissFlash = useCallback(() => setFlash(''), []);

  function handleDeleted(message) {
    setToDelete(null);
    setFlash(message);
    setRefreshKey((k) => k + 1);
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Loan Applications</h1>
        <Link to="/applications/new" className="button button-primary">
          + Add New Application
        </Link>
      </div>

      {flash && (
        <Banner tone="success" onDismiss={dismissFlash}>
          {flash}
        </Banner>
      )}

      <SummaryCards refreshKey={refreshKey} />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
      />

      <div className="table-status" aria-live="polite">
        {loading && applications && 'Updating…'}
      </div>

      {error ? (
        <Banner
          tone="error"
          action={
            <button type="button" className="link-button" onClick={() => setRefreshKey((k) => k + 1)}>
              Retry
            </button>
          }
        >
          {error}
        </Banner>
      ) : applications === null ? (
        <p className="loading">Loading applications…</p>
      ) : (
        <ApplicationsTable
          applications={applications}
          onDelete={setToDelete}
          isFiltered={Boolean(debouncedSearch || status)}
        />
      )}

      {toDelete && (
        <DeleteConfirmModal
          application={toDelete}
          onCancel={() => setToDelete(null)}
          onDone={handleDeleted}
        />
      )}
    </main>
  );
}
