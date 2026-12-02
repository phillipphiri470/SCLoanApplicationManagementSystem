// Runs a validator and exposes its cleaned output as req.validated.
function validateRequest(validator) {
  return (req, res, next) => {
    const { errors, value } = validator(req);
    if (errors.length > 0) return res.status(400).json({ error: errors });

    req.validated = value;
    return next();
  };
}

module.exports = validateRequest;
