const { createError } = require("./http");
const {
  normalizeText,
  normalizeRole,
  isValidEmail,
  isValidPassword,
  isValidUserName,
  isValidStoreName,
  isValidAddress,
  parseId,
} = require("./validators");

const PASSWORD_RULES =
  "be 8-16 characters and include one uppercase letter and one special character.";

const sanitizeUser = (user) => {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;
  return safeUser;
};

const readUserInput = (body = {}, defaultRole = "user") => ({
  name: normalizeText(body.name),
  email: normalizeText(body.email).toLowerCase(),
  password: normalizeText(body.password),
  address: normalizeText(body.address),
  role: normalizeRole(body.role) || defaultRole,
});

const readStoreInput = (body = {}) => ({
  name: normalizeText(body.name),
  email: normalizeText(body.email).toLowerCase(),
  password: normalizeText(body.password),
  address: normalizeText(body.address),
  ownerId: parseId(body.ownerId),
});

const assertValidUserName = (name) => {
  if (!isValidUserName(name)) {
    throw createError(400, "Name must be between 2 and 60 characters.");
  }
};

const assertValidStoreName = (name) => {
  if (!isValidStoreName(name)) {
    throw createError(400, "Store name must be between 2 and 100 characters.");
  }
};

const assertValidEmail = (email) => {
  if (!isValidEmail(email)) {
    throw createError(400, "Please provide a valid email address.");
  }
};

const assertValidAddress = (address) => {
  if (!isValidAddress(address)) {
    throw createError(400, "Address must be 400 characters or fewer.");
  }
};

const assertValidPassword = (password, label = "Password") => {
  if (!isValidPassword(password)) {
    throw createError(400, `${label} ${PASSWORD_RULES}`);
  }
};

const validateUserInput = (user) => {
  assertValidUserName(user.name);
  assertValidEmail(user.email);
  assertValidPassword(user.password, "Password must");
  assertValidAddress(user.address);
};

const validateStoreInput = (store) => {
  assertValidStoreName(store.name);
  assertValidEmail(store.email);
  assertValidAddress(store.address);
};

module.exports = {
  sanitizeUser,
  readUserInput,
  readStoreInput,
  assertValidUserName,
  assertValidStoreName,
  assertValidEmail,
  assertValidAddress,
  assertValidPassword,
  validateUserInput,
  validateStoreInput,
};
