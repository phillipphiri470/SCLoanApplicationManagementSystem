import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getApplication, updateApplication } from '../api/applicationsApi';
import ApplicationForm, { toFormValues } from '../components/applications/ApplicationForm';
import { StatusBadge } from '../components/dashboard/ApplicationsTable';
import Banner from '../components/layout/Banner';
import { getErrorMessage, isCanceled } from '../utils/apiError';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setApplication(null);
    setError('');
    getApplication(id, controller.signal)
      .then(setApplication)
      .catch((err) => {
        if (!isCanceled(err)) setError(getErrorMessage(err, 'Could not load this application.'));
      });
    return () => controller.abort();
  }, [id, retryKey]);

  async function handleSubmit(payload) {
    const updated = await updateApplication(id, payload);
    navigate('/', { state: { flash: `Application ${updated.application_ref} was updated.` } });
  }

  let content;
  if (error) {
    content = (
      <Banner
        tone="error"
        action={
          <button type="button" className="link-button" onClick={() => setRetryKey((k) => k + 1)}>
            Retry
          </button>
        }
      >
        {error}
      </Banner>
    );
  } else if (!application) {
    content = <p className="loading">Loading application…</p>;
  } else {
    content = (
      <>
        <p className="page-subtitle">
          {application.application_ref} <StatusBadge status={application.status} />
        </p>
        <ApplicationForm
          key={application.id}
          mode="edit"
          initialValues={toFormValues(application)}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
        />
      </>
    );
  }

  return (
    <main className="page page-narrow">
      <Link to="/" className="back-link">
        ← Back to dashboard
      </Link>
      <h1>View / Edit Application</h1>
      {content}
    </main>
  );
}
