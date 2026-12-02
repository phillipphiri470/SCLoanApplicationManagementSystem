import axios from 'axios';

export const isCanceled = (error) => axios.isCancel(error);

export const isNotFound = (error) => error?.response?.status === 404;

// Turns any failed request into a sentence that is safe to show to staff.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error?.response) {
    return error?.request
      ? 'Unable to reach the server. Check your connection and try again.'
      : fallback;
  }

  const { status, data } = error.response;
  if (status === 404) return 'This application could not be found. It may have been deleted.';
  if (status >= 500) return 'The server ran into a problem. Please try again shortly.';

  const message = data?.error;
  if (Array.isArray(message) && message.length > 0) return message.join('. ');
  if (typeof message === 'string' && message) return message;
  return fallback;
}

// The API reports validation failures as ["field: reason", ...]. Splits them into
// per-field messages plus any that do not belong to a known field.
export function getServerFieldErrors(error, knownFields) {
  const messages = error?.response?.status === 400 ? error.response.data?.error : null;
  if (!Array.isArray(messages)) return null;

  const fields = {};
  const other = [];
  for (const message of messages) {
    const [, field, reason] = /^(\w+): (.+)$/.exec(String(message)) ?? [];
    if (field && knownFields.includes(field)) fields[field] = capitalize(reason);
    else other.push(String(message));
  }
  return { fields, other };
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
