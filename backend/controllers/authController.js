const {
  createUser,
  getUserByEmail,
  getUserById,
  updateUserPassword,
} = require("../data/storeData");
const { createError } = require("../utils/http");
const { hashPassword, comparePassword } = require("../utils/passwords");
const {
  normalizeText,
  isValidEmail,
  isValidPassword,
  normalizeRole,
  isValidUserName,
  isValidAddress,
  parseId,
} = require("../utils/validators");

const sanitizeUser = (user) => {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;
  return safeUser;
};

const signup = async (request, response, next) => {
  try {
    const name = normalizeText(request.body?.name);
    const email = normalizeText(request.body?.email).toLowerCase();
    const password = normalizeText(request.body?.password);
    const address = normalizeText(request.body?.address);
    const role = normalizeRole(request.body?.role) || "user";

    if (!isValidUserName(name)) {
      throw createError(400, "Name must be between 2 and 60 characters.");
    }

    if (!isValidEmail(email)) {
      throw createError(400, "Please provide a valid email address.");
    }

    if (!isValidPassword(password)) {
      throw createError(
        400,
        "Password must be 8-16 characters and include one uppercase letter and one special character."
      );
    }

    if (!isValidAddress(address)) {
      throw createError(400, "Address must be 400 characters or fewer.");
    }

    const existingUser = await getUserByEmail(email);

    if (existingUser) {
      throw createError(409, "A user with this email already exists.");
    }

    const hashedPassword = await hashPassword(password);
    const user = await createUser({
      name,
      email,
      password: hashedPassword,
      address,
      role,
    });

    response.status(201).json({
      message: "User created successfully.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (request, response, next) => {
  try {
    const email = normalizeText(request.body?.email).toLowerCase();
    const password = normalizeText(request.body?.password);

    if (!isValidEmail(email) || !password) {
      throw createError(400, "Email and password are required.");
    }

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
  } catch (error) {
    next(error);
  }
};

const changePassword = async (request, response, next) => {
  try {
    const currentPassword = normalizeText(request.body?.currentPassword);
    const newPassword = normalizeText(request.body?.newPassword);
    const userId = parseId(request.body?.userId);
    const email = normalizeText(request.body?.email).toLowerCase();

    if (!currentPassword || !newPassword) {
      throw createError(400, "Current password and new password are required.");
    }

    if (!isValidPassword(newPassword)) {
      throw createError(
        400,
        "New password must be 8-16 characters and include one uppercase letter and one special character."
      );
    }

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

    const passwordMatches = await comparePassword(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      throw createError(401, "Current password is incorrect.");
    }

    const hashedPassword = await hashPassword(newPassword);
    const updatedUser = await updateUserPassword(user.id, hashedPassword);

    response.json({
      message: "Password updated successfully.",
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  changePassword,
};
