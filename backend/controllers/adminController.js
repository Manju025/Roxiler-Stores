const {
  createUser,
  createStore,
  getUserByEmail,
  getUserById,
  fetchAdminStats,
  fetchRecentUsers,
  fetchRecentStores,
  fetchUsers,
  fetchAdminStores,
  fetchAllRatings,
} = require("../data/storeData");
const { createError } = require("../utils/http");
const { hashPassword } = require("../utils/passwords");
const {
  normalizeText,
  isValidEmail,
  isValidPassword,
  normalizeRole,
  isValidUserName,
  isValidStoreName,
  isValidAddress,
  parseId,
} = require("../utils/validators");

const sanitizeUser = (user) => {
  const { password, ...safeUser } = user;
  return safeUser;
};

const getDashboard = async (_request, response, next) => {
  try {
    const [stats, recentUsers, recentStores] = await Promise.all([
      fetchAdminStats(),
      fetchRecentUsers(),
      fetchRecentStores(),
    ]);

    response.json({
      message: "Admin dashboard fetched successfully.",
      stats,
      recentUsers,
      recentStores,
    });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (request, response, next) => {
  try {
    const users = await fetchUsers({
      name: normalizeText(request.query?.name),
      email: normalizeText(request.query?.email),
      address: normalizeText(request.query?.address),
      role: normalizeRole(request.query?.role),
    });

    response.json({
      message: "Users fetched successfully.",
      users,
    });
  } catch (error) {
    next(error);
  }
};

const addUser = async (request, response, next) => {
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

const listStores = async (request, response, next) => {
  try {
    const stores = await fetchAdminStores({
      name: normalizeText(request.query?.name),
      email: normalizeText(request.query?.email),
      address: normalizeText(request.query?.address),
      ownerId: parseId(request.query?.ownerId),
    });

    response.json({
      message: "Stores fetched successfully.",
      stores,
    });
  } catch (error) {
    next(error);
  }
};

const addStore = async (request, response, next) => {
  try {
    const name = normalizeText(request.body?.name);
    const email = normalizeText(request.body?.email).toLowerCase();
    const password = normalizeText(request.body?.password);
    const address = normalizeText(request.body?.address);
    const ownerId = parseId(request.body?.ownerId);

    if (!isValidStoreName(name)) {
      throw createError(400, "Store name must be between 2 and 100 characters.");
    }

    if (!isValidEmail(email)) {
      throw createError(400, "Please provide a valid email address.");
    }

    if (!isValidAddress(address)) {
      throw createError(400, "Address must be 400 characters or fewer.");
    }

    let storeOwnerId = ownerId;

    if (storeOwnerId) {
      const [ownerById, existingOwner] = await Promise.all([
        getUserById(storeOwnerId),
        getUserByEmail(email),
      ]);

      if (!ownerById) {
        throw createError(404, "The selected store owner does not exist.");
      }

      if (existingOwner && existingOwner.id !== storeOwnerId) {
        throw createError(
          409,
          "That email already belongs to a different user account."
        );
      }
    } else {
      if (!isValidPassword(password)) {
        throw createError(
          400,
          "Password must be 8-16 characters and include one uppercase letter and one special character."
        );
      }

      const existingOwner = await getUserByEmail(email);

      if (existingOwner) {
        throw createError(409, "A user with this email already exists.");
      }

      const hashedPassword = await hashPassword(password);
      const owner = await createUser({
        name,
        email,
        password: hashedPassword,
        address,
        role: "store_owner",
      });

      storeOwnerId = owner.id;
    }

    const store = await createStore({
      name,
      email,
      address,
      ownerId: storeOwnerId,
    });

    response.status(201).json({
      message: "Store created successfully.",
      store,
    });
  } catch (error) {
    next(error);
  }
};

const listRatings = async (request, response, next) => {
  try {
    const ratings = await fetchAllRatings({
      storeName: normalizeText(request.query?.storeName),
      userName: normalizeText(request.query?.userName),
    });

    response.json({
      message: "Ratings fetched successfully.",
      ratings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  listUsers,
  addUser,
  listStores,
  addStore,
  listRatings,
};
