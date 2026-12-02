// Mirrors backend/src/validators/applicationValidator.js so staff see problems before
// submitting. The server still validates everything, so keep the two in sync.

export const LOAN_PRODUCTS = ['Civil Servant', 'SME', 'Nkwazi'];
export const STATUSES = ['Pending', 'Approved', 'Rejected'];
export const MAX_LOAN_AMOUNT = 9999999999.99;
export const FIELD_LIMITS = { client_name: 150 };

// Shown grouped in the Branch dropdown; the stored value is the branch name alone.
export const BRANCH_GROUPS = [
  { label: 'Lusaka', branches: ['Woodlands', 'Avondale', 'East Park', 'Chalala'] },
  { label: 'Other towns', branches: ['Ndola', 'Kitwe', 'Kabwe', 'Choma', 'Mazabuka'] },
];
export const BRANCHES = BRANCH_GROUPS.flatMap((group) => group.branches);

// Zambian NRC: six digits, two digits, one digit.
const NRC_PATTERN = /^\d{6}\/\d{2}\/\d$/;
const NRC_DIGITS = 9;

// Keeps only digits (at most 9) and inserts the slashes: "123456789" -> "123456/78/9".
export function formatNrc(input) {
  const digits = input.replace(/\D/g, '').slice(0, NRC_DIGITS);
  let formatted = digits.slice(0, 6);
  if (digits.length > 6) formatted += `/${digits.slice(6, 8)}`;
  if (digits.length > 8) formatted += `/${digits.slice(8)}`;
  return formatted;
}

const AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/;

const lusakaDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Africa/Lusaka',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Today as YYYY-MM-DD in Zambia, the same day the server checks against.
export function todayInLusaka() {
  const parts = Object.fromEntries(
    lusakaDate.formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const length = (text) => [...text].length;

// Takes the form's string values; returns { field: message } for every problem found.
export function validateApplication(values, { requireStatus }) {
  const errors = {};
  const clientName = values.client_name.trim();
  const nrc = values.nrc_number.trim();
  const amount = values.loan_amount.trim();
  const branch = values.branch.trim();

  if (!clientName) errors.client_name = 'Client name is required';
  else if (length(clientName) < 2) errors.client_name = 'Client name must be at least 2 characters';
  else if (length(clientName) > 150)
    errors.client_name = 'Client name must be at most 150 characters';

  if (!nrc) errors.nrc_number = 'NRC number is required';
  else if (!NRC_PATTERN.test(nrc))
    errors.nrc_number = 'Enter all 9 digits of the NRC number, e.g. 123456/78/9';

  if (!LOAN_PRODUCTS.includes(values.loan_product)) errors.loan_product = 'Choose a loan product';

  if (!amount) errors.loan_amount = 'Loan amount is required';
  else if (!Number.isFinite(Number(amount))) errors.loan_amount = 'Loan amount must be a number';
  else if (Number(amount) <= 0) errors.loan_amount = 'Loan amount must be greater than 0';
  else if (Number(amount) > MAX_LOAN_AMOUNT) errors.loan_amount = 'Loan amount is too large';
  else if (!AMOUNT_PATTERN.test(amount))
    errors.loan_amount = 'Use a plain amount with at most 2 decimal places';

  if (!branch) errors.branch = 'Choose a branch';
  else if (!BRANCHES.includes(branch)) errors.branch = 'Choose a branch from the list';

  if (!values.application_date) errors.application_date = 'Application date is required';
  else if (!isRealDate(values.application_date)) errors.application_date = 'Enter a valid date';
  else if (values.application_date > todayInLusaka())
    errors.application_date = 'Application date cannot be in the future';

  if (requireStatus && !STATUSES.includes(values.status)) errors.status = 'Choose a status';

  return errors;
}
