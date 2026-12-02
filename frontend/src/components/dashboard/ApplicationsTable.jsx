import { Link } from 'react-router-dom';
import { formatDate, formatZMW } from '../../utils/format';

export function StatusBadge({ status }) {
  return <span className={`status-badge status-${String(status).toLowerCase()}`}>{status}</span>;
}

export default function ApplicationsTable({ applications, onDelete, isFiltered }) {
  if (applications.length === 0) {
    return (
      <p className="empty-state">
        {isFiltered
          ? 'No applications match your search or filter.'
          : 'No applications yet. Use “Add New Application” to create the first one.'}
      </p>
    );
  }

  return (
    // Scrolls sideways on narrow screens instead of squashing the columns.
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Loan applications">
      <table className="applications-table">
        <thead>
          <tr>
            <th scope="col">Application ID</th>
            <th scope="col">Client Name</th>
            <th scope="col">Loan Product</th>
            <th scope="col" className="numeric">
              Loan Amount
            </th>
            <th scope="col">Branch</th>
            <th scope="col">Application Date</th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app.id}>
              <td className="nowrap">{app.application_ref}</td>
              <td>{app.client_name}</td>
              <td className="nowrap">{app.loan_product}</td>
              <td className="numeric nowrap">{formatZMW(app.loan_amount)}</td>
              <td>{app.branch}</td>
              <td className="nowrap">{formatDate(app.application_date)}</td>
              <td>
                <StatusBadge status={app.status} />
              </td>
              <td>
                <div className="row-actions-inner">
                  <Link
                    to={`/applications/${app.id}/edit`}
                    className="button button-small button-secondary"
                    aria-label={`View or edit ${app.application_ref}`}
                  >
                    View/Edit
                  </Link>
                  <button
                    type="button"
                    className="button button-small button-danger-outline"
                    aria-label={`Delete ${app.application_ref}`}
                    onClick={() => onDelete(app)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
