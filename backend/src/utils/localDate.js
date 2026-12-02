// The business day is Zambian, whatever timezone the server or database runs in.
const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Africa/Lusaka',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Today's date as YYYY-MM-DD.
function today() {
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date()).map(({ type, value }) => [type, value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

module.exports = { today };
