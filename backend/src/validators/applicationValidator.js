const { today } = require('../utils/localDate');

const LOAN_PRODUCTS = ['Civil Servant', 'SME', 'Nkwazi'];
const STATUSES = ['Pending', 'Approved', 'Rejected'];
const MAX_LOAN_AMOUNT = 9999999999.99; // NUMERIC(12,2)
const NRC_PATTERN = /^\d{6}\/\d{2}\/\d$/; // Zambian NRC, e.g. 123456/78/9
// Keep in sync with BRANCH_GROUPS in frontend/src/utils/applicationRules.js.
const BRANCHES = [
  'Woodlands', 'Avondale', 'East Park', 'Chalala', // Lusaka
  'Ndola', 'Kitwe', 'Kabwe', 'Choma', 'Mazabuka',
];

// Each rule takes the raw value and returns { value } or { reason }.

function text(raw, { min = 1, max }) {
  if (raw === undefined || raw === null) return { reason: 'is required' };
  if (typeof raw !== 'string') return { reason: 'must be a string' };

  const value = raw.trim();
  if (value === '') return { reason: 'is required' };
  // PostgreSQL rejects NUL bytes in text.
  if (value.includes('\0')) return { reason: 'contains invalid characters' };

  // Count code points, as PostgreSQL does for VARCHAR(n).
  const length = [...value].length;
  if (length < min) return { reason: `must be at least ${min} characters` };
  if (length > max) return { reason: `must be at most ${max} characters` };
  return { value };
}

function oneOf(raw, allowed) {
  if (raw === undefined || raw === null || raw === '') return { reason: 'is required' };
  if (!allowed.includes(raw)) return { reason: `must be one of ${allowed.join(', ')}` };
  return { value: raw };
}

function nrcNumber(raw) {
  const result = text(raw, { max: 11 });
  if (result.reason && result.reason.startsWith('must be at most')) {
    return { reason: 'must be in the format 123456/78/9' };
  }
  if (result.reason) return result;
  if (!NRC_PATTERN.test(result.value)) return { reason: 'must be in the format 123456/78/9' };
  return result;
}

function loanAmount(raw) {
  if (raw === undefined || raw === null || raw === '') return { reason: 'is required' };
  if (typeof raw !== 'number' && typeof raw !== 'string') return { reason: 'must be a number' };

  const value = String(raw).trim();
  const amount = Number(value);
  if (value === '' || !Number.isFinite(amount)) return { reason: 'must be a number' };
  if (amount <= 0) return { reason: 'must be greater than 0' };
  if (amount > MAX_LOAN_AMOUNT) return { reason: `must be at most ${MAX_LOAN_AMOUNT}` };
  // Also rules out amounts such as 0.001, which the column would round to 0.
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
    return { reason: 'must be a plain number with at most 2 decimal places' };
  }
  return { value };
}

function applicationDate(raw) {
  if (raw === undefined || raw === null || raw === '') return { reason: 'is required' };
  if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return { reason: 'must be a valid date in YYYY-MM-DD format' };
  }

  // Round-tripping catches dates that Date would roll over, such as 2026-02-30.
  const date = new Date(`${raw}T00:00:00Z`);
  const isRealDate = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(raw);
  // PostgreSQL has no year 0.
  if (!isRealDate || raw.startsWith('0000')) return { reason: 'must be a valid date' };
  if (raw > today()) return { reason: 'cannot be in the future' };
  return { value: raw };
}

function searchTerm(raw) {
  if (typeof raw !== 'string') return { reason: 'must be a single value' };
  if (raw.includes('\0')) return { reason: 'contains invalid characters' };
  return { value: raw.trim() };
}

function collect(results) {
  const errors = [];
  const value = {};
  for (const [field, result] of Object.entries(results)) {
    if (result.reason) errors.push(`${field}: ${result.reason}`);
    else value[field] = result.value;
  }
  return { errors, value };
}

// Only listed fields are kept, so clients cannot set application_ref, created_by and so on.
function validateBody(body, status) {
  return collect({
    client_name: text(body.client_name, { min: 2, max: 150 }),
    nrc_number: nrcNumber(body.nrc_number),
    loan_product: oneOf(body.loan_product, LOAN_PRODUCTS),
    loan_amount: loanAmount(body.loan_amount),
    branch: oneOf(typeof body.branch === 'string' ? body.branch.trim() : body.branch, BRANCHES),
    application_date: applicationDate(body.application_date),
    status: oneOf(status, STATUSES),
  });
}

function validateCreate(req) {
  const body = req.body ?? {};
  return validateBody(body, body.status === undefined ? 'Pending' : body.status);
}

function validateUpdate(req) {
  const body = req.body ?? {};
  return validateBody(body, body.status);
}

// Empty filters are treated as absent.
function validateListQuery(req) {
  const { search, status } = req.query;
  return collect({
    search: search ? searchTerm(search) : { value: undefined },
    status: status ? oneOf(status, STATUSES) : { value: undefined },
  });
}

module.exports = { validateCreate, validateUpdate, validateListQuery };
