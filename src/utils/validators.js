export function validateCard(fields) {
  const errors = {};
  const title = (fields.title ?? '').trim();
  if (!title) errors.title = 'Title is required.';
  else if (title.length > 80) errors.title = 'Title must be 80 characters or fewer.';

  const duration = Number(fields.duration);
  if (fields.duration === '' || Number.isNaN(duration)) errors.duration = 'Duration is required.';
  else if (!Number.isInteger(duration) || duration < 0)
    errors.duration = 'Use whole minutes (0 or more).';
  else if (duration > 1440) errors.duration = 'An activity cannot be longer than 24 hours.';

  const cost = Number(fields.cost);
  if (fields.cost === '' || Number.isNaN(cost)) errors.cost = 'Cost is required (use 0 if free).';
  else if (cost < 0) errors.cost = 'Cost cannot be negative.';

  if ((fields.notes ?? '').length > 1000) errors.notes = 'Notes must be 1000 characters or fewer.';
  return errors;
}

export function validateDayTitle(title) {
  const t = (title ?? '').trim();
  if (!t) return 'Day name is required.';
  if (t.length > 50) return 'Day name must be 50 characters or fewer.';
  return null;
}

export const isValid = (errors) => Object.keys(errors).length === 0;
