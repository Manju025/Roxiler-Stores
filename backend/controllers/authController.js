const {
  createUser,
  getUserByEmail,
  getUserById,
  updateUserPassword,
} = require("../data/storeData");
const { createError } = require("../utils/http");
const { hashPassword, comparePassword } = require("../utils/passwords");
const {
  readUserInput,
  sanitizeUser,
  assertValidEmail,
  assertValidPassword,
  validateUserInput,
} = require("../utils/userHelpers");
const { normalizeText, parseId } = require("../utils/validators");

const signup = async (request, response) => {
  const userInput = readUserInput(request.body, "user");
  validateUserInput(userInput);

  const existingUser = await getUserByEmail(userInput.email);

  if (existingUser) {
    throw createError(409, "A user with this email already exists.");
  }

  const hashedPassword = await hashPassword(userInput.password);
  const user = await createUser({
    ...userInput,
    password: hashedPassword,
  });

  response.status(201).json({
    message: "User created successfully.",
    user: sanitizeUser(user),
  });
};

const login = async (request, response) => {
  const email = normalizeText(request.body?.email).toLowerCase();
  const password = normalizeText(request.body?.password);

  if (!email || !password) {
    throw createError(400, "Email and password are required.");
  }

  assertValidEmail(email);
  const user = await getUserByEmail(email);

  if (!user) {
    throw createError(401, "Invalid email or password.");
  }

  const passwordMatches = await comparePassword(password, user.password);

  if (!passwordMatches) {
    throw createError(401, "Invalid email or password.");
  }

  response.json({
    message: "Login successful.",
    user: sanitizeUser(user),
  });
};

const changePassword = async (request, response) => {
  const currentPassword = normalizeText(request.body?.currentPassword);
  const newPassword = normalizeText(request.body?.newPassword);
  const userId = parseId(request.body?.userId);
  const email = normalizeText(request.body?.email).toLowerCase();

  if (!currentPassword || !newPassword) {
    throw createError(400, "Current password and new password are required.");
  }

  assertValidPassword(newPassword, "New password must");

  if (currentPassword === newPassword) {
    throw createError(
      400,
      "New password must be different from the current password."
    );
  }

  const user = userId
    ? await getUserById(userId)
    : email
      ? await getUserByEmail(email)
      : null;

  if (!user) {
    throw createError(404, "User not found.");
  }

  const passwordMatches = await comparePassword(currentPassword, user.password);

  if (!passwordMatches) {
    throw createError(401, "Current password is incorrect.");
  }

  const hashedPassword = await hashPassword(newPassword);
  const updatedUser = await updateUserPassword(user.id, hashedPassword);

  response.json({
    message: "Password updated successfully.",
    user: sanitizeUser(updatedUser),
  });
};

module.exports = {
  signup,
  login,
  changePassword,
};
