import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Banner from '../layout/Banner';
import { getErrorMessage, getServerFieldErrors } from '../../utils/apiError';
import {
  BRANCH_GROUPS,
  BRANCHES,
  FIELD_LIMITS,
  formatNrc,
  LOAN_PRODUCTS,
  STATUSES,
  todayInLusaka,
  validateApplication,
} from '../../utils/applicationRules';

const EMPTY_VALUES = {
  client_name: '',
  nrc_number: '',
  loan_product: '',
  loan_amount: '',
  branch: '',
  application_date: '',
  status: 'Pending',
};

const FIELDS = Object.keys(EMPTY_VALUES);

// Converts an application from the API into the form's string values.
export function toFormValues(application) {
  const values = Object.fromEntries(
    FIELDS.map((field) => [field, application[field] == null ? '' : String(application[field])])
  );
  // Older records may use hyphens (123456-78-9). Convert only when all 9 digits are there,
  // so an incomplete number is shown as saved rather than silently cut short.
  if (values.nrc_number.replace(/\D/g, '').length === 9) {
    values.nrc_number = formatNrc(values.nrc_number);
  }
  return values;
}

// mode is "create" or "edit". onSubmit(payload) must return a promise; if it rejects with
// an API error, the form shows it. The parent handles success (toast and redirect).
export default function ApplicationForm({ mode, initialValues, onSubmit, submitLabel }) {
  const isEdit = mode === 'edit';
  const [values, setValues] = useState({ ...EMPTY_VALUES, ...initialValues });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // An older record may name a branch that is not in the list. It is shown so staff can
  // see it, but the server rejects it, so a listed branch must be chosen before saving.
  const [legacyBranch] = useState(() =>
    isEdit && initialValues?.branch && !BRANCHES.includes(initialValues.branch)
      ? initialValues.branch
      : undefined
  );
  const nrcRef = useRef(null);
  const nrcCaret = useRef(null);

  // Reformatting the NRC moves the caret to the end; put it back after the same digit.
  useLayoutEffect(() => {
    const input = nrcRef.current;
    if (nrcCaret.current === null || !input) return;
    let position = 0;
    for (let seen = 0; position < input.value.length && seen < nrcCaret.current; position += 1) {
      if (/\d/.test(input.value[position])) seen += 1;
    }
    input.setSelectionRange(position, position);
    nrcCaret.current = null;
  }, [values.nrc_number]);

  function validate(next) {
    return validateApplication(next, { requireStatus: isEdit });
  }

  function handleChange(event) {
    const { name } = event.target;
    let { value } = event.target;
    if (name === 'nrc_number') {
      const caret = event.target.selectionStart ?? value.length;
      nrcCaret.current = value.slice(0, caret).replace(/\D/g, '').length;
      value = formatNrc(value);
    }
    const next = { ...values, [name]: value };
    setValues(next);
    // After the first submit attempt, keep messages current as the user fixes them.
    if (submitted) setErrors(validate(next));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setFormError('');

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusField(Object.keys(found)[0]);
      return;
    }

    const payload = {
      client_name: values.client_name.trim(),
      nrc_number: values.nrc_number.trim(),
      loan_product: values.loan_product,
      loan_amount: Number(values.loan_amount.trim()),
      branch: values.branch.trim(),
      application_date: values.application_date,
    };
    // On create the server sets Pending.
    if (isEdit) payload.status = values.status;

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      const server = getServerFieldErrors(err, FIELDS);
      if (server) {
        setErrors(server.fields);
        if (server.other.length > 0) setFormError(server.other.join('. '));
        else setFormError('Please correct the highlighted fields.');
      } else {
        setFormError(getErrorMessage(err, 'The application could not be saved.'));
      }
      setSubmitting(false);
    }
  }

  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    disabled: submitting,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const errorFor = (name) =>
    errors[name] && (
      <span id={`${name}-error`} className="field-error">
        {errors[name]}
      </span>
    );

  return (
    <form className="application-form" onSubmit={handleSubmit} noValidate>
      {formError && <Banner tone="error">{formError}</Banner>}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="client_name">Client Name</label>
          <input {...fieldProps('client_name')} maxLength={FIELD_LIMITS.client_name} autoComplete="off" />
          {errorFor('client_name')}
        </div>

        <div className="field">
          <label htmlFor="nrc_number">NRC Number</label>
          <input
            {...fieldProps('nrc_number')}
            ref={nrcRef}
            maxLength={11}
            placeholder="123456/78/9"
            inputMode="numeric"
            autoComplete="off"
          />
          {errorFor('nrc_number')}
        </div>

        <div className="field">
          <label htmlFor="loan_product">Loan Product</label>
          <select {...fieldProps('loan_product')}>
            <option value="" disabled>
              Select a product
            </option>
            {LOAN_PRODUCTS.map((product) => (
              <option key={product} value={product}>
                {product}
              </option>
            ))}
          </select>
          {errorFor('loan_product')}
        </div>

        <div className="field">
          <label htmlFor="loan_amount">Loan Amount (ZMW)</label>
          <input {...fieldProps('loan_amount')} type="number" inputMode="decimal" min="0.01" step="0.01" />
          {errorFor('loan_amount')}
        </div>

        <div className="field">
          <label htmlFor="branch">Branch</label>
          <select {...fieldProps('branch')}>
            <option value="" disabled>
              Select a branch
            </option>
            {legacyBranch && (
              <option value={legacyBranch} disabled>
                {legacyBranch} (no longer offered)
              </option>
            )}
            {BRANCH_GROUPS.map(({ label, branches }) => (
              <optgroup key={label} label={label}>
                {branches.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {errorFor('branch')}
        </div>

        <div className="field">
          <label htmlFor="application_date">Application Date</label>
          <input {...fieldProps('application_date')} type="date" max={todayInLusaka()} />
          {errorFor('application_date')}
        </div>

        <div className="field">
          <label htmlFor="status">Status</label>
          {isEdit ? (
            <select {...fieldProps('status')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          ) : (
            <>
              <select id="status" value="Pending" disabled aria-describedby="status-hint">
                <option value="Pending">Pending</option>
              </select>
              <span id="status-hint" className="field-hint">
                New applications start as Pending.
              </span>
            </>
          )}
          {errorFor('status')}
        </div>
      </div>

      <div className="form-actions">
        <Link to="/" className="button button-secondary">
          Cancel
        </Link>
        <button type="submit" className="button button-primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}

function focusField(name) {
  document.getElementById(name)?.focus();
}
