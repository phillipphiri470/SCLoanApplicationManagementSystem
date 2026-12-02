import { Link, useNavigate } from 'react-router-dom';
import { createApplication } from '../api/applicationsApi';
import ApplicationForm from '../components/applications/ApplicationForm';

export default function NewApplicationPage() {
  const navigate = useNavigate();

  async function handleSubmit(payload) {
    const created = await createApplication(payload);
    navigate('/', { state: { flash: `Application ${created.application_ref} was created.` } });
  }

  return (
    <main className="page page-narrow">
      <Link to="/" className="back-link">
        ← Back to dashboard
      </Link>
      <h1>New Loan Application</h1>
      <ApplicationForm mode="create" onSubmit={handleSubmit} submitLabel="Create Application" />
    </main>
  );
}
