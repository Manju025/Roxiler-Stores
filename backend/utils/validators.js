const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX =
  /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

const ROLE_ALIASES = {
  admin: "admin",
  user: "user",
  store_owner: "store_owner",
  "store-owner": "store_owner",
  "store owner": "store_owner",
  owner: "store_owner",
};

const normalizeText = (value) =>
  typeof value === "string" ? value.trim() : "";

const isValidEmail = (value) => EMAIL_REGEX.test(normalizeText(value));

const isValidPassword = (value) => PASSWORD_REGEX.test(normalizeText(value));

const normalizeRole = (value) => {
  const normalized = normalizeText(value).toLowerCase();
  return ROLE_ALIASES[normalized] || null;
};

const isValidUserName = (value) => {
  const name = normalizeText(value);
  return name.length >= 2 && name.length <= 60;
};

const isValidStoreName = (value) => {
  const name = normalizeText(value);
  return name.length >= 2 && name.length <= 100;
};

const isValidAddress = (value) => {
  if (value == null || value === "") {
    return true;
  }

  return normalizeText(value).length <= 400;
};

const parseOptionalNumber = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const parseId = (value) => {
  const parsed = parseOptionalNumber(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
};

const isValidRating = (value) => {
  if (!Number.isFinite(value) || value < 0 || value > 5) {
    return false;
  }

  return Number.isInteger(value);
};

module.exports = {
  normalizeText,
  isValidEmail,
  isValidPassword,
  normalizeRole,
  isValidUserName,
  isValidStoreName,
  isValidAddress,
  parseOptionalNumber,
  parseId,
  isValidRating,
};
