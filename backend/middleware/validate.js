const HttpError = require('../utils/httpError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function assertNonEmptyString(value, fieldName, maxLength = 500) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `${fieldName} is required.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${fieldName} must not exceed ${maxLength} characters.`);
  }
  return trimmed;
}

function assertValidEmail(value, fieldName = 'Email') {
  const email = assertNonEmptyString(value, fieldName, 180).toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new HttpError(400, `Please provide a valid ${fieldName.toLowerCase()}.`);
  }
  return email;
}

function assertPositiveInt(value, fieldName) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new HttpError(400, `${fieldName} must be a valid positive integer.`);
  }
  return num;
}

function assertOptionalString(value, fieldName, maxLength = 500) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    throw new HttpError(400, `${fieldName} must be text.`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${fieldName} must not exceed ${maxLength} characters.`);
  }
  return trimmed;
}

module.exports = {
  assertNonEmptyString,
  assertValidEmail,
  assertPositiveInt,
  assertOptionalString,
};
