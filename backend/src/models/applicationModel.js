const pool = require('../config/db');
const generateAppId = require('../utils/generateAppId');
const { today } = require('../utils/localDate');

// Casts stop pg from shifting values into the server's timezone (dates as text, timestamps
// as timestamptz) and return loan_amount as a number; NUMERIC(12,2) fits float8 safely.
const COLUMNS = `
  id, application_ref, client_name, nrc_number, loan_product,
  loan_amount::float8 AS loan_amount, branch,
  to_char(application_date, 'YYYY-MM-DD') AS application_date, status, created_by,
  created_at::timestamptz AS created_at, updated_at::timestamptz AS updated_at`;

async function findAll({ search, status } = {}) {
  // Escape LIKE wildcards so that % and _ match literally.
  const pattern = search ? `%${search.replace(/[\\%_]/g, '\\$&')}%` : null;
  const { rows } = await pool.query(
    `SELECT ${COLUMNS}
     FROM loan_applications
     WHERE ($1::text IS NULL OR client_name ILIKE $1 OR application_ref ILIKE $1)
       AND ($2::text IS NULL OR status = $2)
     ORDER BY loan_applications.created_at DESC, application_ref DESC`,
    [pattern, status ?? null]
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM loan_applications WHERE id = $1`, [id]);
  return rows[0];
}

async function getSummary() {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS total,
            count(*) FILTER (WHERE status = $1)::int AS pending,
            count(*) FILTER (WHERE status = $2)::int AS approved,
            count(*) FILTER (WHERE status = $3)::int AS rejected
     FROM loan_applications`,
    ['Pending', 'Approved', 'Rejected']
  );
  return rows[0];
}

// Must run in the same transaction as the insert: the counter row stays locked until it
// ends, so concurrent creates queue up and a failed insert does not use up a number.
// Counters never go down, so a deleted application's reference is never reissued.
async function nextApplicationRef(client) {
  const year = today().slice(0, 4);
  const { rows } = await client.query(
    `INSERT INTO application_ref_counters AS counters (year, last_sequence)
     VALUES ($1, 1)
     ON CONFLICT (year) DO UPDATE SET last_sequence = counters.last_sequence + 1
     RETURNING last_sequence`,
    [year]
  );
  return generateAppId(year, rows[0].last_sequence);
}

async function create(application, createdBy) {
  const client = await pool.connect();
  let connectionError;
  try {
    await client.query('BEGIN');
    const applicationRef = await nextApplicationRef(client);
    const { rows } = await client.query(
      `INSERT INTO loan_applications
         (application_ref, client_name, nrc_number, loan_product, loan_amount,
          branch, application_date, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING ${COLUMNS}`,
      [
        applicationRef,
        application.client_name,
        application.nrc_number,
        application.loan_product,
        application.loan_amount,
        application.branch,
        application.application_date,
        application.status,
        createdBy,
      ]
    );
    await client.query('COMMIT');
    return rows[0];
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackErr) {
      connectionError = rollbackErr; // drop the broken connection, report the original error
    }
    throw err;
  } finally {
    client.release(connectionError);
  }
}

// Replaces every editable field. Returns undefined when the id does not exist.
async function update(id, application) {
  const { rows } = await pool.query(
    `UPDATE loan_applications
     SET client_name = $2, nrc_number = $3, loan_product = $4, loan_amount = $5,
         branch = $6, application_date = $7, status = $8, updated_at = now()
     WHERE id = $1
     RETURNING ${COLUMNS}`,
    [
      id,
      application.client_name,
      application.nrc_number,
      application.loan_product,
      application.loan_amount,
      application.branch,
      application.application_date,
      application.status,
    ]
  );
  return rows[0];
}

// Returns whether a row was deleted.
async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM loan_applications WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, findById, getSummary, create, update, remove };
