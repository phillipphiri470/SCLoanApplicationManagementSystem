const applicationModel = require('../models/applicationModel');

const UUID_PATTERN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function notFound(res) {
  return res.status(404).json({ error: 'Application not found' });
}

// A malformed id cannot exist, and PostgreSQL would raise an error on it.
function checkId(req, res, next, id) {
  return UUID_PATTERN.test(id) ? next() : notFound(res);
}

async function list(req, res, next) {
  try {
    return res.status(200).json(await applicationModel.findAll(req.validated));
  } catch (err) {
    return next(err);
  }
}

async function summary(req, res, next) {
  try {
    return res.status(200).json(await applicationModel.getSummary());
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const application = await applicationModel.findById(req.params.id);
    return application ? res.status(200).json(application) : notFound(res);
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    return res.status(201).json(await applicationModel.create(req.validated, req.user.sub));
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const application = await applicationModel.update(req.params.id, req.validated);
    return application ? res.status(200).json(application) : notFound(res);
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const deleted = await applicationModel.remove(req.params.id);
    return deleted ? res.status(200).json({ message: 'Application deleted' }) : notFound(res);
  } catch (err) {
    return next(err);
  }
}

module.exports = { checkId, list, summary, getById, create, update, remove };
