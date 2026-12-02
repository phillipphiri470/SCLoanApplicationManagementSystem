import { useEffect, useRef, useState } from 'react';
import { deleteApplication } from '../../api/applicationsApi';
import { getErrorMessage, isNotFound } from '../../utils/apiError';

// Nothing is deleted until the Delete button is pressed. Calls onDone(message) after the
// application is gone, including when someone else had already deleted it.
export default function DeleteConfirmModal({ application, onCancel, onDone }) {
  const dialogRef = useRef(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  // showModal traps focus and blocks the page behind; Cancel gets focus first.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleCancel(event) {
    event.preventDefault(); // Escape key: close through React state instead.
    if (!deleting) onCancel();
  }

  async function handleDelete() {
    setDeleting(true);
    setError('');
    try {
      await deleteApplication(application.id);
      onDone(`Application ${application.application_ref} was deleted.`);
    } catch (err) {
      if (isNotFound(err)) {
        onDone(`Application ${application.application_ref} had already been deleted.`);
      } else {
        setError(getErrorMessage(err, 'The application could not be deleted.'));
        setDeleting(false);
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="delete-title"
      aria-describedby="delete-message"
      onCancel={handleCancel}
    >
      <h2 id="delete-title">Delete application</h2>
      <p id="delete-message">
        Are you sure you want to delete application <strong>{application.application_ref}</strong>?
        This cannot be undone.
      </p>
      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
      <div className="modal-actions">
        <button type="button" className="button button-secondary" onClick={onCancel} disabled={deleting} autoFocus>
          Cancel
        </button>
        <button type="button" className="button button-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </dialog>
  );
}
