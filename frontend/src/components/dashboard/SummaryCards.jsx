import { useEffect, useState } from 'react';
import { getApplicationSummary } from '../../api/applicationsApi';
import { getErrorMessage, isCanceled } from '../../utils/apiError';

const CARDS = [
  { key: 'total', label: 'Total Applications', tone: 'total' },
  { key: 'pending', label: 'Pending', tone: 'pending' },
  { key: 'approved', label: 'Approved', tone: 'approved' },
  { key: 'rejected', label: 'Rejected', tone: 'rejected' },
];

// Refetches whenever `refreshKey` changes.
export default function SummaryCards({ refreshKey }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    getApplicationSummary(controller.signal)
      .then(setSummary)
      .catch((err) => {
        if (!isCanceled(err)) setError(getErrorMessage(err, 'Could not load the summary.'));
      });
    return () => controller.abort();
  }, [refreshKey, retryKey]);

  return (
    <section aria-label="Application summary">
      {error && (
        <p className="inline-error" role="alert">
          Summary unavailable: {error}{' '}
          <button type="button" className="link-button" onClick={() => setRetryKey((k) => k + 1)}>
            Retry
          </button>
        </p>
      )}
      <div className="summary-cards">
        {CARDS.map(({ key, label, tone }) => (
          <div key={key} className={`summary-card summary-card-${tone}`}>
            <span className="summary-label">{label}</span>
            <span className="summary-value">
              {summary && !error ? summary[key].toLocaleString('en-US') : '—'}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
