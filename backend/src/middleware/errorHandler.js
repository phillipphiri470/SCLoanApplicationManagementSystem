// Express identifies error handlers by their four parameters, so `next` must stay.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Client errors raised by Express itself: malformed JSON (expose) or URL encoding (URIError).
  const isClientError = err.expose || err instanceof URIError;
  if (isClientError && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Invalid request' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;
