// Builds an application_ref such as SC-2026-0007.
// The caller must allocate `sequence` safely; see applicationModel.create.
function generateAppId(year, sequence) {
  return `SC-${year}-${String(sequence).padStart(4, '0')}`;
}

module.exports = generateAppId;
